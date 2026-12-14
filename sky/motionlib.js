/* The motion library.

   Ten drawings that move, all on one engine, so a practice can borrow a visual
   the way it borrows a sentence. Before this, each page invented its own
   animation: an orb that scaled, a painted card that drifted, ink that appeared.
   They did not share timing, colour, or a way to stop.

   Here every scene is a function of a small shared state:

     p    progress through the exercise (0 → 1), eased rather than snapped
     lvl  the breath or intensity level the exercise is asking for (0 → 1)
     t    clock in seconds, advanced only while the scene is on screen
     i    intensity, so a quiet page can ask for a fainter drawing

   Nothing is drawn with a picture. No scene reads the network, and no scene
   runs when it is off screen, when the tab is hidden, or when the app's own
   motion switch is set to reduced — in that last case it draws once, at a
   chosen moment, and stays still.

   The ten:

     bloom         a luminous centre that swells and releases soft waves
     constellation a network of points that lights up as you go
     clouds        layered atmospheric light, drifting slowly
     pathway       a golden line that forms as progress is made
     wave          a breathing wave, driven by the exercise's own level
     infinity      two lights travelling one endless path
     orbits        spheres circling a centre, each at its own pace
     ribbons       fluid bands of light crossing the frame
     cosmicpath    a long path of stars lighting one by one
     rings         concentric rings, with the current one lit

   Colour comes from the stylesheet's own tokens, so a scene belongs to the page
   it sits on rather than carrying its own palette. */

const CAPTIONS = {
  release: "A held burden breaks into light and drifts away, leaving open space.",
  bloom: "A warm centre of light swells and releases slow rings.",
  constellation: "A constellation of points joins up, one path at a time.",
  clouds: "Layers of soft light drift across a dark sky.",
  pathway: "A golden line draws itself from where you are to where you are going.",
  wave: "A wide wave rises and settles in time with the breath.",
  infinity: "Two points of light travel one endless looping path together.",
  orbits: "Soft spheres circle a quiet centre at different speeds.",
  ribbons: "Slow ribbons of light cross the frame and fold away.",
  cosmicpath: "A path of small stars lights up one after another toward one bright star.",
  rings: "Concentric rings expand outward, one of them brighter than the rest.",
};

const DEFAULTS = {
  release: "violet",
  bloom: "amber",
  constellation: "violet",
  clouds: "azure",
  pathway: "amber",
  wave: "teal",
  infinity: "violet",
  orbits: "teal",
  ribbons: "violet",
  cosmicpath: "amber",
  rings: "amber",
};

export const SCENES = Object.keys(CAPTIONS);

/* ---------------- colour ---------------- */

const hexRgb = (hex, fallback) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

let palette = null;
function readPalette() {
  if (palette) return palette;
  const css = getComputedStyle(document.documentElement);
  const get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  palette = {
    amber: hexRgb(get("--amber", "#ffc877"), [1, 0.78, 0.47]),
    teal: hexRgb(get("--teal", "#6ee0d8"), [0.43, 0.88, 0.85]),
    violet: hexRgb(get("--violet", "#cbb4ff"), [0.8, 0.71, 1]),
    azure: hexRgb(get("--azure", "#9fc6ff"), [0.62, 0.78, 1]),
    ink: hexRgb("#fbf8f1", [0.98, 0.97, 0.95]),
  };
  return palette;
}

const tint = (c, a) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;

/* ---------------- small maths ---------------- */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const TAU = Math.PI * 2;

