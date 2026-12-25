/* ShiftedMind — the sound room.

   Seven scenes are synthesised in this browser. Low voices is the one exception:
   a short recording bundled with the app and loaded only when selected. There
   are no streams or third-party audio services. The generative scenes shape
   noise into weather, and share one tuning and one slow chord cycle, so moving
   between them sounds like a movement change rather than a new track.

   Rules the engine keeps:
   - nothing plays until a person presses play;
   - switching scenes crossfades, it never cuts;
   - the volume you set is the volume everything sits at;
   - a sleep timer stops it, quietly, without waking anyone. */

const PKEY = "shiftedmind.sound";

export const SCENES = [
  { id: "rain", label: "Night rain", note: "Close rain, small drops on glass", glyph: "☂", level: 0.62, sends: 0.16 },
  { id: "tide", label: "Slow tide", note: "Long swells, a little foam", glyph: "≈", level: 0.66, sends: 0.34 },
  { id: "wind", label: "Pine wind", note: "Open air moving through branches", glyph: "⌇", level: 0.6, sends: 0.26 },
  { id: "ember", label: "Ember", note: "Warm pad, occasional crackle", glyph: "◉", level: 0.62, sends: 0.22 },
  { id: "keys", label: "Soft keys", note: "Felt notes over one quiet chord cycle", glyph: "♪", level: 0.62, sends: 0.4 },
  { id: "focus", label: "Deep focus", note: "A low room and rare bells", glyph: "◌", level: 0.56, sends: 0.34 },
  { id: "garden", label: "Night garden", note: "Crickets, warm air, nothing urgent", glyph: "❋", level: 0.6, sends: 0.26 },
  { id: "murmur", label: "Low voices", note: "People talking, a room away", glyph: "⌂", level: 0.55, sends: 0.4 },
];

export function prefs() {
  try {
    return JSON.parse(localStorage.getItem(PKEY) || "null") || { scene: "rain", volume: 0.45, enabled: true, playing: false };
  } catch {
    return { scene: "rain", volume: 0.45, enabled: true, playing: false };
  }
}

function savePrefs(next) {
  try {
    localStorage.setItem(PKEY, JSON.stringify(next));
  } catch {
    /* a full disk should not stop the sound */
  }
}

/* ---------------- the shared instrument ---------------- */

let ctx = null;
let master = null;
let comp = null;
let roomIn = null;
let spaceIn = null;
let voices = [];
let playingScene = null;
let sleepTimer = null;
let sleepUntil = 0;
let sleepMinutes = 0;
/* A scene that carried over from the previous page starts quickly, so changing
   pages feels like turning around rather than a new track beginning. */
let resuming = false;

/* A minor, one slow four-chord cycle. Every scene draws from this, which is
   why a crossfade lands in tune instead of colliding. */
const CHORDS = [
  { root: 110.0, notes: [220.0, 261.63, 329.63, 392.0, 493.88] }, // Am9
  { root: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0] }, // Fmaj9
  { root: 130.81, notes: [261.63, 329.63, 392.0, 493.88, 587.33] }, // Cmaj9
  { root: 98.0, notes: [196.0, 246.94, 293.66, 329.63, 440.0] }, // G6/9
];

const PENTA = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 20;
    comp.ratio.value = 3;
    comp.attack.value = 0.008;
    comp.release.value = 0.32;

    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp);
    comp.connect(ctx.destination);

    /* A close room and a long hall, made from synthesised impulse responses
       and shared by every scene so switching never changes the space. */
    const room = ctx.createConvolver();
    room.buffer = impulseResponse(0.85, 2.1, 0.45);
    roomIn = ctx.createGain();
    roomIn.gain.value = 1;
    roomIn.connect(room);
    const roomOut = ctx.createGain();
    roomOut.gain.value = 0.45;
    room.connect(roomOut).connect(master);

    const hall = ctx.createConvolver();
    hall.buffer = impulseResponse(4.8, 2.5, 0.8);
    spaceIn = ctx.createGain();
    spaceIn.gain.value = 1;
    spaceIn.connect(hall);
    const hallOut = ctx.createGain();
    hallOut.gain.value = 0.55;
    hall.connect(hallOut).connect(master);

    /* iOS and Android both prefer a context to be unlocked by a sound played
       from inside the tap itself. One silent sample costs nothing. */
    try {
      const unlockBuffer = ctx.createBuffer(1, 1, 22050);
      const unlockSource = ctx.createBufferSource();
      unlockSource.buffer = unlockBuffer;
      unlockSource.connect(ctx.destination);
      unlockSource.start(0);
    } catch {
      /* not every engine needs it */
    }
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {
      /* Audio may remain locked until a user gesture; playScene retries there. */
    });
  }
  return ctx;
}

/* Short bursts are scheduled often (drops, crackle), so a handful of buffers
   are made once and reused rather than allocating new noise every 80ms. */
const bufferCache = new Map();
function cachedNoise(seconds, color) {
  const key = `${seconds}:${color}`;
  if (!bufferCache.has(key)) {
    bufferCache.set(
      key,
      Array.from({ length: 4 }, () => noiseBuffer(seconds, color, Math.random() * 10))
    );
  }
  const set = bufferCache.get(key);
  return set[Math.floor(Math.random() * set.length)];
}

/* Two channels of decorrelated noise: whites that are not the same white.
   Pink is a Kellet filter, brown is a leaky integrator. */
function noiseBuffer(seconds, color, seed = 0) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    let brown = 0;
    const drift = seed + channel * 7.3;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      if (color === "pink") {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      } else if (color === "brown") {
        brown = (brown + 0.02 * white) / 1.02;
        data[i] = brown * 3.4;
      } else {
        data[i] = white * 0.6;
      }
      /* A very slow level wander keeps a looped buffer from sounding looped. */
      const wander = 1 + 0.06 * Math.sin(i / ctx.sampleRate * 0.11 + drift);
      data[i] *= wander;
    }
  }
  return buffer;
}

/* A reverb tail that darkens as it decays, with a few early reflections so it
   reads as a room rather than a wash. */
function impulseResponse(seconds, decay, darkness) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const raw = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      const cut = 0.04 + darkness * t;
      lp += (raw - lp) * cut;
      data[i] = lp;
    }
    for (let tap = 0; tap < 5; tap += 1) {
      const at = Math.floor(length * (0.004 + tap * 0.007 + Math.random() * 0.004));
      if (at < length) data[at] += (Math.random() * 2 - 1) * (0.5 - tap * 0.08);
    }
    let peak = 0;
    for (let i = 0; i < length; i += 1) peak = Math.max(peak, Math.abs(data[i]));
    if (peak > 0) for (let i = 0; i < length; i += 1) data[i] /= peak / 0.75;
  }
  return buffer;
}

function satCurve(amount = 1.15) {
  const n = 1024;
  const curve = new Float32Array(n);
  const normal = Math.tanh(amount);
  for (let i = 0; i < n; i += 1) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount) / normal;
  }
  return curve;
}

function rig(id, level, sends = 0.3) {
  const out = ctx.createGain();
  out.gain.value = 0;
  const shaper = ctx.createWaveShaper();
  shaper.curve = satCurve(1.1);
  shaper.oversample = "2x";
  out.connect(shaper);
  shaper.connect(master);

  const roomSend = ctx.createGain();
  roomSend.gain.value = sends * 0.7;
  const spaceSend = ctx.createGain();
  spaceSend.gain.value = sends;
  shaper.connect(roomSend).connect(roomIn);
  shaper.connect(spaceSend).connect(spaceIn);

  const v = { id, out, parts: [], timers: [], alive: true, level };
  voices.push(v);
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.setTargetAtTime(level, ctx.currentTime, 1.5);
  return v;
}

