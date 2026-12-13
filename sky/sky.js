/* The sky behind a practice.

   Each practice card used to hold a small labelled diagram: boxes, arrows and
   three or four words crammed into a 120-unit circle. At the size of the card
   it read as a knot, not as an idea. This is the new direction: no diagram and
   no words inside the frame — one piece of luminous art, the same visual
   language as the motion library, that shows the shape of the practice and
   changes as the practice moves from step to step.

   Every motif is a function of u, the share of the practice that has gone by
   (0 at the first step, 1 at the last):

     bloom        a warm centre that gathers and opens
     dome         a low belly of light that lifts and settles
     embrace      two arms of light that close around a warm centre
     pulse        a small signal that travels out and is received
     canopy       an arch of light held over one steady lamp
     vessel       a soft bowl that holds a light that rises out of it
     rings        light that moves outward, one ring at a time
     wave         a breath that rises and widens
     ribbons      bands of aurora that part and let light through
     outbreath    one long thread of light that reaches further out
     dial         a ring that closes around one calm centre
     unload       a cluster of lights that comes down and rests
     unwind       a tight coil that opens into a wide curve
     sighfall     a small lift, then a long fall with soft rings
     orbits       spheres in orbit around one quiet centre
     infinity     two lights on one endless path, close then wide
     constellation stars that join up into a shape
     pathway      a line that draws itself toward where you are going
     cosmicpath   small stars lighting one by one toward one bright star
     clouds       layers of nebula that thin and clear
     scanline     a bright band that travels down a still body
     threshold    two upright edges of light, one light crossing between
     stillpoint   a churn of light turning around one still centre
     clearing     heavy bands of cloud, thinning rain, a widening break

   Nothing here reads the network, nothing carries text, and nothing is
   required to use the practice: the words of each step sit under the card. */

const f = (n) => Math.round(n * 10) / 10;

const seed = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* The sky's own stars: always in the same places, so a practice is a place and
   not a new sky each visit. */
const stars = (count = 16, dim = 1) =>
  Array.from({ length: count }, (_, i) => {
    const x = 6 + seed(i + 3) * 108;
    const y = 6 + seed(i + 41) * 108;
    const r = 0.5 + seed(i + 77) * 1.2;
    const a = (0.28 + seed(i + 9) * 0.6) * dim;
    return `<circle class="sk-star" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(a)}"/>`;
  }).join("");

const glow = (x, y, r, col, o) =>
  `<circle class="sk-glow ${col}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(o)}"/>`;