/* Deterministic scatter: the same drawing every visit, so a constellation is a
   place rather than a new random sky each time. */
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const glow = (ctx, x, y, r, c, a) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, tint(c, a));
  g.addColorStop(0.45, tint(c, a * 0.35));
  g.addColorStop(1, tint(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

/* ---------------- the scenes ----------------
   Every one draws inside the canvas's own CSS-pixel box and leaves the
   background alone: the page's sky is already there. */


/* Full-frame compositions for the core Reset. Release shows a held cluster
   loosening into individual lights; Shift gives the breath a spacious chamber. */
function drawReleaseFragments(ctx, w, h, s) {
  const C = readPalette();
  const cx = w * 0.5, cy = h * 0.5, unit = Math.min(w, h);
  const progress = clamp(s.p, 0, 1);
  const spread = 0.28 + progress * 0.34;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, cx, cy, unit * 0.42, C.violet, 0.22 * s.i);
  /* A broad uncoiling spiral gives the release a clear direction: held close,
     then opening outward. Three coloured filaments add depth without clutter. */
  for (let strand = 0; strand < 3; strand += 1) {
    const radius = unit * (0.18 + strand * 0.045);
    const startX = cx - radius * 0.82;
    const startY = cy + radius * 0.18;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(cx - radius * 1.12, cy - radius * 0.9,
      cx + radius * 1.14, cy - radius * 0.98,
      cx + radius * 0.84, cy + radius * 0.18);
    ctx.bezierCurveTo(cx + radius * 0.54, cy + radius * 0.92,
      cx - radius * 0.6, cy + radius * 0.72,
      cx - radius * 0.3, cy + radius * 0.08);
    ctx.strokeStyle = tint(strand === 1 ? C.teal : C.amber,
      (0.38 - strand * 0.07) * s.i * (1 - progress * 0.22));
    ctx.lineWidth = Math.max(1.4, unit * (0.012 - strand * 0.002));
    ctx.shadowColor = tint(strand === 1 ? C.teal : C.amber, 0.65);
    ctx.shadowBlur = unit * 0.045;
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * TAU + s.t * 0.045;
    const drift = 0.72 + 0.28 * Math.sin(s.t * 0.32 + i * 1.7);
    const x = cx + Math.cos(angle) * unit * spread * drift;
    const y = cy + Math.sin(angle) * unit * spread * 0.56 * drift;
    const size = unit * (0.018 + (i % 3) * 0.007);
    const color = i % 3 === 0 ? C.amber : i % 3 === 1 ? C.violet : C.teal;
    const alpha = (0.68 - progress * 0.22) * s.i;
    const tailX = cx + Math.cos(angle - 0.22) * unit * spread * 0.48;
    const tailY = cy + Math.sin(angle - 0.22) * unit * spread * 0.28;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.quadraticCurveTo(cx + Math.cos(angle) * unit * 0.12,
      cy + Math.sin(angle) * unit * 0.08, x, y);
    ctx.strokeStyle = tint(color, alpha * 0.5);
    ctx.lineWidth = Math.max(1.5, unit * 0.012);
    ctx.shadowColor = tint(color, 0.7);
    ctx.shadowBlur = unit * 0.055;
    ctx.stroke();
    glow(ctx, x, y, size * 3.2, color, alpha * 0.6);
    ctx.fillStyle = tint(C.ink, alpha * 0.92);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  for (let ring = 0; ring < 3; ring += 1) {
    const radius = unit * (0.12 + ring * 0.105 + (Math.sin(s.t * 0.55 + ring) + 1) * 0.018);
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 1.34, radius * 0.64, -0.12 + ring * 0.1, 0, TAU);
    ctx.strokeStyle = tint(ring === 1 ? C.teal : C.violet, (0.28 - ring * 0.045) * s.i);
    ctx.lineWidth = Math.max(1.2, unit * 0.006);
    ctx.stroke();
  }
  glow(ctx, cx, cy, unit * 0.105, C.amber, 0.46 * s.i * (1 - progress * 0.25));
  ctx.fillStyle = tint(C.ink, 0.9 * s.i);
  ctx.beginPath();
  ctx.arc(cx, cy, unit * 0.025, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawBreathChamber(ctx, w, h, s) {
  const C = readPalette();
  const cx = w * 0.5, cy = h * 0.5, unit = Math.min(w, h);
  const inhale = 0.5 + 0.5 * Math.sin(s.t * 0.72);
  const radius = unit * (0.17 + inhale * 0.12 + s.lvl * 0.035);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, cx, cy, radius * 2.6, C.teal, 0.2 * s.i);
  glow(ctx, cx, cy, radius * 1.55, C.violet, 0.18 * s.i);
  for (let i = 0; i < 5; i += 1) {
    const r = radius * (0.58 + i * 0.34);
    const phase = s.t * 0.48 - i * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.48, r * 0.72, Math.sin(phase) * 0.08, 0, TAU);
    ctx.strokeStyle = tint(i % 2 ? C.teal : C.azure, (0.38 - i * 0.045) * s.i);
    ctx.lineWidth = Math.max(1.3, unit * (0.009 - i * 0.0007));
    ctx.shadowColor = tint(C.teal, 0.5);
    ctx.shadowBlur = unit * 0.035;
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  for (let band = 0; band < 3; band += 1) {
    const y = cy + (band - 1) * unit * 0.2;
    const amp = unit * (0.025 + inhale * 0.025);
    ctx.beginPath();
    for (let x = -unit * 0.5; x <= unit * 0.5; x += 4) {
      const yy = y + Math.sin(x / unit * 5 + s.t * 0.58 + band * 0.8) * amp;
      if (x === -unit * 0.5) ctx.moveTo(cx + x, yy);
      else ctx.lineTo(cx + x, yy);
    }
    ctx.strokeStyle = tint(band === 1 ? C.amber : C.teal, (0.28 - band * 0.035) * s.i);
    ctx.lineWidth = Math.max(1.2, unit * 0.007);
    ctx.stroke();
  }
  glow(ctx, cx, cy, radius * 0.9, C.amber, 0.34 * s.i);
  ctx.fillStyle = tint(C.ink, 0.86 * s.i);
  ctx.beginPath();
  ctx.arc(cx, cy, unit * 0.022, 0, TAU);
  ctx.fill();
  ctx.restore();
}

const DRAW = {
  release(ctx, w, h, s) { drawReleaseFragments(ctx, w, h, s); },

  bloom(ctx, w, h, s) {
    const C = readPalette();
    const cx = w / 2;
    const cy = h * 0.54;
    const base = Math.min(w, h) * 0.16;
    const swell = 0.78 + 0.22 * Math.sin(s.t * 0.45);
    const R = base * swell * (0.55 + 0.45 * s.p);

    ctx.globalCompositeOperation = "lighter";
    glow(ctx, cx, cy, R * 2.4, C.amber, 0.2 * s.i);
    glow(ctx, cx, cy, R * 1.15, C.ink, 0.16 * s.i);

    for (let k = 0; k < 4; k += 1) {
      const ph = (s.t * 0.11 + k / 4) % 1;
      const r = R * (0.9 + ph * 2.3);
      ctx.strokeStyle = tint(k % 2 ? C.teal : C.amber, (1 - ph) * 0.34 * s.i);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();
    }

    for (let k = 0; k < 14; k += 1) {
      const a = k * 2.399 + s.t * 0.08;
      const rr = R * (1.5 + 0.9 * hash(k));
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr * 0.82;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.t * 0.9 + k));
      ctx.fillStyle = tint(C.ink, 0.5 * tw * s.i);
      ctx.beginPath();
      ctx.arc(x, y, 1.3 + hash(k + 9) * 1.2, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  },

  constellation(ctx, w, h, s) {
    const C = readPalette();
    const N = 26;
    const pts = [];
    for (let k = 0; k < N; k += 1) {
      pts.push({
        x: (0.08 + 0.84 * hash(k + 1)) * w,
        y: (0.1 + 0.8 * hash(k + 41)) * h,
        r: 1.3 + hash(k + 77) * 1.8,
      });
    }
    const lit = s.p * N;

    ctx.globalCompositeOperation = "lighter";
    for (let a = 0; a < N; a += 1) {
      if (a > lit) break;
      for (let b = a + 1; b < N; b += 1) {
        if (b > lit) break;
        const dx = pts[a].x - pts[b].x;
        const dy = pts[a].y - pts[b].y;
        const d = Math.hypot(dx, dy);
        if (d > Math.min(w, h) * 0.3) continue;
        const alpha = (1 - d / (Math.min(w, h) * 0.3)) * 0.4 * s.i;
        ctx.strokeStyle = tint(C.violet, alpha);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      }
    }
    for (let k = 0; k < N; k += 1) {
      const on = k <= lit;
      const tw = on ? 0.55 + 0.45 * Math.sin(s.t * 0.8 + k * 1.7) : 0.12;
      const p = pts[k];
      if (on) glow(ctx, p.x, p.y, p.r * 8, C.azure, 0.16 * s.i);
      ctx.fillStyle = tint(on ? C.ink : C.violet, (on ? 0.85 : 0.25) * tw * s.i + 0.1);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  },

  clouds(ctx, w, h, s) {
    const C = readPalette();
    const span = Math.max(w, h);
    ctx.globalCompositeOperation = "lighter";
    const layers = [
      { y: 0.3, r: 0.5, sp: 0.014, c: C.azure, a: 0.1 },
      { y: 0.5, r: 0.62, sp: 0.009, c: C.violet, a: 0.085 },
      { y: 0.68, r: 0.48, sp: 0.02, c: C.teal, a: 0.07 },
      { y: 0.4, r: 0.36, sp: 0.03, c: C.amber, a: 0.05 },
    ];
    layers.forEach((L, k) => {
      const drift = ((s.t * L.sp + k * 0.27) % 1.4) - 0.2;
      const x = drift * w * 1.2;
      const y = h * L.y + Math.sin(s.t * 0.16 + k) * h * 0.03;
      glow(ctx, x, y, span * L.r, L.c, L.a * s.i);
      glow(ctx, w - x * 0.8, h * (1 - L.y) * 0.7, span * L.r * 0.7, L.c, L.a * 0.6 * s.i);
    });
    for (let k = 0; k < 22; k += 1) {
      const x = hash(k + 3) * w;
      const y = hash(k + 90) * h * 0.7;
      const tw = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(s.t * 0.6 + k));
      ctx.fillStyle = tint(C.ink, 0.28 * tw * s.i);
      ctx.fillRect(x, y, 1.1, 1.1);
    }
    ctx.globalCompositeOperation = "source-over";
  },

  pathway(ctx, w, h, s) {
    const C = readPalette();
    const x0 = w * 0.12;
    const y0 = h * 0.86;
    const x1 = w * 0.88;
    const y1 = h * 0.14;
    const bend = h * 0.28;
    const at = (u) => {
      const mu = 1 - u;
      return {
        x: mu * mu * mu * x0 + 3 * mu * mu * u * (x0 + w * 0.2) + 3 * mu * u * u * (x1 - w * 0.16) + u * u * u * x1,
        y: mu * mu * mu * y0 + 3 * mu * mu * u * (y0 - bend) + 3 * mu * u * u * (y1 + bend * 0.6) + u * u * u * y1,
      };
    };

    ctx.strokeStyle = tint(C.amber, 0.1 * s.i);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k <= 40; k += 1) {
      const p = at(k / 40);
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    ctx.globalCompositeOperation = "lighter";
    const steps = 56;
    for (let k = 0; k <= steps * s.p; k += 1) {
      const u = k / steps;
      const p = at(u);
      const fade = 0.18 + 0.6 * u;
      ctx.fillStyle = tint(C.amber, fade * s.i);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.4 + u * 1.3, 0, TAU);
      ctx.fill();
    }
    if (s.p > 0.02) {
      const head = at(s.p);
      glow(ctx, head.x, head.y, Math.min(w, h) * 0.1, C.amber, 0.35 * s.i);
      glow(ctx, head.x, head.y, Math.min(w, h) * 0.035, C.ink, 0.5 * s.i);
    }
    const end = at(1);
    glow(ctx, end.x, end.y, Math.min(w, h) * 0.12 * s.p, C.ink, 0.4 * s.p * s.i);
    ctx.globalCompositeOperation = "source-over";
  },

  wave(ctx, w, h, s) { drawBreathChamber(ctx, w, h, s); },

  infinity(ctx, w, h, s) {
    const C = readPalette();
    const cx = w / 2;
    const cy = h * 0.52;
    const a = Math.min(w * 0.33, h * 0.9);
    const b = a * 0.55;
    const at = (u) => ({
      x: cx + a * Math.cos(u),
      y: cy + b * Math.sin(u) * Math.cos(u),
    });

    ctx.strokeStyle = tint(C.violet, 0.16 * s.i);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let k = 0; k <= 90; k += 1) {
      const p = at((k / 90) * TAU);
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    ctx.globalCompositeOperation = "lighter";
    const base = s.t * 0.5;
    for (let n = 0; n < 2; n += 1) {
      const u = base + n * Math.PI;
      const p = at(u);
      for (let trail = 0; trail < 7; trail += 1) {
        const q = at(u - trail * 0.06);
        ctx.fillStyle = tint(n ? C.teal : C.violet, 0.24 * (1 - trail / 7) * s.i);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.8 - trail * 0.3, 0, TAU);
        ctx.fill();
      }
      glow(ctx, p.x, p.y, Math.min(w, h) * 0.11, n ? C.teal : C.violet, 0.4 * s.i);
      ctx.fillStyle = tint(C.ink, 0.8 * s.i);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  },

  orbits(ctx, w, h, s) {
    const C = readPalette();
    const cx = w / 2;
    const cy = h * 0.52;
    const unit = Math.min(w, h);

    ctx.globalCompositeOperation = "lighter";
    glow(ctx, cx, cy, unit * 0.16, C.amber, 0.3 * s.i);
    ctx.fillStyle = tint(C.ink, 0.7 * s.i);
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, TAU);
    ctx.fill();

    for (let k = 0; k < 5; k += 1) {
      const rx = unit * (0.14 + k * 0.075);
      const ry = rx * (0.5 + (k % 2) * 0.18);
      const tilt = -0.22 + k * 0.11;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = tint(C.teal, 0.1 * s.i);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      ctx.stroke();

      const speed = 0.34 - k * 0.045;
      const ang = s.t * speed * (k % 2 ? 1 : -1) + k * 1.9;
      const x = Math.cos(ang) * rx;
      const y = Math.sin(ang) * ry;
      const col = k % 3 === 0 ? C.amber : k % 3 === 1 ? C.violet : C.teal;
      glow(ctx, x, y, unit * 0.075, col, 0.34 * s.i);
      ctx.fillStyle = tint(C.ink, 0.75 * s.i);
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";
  },

  ribbons(ctx, w, h, s) {
    const C = readPalette();
    const cols = [C.violet, C.azure, C.teal, C.amber];
    ctx.globalCompositeOperation = "lighter";
    cols.forEach((col, k) => {
      const yBase = h * (0.28 + k * 0.15);
      const amp = h * (0.05 + k * 0.012);
      const thick = h * 0.075;
      const grad = ctx.createLinearGradient(0, yBase - thick, 0, yBase + thick);
      grad.addColorStop(0, tint(col, 0));
      grad.addColorStop(0.5, tint(col, (0.16 - k * 0.02) * s.i));
      grad.addColorStop(1, tint(col, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      const edge = (dy) => {
        for (let x = 0; x <= w; x += 6) {
          const y =
            yBase +
            dy +
            Math.sin((x / Math.max(w, 1)) * TAU * 1.15 + s.t * 0.32 + k * 1.4) * amp +
            Math.sin((x / Math.max(w, 1)) * TAU * 0.6 - s.t * 0.19 + k) * amp * 0.5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };
      edge(-thick);
      for (let x = w; x >= 0; x -= 6) {
        const y =
          yBase +
          thick +
          Math.sin((x / Math.max(w, 1)) * TAU * 1.15 + s.t * 0.32 + k * 1.4) * amp +
          Math.sin((x / Math.max(w, 1)) * TAU * 0.6 - s.t * 0.19 + k) * amp * 0.5;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
  },

  cosmicpath(ctx, w, h, s) {
    const C = readPalette();
    const cx = w / 2;
    const N = 26;
    const at = (u) => ({
      x: cx + Math.sin(u * Math.PI * 1.6 - 0.4) * w * 0.16 * (1 - u),
      y: h * 0.9 - u * h * 0.74,
    });

    ctx.strokeStyle = tint(C.amber, 0.09 * s.i);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k <= 40; k += 1) {
      const p = at(k / 40);
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    ctx.globalCompositeOperation = "lighter";
    const upTo = Math.round(s.p * N);
    for (let k = 0; k <= upTo; k += 1) {
      const p = at(k / N);
      const tw = 0.6 + 0.4 * Math.sin(s.t * 1.1 + k * 1.3);
      ctx.fillStyle = tint(C.amber, 0.55 * tw * s.i);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.5, 0, TAU);
      ctx.fill();
    }
    for (let k = 0; k < 18; k += 1) {
      const x = (0.08 + 0.84 * hash(k + 12)) * w;
      const y = (0.06 + 0.5 * hash(k + 55)) * h;
      const tw = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(s.t * 0.7 + k * 2.1));
      ctx.fillStyle = tint(C.ink, 0.3 * tw * s.i);
      ctx.fillRect(x, y, 1.2, 1.2);
    }
    const top = at(1);
    glow(ctx, top.x, top.y, Math.min(w, h) * (0.06 + 0.14 * s.p), C.amber, (0.16 + 0.4 * s.p) * s.i);
    ctx.globalCompositeOperation = "source-over";
  },

  rings(ctx, w, h, s) {
    const C = readPalette();
    const cx = w / 2;
    const cy = h * 0.54;
    const unit = Math.min(w, h);
    const active = clamp(Math.round(s.lvl * 5), 0, 5);

    ctx.globalCompositeOperation = "lighter";
    glow(ctx, cx, cy, unit * 0.14, C.amber, (0.16 + 0.12 * s.lvl) * s.i);

    for (let k = 0; k < 6; k += 1) {
      const ph = (s.t * 0.075 + k / 6) % 1;
      const r = unit * (0.05 + ph * 0.4);
      const on = k === active;
      ctx.strokeStyle = tint(on ? C.amber : C.teal, (1 - ph) * (on ? 0.55 : 0.22) * s.i);
      ctx.lineWidth = on ? 2 : 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();
    }

    /* The five counting positions, so a grounding exercise can see how far the
       count has come without reading the digits. */
    for (let k = 0; k < 5; k += 1) {
      const a = -Math.PI / 2 + (k / 5) * TAU;
      const r = unit * 0.42;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const done = k < Math.ceil(s.p * 5);
      ctx.fillStyle = tint(done ? C.amber : C.violet, done ? 0.75 * s.i : 0.18 * s.i);
      ctx.beginPath();
      ctx.arc(x, y, done ? 3 : 2, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  },
};

/* ---------------- the engine ----------------
   One requestAnimationFrame for the page, not one per drawing, and only while
   at least one drawing is on screen and moving. */

const live = new Set();
let frame = 0;
let lastTs = 0;

const wantsMotion = () => document.documentElement.dataset.motion !== "reduced";

function loop(ts) {
  frame = 0;
  if (document.hidden) {
    lastTs = 0;
    return;
  }
  if (!wantsMotion()) {
    live.forEach((sc) => sc.paint());
    return;
  }
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  if (ts - (loop.painted || 0) < 32) {
    frame = requestAnimationFrame(loop);
    return;
  }
  loop.painted = ts;

  let moving = false;
  live.forEach((sc) => {
    if (!sc.visible || sc.paused) return;
    moving = true;
    sc.t += dt * sc.speed;
    sc.p += (sc.pTarget - sc.p) * Math.min(1, dt * 3);
    sc.lvl += (sc.lvlTarget - sc.lvl) * Math.min(1, dt * 2.2);
    sc.paint();
  });
  if (moving) frame = requestAnimationFrame(loop);
  else lastTs = 0;
}

function wake() {
  if (document.hidden || frame) return;
  frame = requestAnimationFrame(loop);
}

/* One listener for the whole page: stop the shared frame loop while hidden. */
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTs = 0;
      return;
    }
    lastTs = 0;
    wake();
  });
}

/* Reduce-motion can be switched inside the app at any time; when it is, every
   scene freezes on a frame that still shows the idea. */
if (typeof MutationObserver !== "undefined") {
  new MutationObserver(() => {
    const still = !wantsMotion();
    live.forEach((sc) => {
      if (still) sc.paint();
    });
    if (!still) {
      lastTs = 0;
      wake();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
}

/* ---------------- mounting ---------------- */

export function mountScene(host, kind, options = {}) {
  if (!host || !DRAW[kind]) return null;
  host.classList.add("motion-frame");
  host.innerHTML = "";

  const label = options.caption || CAPTIONS[kind];
  const art = document.createElement("div");
  art.className = "motion-art";
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", `${label} Animated illustration; nothing here is required to use the practice.`);

  const canvas = document.createElement("canvas");
  canvas.className = "motion-canvas";
  canvas.setAttribute("aria-hidden", "true");
  art.appendChild(canvas);
  host.appendChild(art);

  const ctx = canvas.getContext("2d");
  const sc = {
    kind,
    t: options.t0 !== undefined ? options.t0 : 8,
    p: 0,
    pTarget: 0,
    lvl: 0,
    lvlTarget: 0,
    i: options.intensity === undefined ? 1 : clamp(options.intensity, 0, 1),
    speed: options.speed || 1,
    visible: true,
    paused: false,
    dpr: 1,
    w: 1,
    h: 1,
    paint() {
      if (!ctx || this.w < 2 || this.h < 2) return;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      DRAW[this.kind](ctx, this.w, this.h, this);
    },
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w === sc.w && h === sc.h && dpr === sc.dpr) return;
    sc.w = w;
    sc.h = h;
    sc.dpr = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    sc.paint();
  };

  let ro = null;
  let fallbackResize = false;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(resize);
    ro.observe(canvas);
  } else {
    window.addEventListener("resize", resize);
    fallbackResize = true;
  }

  /* Off screen means stopped. A page can hold a dozen drawings and only the
     one being looked at costs anything. */
  let io = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        sc.visible = e.isIntersecting;
        if (sc.visible) wake();
      });
    }, { rootMargin: "80px" });
    io.observe(canvas);
  }

  if (options.controls !== false) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "motion-toggle";
    const setLabel = () => {
      btn.textContent = sc.paused ? "Play visual" : "Pause visual";
      btn.setAttribute("aria-pressed", String(sc.paused));
    };
    setLabel();
    btn.addEventListener("click", () => {
      sc.paused = !sc.paused;
      setLabel();
      if (!sc.paused) wake();
    });
    host.appendChild(btn);
  }

  live.add(sc);
  let destroyed = false;
  requestAnimationFrame(() => {
    if (destroyed) return;
    resize();
    sc.paint();
    wake();
  });

  return {
    el: host,
    canvas,
    setProgress(value) {
      sc.pTarget = clamp(Number(value) || 0, 0, 1);
      if (!sc.visible || !wantsMotion()) {
        sc.p = sc.pTarget;
        sc.paint();
      } else wake();
    },
    setLevel(value) {
      sc.lvlTarget = clamp(Number(value) || 0, 0, 1);
      if (!sc.visible || !wantsMotion()) {
        sc.lvl = sc.lvlTarget;
        sc.paint();
      } else wake();
    },
    setIntensity(value) {
      sc.i = clamp(Number(value) || 0, 0, 1);
      sc.paint();
    },
    pause() {
      sc.paused = true;
    },
    resume() {
      sc.paused = false;
      wake();
    },
    destroy() {
      destroyed = true;
      live.delete(sc);
      ro?.disconnect();
      io?.disconnect();
      if (fallbackResize) window.removeEventListener("resize", resize);
      host.innerHTML = "";
      host.classList.remove("motion-frame");
    },
  };
}

/* Mount every `<div data-motion-scene="…">` on the page. The host says what it
   wants; nothing else has to know the library exists. */
export function mountScenes(root = document) {
  const made = [];
  root.querySelectorAll("[data-motion-scene]").forEach((host) => {
    /* The chrome mounts scenes before a page's own script runs, so a page that
       wants to drive one asks for the controller already attached here rather
       than mounting a second canvas. */
    if (host.dataset.motionMounted) {
      if (host._motionScene) made.push(host._motionScene);
      return;
    }
    const kind = host.dataset.motionScene;
    if (!DRAW[kind]) return;
    const scene = mountScene(host, kind, {
      caption: host.dataset.motionCaption || undefined,
      intensity: host.dataset.motionIntensity ? Number(host.dataset.motionIntensity) / 100 : undefined,
      controls: host.dataset.motionControls !== "off",
    });
    if (!scene) return;
    host.dataset.motionMounted = "1";
    host._motionScene = scene;
    const start = Number(host.dataset.motionProgress || 0);
    if (start) scene.setProgress(start / 100);
    made.push(scene);
  });
  return made;
}