/* ---- small builders ---- */

function noise(v, color, seconds = 5) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(seconds, color, Math.random() * 10);
  src.loop = true;
  src.start();
  v.parts.push(src);
  return src;
}

function osc(v, type, freq, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  o.start();
  v.parts.push(o);
  return o;
}

function filt(type, freq, q = 0.7) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

function gain(value = 0) {
  const g = ctx.createGain();
  g.gain.value = value;
  return g;
}

function pan(v, value = 0) {
  const p = ctx.createStereoPanner();
  p.pan.value = value;
  v.parts.push(p);
  return p;
}

function later(v, ms, fn) {
  const t = setTimeout(() => {
    if (!v.alive) return;
    fn();
  }, ms);
  v.timers.push(t);
  return t;
}

function slowLfo(v, rate, depth, param, phase = 0) {
  const o = osc(v, "sine", rate);
  const g = gain(depth);
  o.connect(g).connect(param);
  if (phase) o.detune.value = 0;
  return o;
}

/* A struck note with a little FM shimmer and a long, quiet tail. */
function struck(v, freq, at, velocity = 0.06, panValue = 0, tail = 3.4) {
  const car = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = gain(0);
  const g = gain(0);
  const lp = filt("lowpass", 2600, 0.6);
  const p = ctx.createStereoPanner();
  p.pan.value = panValue;

  car.type = "sine";
  car.frequency.value = freq;
  mod.type = "sine";
  mod.frequency.value = freq * 2.01;

  modGain.gain.setValueAtTime(freq * 0.55, at);
  modGain.gain.exponentialRampToValueAtTime(freq * 0.02, at + 0.5);
  mod.connect(modGain).connect(car.frequency);

  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(velocity, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + tail);

  car.connect(lp).connect(g).connect(p);
  p.connect(v.out);
  const room = gain(0.4);
  const space = gain(0.5);
  p.connect(room).connect(roomIn);
  p.connect(space).connect(spaceIn);

  car.start(at);
  mod.start(at);
  car.stop(at + tail + 0.2);
  mod.stop(at + tail + 0.2);
  v.parts.push(car, mod, p);
  return at + tail;
}

function padChord(v, chord, at, dur, level, type = "triangle") {
  chord.notes.slice(0, 4).forEach((freq, i) => {
    const g = gain(0);
    const lp = filt("lowpass", 1100, 0.5);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = type;
    o2.type = type;
    o1.frequency.value = freq;
    o2.frequency.value = freq;
    o1.detune.value = -5 - i;
    o2.detune.value = 5 + i;
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g).connect(v.out);
    const room = gain(0.35);
    g.connect(room).connect(roomIn);

    const peak = level / (1 + i * 0.35);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + Math.min(7, dur * 0.4));
    g.gain.linearRampToValueAtTime(0.0001, at + dur);

    o1.start(at);
    o2.start(at);
    o1.stop(at + dur + 0.4);
    o2.stop(at + dur + 0.4);
    v.parts.push(o1, o2, g);
  });
  const sub = ctx.createOscillator();
  const subGain = gain(0);
  sub.type = "sine";
  sub.frequency.value = chord.root / 2;
  sub.connect(subGain).connect(v.out);
  subGain.gain.setValueAtTime(0.0001, at);
  subGain.gain.linearRampToValueAtTime(level * 0.35, at + 4);
  subGain.gain.linearRampToValueAtTime(0.0001, at + dur);
  sub.start(at);
  sub.stop(at + dur + 0.4);
  v.parts.push(sub, subGain);
}

/* ---------------- the scenes ---------------- */

function rain(v) {
  const bed = noise(v, "pink", 6);
  const hp = filt("highpass", 480, 0.5);
  const lp = filt("lowpass", 8200, 0.6);
  const bedGain = gain(0.095);
  bed.connect(hp).connect(lp).connect(bedGain).connect(v.out);

  const body = noise(v, "brown", 6);
  const bodyLp = filt("lowpass", 320, 0.8);
  const bodyGain = gain(0.075);
  body.connect(bodyLp).connect(bodyGain).connect(v.out);

  slowLfo(v, 0.021, 0.02, bedGain.gain);

  /* Individual drops: brief, band-limited, panned. This is what stops it
     sounding like a hiss with a rain sample stapled on. */
  const drop = () => {
    if (!v.alive) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = cachedNoise(0.12, "white");
    const bp = filt("bandpass", 1800 + Math.random() * 4200, 9 + Math.random() * 9);
    const g = gain(0);
    const p = pan(v, Math.random() * 1.7 - 0.85);
    const peak = 0.015 + Math.random() * 0.045;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09 + Math.random() * 0.12);
    src.connect(bp).connect(g).connect(p).connect(v.out);
    src.start(now);
    src.stop(now + 0.25);
    later(v, 45 + Math.random() * 260, drop);
  };
  drop();
}

function tide(v) {
  /* A wave is a change of brightness as much as a change of level: the wash
     opens up as it crests and darkens as it pulls back. Scheduling the swells
     one at a time, with uneven gaps, is what makes it read as sea rather than
     as a rumble with a slow tremolo. */
  const body = noise(v, "brown", 8);
  const bodyLp = filt("lowpass", 320, 0.5);
  const bodyGain = gain(0.065);
  body.connect(bodyLp).connect(bodyGain).connect(v.out);

  const wash = noise(v, "pink", 8);
  const washLp = filt("lowpass", 700, 0.4);
  const washGain = gain(0.012);
  wash.connect(washLp).connect(washGain).connect(v.out);

  const foam = noise(v, "white", 6);
  const foamBp = filt("bandpass", 2400, 0.7);
  const foamGain = gain(0.003);
  foam.connect(foamBp).connect(foamGain).connect(v.out);

  const swell = () => {
    if (!v.alive) return;
    const now = ctx.currentTime;
    const rise = 3 + Math.random() * 2.5;
    const fall = 6 + Math.random() * 4;
    const crest = 0.07 + Math.random() * 0.05;
    washGain.gain.cancelScheduledValues(now);
    washGain.gain.setValueAtTime(Math.max(0.008, washGain.gain.value), now);
    washGain.gain.linearRampToValueAtTime(crest, now + rise);
    washGain.gain.linearRampToValueAtTime(0.01, now + rise + fall);
    washLp.frequency.cancelScheduledValues(now);
    washLp.frequency.setValueAtTime(600, now);
    washLp.frequency.linearRampToValueAtTime(2200, now + rise);
    washLp.frequency.linearRampToValueAtTime(500, now + rise + fall);
    foamGain.gain.cancelScheduledValues(now);
    foamGain.gain.setValueAtTime(0.002, now);
    foamGain.gain.linearRampToValueAtTime(0.014, now + rise * 0.9);
    foamGain.gain.linearRampToValueAtTime(0.002, now + rise + fall * 0.5);
    later(v, (rise + fall + 2 + Math.random() * 4) * 1000, swell);
  };
  swell();

  const sub = ctx.createOscillator();
  const subGain = gain(0.03);
  sub.type = "sine";
  sub.frequency.value = 55;
  sub.connect(subGain).connect(v.out);
  sub.start();
  v.parts.push(sub);
}

