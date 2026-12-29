/* ShiftedMind guided artwork
 *
 * A single, deliberately restrained visual language for every guided practice:
 * deep ink, a small number of luminous strokes, soft atmospheric depth, and one
 * exercise-specific composition. No stock films, planet illustrations, people,
 * landscapes, labels baked into the artwork, or decorative concentric-ring
 * wallpaper. Each stage is a real vector state and follows the spoken step.
 */

const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const C = (x, y, r, cls = "guide-art-dot") => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const E = (x, y, rx, ry, cls = "guide-art-line") => `<ellipse class="${cls}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const P = (d, cls = "guide-art-line") => `<path class="${cls}" d="${d}"/>`;
const R = (x, y, w, h, rx = 14, cls = "guide-art-panel") => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const G = (x, y, r = 52) => C(x, y, r, "guide-art-glow");
const L = (x1, y1, x2, y2, cls = "guide-art-line") => P(`M${x1} ${y1} L${x2} ${y2}`, cls);

const BREATH_IDS = new Set(["physiological-sigh", "box-breath", "extended-exhale", "four-seven-eight", "diaphragmatic", "grounding-breath"]);

const STARS = [
  [54, 54, 1.8], [411, 72, 1.4], [92, 290, 1.2], [378, 300, 1.6],
  [245, 35, 1.1], [326, 326, 1.1], [142, 116, 1.1],
];

export const GUIDE_MOTIFS = Object.freeze({
  "physiological-sigh": "double-inhale",
  "box-breath": "four-corner-pace",
  "extended-exhale": "long-release",
  "four-seven-eight": "held-arc",
  diaphragmatic: "lower-wave",
  "grounding-breath": "horizon-breath",
  "pre-conversation": "steady-arrival",
  "five-senses": "sensory-five",
  "body-scan": "vertical-scan",
  "thought-observation": "passing-thought",
  "emotional-acceptance": "room-for-feeling",
  "mindful-listening": "listening-waves",
  transitions: "threshold-crossing",
  "self-compassion": "gentle-hold",
  activation: "charge-meter",
  "stimulus-response": "response-gap",
  triggers: "trigger-to-present",
  "body-signals": "body-signal-wave",
  "thought-vs-fact": "thought-fact-contrast",
  rumination: "loop-opening",
  "after-difficult": "settling-current",
  "ninety-second-reset": "reset-pulse",
  "return-to-yourself": "returning-path",
  "before-you-respond": "rewrite-path",
  "overthinking-pause": "many-to-one",
  "release-the-loop": "unwinding-thread",
  "weather-report": "inner-weather",
  "moment-of-perspective": "widening-frame",
  "inner-safety": "sheltering-arc",
  "sensory-grounding": "sensory-anchor",
  "bandwidth-unload": "setting-down",
  "tension-space": "softening-pressure",
  "ego-unhook": "thought-at-distance",
  "sigh-tone": "resonant-exhale",
});

function art(id, step, total) {
  const t = total > 1 ? step / (total - 1) : 0.5;
  const spread = 34 + t * 52;
  switch (id) {
    case "physiological-sigh":
      return `${E(184, 180, 54 + t * 20, 82 + t * 8, "guide-art-soft guide-art-teal")}
        ${E(296, 180, 54 + t * 20, 82 + t * 8, "guide-art-soft guide-art-violet")}
        ${P("M240 84 C194 112 178 148 184 188 C190 228 210 250 240 272", "guide-art-flow")}
        ${P("M240 84 C286 112 302 148 296 188 C290 228 270 250 240 272", "guide-art-flow")}
        ${G(240, 180, 38 + t * 12)}${C(240, 180, 6, "guide-art-core")}`;
    case "box-breath": {
      const corners = [[150, 92], [330, 92], [330, 268], [150, 268]];
      const next = corners[(step + 1) % 4];
      const current = corners[step % 4];
      return `${R(150, 92, 180, 176, 24, "guide-art-outline")}
        ${P(`M${corners[0][0]} ${corners[0][1]} L${corners[1][0]} ${corners[1][1]} L${corners[2][0]} ${corners[2][1]} L${corners[3][0]} ${corners[3][1]} Z`, "guide-art-faint")}
        ${P(`M${current[0]} ${current[1]} L${next[0]} ${next[1]}`, "guide-art-active")}
        ${G(current[0], current[1], 25)}${C(current[0], current[1], 7, "guide-art-core")}`;
    }
    case "extended-exhale":
      return `${P("M76 166 C116 112 154 112 194 166 S272 220 312 166 S364 124 404 166", "guide-art-faint")}
        ${P(`M76 190 C122 142 154 142 196 190 S274 236 318 190 S366 ${194 + t * 32} 404 ${190 + t * 32}`, "guide-art-active")}
        ${P("M76 220 C128 194 162 194 204 220 S282 246 324 220 S370 202 404 220", "guide-art-teal")}
        ${G(240, 190, 48)}${C(404, 190 + t * 32, 6, "guide-art-core")}`;
    case "four-seven-eight":
      return `${P("M240 68 A112 112 0 0 1 352 180", "guide-art-faint")}
        ${P("M352 180 A112 112 0 0 1 240 292", "guide-art-active")}
        ${P("M240 292 A112 112 0 0 1 128 180", "guide-art-faint")}
        ${P("M128 180 A112 112 0 0 1 240 68", "guide-art-violet")}
        ${G(240, 180, 40 + (step === 1 ? 14 : 0))}${C(240, 180, 8, "guide-art-core")}
        ${P("M240 180 L240 112", "guide-art-teal")}`;
    case "diaphragmatic":
      return `${P("M104 150 C150 118 188 118 240 150 C292 182 330 182 376 150", "guide-art-faint")}
        ${P(`M104 202 C150 ${244 - t * 48} 188 ${244 - t * 48} 240 202 C292 ${160 + t * 48} 330 ${160 + t * 48} 376 202`, "guide-art-active")}
        ${E(240, 202, 102, 22 + t * 22, "guide-art-soft guide-art-gold")}
        ${G(240, 202, 44)}`;
    case "grounding-breath":
      return `${P("M76 246 H404", "guide-art-faint")}
        ${P("M240 88 V246", "guide-art-faint")}
        ${E(240, 246, 46 + t * 72, 18 + t * 18, "guide-art-active")}
        ${E(240, 246, 24 + t * 46, 10 + t * 9, "guide-art-teal")}
        ${G(240, 246, 36 + t * 14)}${C(240, 246, 7, "guide-art-core")}`;
    case "pre-conversation":
      return `${P("M94 252 C154 252 164 206 210 206 S284 154 386 108", "guide-art-active")}
        ${P("M94 270 H386", "guide-art-faint")}
        ${C(94, 252, 9, "guide-art-core")}${C(210, 206, 7, "guide-art-teal")}
        ${C(386, 108, 10, "guide-art-gold")}
        ${G(240, 180, 38)}`;
    case "five-senses":
      return [0,1,2,3,4].map((k) => {
        const x = 104 + k * 68, y = 180 + Math.sin(k * 1.25) * 26;
        const active = k === step % 5;
        const glyph = [
          `<path d="M${x-18} ${y} Q${x} ${y-20} ${x+18} ${y} Q${x} ${y+20} ${x-18} ${y} Z"/>`,
          `<path d="M${x-16} ${y-12} L${x+16} ${y-12} L${x+10} ${y+14} L${x-10} ${y+14} Z"/>`,
          `<path d="M${x-20} ${y-14} Q${x} ${y-14} ${x} ${y} Q${x} ${y+14} ${x+20} ${y+14}"/>`,
          `<path d="M${x-12} ${y+12} Q${x-26} ${y-10} ${x} ${y-18} Q${x+26} ${y-10} ${x+12} ${y+12}"/>`,
          `<path d="M${x} ${y-18} C${x+26} ${y+8} ${x+10} ${y+22} ${x} ${y+22} C${x-10} ${y+22} ${x-26} ${y+8} ${x} ${y-18} Z"/>`,
        ][k];
        return `<g class="${active ? "guide-art-active" : "guide-art-faint"}">${glyph}<circle cx="${x}" cy="${y}" r="28" fill="none"/>${active ? G(x,y,22) : ""}</g>`;
      }).join("");
    case "body-scan":
      return `${P("M240 72 V286", "guide-art-faint")}
        ${[0,1,2,3,4].map(k => {
          const y = 92 + k * 43, on = k === step % 5;
          return `<path class="${on ? "guide-art-active" : "guide-art-faint"}" d="M178 ${y} Q240 ${y-22} 302 ${y}"/>${on ? G(240,y,22) + C(240,y,7,"guide-art-core") : C(240,y,3,"guide-art-dot")}`;
        }).join("")}
        ${P(`M240 ${70 + t * 196} V${92 + t * 196}`, "guide-art-gold")}`;
    case "thought-observation":
      return `${P("M88 220 C128 98 206 86 240 160 S344 270 392 128", "guide-art-faint")}
        ${P(`M88 220 C128 98 206 86 240 160 S344 270 392 128`, "guide-art-active")}
        ${C(88 + t * 304, 220 - Math.sin(t * Math.PI) * 96, 8, "guide-art-core")}
        ${G(88 + t * 304, 220 - Math.sin(t * Math.PI) * 96, 30)}`;
    case "emotional-acceptance":
      return `${P("M104 180 C128 82 220 92 240 180 C260 268 352 278 376 180", "guide-art-violet")}
        ${P(`M104 180 C${144 - t*20} 112 194 104 240 180 C286 256 ${336 + t*20} 248 376 180`, "guide-art-active")}
        ${E(240, 180, 68 + t*30, 34 + t*18, "guide-art-soft guide-art-teal")}
        ${G(240,180,42)}`;
    case "mindful-listening":
      return `${P("M84 120 Q150 120 170 180 Q150 240 84 240", "guide-art-teal")}
        ${P("M396 120 Q330 120 310 180 Q330 240 396 240", "guide-art-violet")}
        ${P(`M170 180 Q240 ${110 - t*20} 310 180`, "guide-art-active")}
        ${P("M170 180 Q240 250 310 180", "guide-art-faint")}
        ${G(240,180,34)}${C(240,180,7,"guide-art-core")}`;
    case "transitions":
      return `${R(154,74,172,212,26,"guide-art-outline")}
        ${P("M240 74 V286", "guide-art-faint")}
        ${P(`M240 270 C${240 + t*40} 220 ${240 + t*40} 140 240 90`, "guide-art-active")}
        ${C(240,270,6,"guide-art-core")}${G(240,180,36)}`;
    case "self-compassion":
      return `${P("M118 224 C130 110 220 92 240 170 C260 92 350 110 362 224", "guide-art-active")}
        ${P("M142 236 Q240 300 338 236", "guide-art-violet")}
        ${E(240,174,48 + t*12,42 + t*8,"guide-art-soft guide-art-gold")}
        ${G(240,174,48)}${C(240,174,7,"guide-art-core")}`;
    case "activation":
      return `${P("M82 226 H398", "guide-art-faint")}
        ${P(`M82 226 L128 226 L154 ${178 - t*22} L182 ${248 + t*16} L216 ${126 - t*18} L250 226 L398 226`, "guide-art-active")}
        ${E(240,226,150,52,"guide-art-outline")}
        ${G(216,126 - t*18,28)}${C(216,126 - t*18,7,"guide-art-core")}`;
    case "stimulus-response":
      return `${P("M92 180 H176 M304 180 H388", "guide-art-faint")}
        ${P(`M176 180 H${240 - spread/2} M${240 + spread/2} 180 H304`, "guide-art-active")}
        ${C(176,180,10,"guide-art-teal")}${C(304,180,10,"guide-art-gold")}
        ${G(240,180,28)}${P(`M${240-spread/2} 154 V206 M${240+spread/2} 154 V206`,"guide-art-violet")}`;
    case "triggers":
      return `${C(112,180,12,"guide-art-core")}
        ${P("M124 180 C178 180 172 102 238 102 M124 180 C178 180 172 258 238 258 M124 180 H238", "guide-art-faint")}
        ${P(`M238 102 Q${300 + t*28} 140 366 180 M238 180 Q${300 + t*28} 180 366 180 M238 258 Q${300 + t*28} 220 366 180`, "guide-art-active")}
        ${C(366,180,9,"guide-art-gold")}${G(366,180,30)}`;
    case "body-signals":
      return `${P("M74 180 H112 L140 180 L164 126 L196 238 L224 156 L250 202 L276 180 H406", "guide-art-active")}
        ${P("M74 214 H406", "guide-art-faint")}
        ${G(224,156,32)}${C(224,156,7,"guide-art-core")}`;
    case "thought-vs-fact":
      return `${P("M240 76 V284", "guide-art-faint")}
        ${P("M92 124 C132 88 188 100 204 154 C220 206 158 254 92 232", "guide-art-violet")}
        ${P("M276 180 H388", "guide-art-active")}
        ${[0,1,2,3].map(k=>L(292,120+k*36,370,120+k*36,"guide-art-faint")).join("")}
        ${G(step < 2 ? 148 : 332,180,36)}${C(step < 2 ? 148 : 332,180,7,"guide-art-core")}`;
    case "rumination":
      return `${P("M240 180 C240 72 90 78 94 180 C98 286 226 286 240 180", "guide-art-faint")}
        ${P(`M240 180 C240 72 90 78 94 180 C98 286 226 286 240 180 C${270 + t*84} 180 ${306 + t*50} 130 392 110`, "guide-art-active")}
        ${G(240,180,30)}${C(392,110,7,"guide-art-core")}`;
    case "after-difficult":
      return `${P("M72 136 Q124 84 176 136 T280 136 T384 136", "guide-art-faint")}
        ${P(`M72 180 Q124 ${116 + t*48} 176 180 T280 180 T384 180`, "guide-art-active")}
        ${P("M72 224 Q124 176 176 224 T280 224 T384 224", "guide-art-teal")}
        ${G(240,180,38)}`;
    case "ninety-second-reset":
      return `${P("M80 180 H400", "guide-art-faint")}
        ${P(`M80 180 Q${120 + t*30} ${100 + t*30} 160 180 T240 180 T320 180 T400 180`, "guide-art-active")}
        ${E(240,180,38 + t*26,38 + t*26,"guide-art-soft guide-art-teal")}
        ${G(240,180,42)}${C(240,180,7,"guide-art-core")}`;
    case "return-to-yourself":
      return `${P("M84 260 C152 260 128 110 240 110 C352 110 328 260 396 260", "guide-art-faint")}
        ${P(`M84 260 C152 260 128 110 240 110 C352 110 328 260 396 260`, "guide-art-active")}
        ${C(84 + t*312, 260 - Math.sin(t*Math.PI)*150, 8, "guide-art-core")}
        ${G(240,180,34)}`;
    case "before-you-respond":
      return `${R(104,104,272,64,18,"guide-art-outline")}
        ${P("M132 132 H338 M132 148 H294", "guide-art-faint")}
        ${P("M132 220 H348", "guide-art-active")}
        ${P("M322 202 L348 220 L322 238", "guide-art-active")}
        ${G(348,220,28)}`;
    case "overthinking-pause":
      return `${P("M96 92 C164 92 170 180 240 180 M96 268 C164 268 170 180 240 180 M240 180 C310 180 316 92 384 92 M240 180 C310 180 316 268 384 268", "guide-art-faint")}
        ${P(`M96 92 C164 92 170 180 240 180 C${290 + t*34} 180 316 180 384 180`, "guide-art-active")}
        ${C(240,180,10,"guide-art-core")}${G(240,180,36)}`;
    case "release-the-loop":
      return `${P("M160 112 C84 112 84 248 160 248 C196 248 210 220 240 180", "guide-art-faint")}
        ${P(`M160 112 C84 112 84 248 160 248 C196 248 210 220 240 180 C${292 + t*68} 180 332 140 396 140`, "guide-art-active")}
        ${C(396,140,8,"guide-art-core")}${G(240,180,32)}`;
    case "weather-report":
      return `${E(174,180,68,34,"guide-art-soft guide-art-violet")}
        ${E(240,154,74,48,"guide-art-soft guide-art-teal")}
        ${E(306,180,68,34,"guide-art-soft guide-art-gold")}
        ${P(`M112 240 Q180 ${260 - t*60} 240 240 T368 240`, "guide-art-active")}
        ${G(240,160,38)}`;
    case "moment-of-perspective":
      return `${R(124,74,232,212,30,"guide-art-outline")}
        ${R(158,108,164,144,22,"guide-art-faint")}
        ${R(194,144,92,72,14,"guide-art-active")}
        ${P("M240 180 L240 92 M240 180 L340 180", "guide-art-faint")}
        ${G(240,180,34)}`;
    case "inner-safety":
      return `${P("M112 272 C112 128 172 76 240 76 C308 76 368 128 368 272", "guide-art-active")}
        ${P("M146 272 C146 158 188 116 240 116 C292 116 334 158 334 272", "guide-art-violet")}
        ${E(240,236,50,18,"guide-art-soft guide-art-teal")}
        ${G(240,218,38)}${C(240,218,7,"guide-art-core")}`;
    case "sensory-grounding":
      return `${[0,1,2,3,4].map(k=>{const x=112+k*64;return `${P(`M${x} 110 V250`,"guide-art-faint")}${C(x,180,10,k===step%5?"guide-art-core":"guide-art-dot")}${k===step%5?G(x,180,32):""}`;}).join("")}
        ${P("M96 278 H384", "guide-art-active")}`;
    case "bandwidth-unload":
      return `${[0,1,2,3].map(k=>{const y=96+k*46;const h=Math.max(10,34-k*6-t*20);return R(136+k*10,y,208-k*20,h,10,k===step%4?"guide-art-active":"guide-art-outline");}).join("")}
        ${P("M240 82 V292", "guide-art-faint")}${P("M224 274 L240 292 L256 274","guide-art-gold")}${G(240,180,34)}`;
    case "tension-space":
      return `${E(240,180,42 + t*92,26 + t*24,"guide-art-soft guide-art-teal")}
        ${P(`M100 180 Q160 ${180 - 18*(1-t)} 240 180 T380 180`, "guide-art-active")}
        ${P("M100 132 H380 M100 228 H380", "guide-art-faint")}${G(240,180,36)}`;
    case "ego-unhook":
      return `${P("M92 180 H188", "guide-art-faint")}
        ${P(`M188 180 C${220 + t*48} 100 ${286 + t*30} 100 388 180`, "guide-art-active")}
        ${R(92 + t*210,150,64,60,18,"guide-art-panel")}
        ${C(124 + t*210,180,7,"guide-art-core")}${G(124 + t*210,180,32)}`;
    case "sigh-tone":
      return `${P("M80 180 C118 180 118 104 156 104 S194 256 232 256 S270 104 308 104 S346 180 400 180", "guide-art-active")}
        ${P("M80 224 Q160 196 240 224 T400 224", "guide-art-faint")}
        ${E(240,180,32 + t*42,32 + t*42,"guide-art-soft guide-art-gold")}
        ${G(240,180,38)}`;
    default:
      return `${P("M96 180 C144 88 336 88 384 180 C336 272 144 272 96 180", "guide-art-active")}
        ${C(240,180,8,"guide-art-core")}${G(240,180,36)}`;
  }
}

export function renderGuideArtwork(id, stageCount = 5, labels = []) {
  const motif = GUIDE_MOTIFS[id];
  const count = Math.max(1, Math.min(12, Number(stageCount) || 1));
  const stages = Array.from({ length: count }, (_, index) => {
    const label = labels[index] || `Step ${index + 1}`;
    return `<g class="guide-art-stage" data-at="${index}" data-label="${esc(label)}" data-state="${index === 0 ? "now" : "next"}"><g class="${BREATH_IDS.has(id) ? "guide-art-breath" : "guide-art-practice"}">${art(id, index, count)}</g></g>`;
  }).join("");
  const stars = STARS.map(([x,y,r]) => C(x,y,r,"guide-art-star")).join("");
  return `<svg class="guide-artwork" data-guide-id="${esc(id)}" data-motif="${esc(motif || "quiet-path")}" viewBox="0 0 480 360" role="img" aria-label="Abstract visual guide for this practice" focusable="false">
    <defs>
      <radialGradient id="guideGlow-${esc(id)}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d8e9ff" stop-opacity=".24"/><stop offset=".48" stop-color="#7f8fff" stop-opacity=".09"/><stop offset="1" stop-color="#10142f" stop-opacity="0"/></radialGradient>
      <linearGradient id="guideLine-${esc(id)}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#83e8e1"/><stop offset=".52" stop-color="#b7a5ff"/><stop offset="1" stop-color="#f6d18f"/></linearGradient>
    </defs>
    <rect class="guide-art-field" x="0" y="0" width="480" height="360" rx="28"/>
    <ellipse cx="240" cy="180" rx="184" ry="130" fill="url(#guideGlow-${esc(id)})"/>
    <g aria-hidden="true">${stars}</g>
    ${stages}
  </svg>`;
}