const sphere = (x, y, r = 2.6) =>
  `<circle class="sk-sphere" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;

const ring = (r, col, o, w = 1.6) =>
  `<circle class="sk-halo ${col}" cx="60" cy="58" r="${f(r)}" stroke-width="${w}" opacity="${f(o)}"/>`;

const SKY_ART = {
  /* A warm centre that gathers, then opens into rings. */
  bloom(u) {
    const r = 7 + 11 * u;
    return `${stars(12, 0.7)}
      ${glow(60, 58, r * 2.7, "sk-amber", 0.3 + 0.4 * u)}
      ${ring(r + 9, "sk-amber", 0.55 - 0.15 * u, 2)}
      ${ring(r + 21, "sk-violet", 0.34)}
      ${ring(r + 33, "sk-teal", 0.2)}
      <circle class="sk-core" cx="60" cy="58" r="${f(3.5 + 5 * u)}"/>`;
  },

  /* A low belly of light that lifts and settles: the floor of the breath is a
     flat amber curve, and the top of it rises with every step. */
  dome(u) {
    const top = 84 - (8 + 26 * u);
    const d = `M14 88 C32 ${f(top)} 88 ${f(top)} 106 88`;
    const apex = 88 - (88 - top) * 0.75;
    return `${stars(10, 0.42)}
      <ellipse class="sk-glow sk-violet" cx="60" cy="90" rx="42" ry="7" opacity="0.3"/>
      <path class="sk-band sk-cyan" d="M22 88 C38 ${f(top + 8)} 82 ${f(top + 8)} 98 88" opacity="${f(0.32 + 0.22 * u)}"/>
      <path class="sk-band sk-amber" d="${d}" opacity="${f(0.5 + 0.3 * u)}"/>
      <path class="sk-line sk-amber" d="${d}" stroke-width="1.9" opacity="1"/>
      ${glow(60, apex, 18 + 12 * u, "sk-amber", 0.5 + 0.34 * u)}
      ${sphere(60, f(apex), 3 + 2 * u)}
      <path class="sk-line sk-cyan" d="M14 88 H106" opacity="0.34"/>`;
  },

  /* Two arms of light that curl around one warm centre, closer with every
     step: the shape of a hold. */
  embrace(u) {
    const g = 26 - 8 * u;
    const armL = `M${f(60 - g - 12)} 92 C${f(60 - g - 26)} 66 ${f(60 - g - 24)} 34 ${f(60 - g + 2)} 22`;
    const armR = `M${f(60 + g + 12)} 92 C${f(60 + g + 26)} 66 ${f(60 + g + 24)} 34 ${f(60 + g - 2)} 22`;
    return `${stars(9, 0.4)}
      <path class="sk-band sk-magenta" d="${armL}" opacity="${f(0.46 + 0.22 * u)}"/>
      <path class="sk-band sk-magenta" d="${armR}" opacity="${f(0.46 + 0.22 * u)}"/>
      <path class="sk-line sk-magenta" d="${armL}" stroke-width="1.8" opacity="1"/>
      <path class="sk-line sk-magenta" d="${armR}" stroke-width="1.8" opacity="1"/>
      ${sphere(60 - g + 2, 22, 2.6)}${sphere(60 + g - 2, 22, 2.6)}
      ${glow(60, 58, 19 + 13 * u, "sk-amber", 0.44 + 0.32 * u)}
      <circle class="sk-core" cx="60" cy="58" r="${f(4.4 + 3.8 * u)}"/>`;
  },

  /* One small place sends a signal: rings travel from it across the dark, and a
     soft receiver at the far end answers, brighter with every step. */
  pulse(u) {
    const sx = 36;
    const sy = 74;
    const rings = [0, 0.25, 0.5, 0.75]
      .map((k) => {
        const ph = (u * 1.6 + k) % 1;
        const r = 7 + ph * 40;
        return `<circle class="sk-halo sk-teal" cx="${sx}" cy="${sy}" r="${f(r)}" stroke-width="2" opacity="${f((1 - ph) * 0.78)}"/>`;
      })
      .join("");
    const pts = [[52, 66], [66, 54], [78, 45]];
    const lit = Math.max(1, Math.round(u * 3));
    return `${stars(10, 0.42)}
      <path class="sk-line sk-teal" d="M${sx} ${sy} Q62 56 86 40" stroke-width="1.8" stroke-dasharray="1 7" opacity="0.75"/>
      ${rings}
      ${glow(sx, sy, 21, "sk-amber", 0.58)}
      ${sphere(sx, sy, 4.2)}
      ${pts.map(([x, y], i) => (i < lit ? `${sphere(x, y, 2.6)}` : `<circle class="sk-star" cx="${x}" cy="${y}" r="1.6" opacity="0.3"/>`)).join("")}
      ${glow(86, 40, 12 + 12 * u, "sk-teal", 0.3 + 0.42 * u)}
      ${sphere(86, 40, 3 + 2.2 * u)}`;
  },

  /* An arch of light held over a small steady lamp, with the dark kept outside
     it. Shelter, not a diagram. */
  canopy(u) {
    const outer = "M14 68 C22 18 98 18 106 68";
    const inner = "M26 68 C32 32 88 32 94 68";
    return `${stars(8, 0.38)}
      <path class="sk-band sk-violet" d="${outer}" opacity="${f(0.44 + 0.26 * u)}"/>
      <path class="sk-line sk-violet" d="${outer}" stroke-width="1.9" opacity="1"/>
      <path class="sk-halo sk-violet" d="${inner}" stroke-width="2" opacity="${f(0.32 + 0.28 * u)}"/>
      <path class="sk-line sk-amber" d="M60 30 V${f(66 - 6 * u)}" stroke-width="1.8" opacity="${f(0.3 + 0.32 * u)}"/>
      <path class="sk-line sk-teal" d="M26 86 Q60 92 94 86" opacity="0.44"/>
      ${glow(60, 78, 17 + 18 * u, "sk-amber", 0.46 + 0.4 * u)}
      ${sphere(60, 78, 3.2 + 2.2 * u)}
      <circle class="sk-halo sk-teal" cx="60" cy="78" stroke-width="2" r="${f(9 + 7 * u)}" opacity="${f(0.34 + 0.34 * u)}"/>`;
  },

  /* A soft bowl that holds a light; the light lifts out of it as the practice
     goes on. Making room, not pushing away. */
  vessel(u) {
    const bowl = "M24 44 C26 74 42 90 60 90 C78 90 94 74 96 44";
    const lift = 62 - 22 * u;
    return `${stars(10, 0.4)}
      <path class="sk-band sk-cyan" d="${bowl}" opacity="${f(0.4 + 0.26 * u)}"/>
      <path class="sk-line sk-cyan" d="${bowl}" stroke-width="2" opacity="1"/>
      <ellipse class="sk-glow sk-amber" cx="60" cy="80" rx="${f(18 + 5 * u)}" ry="10" opacity="${f(0.3 + 0.22 * u)}"/>
      ${glow(60, 74, 14, "sk-amber", 0.48)}
      ${glow(60, f(lift), 16 + 10 * u, "sk-amber", 0.42 + 0.3 * u)}
      ${sphere(60, f(lift), 3 + 2 * u)}
      <path class="sk-ray sk-cyan" d="M24 44 H18 M96 44 H102" opacity="${f(0.38 + 0.42 * u)}"/>`;
  },

  /* Light moving outward, one ring at a time. */
  rings(u) {
    const rs = [46, 36, 26, 16];
    return `${stars(10, 0.6)}
      ${rs
        .map((r, i) => ring(r, i === 3 ? "sk-amber" : i % 2 ? "sk-teal" : "sk-violet", 0.16 + 0.5 * Math.min(1, Math.max(0, u * 4 - i)), i === 3 ? 2.2 : 1.6))
        .join("")}
      <circle class="sk-core" cx="60" cy="58" r="3.4"/>`;
  },

  /* A breath that rises and widens: three crests, the front one brightest. */
  wave(u) {
    const a = 5 + 15 * u;
    const crest = (y, amp) => `M-6 ${y} q14 ${-amp} 28 0 t28 0 t28 0 t28 0`;
    return `${stars(14, 0.7)}
      <path class="sk-band sk-violet" d="${crest(80, a * 0.7)}" opacity="0.3"/>
      <path class="sk-band sk-cyan" d="${crest(66, a)}" opacity="0.45"/>
      <path class="sk-line sk-teal" d="${crest(52, a * 1.1)}" opacity="0.85"/>
      ${glow(60, 56, 12 + 16 * u, "sk-teal", 0.18 + 0.22 * u)}`;
  },

  /* Bands of aurora that part, letting more of the dark through. */
  ribbons(u) {
    const gap = 12 + 15 * u;
    const band = (y, col, o) =>
      `<path class="sk-band ${col}" d="M-8 ${f(y)} C20 ${f(y - 14)} 44 ${f(y + 16)} 68 ${f(y - 2)} C92 ${f(y - 18)} 112 ${f(y - 4)} 128 ${f(y - 12)}" opacity="${f(o)}"/>`;
    return `${stars(18, 0.8)}
      ${band(58 - gap, "sk-magenta", 0.46)}
      ${band(58, "sk-teal", 0.55)}
      ${band(58 + gap, "sk-violet", 0.42)}
      ${glow(60, 58, 18 + 8 * u, "sk-amber", 0.12 + 0.16 * u)}`;
  },

  /* One long thread of light that reaches further across the dark with every
     step: a slow out-breath that keeps going after the body has stopped. */
  outbreath(u) {
    const end = 32 + 70 * u;
    const ey = 60 + 20 * u;
    const d = `M16 50 C36 ${f(53 + 7 * u)} 58 ${f(58 + 14 * u)} ${f(end)} ${f(ey)}`;
    return `${stars(12, 0.6)}
      <path class="sk-band sk-teal" d="${d}" opacity="${f(0.4 + 0.22 * u)}"/>
      <path class="sk-line sk-cyan" d="${d}" stroke-width="1.9" opacity="0.95"/>
      ${glow(16, 50, 13, "sk-violet", 0.3)}
      ${sphere(16, 50, 2.4)}
      ${glow(end, ey, 11 + 9 * u, "sk-teal", 0.4 + 0.36 * u)}
      ${sphere(end, ey, 2.6 + 1.6 * u)}
      <path class="sk-line sk-violet" d="M16 96 H${f(28 + 76 * u)}" opacity="${f(0.14 + 0.24 * u)}"/>`;
  },

  /* A ring that closes around one calm centre while a short hand sweeps it:
     the ninety seconds going by, and the body settling inside them. */
  dial(u) {
    const frac = 0.18 + 0.79 * u;
    const at = (deg, r) => {
      const t = (deg * Math.PI) / 180;
      return [60 + Math.cos(t) * r, 58 + Math.sin(t) * r];
    };
    const [sx, sy] = at(-90, 34);
    const [ex, ey] = at(-90 + 360 * frac, 34);
    const arc = `M${f(sx)} ${f(sy)} A34 34 0 ${frac > 0.5 ? 1 : 0} 1 ${f(ex)} ${f(ey)}`;
    const a = ((-90 + 360 * u) * Math.PI) / 180;
    const hx = 60 + Math.cos(a) * 21;
    const hy = 58 + Math.sin(a) * 21;
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const t = (i * Math.PI) / 6;
      const x1 = 60 + Math.cos(t) * 35;
      const y1 = 58 + Math.sin(t) * 35;
      const x2 = 60 + Math.cos(t) * 39;
      const y2 = 58 + Math.sin(t) * 39;
      return `<path class="sk-ray sk-violet" d="M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}" opacity="${f(0.28 + 0.3 * u)}"/>`;
    }).join("");
    return `${stars(10, 0.5)}
      ${ticks}
      <circle class="sk-halo sk-violet" cx="60" cy="58" r="27" stroke-width="1.8" opacity="0.42"/>
      <path class="sk-band sk-teal" d="${arc}" opacity="${f(0.62 + 0.2 * u)}"/>
      <path class="sk-line sk-cyan" d="${arc}" opacity="1"/>
      ${glow(ex, ey, 7, "sk-teal", 0.7)}
      <path class="sk-line sk-amber" d="M60 58 L${f(hx)} ${f(hy)}" opacity="0.9"/>
      ${glow(hx, hy, 8, "sk-amber", 0.55)}
      ${glow(60, 58, 15 + 9 * u, "sk-amber", 0.4 + 0.3 * u)}
      <circle class="sk-core" cx="60" cy="58" r="${f(3 + 2 * u)}"/>`;
  },

  /* A cluster of lights carried high that comes down, one band at a time, and
     rests on a low shelf: what was carried, set down. */
  unload(u) {
    const beads = [[38, 34], [50, 27], [45, 43], [57, 39], [33, 45]];
    const shelf = 92;
    const dots = beads.map(([x0, y0], i) => {
      const x = 26 + i * 17;
      const y = y0 + (shelf - y0) * u;
      const gx = x0 + (x - x0) * u;
      return `${glow(gx, f(y), 9 - 3 * u, "sk-cyan", f(0.42 - 0.12 * u))}${sphere(gx, f(y), 2.2)}`;
    }).join("");
    return `${stars(12, 0.6)}
      <ellipse class="sk-glow sk-violet" cx="46" cy="36" rx="24" ry="16" opacity="${f(0.34 - 0.24 * u)}"/>
      <path class="sk-line sk-teal" d="M20 92 H100" stroke-width="1.9" opacity="${f(0.3 + 0.6 * u)}"/>
      <ellipse class="sk-glow sk-amber" cx="60" cy="94" rx="${f(18 + 22 * u)}" ry="6" opacity="${f(0.16 + 0.34 * u)}"/>
      ${dots}`;
  },

  /* A tight coil that opens out into one wide curve: the knot loosening and the
     space between the turns growing. */
  unwind(u) {
    const turns = 3.1 - 1.8 * u;
    const R = 9 + 25 * u;
    const N = 80;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const t = i / N;
      const ang = t * turns * Math.PI * 2;
      const r = 3 + R * t;
      pts.push([60 + Math.cos(ang) * r, 58 + Math.sin(ang) * r * 0.86]);
    }
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join(" ");
    const [tx, ty] = pts[pts.length - 1];
    return `${stars(10, 0.55)}
      <path class="sk-band sk-magenta" d="${d}" opacity="${f(0.38 + 0.14 * u)}"/>
      <path class="sk-line sk-magenta" d="${d}" stroke-width="1.8" opacity="0.95"/>
      ${glow(tx, f(ty), 11 + 8 * u, "sk-teal", 0.42 + 0.34 * u)}
      <circle class="sk-core" cx="60" cy="58" r="3.2"/>
      ${sphere(tx, f(ty), 2.4 + 1.4 * u)}`;
  },

  /* Two small lifts, then one long fall, with soft rings where the tone lands:
     a sigh, then the settle. */
  sighfall(u) {
    const d = "M14 86 C20 84 24 79 30 77 C35 75 39 70 44 65 C48 61 52 55 58 49 C66 55 76 70 88 80 C95 86 101 89 108 91";
    const ripples = [7, 13, 19]
      .map((r) => `<circle class="sk-halo sk-cyan" cx="80" cy="88" r="${r}" stroke-width="1.6" opacity="${f(Math.max(0, u - 0.15) * 0.6)}"/>`)
      .join("");
    return `${stars(12, 0.55)}
      <path class="sk-band sk-violet" d="${d}" opacity="${f(0.36 + 0.16 * u)}"/>
      <path class="sk-line sk-amber" d="${d}" stroke-width="1.9" opacity="0.95"/>
      ${glow(58, 49, 15, "sk-amber", 0.48)}
      ${sphere(58, 49, 3.4)}
      ${ripples}
      ${glow(108, 91, 10 + 8 * u, "sk-teal", 0.34 + 0.4 * u)}
      ${sphere(108, 91, 2.4 + 1.6 * u)}`;
  },

  /* A still body of light with one bright band that travels down it, head to
     feet, as the steps pass: the attention moving through the body. */
  scanline(u) {
    const pos = 26 + 66 * u;
    const rows = [26, 42, 58, 74, 90]
      .map((y) => {
        const on = Math.max(0, 1 - Math.abs(y - pos) / 18);
        return `<path class="sk-line sk-cyan" d="M36 ${y} H84" stroke-width="${f(1 + on * 1.7)}" opacity="${f(0.16 + 0.72 * on)}"/>`;
      })
      .join("");
    return `${stars(9, 0.42)}
      <path class="sk-line sk-violet" d="M44 22 C37 44 37 74 44 96" stroke-width="1.8" opacity="0.62"/>
      <path class="sk-line sk-violet" d="M76 22 C83 44 83 74 76 96" stroke-width="1.8" opacity="0.62"/>
      <path class="sk-band sk-violet" d="M44 22 C37 44 37 74 44 96" opacity="0.4"/>
      <path class="sk-band sk-violet" d="M76 22 C83 44 83 74 76 96" opacity="0.4"/>
      ${rows}
      <path class="sk-band sk-amber" d="M26 ${f(pos)} H94" opacity="0.55"/>
      <path class="sk-line sk-amber" d="M28 ${f(pos)} H92" stroke-width="2.2" opacity="1"/>
      ${glow(60, f(pos), 27, "sk-amber", 0.62)}
      ${glow(60, f(pos), 11, "sk-cyan", 0.6)}
      ${sphere(60, f(pos), 3)}`;
  },

  /* Two upright edges of light, one for the hour that has gone and one for
     this one, and one bright light that crosses from the first to the second. */
  threshold(u) {
    const x = 26 + 42 * u;
    return `${stars(9, 0.42)}
      <path class="sk-band sk-violet" d="M26 100 C17 74 17 40 26 18" opacity="${f(0.52 - 0.2 * u)}"/>
      <path class="sk-line sk-violet" d="M26 100 C17 74 17 40 26 18" opacity="${f(0.9 - 0.24 * u)}"/>
      <path class="sk-band sk-amber" d="M94 100 C103 74 103 40 94 18" opacity="${f(0.34 + 0.32 * u)}"/>
      <path class="sk-line sk-amber" d="M94 100 C103 74 103 40 94 18" opacity="${f(0.6 + 0.3 * u)}"/>
      <path class="sk-line sk-cyan" d="M26 100 H94" opacity="0.38"/>
      ${glow(26, 58, 15, "sk-violet", f(0.44 - 0.16 * u))}
      ${glow(94, 58, 12 + 13 * u, "sk-amber", f(0.3 + 0.4 * u))}
      <path class="sk-line sk-cyan" d="M26 58 H${f(x)}" stroke-dasharray="1 6" opacity="0.5"/>
      ${glow(x, 58, 14, "sk-teal", 0.58)}
      ${sphere(x, 58, 3.4)}
      <circle class="sk-halo sk-teal" cx="${f(x)}" cy="58" r="${f(6 + 4 * u)}" stroke-width="1.6" opacity="${f(0.4 + 0.3 * u)}"/>`;
  },

  /* A churn of short arcs that keeps turning, around one centre that stays
     still and grows brighter: the pause inside the noise. */
  stillpoint(u) {
    const R = 33;
    const at = (deg, r) => {
      const t = (deg * Math.PI) / 180;
      return [60 + Math.cos(t) * r, 58 + Math.sin(t) * r];
    };
    const arcs = Array.from({ length: 8 }, (_, i) => {
      const base = i * 45 + u * 110;
      const [x1, y1] = at(base - 24, R);
      const [x2, y2] = at(base + 24, R);
      const col = i % 2 ? "sk-violet" : "sk-cyan";
      return `<path class="sk-line ${col}" d="M${f(x1)} ${f(y1)} A${R} ${R} 0 0 1 ${f(x2)} ${f(y2)}" stroke-width="2.1" opacity="${f((0.34 + 0.5 * (i / 8)) * (1 - 0.4 * u))}"/>`;
    }).join("");
    const inner = Array.from({ length: 5 }, (_, i) => {
      const base = i * 72 - u * 90;
      const [x1, y1] = at(base - 18, 19);
      const [x2, y2] = at(base + 18, 19);
      return `<path class="sk-line sk-magenta" d="M${f(x1)} ${f(y1)} A19 19 0 0 0 ${f(x2)} ${f(y2)}" stroke-width="1.8" opacity="${f((0.28 + 0.4 * (i / 5)) * (1 - 0.45 * u))}"/>`;
    }).join("");
    return `${stars(8, 0.38)}
      ${arcs}
      ${inner}
      ${glow(60, 58, 12 + 16 * u, "sk-amber", f(0.34 + 0.4 * u))}
      <circle class="sk-core" cx="60" cy="58" r="${f(3 + 2.4 * u)}"/>
      <circle class="sk-halo sk-amber" cx="60" cy="58" r="${f(9 + 11 * u)}" stroke-width="1.8" opacity="${f(0.34 + 0.4 * u)}"/>`;
  },

  /* Heavy bands of cloud across the top, a rain of light that thins, and a warm
     break that widens at the bottom: the weather, then the forecast. */
  clearing(u) {
    const layer = (y, col, o) =>
      `<path class="sk-band ${col}" d="M-8 ${y} C22 ${y - 14} 46 ${y + 10} 70 ${y - 4} C94 ${y - 16} 112 ${y + 2} 128 ${y - 8}" opacity="${f(o)}"/>`;
    const rain = Array.from({ length: 7 }, (_, i) => {
      const x = 24 + i * 7;
      const y = 44 + ((i * 13) % 24);
      const len = 11 + (i % 3) * 5;
      return `<path class="sk-ray sk-cyan" d="M${x} ${y} L${x - 4} ${y + len}" stroke-width="1.6" opacity="${f(0.62 - 0.52 * u)}"/>`;
    }).join("");
    return `${stars(10, 0.46)}
      ${layer(20, "sk-violet", 0.54 - 0.22 * u)}
      ${layer(34, "sk-magenta", 0.46 - 0.2 * u)}
      ${layer(46, "sk-cyan", 0.38 - 0.16 * u)}
      ${rain}
      ${glow(86, 84, 10 + 13 * u, "sk-amber", f(0.18 + 0.44 * u))}
      ${sphere(86, 84, 2.6 + 2.6 * u)}
      <circle class="sk-halo sk-amber" cx="86" cy="84" r="${f(8 + 11 * u)}" stroke-width="1.8" opacity="${f(0.34 + 0.44 * u)}"/>
      <path class="sk-ray sk-amber" d="M74 84 H58 M98 84 H114 M86 72 V58 M86 96 V110" stroke-width="1.7" opacity="${f(0.12 + 0.62 * u)}"/>`;
  },

  /* Spheres in orbit around one quiet centre; they travel as the steps pass. */
  orbits(u) {
    const a = u * Math.PI * 1.6;
    const at = (rx, ry, rot, ang) => {
      const x = Math.cos(ang) * rx;
      const y = Math.sin(ang) * ry;
      const r = (rot * Math.PI) / 180;
      return [60 + x * Math.cos(r) - y * Math.sin(r), 58 + x * Math.sin(r) + y * Math.cos(r)];
    };
    const bodies = [
      [44, 17, -14, a, "sk-amber", 5.4],
      [33, 26, 26, a + 2.1, "sk-teal", 4.4],
      [21, 34, -6, a + 4.2, "sk-violet", 3.6],
    ];
    return `${stars(20, 0.9)}
      <ellipse class="sk-halo sk-violet" cx="60" cy="58" rx="44" ry="17" transform="rotate(-14 60 58)" opacity="0.3"/>
      <ellipse class="sk-halo sk-teal" cx="60" cy="58" rx="33" ry="26" transform="rotate(26 60 58)" opacity="0.28"/>
      <ellipse class="sk-halo sk-cyan" cx="60" cy="58" rx="21" ry="34" transform="rotate(-6 60 58)" opacity="0.24"/>
      <circle class="sk-core" cx="60" cy="58" r="3"/>
      ${bodies
        .map(([rx, ry, rot, ang, col, r]) => {
          const [x, y] = at(rx, ry, rot, ang);
          return `${glow(x, y, r * 1.9, col, 0.36)}${sphere(x, y, r)}`;
        })
        .join("")}`;
  },

  /* Two lights on one endless path. They start close together at the middle
     where the path crosses itself, and travel out to the far end of each loop,
     so the gap between them is the gap the practice widens. */
  infinity(u) {
    const a = 40;
    const b = 46;
    const pt = (t) => [60 + a * Math.cos(t), 58 + b * Math.sin(t) * Math.cos(t)];
    const t1 = Math.PI / 2 + 0.1 + u * 1.4;
    const t2 = Math.PI / 2 - 0.1 - u * 1.4;
    const [x1, y1] = pt(t1);
    const [x2, y2] = pt(t2);
    return `${stars(14, 0.8)}
      <path class="sk-band sk-violet" d="M20 58 C20 30 44 30 60 58 C76 86 100 86 100 58 C100 30 76 30 60 58 C44 86 20 86 20 58" opacity="0.34"/>
      <path class="sk-line sk-teal" d="M20 58 C20 30 44 30 60 58 C76 86 100 86 100 58 C100 30 76 30 60 58 C44 86 20 86 20 58" opacity="0.5"/>
      ${glow(x1, y1, 13, "sk-amber", 0.5)}${sphere(x1, y1, 3.4)}
      ${glow(x2, y2, 13, "sk-cyan", 0.5)}${sphere(x2, y2, 3.4)}`;
  },

  /* Stars that join up into one shape, a few more with every step. */
  constellation(u) {
    const pts = [[20, 88], [34, 66], [52, 74], [60, 50], [76, 62], [86, 38], [100, 52], [96, 76]];
    const lit = Math.max(1, Math.round(u * (pts.length - 1)) + 1);
    const shown = pts.slice(0, lit);
    const line = shown.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
    return `${stars(8, 0.5)}
      <path class="sk-line sk-violet" d="${line}" opacity="0.45"/>
      ${shown.map(([x, y], i) => (i === lit - 1 ? `${glow(x, y, 11, "sk-amber", 0.5)}${sphere(x, y, 3.2)}` : sphere(x, y, 1.9))).join("")}`;
  },

  /* A line that draws itself toward where you are going. */
  pathway(u) {
    const d = "M16 102 C36 90 38 66 60 60 C82 54 84 34 98 28";
    const drawn = Math.max(2, Math.round(u * 100));
    return `${stars(16, 0.8)}
      <path class="sk-band sk-amber" d="${d}" opacity="0.38"/>
      <path class="sk-halo sk-amber" d="${d}" opacity="0.26"/>
      <path class="sk-line sk-amber" d="${d}" pathLength="100" stroke-dasharray="${drawn} 100" opacity="0.95"/>
      ${glow(16, 102, 9, "sk-amber", 0.3)}
      ${sphere(16, 102, 2.2)}
      ${glow(98, 28, 12, "sk-amber", 0.3 + 0.4 * u)}
      ${sphere(98, 28, 2.6 + 1.2 * u)}`;
  },

  /* Small stars lighting one by one toward one bright star. */
  cosmicpath(u) {
    const pts = [[16, 102, 1.2], [28, 94, 1.4], [38, 82, 1.6], [30, 68, 1.7], [44, 58, 1.9], [58, 50, 2], [70, 38, 2.2], [80, 26, 2.4]];
    const lit = Math.max(1, Math.round(u * pts.length));
    return `${stars(10, 0.6)}
      <path class="sk-line sk-violet" d="M16 102 Q32 80 44 58 Q60 34 92 20" stroke-dasharray="1 6" opacity="0.5"/>
      ${pts.map(([x, y, r], i) => (i < lit ? `${sphere(x, y, r)}` : `<circle class="sk-star" cx="${x}" cy="${y}" r="${f(r * 0.7)}" opacity="0.22"/>`)).join("")}
      ${glow(92, 20, 10 + 10 * u, "sk-amber", 0.25 + 0.45 * u)}
      ${sphere(92, 20, 2.6 + 1.6 * u)}
      <path class="sk-ray sk-amber" d="M92 4 V13 M92 27 V36 M76 20 H85 M99 20 H108" opacity="${f(0.15 + 0.5 * u)}"/>`;
  },

  /* Layers of nebula that thin and clear. */
  clouds(u) {
    const spread = 4 + 16 * u;
    return `${stars(20, 0.9)}
      ${glow(48 - spread * 0.4, 46 - spread * 0.2, 34, "sk-violet", 0.34)}
      ${glow(78 + spread * 0.4, 74 + spread * 0.2, 28, "sk-teal", 0.3)}
      ${glow(72 + spread * 0.3, 38 - spread * 0.3, 22, "sk-cyan", 0.24)}
      ${glow(38 - spread * 0.3, 80 + spread * 0.3, 20, "sk-magenta", 0.2)}
      ${glow(60, 58, 10 + 12 * (1 - u), "sk-amber", 0.16 + 0.14 * u)}`;
  },
};

/* One stage of one practice. `kind` names the motif, `u` says how far through
   the practice that stage is. */
export function skyArt(kind, u) {
  const draw = SKY_ART[kind] || SKY_ART.bloom;
  const at = Math.max(0, Math.min(1, Number(u) || 0));
  return draw(at);
}