function wind(v) {
  const low = noise(v, "pink", 7);
  const lowBp = filt("bandpass", 380, 0.9);
  const lowGain = gain(0.1);
  low.connect(lowBp).connect(lowGain).connect(v.out);

  const high = noise(v, "pink", 7);
  const highBp = filt("bandpass", 760, 1.3);
  const highGain = gain(0.055);
  const highPan = pan(v, 0.55);
  high.connect(highBp).connect(highGain).connect(highPan).connect(v.out);

  const whistle = noise(v, "white", 5);
  const whistleBp = filt("bandpass", 1150, 26);
  const whistleGain = gain(0.012);
  const whistlePan = pan(v, -0.4);
  whistle.connect(whistleBp).connect(whistleGain).connect(whistlePan).connect(v.out);

  /* Needles: the thin hiss of air through pine, on the far side. It comes and
     goes with the gusts, which is what makes the scene read as trees. */
  const needles = noise(v, "white", 5);
  const needleBp = filt("bandpass", 2700, 7);
  const needleGain = gain(0.004);
  const needlePan = pan(v, 0.7);
  needles.connect(needleBp).connect(needleGain).connect(needlePan).connect(v.out);

  /* Gusts: slow random targets rather than a fixed LFO, so the air breathes
     unevenly the way weather does. */
  const gust = () => {
    if (!v.alive) return;
    const now = ctx.currentTime;
    lowBp.frequency.setTargetAtTime(220 + Math.random() * 520, now, 3.5);
    highBp.frequency.setTargetAtTime(620 + Math.random() * 900, now, 4.2);
    lowGain.gain.setTargetAtTime(0.05 + Math.random() * 0.09, now, 4);
    highGain.gain.setTargetAtTime(0.02 + Math.random() * 0.055, now, 4);
    whistleBp.frequency.setTargetAtTime(900 + Math.random() * 500, now, 6);
    needleGain.gain.setTargetAtTime(0.002 + Math.random() * 0.012, now, 5);
    later(v, 6000 + Math.random() * 9000, gust);
  };
  gust();

  const drone = osc(v, "sine", 110);
  const droneGain = gain(0.018);
  drone.connect(droneGain).connect(v.out);
}

function ember(v) {
  let index = 0;
  const change = () => {
    if (!v.alive) return;
    const at = ctx.currentTime + 0.05;
    padChord(v, CHORDS[index % CHORDS.length], at, 26, 0.055);
    index += 1;
    later(v, 21000, change);
  };
  change();

  const bed = noise(v, "brown", 6);
  const bedLp = filt("lowpass", 240, 0.7);
  const bedGain = gain(0.06);
  bed.connect(bedLp).connect(bedGain).connect(v.out);

  const crackle = () => {
    if (!v.alive) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = cachedNoise(0.05, "white");
    const bp = filt("bandpass", 1200 + Math.random() * 1400, 2.5);
    const g = gain(0);
    const p = pan(v, Math.random() * 1.4 - 0.7);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.012 + Math.random() * 0.02, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03 + Math.random() * 0.05);
    src.connect(bp).connect(g).connect(p).connect(v.out);
    src.start(now);
    src.stop(now + 0.12);
    later(v, 140 + Math.random() * 900, crackle);
  };
  crackle();
}

function keys(v) {
  const pad = noise(v, "brown", 6);
  const padLp = filt("lowpass", 280, 0.6);
  const padGain = gain(0.045);
  pad.connect(padLp).connect(padGain).connect(v.out);

  let chord = 0;
  const harmony = () => {
    if (!v.alive) return;
    padChord(v, CHORDS[chord % CHORDS.length], ctx.currentTime + 0.05, 24, 0.035, "sine");
    chord += 1;
    later(v, 20000, harmony);
  };
  harmony();

  /* A phrase: a few notes leaning on the current chord, then a real rest.
     Rests are what make it sound played rather than generated. */
  let step = 0;
  const phrase = () => {
    if (!v.alive) return;
    const current = CHORDS[chord % CHORDS.length];
    const count = 3 + Math.floor(Math.random() * 4);
    let at = ctx.currentTime + 0.2;
    let played = 0;
    for (let i = 0; i < count; i += 1) {
      const fromChord = Math.random() < 0.62;
      const pool = fromChord ? current.notes : PENTA;
      const freq = pool[Math.floor(Math.random() * pool.length)];
      const velocity = 0.03 + Math.random() * 0.035;
      struck(v, freq, at, velocity, Math.random() * 1.2 - 0.6, 3.2 + Math.random() * 1.6);
      played += 1;
      at += 0.55 + Math.random() * 1.35;
    }
    step += played;
    const breath = 4200 + Math.random() * 6500 + (step % 9 === 0 ? 4000 : 0);
    later(v, breath, phrase);
  };
  later(v, 1400, phrase);
}

function focus(v) {
  /* The first bell arrives a few seconds in, so the scene announces itself as
     bells rather than asking someone to wait twelve seconds to find out. */
  const bed = noise(v, "brown", 7);
  const bedLp = filt("lowpass", 700, 0.5);
  const bedGain = gain(0.05);
  bed.connect(bedLp).connect(bedGain).connect(v.out);

  [55, 82.41, 110].forEach((freq, i) => {
    const o = osc(v, "sine", freq);
    const o2 = osc(v, "sine", freq * 1.003);
    const g = gain(0.028 - i * 0.006);
    const lp = filt("lowpass", 420, 0.5);
    o.connect(lp);
    o2.connect(lp);
    lp.connect(g).connect(v.out);
  });

  const bell = () => {
    if (!v.alive) return;
    const freq = [440, 523.25, 659.25][Math.floor(Math.random() * 3)];
    struck(v, freq, ctx.currentTime + 0.1, 0.028, Math.random() * 1.4 - 0.7, 5.5);
    later(v, 26000 + Math.random() * 30000, bell);
  };
  later(v, 6000, bell);
}

function garden(v) {
  const bed = noise(v, "brown", 6);
  const bedLp = filt("lowpass", 420, 0.7);
  const bedGain = gain(0.03);
  bed.connect(bedLp).connect(bedGain).connect(v.out);

  let index = 0;
  const warmth = () => {
    if (!v.alive) return;
    padChord(v, CHORDS[index % CHORDS.length], ctx.currentTime + 0.1, 30, 0.022, "sine");
    index += 1;
    later(v, 26000, warmth);
  };
  warmth();

  /* Crickets are rhythmic, not random: a train of short pulses, then a gap,
     then another insect answering from the other side at a lower pitch. The
     pulse level is the level you hear — the old version multiplied it by a
     second tiny gain, which is why the garden arrived as warm air and no
     insects at all. */
  const insect = (freq, level, spacing, gapMin, gapMax, panValue) => {
    const chirp = () => {
      if (!v.alive) return;
      const now = ctx.currentTime + 0.05;
      const pulses = 3 + Math.floor(Math.random() * 4);
      const side = pan(v, panValue + (Math.random() * 0.3 - 0.15));
      const bp = filt("bandpass", freq, 3.5);
      const g = gain(level);
      bp.connect(g).connect(side).connect(v.out);
      for (let i = 0; i < pulses; i += 1) {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = freq * (1 + (Math.random() * 0.02 - 0.01));
        const og = gain(0);
        const at = now + i * spacing;
        og.gain.setValueAtTime(0.0001, at);
        og.gain.exponentialRampToValueAtTime(0.9, at + 0.004);
        og.gain.exponentialRampToValueAtTime(0.0001, at + 0.022);
        o.connect(og).connect(bp);
        o.start(at);
        o.stop(at + 0.04);
        v.parts.push(o);
      }
      later(v, gapMin + Math.random() * (gapMax - gapMin), chirp);
    };
    chirp();
  };
  insect(4650, 0.03, 0.055, 900, 2400, -0.45);
  insect(3400, 0.017, 0.07, 1500, 3400, 0.5);
}

/* Low voices is the one scene that is a real recording, not a synthesiser.

   The synthesised version could imitate syllables, but not the thing that
   makes a room of people sound like people: many voices at once, each one
   half-heard, with the room taking the edges off. The file is a sixty-second
   loop, already low and close-miked at a distance, so it needs almost nothing
   done to it here — a gentle filter and one slow gain so the loop joins
   without a click. It is fetched only when someone picks it, and kept in
   memory afterwards. */
/* An absolute path on purpose: a page can live at /studio/ while this module
   lives at /sky/, and a relative address would be looked for beside the page. */
const MURMUR_URL = "/sky/audio/room-voices.mp3";
let murmurBuffer = null;
let murmurLoad = null;

function loadMurmur() {
  if (murmurBuffer) return Promise.resolve(murmurBuffer);
  if (!murmurLoad) {
    murmurLoad = fetch(MURMUR_URL)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => new Promise((resolve, reject) => ctx.decodeAudioData(data, resolve, reject)))
      .then((buffer) => {
        murmurBuffer = buffer;
        return buffer;
      })
      .catch(() => null);
  }
  return murmurLoad;
}

function murmur(v) {
  loadMurmur().then((buffer) => {
    /* The scene may have been left while the file was still arriving. */
    if (!buffer || !v.alive) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    /* Softer and further away than the raw recording: a lower ceiling on the
       treble takes the sharp edge off the consonants, and the level sits under
       the other scenes so it never competes with the words. */
    const lp = filt("lowpass", 900, 0.6);
    const hp = filt("highpass", 120, 0.6);
    const g = gain(0);
    src.connect(hp).connect(lp).connect(g).connect(v.out);
    g.gain.setTargetAtTime(0.7, ctx.currentTime, 0.9);
    src.start();
    v.parts.push(src, g);
  });
}

const BUILDERS = { rain, tide, wind, ember, keys, focus, garden, murmur };

function teardown(v) {
  v.alive = false;
  v.timers.forEach((t) => clearTimeout(t));
  v.timers = [];
  v.parts.forEach((p) => {
    try {
      p.stop && p.stop();
    } catch {
      /* already stopped */
    }
    try {
      p.disconnect && p.disconnect();
    } catch {
      /* already disconnected */
    }
  });
  try {
    v.out.disconnect();
  } catch {
    /* already gone */
  }
}

function retire(v, seconds = 1.6) {
  v.alive = false;
  v.timers.forEach((t) => clearTimeout(t));
  v.timers = [];
  if (ctx) v.out.gain.setTargetAtTime(0, ctx.currentTime, seconds / 3);
  setTimeout(() => teardown(v), seconds * 1000 + 400);
}

export function stop() {
  if (sleepTimer) {
    clearTimeout(sleepTimer);
    sleepTimer = null;
  }
  sleepUntil = 0;
  voices.forEach((v) => retire(v, 1.1));
  voices = [];
  playingScene = null;
  sleepMinutes = 0;
  if (master && ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  savePrefs({ ...prefs(), playing: false, sleepUntil: 0 });
  paint();
}

export function playScene(id) {
  const p = prefs();
  const known = (x) => SCENES.some((s) => s.id === x);
  const scene = known(id) ? id : known(p.scene) ? p.scene : SCENES[0].id;
  const context = audio();
  if (!context) return false;

  /* A phone sometimes hands back a context that is still asleep. Wake it now,
     and if it stays asleep the corner button asks for one more tap instead of
     leaving a silent room. */
  if (context.state !== "running") {
    context.resume().catch(() => {
      /* the next tap is still a gesture */
    });
    setTimeout(() => {
      if (ctx && ctx.state !== "running") armFirstTouch();
    }, 500);
  }

  if (playingScene === scene) {
    paint();
    return true;
  }

  /* Crossfade: the outgoing scene keeps playing underneath while the new one
     arrives, which is why switching feels like a room change, not a cut. */
  voices.forEach((v) => retire(v, 2.4));
  voices = [];

  const definition = SCENES.find((s) => s.id === scene) || SCENES[0];
  const v = rig(scene, definition.level, definition.sends == null ? 0.3 : definition.sends);
  BUILDERS[scene](v);

  const volume = Math.min(1, Math.max(0, p.volume));
  if (!playingScene) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0, ctx.currentTime);
  }
  master.gain.setTargetAtTime(volume * 0.9, ctx.currentTime, resuming ? 0.3 : 1.1);
  resuming = false;
  playingScene = scene;
  savePrefs({ ...p, scene, enabled: true, playing: true });
  hideResumeNote();
  paint();
  return true;
}

export function setVolume(value) {
  const p = prefs();
  const volume = Math.min(1, Math.max(0, Number(value)));
  savePrefs({ ...p, volume });
  if (master && ctx && playingScene) master.gain.setTargetAtTime(volume * 0.9, ctx.currentTime, 0.12);
}

/* The sleep timer is kept in milliseconds so a timer that is part-way through
   can be picked up again after the page changes. */
function armSleep(ms) {
  if (sleepTimer) clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => {
    sleepTimer = null;
    sleepUntil = 0;
    sleepMinutes = 0;
    /* A slow fade rather than a click, in case someone is nearly asleep. */
    voices.forEach((v) => retire(v, 6));
    voices = [];
    playingScene = null;
    if (master && ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 2);
    savePrefs({ ...prefs(), playing: false, sleepUntil: 0 });
    paint();
  }, Math.max(0, ms));
}

export function setSleep(minutes) {
  if (sleepTimer) {
    clearTimeout(sleepTimer);
    sleepTimer = null;
  }
  const mins = Math.max(0, Number(minutes) || 0);
  sleepMinutes = mins;
  sleepUntil = mins ? Date.now() + mins * 60000 : 0;
  savePrefs({ ...prefs(), sleepUntil });
  if (mins) armSleep(mins * 60000);
  paint();
  return mins;
}

export function stopAndDisable() {
  stop();
  const p = prefs();
  savePrefs({ ...p, enabled: false });
}

export const isPlaying = () => Boolean(playingScene);

/* ---------------- carrying the sound across pages ----------------

   Each page here is a full page load, so the engine starts empty on every
   navigation. The chosen scene and whether it was playing are saved, and the
   next page starts the same scene again.

   Browsers only let sound start after a tap on that page, so if the resume is
   blocked the very first tap, key press or scroll-to-touch anywhere brings the
   sound back — the button in the corner says so until it does. */

let needsGesture = false;
let gestureArmed = false;
let resumeNote = null;
let resumeNoteTimer = 0;

/* A page change always pauses the sound, because the browser gives the new
   page a silent audio engine until someone touches it. Saying that out loud —
   once, in a line that cannot get in the way of a thumb — is the difference
   between "the music is broken" and "tap once". */
function showResumeNote() {
  if (resumeNote || document.querySelector("[data-no-sound]")) return;
  const note = document.createElement("div");
  note.className = "sound-resume";
  note.setAttribute("role", "status");
  note.textContent = "Sound paused while the page changed. Tap anywhere to bring it back.";
  document.body.appendChild(note);
  resumeNote = note;
  requestAnimationFrame(() => note.classList.add("is-in"));
  resumeNoteTimer = setTimeout(hideResumeNote, 10000);
}

function hideResumeNote() {
  clearTimeout(resumeNoteTimer);
  const note = resumeNote;
  resumeNote = null;
  if (!note) return;
  note.classList.remove("is-in");
  setTimeout(() => note.remove(), 400);
}

function armFirstTouch() {
  needsGesture = true;
  paint();
  showResumeNote();
  if (gestureArmed) return;
  gestureArmed = true;

  const kick = () => {
    window.removeEventListener("pointerdown", kick, true);
    window.removeEventListener("touchstart", kick, true);
    window.removeEventListener("mousedown", kick, true);
    window.removeEventListener("keydown", kick, true);
    gestureArmed = false;
    needsGesture = false;
    hideResumeNote();
    const context = audio();
    if (!context) return;
    context.resume().catch(() => {
      /* the next tap is still a gesture */
    });
    if (!playingScene && prefs().playing) playScene(prefs().scene);
    else paint();
  };

  window.addEventListener("pointerdown", kick, true);
  window.addEventListener("touchstart", kick, true);
  window.addEventListener("mousedown", kick, true);
  window.addEventListener("keydown", kick, true);
}

export function resumeIfPlaying() {
  if (playingScene) return false;
  const p = prefs();

  /* A full page navigation reloads this module and clears JavaScript timers.
     Re-arm the saved deadline before waiting for the next user gesture, so
     changing pages cannot silently cancel a sleep timer. */
  const savedSleepUntil = Number(p.sleepUntil) || 0;
  if (savedSleepUntil) {
    const remaining = savedSleepUntil - Date.now();
    if (remaining > 0) {
      sleepUntil = savedSleepUntil;
      sleepMinutes = Math.ceil(remaining / 60000);
      armSleep(remaining);
    } else {
      sleepUntil = 0;
      sleepMinutes = 0;
      savePrefs({ ...p, playing: false, sleepUntil: 0 });
      paint();
      return false;
    }
  } else {
    sleepUntil = 0;
    sleepMinutes = 0;
  }

  if (!p.playing || !p.enabled) return false;

  /* A page load has had no gesture yet, and iOS will not let one start a
     sound. So no audio context is created here at all: the first tap, key
     press or touch anywhere wakes the room, from inside that gesture, exactly
     as a play button would. Until then the corner button says it is waiting. */
  resuming = Boolean(p.scene);
  armFirstTouch();
  return true;
}
export const sleepLeft = () => (sleepUntil ? Math.max(0, Math.round((sleepUntil - Date.now()) / 60000)) : 0);

/* ---------------- spoken guidance ----------------

   The guided practices read their steps aloud using a voice that is already
   on the device (the browser's own speech engine). Nothing is downloaded and
   nothing is sent anywhere — the same privacy rule as the rest of the app.

   Four styles rather than a list of forty system voices: each style is a pace
   and a pitch, and each picks the calmest of the voices this device has. */

const VOICEKEY = "shiftedmind.voice";

/* Each style is a pace, a pitch, a volume and two pauses: `gap` after a full
   sentence, `clause` after each comma. The clause pause is the change that
   matters most — a long sentence read in one run is flat and machine-like,
   while the same words in breath-sized pieces, with a short silence after
   each, sound like someone speaking to you. Pitch stays close to 1: an
   engine's prosody bends when it is pushed down, which is what makes a read
   sound synthetic.

   The rates are deliberately slower than a conversation. Not so slow that
   the words arrive one at a time, just slow enough to drop the shoulders. */
export const VOICE_STYLES = [
  { id: "gentle", label: "Gentle", note: "The softest read: slow, low, a full breath between sentences", rate: 0.62, pitch: 0.96, volume: 0.7, gap: 1700, clause: 480,
    wants: ["serena", "kate", "martha", "fiona", "sonia", "libby", "hazel", "samantha", "google uk english female"] },
  { id: "warm", label: "Warm", note: "A lower, softer read: slow, quiet, a long breath between sentences", rate: 0.68, pitch: 0.98, volume: 0.7, gap: 1800, clause: 500,
    wants: ["karen", "moira", "tessa", "fiona", "samantha", "ava", "serena", "susan", "hazel", "zira", "google uk english female"] },
  { id: "clear", label: "Clear", note: "A little crisper, still unhurried", rate: 0.85, pitch: 1, volume: 0.9, gap: 820, clause: 240,
    wants: ["kate", "stephanie", "serena", "samantha", "ava", "allison", "susan", "zira", "nicky", "google us english"] },
  { id: "whisper", label: "Whisper", note: "The quietest, slowest read", rate: 0.68, pitch: 1.02, volume: 0.7, gap: 1160, clause: 400,
    wants: ["moira", "karen", "tessa", "martha", "fiona", "serena", "samantha"] },
];

/* The style a visitor hears without choosing anything. Warm, because the
   softer read is the one that should be there first: quiet, low, and slow
   enough to drop the shoulders. It is only a starting point — a style someone
   picks in Settings is what they keep. */
export const DEFAULT_VOICE_STYLE = "warm";

const defaultStyle = () =>
  VOICE_STYLES.find((v) => v.id === DEFAULT_VOICE_STYLE) || VOICE_STYLES[0];

/* The robot voices. Every Mac and some phones ship novelty voices (Zarvox,
   Bubbles, Bells) and old formant voices (Albert, Fred) next to the good ones;
   picking one of those is what makes a read sound mechanical. They are pushed
   to the back of the list rather than removed, so a device that owns nothing
   else still speaks. */
const ROBOTIC = [
  "albert", "bad news", "bahh", "bells", "boing", "bubbles", "cellos", "deranged",
  "good news", "hysterical", "jester", "organ", "superstar", "trinoids", "whisper",
  "wobble", "zarvox", "compact", "espeak", "festival",
];

/* The voices an engine itself calls natural, neural, enhanced or premium are
   the ones worth having: they have real prosody rather than letter-by-letter
   synthesis. They are ranked ahead of even the well-named older voices. */
const PREMIUM = ["natural", "neural", "enhanced", "premium", "siri"];

/* The ones that sound like a person. Newer engines call them natural, neural,
   enhanced or premium; older ones just have good names. */
const HUMAN = [
  "natural", "neural", "enhanced", "premium", "siri", "samantha", "ava", "allison",
  "serena", "jenny", "aria", "sonia", "libby", "karen", "moira", "tessa", "fiona",
  "google us english", "google uk english female",
];

/* Men's voices. Every style in this app is read by a woman, so these are
   pushed below every other English voice — a device that has a woman's voice
   never uses a man's. They stay on the list, last of all, so a phone with
   nothing else still speaks. */
const MALE = [
  "daniel", "arthur", "gordon", "oliver", "rishi", "alex", "thomas", "aaron",
  "david", "george", "james", "fred", "tom", "lee", "guy", "mark", "ryan",
  "jacob", "liam", "nathan", "brian", "eric", "matthew", "joey", "justin",
  "christopher", "graham", "reed", "rocko", "eddy", "ralph", "bruce",
];

const isMale = (v) => {
  const name = String((v && v.name) || "").toLowerCase();
  if (/\bmale\b/.test(name.replace(/female/g, "woman"))) return true;
  return MALE.some((m) => name.includes(m));
};

/* Names that tend to be the warmer voices in the engines people actually have.
   Order matters: the first one this device owns is the one that gets used. */
const PLEASANT = [
  "samantha", "serena", "fiona", "moira", "tessa", "karen", "aria", "jenny",
  "sonia", "libby", "susan", "hazel", "zira", "ava", "joanna", "allison",
  "google uk english female", "google us english",
];

export function voicePrefs() {
  const fallback = { on: true, style: DEFAULT_VOICE_STYLE, uri: null };
  try {
    return { ...fallback, ...(JSON.parse(localStorage.getItem(VOICEKEY) || "null") || {}) };
  } catch {
    return fallback;
  }
}

function saveVoice(next) {
  try {
    localStorage.setItem(VOICEKEY, JSON.stringify(next));
  } catch {
    /* a full disk should not stop a practice */
  }
}

const synth = () => (typeof window !== "undefined" && window.speechSynthesis ? window.speechSynthesis : null);

/* Chrome fills the voice list a moment after load, so ask early. */
if (typeof window !== "undefined" && window.speechSynthesis) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      if (els) paint();
    });
  } catch {
    /* no voice list, no problem */
  }
}

export const voiceAvailable = () => Boolean(synth());

export function systemVoices() {
  const s = synth();
  if (!s) return [];
  let all = [];
  try {
    all = s.getVoices() || [];
  } catch {
    return [];
  }
  const english = all.filter((v) => /^en(-|_|$)/i.test(v.lang || ""));
  const rank = (v) => {
    const name = String(v.name || "").toLowerCase();
    if (ROBOTIC.some((r) => name.includes(r))) return 900;
    if (isMale(v)) return 800;
    const premium = PREMIUM.findIndex((p) => name.includes(p));
    if (premium !== -1) return premium - 50;
    const human = HUMAN.findIndex((p) => name.includes(p));
    if (human !== -1) return human;
    const pleasant = PLEASANT.findIndex((p) => name.includes(p));
    return pleasant === -1 ? 500 : pleasant;
  };
  return english
    .slice()
    .sort((a, b) => rank(a) - rank(b) || String(a.name).localeCompare(String(b.name)));
}

/* One voice per style, and no two styles sharing one unless the phone has
   fewer English voices than styles. Each style asks for the kind of voice that
   suits it: a softer woman, a lower woman, a crisper speaker, a breathier
   woman. */
const cleanName = (v) => String((v && v.name) || "").replace(/^Microsoft |^Google /, "");

function styleVoices() {
  const list = systemVoices();
  const picked = new Map();
  if (!list.length) return picked;
  const used = new Set();
  VOICE_STYLES.forEach((style) => {
    const voice = (style.wants || [])
      .map((want) => list.find((v) => !used.has(v.voiceURI) && String(v.name || "").toLowerCase().includes(want)))
      .find(Boolean);
    if (voice) {
      used.add(voice.voiceURI);
      picked.set(style.id, voice);
    }
  });
  /* Take the best of whatever is left before repeating a voice, and only
     after every woman's voice this device owns has been used. */
  VOICE_STYLES.forEach((style) => {
    if (picked.has(style.id)) return;
    const voice = list.find((v) => !used.has(v.voiceURI) && !isMale(v));
    if (voice) {
      used.add(voice.voiceURI);
      picked.set(style.id, voice);
    }
  });
  VOICE_STYLES.forEach((style) => {
    if (picked.has(style.id)) return;
    const voice = list.find((v) => !isMale(v)) || list[0];
    picked.set(style.id, voice);
  });
  return picked;
}

function chosenVoice(p) {
  const list = systemVoices();
  if (!list.length) return null;
  if (p.uri) {
    const found = list.find((v) => v.voiceURI === p.uri);
    /* An older pick could be a man's voice; the guide is always read by a
       woman, so that stored choice is skipped rather than honoured. */
    if (found && !isMale(found)) return found;
  }
  const style = VOICE_STYLES.find((v) => v.id === (p && p.style)) || defaultStyle();
  return styleVoices().get(style.id) || list[0];
}

/* The name of the voice a style will use, for the panel. */
export function voiceName(styleId) {
  const p = voicePrefs();
  const style = VOICE_STYLES.find((v) => v.id === (styleId || p.style)) || defaultStyle();
  return cleanName(chosenVoice({ ...p, style: style.id }));
}

/* Which voice each style gets, in one line, so it is visible rather than a
   surprise when someone switches style and hears a different person. */
export function voiceSummary() {
  const map = styleVoices();
  if (!map.size) return "";
  return VOICE_STYLES.map((s) => `${s.label} ${cleanName(map.get(s.id)) || "default"}`).join(" · ");
}

export function voiceCount() {
  return systemVoices().length;
}

export function setVoiceStyle(id) {
  const style = VOICE_STYLES.some((v) => v.id === id) ? id : DEFAULT_VOICE_STYLE;
  saveVoice({ ...voicePrefs(), style, on: true });
  return style;
}

export function setVoiceOn(on) {
  saveVoice({ ...voicePrefs(), on: Boolean(on) });
  if (!on) stopVoice();
  return Boolean(on);
}

/* Long dashes are spoken as traffic noise, so they become pauses. */
const spoken = (text) =>
  String(text || "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();

/* A read is spoken sentence by sentence, so there is a pause where a person
   would take one. A very short fragment ("Breathe.") stays attached to what
   came before it instead of getting a pause of its own. */
let speechRound = 0;

function splitSentences(text) {
  const rough = String(text).match(/[^.!?\u2026]+[.!?\u2026]*/g) || [String(text)];
  const parts = [];
  rough.forEach((raw) => {
    const part = raw.trim();
    if (!part) return;
    if (parts.length && part.replace(/[^A-Za-z0-9]/g, "").length < 12) parts[parts.length - 1] += " " + part;
    else parts.push(part);
  });
  return parts.length ? parts : [String(text)];
}

/* A sentence is broken again at its commas, so the voice can take a breath
   where a person would: pieces are gathered until one is long enough to have
   a shape of its own, so the read stops being one flat run without turning
   into a list of clipped fragments. */
function splitClauses(sentence) {
  const rough = String(sentence).match(/[^,;:]+[,;:]?/g) || [String(sentence)];
  const parts = [];
  let buffer = "";
  rough.forEach((raw) => {
    const part = raw.trim();
    if (!part) return;
    buffer = buffer ? buffer + " " + part : part;
    if (buffer.replace(/[^A-Za-z0-9]/g, "").length >= 30) {
      parts.push(buffer);
      buffer = "";
    }
  });
  if (buffer) {
    const tail = buffer.replace(/[^A-Za-z0-9]/g, "").length;
    if (parts.length && tail < 12) parts[parts.length - 1] += " " + buffer;
    else parts.push(buffer);
  }
  return parts.length ? parts : [String(sentence)];
}

export function speak(text, { delay = 200, immediate = false, force = false, onComplete } = {}) {
  const done = () => { if (typeof onComplete === "function") onComplete(); };
  const s = synth();
  if (!s) { done(); return false; }
  const p = voicePrefs();
  /* A test in settings has to be heard even by someone who had chosen Silent,
     otherwise it cannot tell them whether their phone will read the words. */
  if (!p.on && !force) { done(); return false; }
  const line = spoken(text);
  if (!line) { done(); return false; }

  const style = VOICE_STYLES.find((v) => v.id === p.style) || defaultStyle();

  const volume = Number.isFinite(style.volume) ? style.volume : 0.86;
  const gap = Number.isFinite(style.gap) ? style.gap : 1000;
  const clauseGap = Number.isFinite(style.clause) ? style.clause : 320;
  /* Sentences become breath-sized pieces: each one an utterance of its own,
     with a short pause after a comma and a longer one at the full stop. */
  const lines = [];
  splitSentences(line).forEach((part) => {
    const clauses = splitClauses(part);
    clauses.forEach((clause, i) => {
      const last = i === clauses.length - 1;
      lines.push({ text: clause, gap: last ? gap : clauseGap });
    });
  });
  /* Every new request retires the queue the last one left behind, so stopping
     or moving on to a new step can never be followed by an old sentence. */
  const round = ++speechRound;

  const utterFor = (part, voice) => {
    const utter = new SpeechSynthesisUtterance(part);
    utter.rate = style.rate;
    utter.pitch = style.pitch;
    utter.volume = volume;
    utter.lang = voice ? voice.lang : "en-GB";
    if (voice) utter.voice = voice;
    return utter;
  };

  /* One sentence at a time, with a real breath between them. Read as a single
     utterance the engine runs the sentences together and there is nowhere to
     breathe, which is most of what makes it sound like a machine. */
  const speakFrom = (index, voice) => {
    if (round !== speechRound) return;
    if (index >= lines.length) { done(); return; }
    const part = lines[index].text;
    const pause = lines[index].gap;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (round !== speechRound) return;
      setTimeout(() => speakFrom(index + 1, voice), pause);
    };

    const deliver = (voiceToUse, isRetry) => {
      const utter = utterFor(part, voiceToUse);
      let started = false;
      utter.onstart = () => {
        started = true;
      };
      utter.onend = finish;
      /* A voice can be listed and still refuse to speak (common on phones with
         downloaded voices). One retry with the plain default gets the words out
         before the queue moves on. */
      utter.onerror = (event) => {
        const why = (event && event.error) || "";
        if (!isRetry && !finished && (why === "synthesis-failed" || why === "voice-unavailable")) {
          try {
            s.cancel();
          } catch {
            /* nothing speaking */
          }
          setTimeout(() => {
            if (!finished && round === speechRound) deliver(null, true);
          }, 160);
          return;
        }
        finish();
      };
      try {
        s.speak(utter);
      } catch {
        finish();
      }
      /* A phone can accept the call and still stay silent. Only when speech
         never even started is this sentence sent again, plainly, so a working
         voice is never heard twice. */
      if (!isRetry) {
        /* A phone that swallowed the sentence says nothing and reports
           nothing, so this is the only way the practice finds out. It waits
           just long enough to know the engine is truly idle — every extra
           moment here is silence before the practice begins. */
        setTimeout(() => {
          if (finished || started || round !== speechRound) return;
          try {
            if (s.speaking || s.pending) return;
          } catch {
            return;
          }
          deliver(null, true);
        }, 1200);
        /* An engine that starts a sentence and never reports its end would
           leave the rest of the practice silent, so a generous reading-time
           cap moves the queue on. */
        setTimeout(() => {
          if (!finished && started) finish();
        }, Math.max(6000, Math.round(part.length * 140 / style.rate)));
      }
    };

    deliver(voice, false);
  };

  /* A phone only opens its voice for the first words of a page when they are
     handed to the engine inside the tap itself. "immediate" skips every wait
     and every cancel: the first sentence goes out in the same tick as the
     finger, and the rest follow it. */
  if (immediate) {
    speakFrom(0, chosenVoice(p));
    return true;
  }

  setTimeout(() => {
    if (round !== speechRound) return;
    /* iOS, and Chrome too, drop the next utterance when speak() follows
       cancel() in the same tick. Only cancel what is actually in flight, then
       let a beat pass before the first sentence goes out. */
    try {
      if (s.paused) s.resume();
      if (s.speaking || s.pending) s.cancel();
    } catch {
      /* nothing speaking */
    }
    setTimeout(() => speakFrom(0, chosenVoice(p)), 180);
  }, Math.max(60, delay));
  return true;
}

export function stopVoice() {
  /* Retire any sentences still waiting their turn, so silence really is
     silence. */
  speechRound += 1;
  const s = synth();
  if (!s) return;
  try {
    /* Only cancel what is actually in the engine. A cancel() with nothing to
       cancel leaves a phone in a state where it drops the very next utterance
       — and that is the one a practice speaks inside its own Start tap, so the
       opening line went missing and the practice sat silent. */
    if (s.speaking || s.pending || s.paused) s.cancel();
  } catch {
    /* nothing speaking */
  }
}

/* Some phones only speak once a tap has happened in the page, so the first
   silent utterance goes out while the person's own tap is still fresh. */
export function primeVoice() {
  const s = synth();
  if (!s || !voicePrefs().on) return;
  try {
    /* A real word at zero volume unlocks speech on a phone in a way a space
       does not. Nothing is heard. */
    const warm = new SpeechSynthesisUtterance("Breathe.");
    warm.volume = 0;
    warm.lang = "en-GB";
    s.speak(warm);
  } catch {
    /* leave it; the next tap will do */
  }
}

/* The floating player */

let els = null;

function paint() {
  if (!els) return;
  const p = prefs();
  const on = Boolean(playingScene);
  const wait = on && needsGesture;
  els.button.setAttribute("aria-pressed", String(on));
  els.button.dataset.on = String(on);
  els.button.dataset.resume = String(wait);
  els.button.setAttribute("aria-label", wait ? "Tap anywhere to bring the sound back" : "Sound room");

  /* The speaker in the header is the control people actually see, so it says
     the same thing the corner button does: amber while it waits for a tap. */
  document.querySelectorAll("[data-sound]").forEach((button) => {
    if (button === els.button) return;
    button.dataset.resume = String(wait);
    button.dataset.on = String(on);
    button.setAttribute(
      "aria-label",
      wait ? "Sound is paused — tap anywhere to bring it back" : "Sound room"
    );
    button.setAttribute("title", wait ? "Tap anywhere to bring the sound back" : "Sound room");
  });
  els.button.innerHTML = wait
    ? `<span aria-hidden="true">▶</span><span>Tap for sound</span>`
    : on
      ? `<span class="sound-wave" aria-hidden="true"><i></i><i></i><i></i></span><span>Sound</span>`
      : `<span aria-hidden="true">◌</span><span>Sound</span>`;
  els.sceneName.textContent = (SCENES.find((s) => s.id === (playingScene || p.scene)) || SCENES[0]).label;
  els.scenes.innerHTML = SCENES.map(
    (s) => `<button class="sound-scene" type="button" data-scene="${s.id}" aria-pressed="${s.id === (playingScene || p.scene)}">
      <span class="glyph" aria-hidden="true">${s.glyph}</span>
      <span><b>${s.label}</b><small>${s.note}</small></span>
    </button>`
  ).join("");
  els.scenes.querySelectorAll("[data-scene]").forEach((b) => {
    b.addEventListener("click", () => {
      playScene(b.getAttribute("data-scene"));
      paint();
    });
  });
  if (els.voices) {
    const vp = voicePrefs();
    const usable = voiceAvailable();
    els.voices.innerHTML = usable
      ? `${VOICE_STYLES.map(
          (s) =>
            `<button class="chip" type="button" data-voice="${s.id}" aria-pressed="${vp.on && vp.style === s.id}" title="${s.note}">${s.label}</button>`
        ).join("")}<button class="chip" type="button" data-voice-off aria-pressed="${!vp.on}">Silent</button>`
      : `<button class="chip" type="button" data-voice-off aria-pressed="true" disabled>Not on this device</button>`;
    if (els.voiceNote) {
      const count = usable ? systemVoices().length : 0;
      els.voiceNote.textContent = !usable
        ? "This browser has no spoken voices, so guided practices stay silent."
        : count > 1
          ? `${voiceSummary()}. Each style keeps its own voice and pace. Nothing is downloaded or sent.`
          : "This phone has one English voice, so the styles differ only in pace and pitch. More voices can be added in the phone's accessibility settings, under Spoken Content.";
    }
  }
  els.volume.value = String(Math.round((p.volume || 0.45) * 100));

  if (els.sleep) {
    els.sleep.querySelectorAll("[data-sleep-min]").forEach((b) => {
      b.setAttribute("aria-pressed", String(Number(b.getAttribute("data-sleep-min")) === sleepMinutes));
    });
  }
}

export function mountPlayer() {
  if (els || document.querySelector("[data-no-sound]")) return;
  const p = prefs();
  if (!p.enabled) return;

  const wrap = document.createElement("div");
  wrap.className = "sound";
  wrap.innerHTML = `
    <div class="sound-panel" data-panel hidden>
      <div class="sound-head">
        <p class="eyebrow" style="margin:0">Sound room</p>
        <button class="sheet-close" type="button" data-close aria-label="Close sound">✕</button>
      </div>
      <p class="sound-now">Now: <b data-scene-name>${(SCENES.find((s) => s.id === p.scene) || SCENES[0]).label}</b></p>
      <div class="sound-scenes" data-scenes></div>
      <label class="sound-vol" for="soundVolume">Volume</label>
      <input id="soundVolume" type="range" min="0" max="100" value="${Math.round((p.volume || 0.45) * 100)}" data-volume />
      <p class="sound-vol">Spoken guidance</p>
      <div class="chips sound-voices" data-voices></div>
      <p class="sound-note" data-voice-note>Reads the steps of a guided practice aloud.</p>
      <p class="sound-vol">Sleep timer</p>
      <div class="chips sound-sleep" data-sleep>
        <button class="chip" type="button" data-sleep-min="0" aria-pressed="true">Off</button>
        <button class="chip" type="button" data-sleep-min="15" aria-pressed="false">15 min</button>
        <button class="chip" type="button" data-sleep-min="30" aria-pressed="false">30 min</button>
        <button class="chip" type="button" data-sleep-min="45" aria-pressed="false">45 min</button>
      </div>
      <div class="sound-foot">
        <button class="quiet" type="button" data-stop>Stop</button>
        <button class="quiet" type="button" data-off>Turn sound off</button>
      </div>
      <p class="sound-note">Seven scenes are synthesised in this browser. Low voices is a short recording, loaded only when you pick it. Changing scenes blends rather than cuts.</p>
      <p class="sound-note">On an iPhone, the ring/silent switch on the side mutes this and the spoken guidance. If the room looks like it is playing but you hear nothing, check that switch and the volume buttons.</p>
    </div>
    <button class="sound-btn" type="button" data-toggle aria-expanded="false" aria-label="Sound room">
      <span aria-hidden="true">◌</span><span>Sound</span>
    </button>
  `;
  document.body.appendChild(wrap);

  els = {
    panel: wrap.querySelector("[data-panel]"),
    button: wrap.querySelector("[data-toggle]"),
    scenes: wrap.querySelector("[data-scenes]"),
    sceneName: wrap.querySelector("[data-scene-name]"),
    voices: wrap.querySelector("[data-voices]"),
    voiceNote: wrap.querySelector("[data-voice-note]"),
    volume: wrap.querySelector("[data-volume]"),
    sleep: wrap.querySelector("[data-sleep]"),
  };

  els.button.addEventListener("click", () => {
    openPanel(els.panel.hidden);
  });
  wrap.querySelector("[data-close]").addEventListener("click", () => {
    openPanel(false);
  });
  // A click on the dimmed area closes the room.
  wrap.addEventListener("click", (event) => {
    if (event.target === wrap) openPanel(false);
  });
  wrap.querySelector("[data-stop]").addEventListener("click", () => {
    stop();
    paint();
  });
  wrap.querySelector("[data-off]").addEventListener("click", () => {
    stopAndDisable();
    wrap.remove();
    els = null;
  });
  if (els.voices) {
    els.voices.addEventListener("click", (event) => {
      const style = event.target.closest && event.target.closest("[data-voice]");
      const mute = event.target.closest && event.target.closest("[data-voice-off]");
      if (style) setVoiceStyle(style.getAttribute("data-voice"));
      else if (mute) setVoiceOn(!voicePrefs().on);
      else return;
      paint();
    });
  }
  els.volume.addEventListener("input", () => {
    setVolume(Number(els.volume.value) / 100);
    if (!playingScene) playScene(prefs().scene);
  });
  els.sleep.querySelectorAll("[data-sleep-min]").forEach((b) => {
    b.addEventListener("click", () => {
      setSleep(Number(b.getAttribute("data-sleep-min")));
      if (!playingScene && Number(b.getAttribute("data-sleep-min"))) playScene(prefs().scene);
    });
  });

  paint();
  resumeIfPlaying();
}

/* The header owns the way in, so the room can be opened from anywhere.
   `enableSound` brings the room back after someone has turned it off. */
export function openPanel(open = true) {
  if (!els) return false;
  if (open) paint();
  els.panel.hidden = !open;
  els.button.setAttribute("aria-expanded", String(open));
  const wrap = els.panel.closest(".sound");
  if (wrap) wrap.dataset.open = String(open);
  return open;
}

export function panelOpen() {
  return Boolean(els && !els.panel.hidden);
}

export function enableSound() {
  const next = { ...prefs(), enabled: true };
  try {
    localStorage.setItem(PKEY, JSON.stringify(next));
  } catch {
    /* preference is not worth breaking a page over */
  }
  mountPlayer();
  return true;
}

/* The smallest sound in the app: a fingertip, not a bell. It sits well under
   the practice chime, follows the sound room's volume, and stays silent when
   sound is off or the volume is all the way down. */
let lastTick = 0;
export function tapTone() {
  const p = prefs();
  if (!p.enabled) return null;
  const level = Number.isFinite(Number(p.volume)) ? Number(p.volume) : 0.45;
  if (level <= 0) return null;
  const stamp = Date.now();
  if (stamp - lastTick < 90) return null;
  lastTick = stamp;
  const c = audio();
  if (!c) return null;
  if (c.state === "suspended") {
    c.resume().catch(() => {
      /* the next tap is still a gesture */
    });
  }
  const bus = c.createGain();
  bus.gain.value = 0.35 + level * 0.55;
  bus.connect(comp || c.destination);
  const now = c.currentTime;

  [
    [1174.66, 0],
    [1760, 0.012],
  ].forEach(([freq, offset]) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const at = now + offset;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(offset ? 0.026 : 0.045, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
    osc.connect(gain).connect(bus);
    osc.start(at);
    osc.stop(at + 0.2);
  });

  setTimeout(() => {
    try {
      bus.disconnect();
    } catch {
      /* already gone */
    }
  }, 400);
  return true;
}

/* A soft bell for the end of a practice. Its own path to the compressor, so a
   turned-down sound room never hides it and it never disturbs a scene. */
export function chime() {
  const c = audio();
  if (!c) return null;
  const bus = c.createGain();
  bus.gain.value = 0.9;
  bus.connect(comp || c.destination);
  const now = c.currentTime;

  [440, 880, 1318.5].forEach((freq, i) => {
    const car = c.createOscillator();
    const mod = c.createOscillator();
    const modGain = c.createGain();
    const g = c.createGain();
    car.type = "sine";
    car.frequency.value = freq;
    mod.type = "sine";
    mod.frequency.value = freq * 3.01;
    modGain.gain.value = freq * 0.28;
    mod.connect(modGain).connect(car.frequency);
    car.connect(g).connect(bus);
    const at = now + i * 0.04;
    const peak = 0.075 / (1 + i * 0.8);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 2.2 + i * 0.4);
    car.start(at);
    mod.start(at);
    car.stop(at + 3);
    mod.stop(at + 3);
  });

  setTimeout(() => {
    try {
      bus.disconnect();
    } catch {
      /* already gone */
    }
  }, 4000);
  return true;
}
