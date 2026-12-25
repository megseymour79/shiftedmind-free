/* Motion guides for the calm room.

   Every practice used to share one looping abstract drawing: rings that
   rippled, panels that floated, dots that drifted. They moved, but they did not
   teach anything, and the timing was the loop's rather than the practice's.

   Now each practice has a guide with one stage per instruction. A stage draws
   the thing that step actually asks for — the body zone being scanned, the
   ladder of five senses counting down, the gap widening between impulse and
   response — and it becomes the live stage at the same moment the words change
   and the voice speaks. Breathing practices have one stage per breath phase and
   a marker that is moved by the breath clock itself, never by CSS.

   Behind the ink there is a moving sky: one of the app's own ten luminous
   scenes, chosen for what the practice is about, so the drawing sits in light
   rather than on a flat wash. The sky moves with the practice — it lights up
   as the steps go past, and it breathes with the breath clock.

   Each stage is a <g class="pv-stage" data-at="i" data-label="…">, so the
   studio can switch stages from the same index that drives the step list. */

import { BREATHS, EXERCISES } from "./content.js?v=20261213T220000";
import { mountScene } from "./motionlib.js?v=20261212T185707";
import { skyArt } from "./sky.js?v=20261212T185707";
import {
  INTERACTIVE,
  interactiveMarkup,
  interactiveHint,
  mountInteractive,
  stopInteractive,
} from "./guidedvisuals.js?v=20261213Ttouchguidance";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const PRACTICE_ART = {
  "physiological-sigh": "02-physiological-sigh.png",
  "box-breath": "01-box-breathing.png",
  "extended-exhale": "03-extended-exhalation.png",
  "four-seven-eight": "04-4-7-8-breathing.png",
  "diaphragmatic": "05-diaphragmatic-breathing.png",
  "grounding-breath": "08-breath-of-calm.png",
  "pre-conversation": "26-intention-setting.png",
  "five-senses": "12-five-senses-grounding.png",
  "body-scan": "11-body-scan.png",
  "thought-observation": "15-watching-thoughts-pass.png",
  "emotional-acceptance": "17-emotional-acceptance.png",
  "mindful-listening": "24-loving-kindness-meditation.png",
  "transitions": "10-three-minute-reset.png",
  "self-compassion": "19-self-compassion-break.png",
  "activation": "27-energy-reset.png",
  "stimulus-response": "36-reset-shift.png",
  "triggers": "14-mindful-observation.png",
  "body-signals": "28-grounding-in-your-body.png",
  "thought-vs-fact": "22-positive-reframe.png",
  "rumination": "16-letting-go-of-control.png",
  "after-difficult": "18-release-and-surrender.png",
  "ninety-second-reset": "33-anxiety-soother.png",
  "return-to-yourself": "37-reset-anchor.png",
  "before-you-respond": "09-breath-count.png",
  "overthinking-pause": "21-visualization-for-calm.png",
  "release-the-loop": "35-reset-release.png",
  "weather-report": "23-gratitude-practice.png",
  "moment-of-perspective": "25-values-check-in.png",
  "inner-safety": "20-inner-safe-space.png",
  "ego-unhook": "29-mindful-movement.png",
  "sigh-tone": "07-coherent-breathing.png",
  "sensory-grounding": "13-5-4-3-2-1-grounding.png",
  "bandwidth-unload": "34-overwhelm-reset.png",
  "tension-space": "31-tension-release.png"
};

/* The light behind each drawing.

   The scenes are the app's own motion library (motionlib.js): ten luminous
   drawings — a bloom that swells, a constellation that lights up, a golden
   pathway that draws itself, ribbons, orbits, rings, clouds, a breath wave, an
   infinity path and a path of stars. Each practice borrows the one that matches
   its idea, from the library's own list of what each is for. */
const SKY = {
  "physiological-sigh": "wave",
  "box-breath": "rings",
  "extended-exhale": "outbreath",
  "four-seven-eight": "wave",
  diaphragmatic: "dome",
  "grounding-breath": "rings",
  "pre-conversation": "pathway",
  "five-senses": "rings",
  "body-scan": "scanline",
  "thought-observation": "constellation",
  "emotional-acceptance": "vessel",
  "mindful-listening": "infinity",
  transitions: "threshold",
  "self-compassion": "embrace",
  activation: "constellation",
  "stimulus-response": "infinity",
  triggers: "cosmicpath",
  "body-signals": "pulse",
  "thought-vs-fact": "constellation",
  rumination: "orbits",
  "after-difficult": "cosmicpath",
  "ninety-second-reset": "dial",
  "return-to-yourself": "orbits",
  "before-you-respond": "pathway",
  "overthinking-pause": "stillpoint",
  "release-the-loop": "cosmicpath",
  "weather-report": "clouds",
  "moment-of-perspective": "orbits",
  "inner-safety": "canopy",
  "sensory-grounding": "rings",
  "bandwidth-unload": "unload",
  "tension-space": "unwind",
  "ego-unhook": "orbits",
  "sigh-tone": "sighfall",
};

/* The moving canvas behind the art. Most practices use the same scene as their
   motif. The ten practices below each have their own motif that the canvas
   engine does not know, so they borrow a scene that matches their light. The
   five ribbon cards each take a different scene, so no two of them share one. */
const SKY_BG = {
  diaphragmatic: "wave",
  "emotional-acceptance": "clouds",
  "self-compassion": "bloom",
  "body-signals": "rings",
  "inner-safety": "orbits",
  "extended-exhale": "wave",
  "ninety-second-reset": "constellation",
  "bandwidth-unload": "infinity",
  "tension-space": "cosmicpath",
  "sigh-tone": "ribbons",
  "body-scan": "cosmicpath",
  transitions: "pathway",
  "overthinking-pause": "rings",
};

/* Most practices have a filmed backdrop of their own instead of a drawn sky.
   Each one is a ten-second loop, muted and cropped into the round frame, and
   it only plays while the practice runs. The drawing still sits on top, so the
   step you are on is always the clearest thing in the frame. */
const FILM = {
  "body-scan": "rings-figure",
  "body-signals": "constellation-body",
  "sensory-grounding": "constellation-body",
  "five-senses": "constellation-body",
  "physiological-sigh": "physiological-sigh",
  "box-breath": "box-breath",
  "extended-exhale": "extended-exhale",
  "four-seven-eight": "four-seven-eight",
  diaphragmatic: "diaphragmatic",
  "grounding-breath": "grounding-breath",
  "sigh-tone": "golden-breath-lungs",
  "ninety-second-reset": "blue-ribbons",
  "inner-safety": "floating-figure",
  "emotional-acceptance": "floating-figure",
  "thought-observation": "golden-mandala",
  "ego-unhook": "golden-mandala",
  "tension-space": "rings-figure",
  activation: "breath-embers",
  /* The rest of the library, matched to the film whose light suits the work.
     Some films carry two practices; there are more practices than films. */
  "pre-conversation": "floating-figure",
  "mindful-listening": "constellation-body",
  transitions: "blue-ribbons",
  "self-compassion": "golden-breath-lungs",
  "stimulus-response": "rings-figure",
  triggers: "breath-embers",
  "thought-vs-fact": "golden-mandala",
  rumination: "four-seven-eight",
  "after-difficult": "grounding-breath",
  "return-to-yourself": "physiological-sigh",
  "before-you-respond": "extended-exhale",
  "overthinking-pause": "golden-mandala",
  "release-the-loop": "rings-figure",
  "weather-report": "clouds-dreamy",
  "moment-of-perspective": "constellation-body",
  "bandwidth-unload": "diaphragmatic",
};

const filmMarkup = (id) => {
  const name = FILM[id];
  if (!name) return "";
  return `<video class="pv-film" data-film="${name}" muted autoplay loop playsinline webkit-playsinline preload="auto" poster="/sky/film/${name}.jpg" aria-hidden="true"><source src="/sky/film/${name}.mp4" type="video/mp4" /></video>`;
};

const skyMarkup = (id, inner) => {
  const kind = SKY[id] || "bloom";
  const bg = SKY_BG[id] || kind;
  return `<span class="pv-sky" data-pv-sky="${bg}"></span>
    <span class="pv-sky-art" aria-hidden="true"><svg class="pv-sky-svg" viewBox="0 0 120 120" role="presentation" focusable="false">${inner}</svg></span>`;
};

/* ---------------- the drawing parts ----------------

   Everything is drawn in the same 120 × 120 box. The parts are deliberately
   few and literal: a ladder of named rows, a body with named zones, two pans
   either side of a seam, a loop, a dial, a clock, a stack of blocks. */

const T = (x, y, s, cls = "pv-word", anchor = "middle") =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
const L = (d, cls = "pv-line") => `<path class="${cls}" d="${d}"/>`;
const D = (x, y, r = 2.6, cls = "pv-dot") => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const B = (x, y, r = 5) => `<circle class="pv-ball" cx="${x}" cy="${y}" r="${r}"/>`;
const RECT = (x, y, w, h, cls = "pv-panel", rx = 6) =>
  `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
/* The one mark that says "this is the place to look now". */
const G = (x, y, r = 8) => `<circle class="pv-now" cx="${x}" cy="${y}" r="${r}"/>`;

/* A stack of named rows with a count on the right. Used wherever the practice
   walks down a list — five senses, four feelings, three things. The first row
   starts at 26 rather than 24 so its label clears the round frame. */
const ladder = (rows, active) =>
  rows
    .map(([label, count], i) => {
      const y = 26 + i * 15;
      const on = i === active;
      return `${L(`M16 ${y + 5} H104`, on ? "pv-line" : "pv-faint")}
        ${T(20, y, label, `pv-word pv-word-xs${on ? " pv-word-lead" : ""}`, "start")}
        ${count != null ? T(100, y, String(count), `pv-word pv-word-xs${on ? " pv-word-lead" : ""}`, "end") : ""}
        ${on ? D(11, y - 3, 2.4, "pv-dot pv-dot-on") : ""}`;
    })
    .join("");

/* A body with one zone lit. The scan is the most common structure in the
   practices, so it is drawn once and pointed at. */
const ZONE = {
  head: [60, 16],
  jaw: [60, 27],
  shoulders: [60, 37],
  chest: [60, 48],
  belly: [60, 58],
  hips: [60, 68],
  hands: [26, 72],
  arms: [36, 54],
  calves: [54, 90],
  feet: [52, 104],
  whole: [60, 58],
};

const body = (zone = "whole", extra = "") => {
  const z = ZONE[zone] || ZONE.whole;
  return `<circle class="pv-faint" cx="60" cy="16" r="8"/>
    ${L("M52 25 q8 6 16 0", "pv-faint")}
    ${L("M42 38 q18 -8 36 0", "pv-faint")}
    ${L("M46 40 L52 70 H68 L74 40", "pv-faint")}
    ${L("M43 41 L29 72 M77 41 L91 72", "pv-faint")}
    ${L("M55 70 L52 104 M65 70 L68 104", "pv-faint")}
    ${L("M47 104 H56 M64 104 H73", "pv-faint")}
    ${G(z[0], z[1], 8)}
    ${extra}`;
};

/* Two footprints: the plainest way to say "feel your feet". */
const feet = (cls = "pv-panel") =>
  `<ellipse class="${cls}" cx="44" cy="68" rx="11" ry="16" transform="rotate(-9 44 68)"/>
   <ellipse class="${cls}" cx="76" cy="68" rx="11" ry="16" transform="rotate(9 76 68)"/>
   ${[0, 1, 2].map((i) => D(39 + i * 4, 52, 1.3, "pv-dot pv-dot-on")).join("")}
   ${[0, 1, 2].map((i) => D(71 + i * 4, 52, 1.3, "pv-dot pv-dot-on")).join("")}`;

/* Two pans and, where it matters, the seam between them. */
const panes = (left, right, active = -1, extra = "") =>
  `${RECT(12, 38, 40, 40, active === 0 ? "pv-panel pv-panel-on" : "pv-panel")}
   ${RECT(68, 38, 40, 40, active === 1 ? "pv-panel pv-panel-on" : "pv-panel")}
   ${T(32, 87, left, "pv-word pv-word-xs")}${T(88, 87, right, "pv-word pv-word-xs")}
   ${extra}`;

const seam = (left, right, extra = "") =>
  `${L("M60 16 V104", "pv-seam")}${T(32, 64, left, "pv-word pv-word-xs")}${T(88, 64, right, "pv-word pv-word-xs")}${extra}`;

/* A loop with an arrowhead, and optionally a way out. */
const loop = (broken = false) => {
  const ring = broken
    ? `${L("M78 40 A26 26 0 1 1 44 41", "pv-ring")}`
    : `${L("M34 60 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0", "pv-ring")}`;
  return `${ring}${L("M54 30 L61 33 L54 37", "pv-line")}${B(60, 60, 3.4)}${
    broken ? L("M70 26 C86 20 96 30 98 44", "pv-flow") + L("M92 38 L98 45 L103 37", "pv-line") : ""
  }`;
};

/* Duration bars: the length is the time, so four in and six out cannot be
   misread as the same thing. */
const durations = (pairs, active = -1) =>
  pairs
    .map(([label, value], i) => {
      const y = 46 + i * 24;
      const w = Math.round(value * 7);
      return `${T(16, y + 4, label, "pv-word pv-word-xs", "start")}
        ${RECT(42, y - 6, w, 12, i === active ? "pv-panel pv-panel-on" : "pv-panel", 5)}
        ${T(46 + w, y + 3.4, String(value), "pv-word pv-word-xs", "start")}`;
    })
    .join("");

/* A 0–100 meter for the practices that ask "how true does this feel": a bar
   filled to the answer, with both ends named, so the number is never guessed. */
const meter = (pct, label = "") =>
  `${RECT(20, 58, 80, 10, "pv-panel", 5)}${RECT(20, 58, Math.max(6, Math.round(pct * 0.8)), 10, "pv-panel pv-panel-on", 5)}
   ${B(20 + pct * 0.8, 63, 4)}${T(20, 84, "0", "pv-word pv-word-xs", "start")}${T(100, 84, "100", "pv-word pv-word-xs", "end")}
   ${label ? T(60, 38, label, "pv-word pv-word-xs") : ""}`;

/* Six versions on one page. The practice is about a mind that has built six
   versions of a conversation that has not happened, so the page itself is the
   picture: one line for the scenario, six ruled versions under it. Each step
   writes one more line, and the last step closes the page. */
const VERSION_ROWS = [46, 57, 68, 79, 90, 101];
const versionsPage = (step) => {
  const written =
    step === 0
      ? {}
      : step === 1
      ? { 0: "fact", 1: "assumption", 2: "fear" }
      : { 0: "fact", 1: "assumption", 2: "fear", 3: "worst", 4: "best" };
  const lead = step === 2 ? 3 : step === 3 ? 4 : -1;
  const rows = VERSION_ROWS.map((y, i) => {
    const w = written[i];
    return `${L(`M32 ${y} H94`, w ? "pv-line" : "pv-faint")}
      ${w ? T(48, y - 4.5, w, `pv-word pv-word-xs${i === lead ? " pv-word-lead" : ""}`) : ""}
      ${D(26, y - 3, 1.2, w ? "pv-dot pv-dot-on" : "pv-dot")}`;
  }).join("");
  if (step === 4) {
    return `${RECT(26, 24, 70, 82, "pv-panel", 4)}
      ${L("M34 24 V106", "pv-line")}
      ${L("M96 32 H102 M96 48 H102 M96 64 H102 M96 80 H102", "pv-faint")}
      ${T(60, 70, "set down", "pv-word pv-word-xs")}`;
  }
  return `${RECT(20, 14, 80, 96, "pv-panel", 5)}
    ${L("M32 28 H88", "pv-line")}
    ${L("M30 33 H90", "pv-faint")}${rows}`;
};

/* A gap that can be widened. The two marks on the time line start close and
   move apart with every step, and the widths already passed stay as small
   ticks, so the card reads as a ruler of the same gap getting bigger. */
const GAP_WIDTHS = [10, 22, 34, 44, 54, 62];
const gapBetween = (step) => {
  const y = 62;
  const half = GAP_WIDTHS[step] / 2;
  const l = 60 - half;
  const r = 60 + half;
  const inner = [
    `${D(60, y, 2.4, "pv-dot pv-dot-on")}`,
    `${G(60, y, 7)}${D(60, y, 2.6, "pv-dot pv-dot-on")}`,
    `<circle class="pv-ring" cx="50" cy="62" r="4"/><circle class="pv-ring" cx="70" cy="62" r="4"/>`,
    `${L("M54 48 q5 -7 11 0", "pv-line")}`,
    `${L("M52 46 q5 -7 11 0", "pv-line")}${L("M58 54 q5 -7 11 0", "pv-faint")}`,
    `${L(`M${l + 8} 58 q5 -8 10 0 t10 0`, "pv-line")}${T(60, 96, "one breath", "pv-word pv-word-xs")}`,
  ][step];
  return `${RECT(l, y - 9, half * 2, 18, "pv-panel", 9)}
    ${L(`M14 ${y} H${l}`, "pv-line")}${L(`M${r} ${y} H106`, "pv-line")}
    ${L(`M${l} 44 V80`, "pv-line")}${L(`M${r} 44 V80`, "pv-line")}
    ${L(`M${l - 5} 36 H${l + 5}`, "pv-faint")}${L(`M${r - 5} 36 H${r + 5}`, "pv-faint")}
    ${B(16, y, 4)}${B(104, y, 3.4)}${inner}`;
};

/* Thought beside the evidence. Two columns, named, so the skill is visible as
   two different things side by side rather than one box with a label on it. */
const truthMeter = (pct, label) => `${T(60, 82, label, "pv-word pv-word-xs")}
  ${RECT(22, 90, 76, 8, "pv-panel", 4)}
  ${RECT(22, 90, Math.max(5, Math.round(pct * 0.76)), 8, "pv-panel pv-panel-on", 4)}
  ${B(22 + pct * 0.76, 94, 3.2)}
  ${T(22, 108, "0", "pv-word pv-word-xs", "start")}${T(98, 108, "100", "pv-word pv-word-xs", "end")}`;
const thoughtSide = `${RECT(13, 32, 44, 34, "pv-panel", 6)}
  ${L("M20 42 H48", "pv-line")}${L("M20 51 H44", "pv-line")}${L("M20 60 H37", "pv-line")}`;
const evidenceSide = (mode) => {
  if (mode === "camera")
    return `${RECT(63, 32, 44, 34, "pv-panel", 6)}
      <circle class="pv-ring" cx="78" cy="47" r="7"/><circle class="pv-core" cx="78" cy="47" r="2.6"/>
      ${L("M72 53 L68 58", "pv-line")}${L("M90 41 H100", "pv-faint")}${L("M90 53 H97", "pv-faint")}`;
  if (mode === "unknown")
    return `${RECT(63, 32, 44, 34, "pv-faint", 6)}${T(85, 53, "?", "pv-word pv-word-lg")}`;
  if (mode === "also")
    return `${RECT(63, 32, 44, 34, "pv-panel pv-panel-on", 6)}
      ${L("M76 49 l5 6 l10 -13", "pv-line")}`;
  return `${RECT(63, 32, 44, 34, "pv-faint", 6)}`;
};
const sideBySide = (step) => {
  const head = `${T(35, 24, "thought", "pv-word pv-word-xs")}${T(85, 24, "camera", "pv-word pv-word-xs")}`;
  const meter = step === 1 ? truthMeter(0.72, "how true it feels") : step === 5 ? truthMeter(0.35, "and now") : "";
  const right =
    step === 2 ? evidenceSide("camera") : step === 3 ? evidenceSide("unknown") : step === 4 || step === 5 ? evidenceSide("also") : evidenceSide();
  return `${head}${thoughtSide}${right}${meter}`;
};

/* The charge dial, 0 to 10, with the needle at a value. */
const dial = (value, label = "") => {
  const a = Math.PI * (1 - value / 10);
  const x = 60 + Math.cos(a) * 32;
  const y = 84 - Math.sin(a) * 32;
  return `${L("M26 84 A38 38 0 0 1 94 84", "pv-faint")}
    ${L("M60 84 V72", "pv-faint")}
    ${L(`M60 84 L${x.toFixed(1)} ${y.toFixed(1)}`, "pv-line")}
    ${B(60, 84, 3)}${T(32, 95, "0", "pv-word pv-word-xs", "end")}${T(88, 95, "10", "pv-word pv-word-xs", "start")}
    ${label ? T(60, 26, label, "pv-word pv-word-xs") : ""}`;
};

/* Named pills, one lit. */
const tags = (words, active = -1, y0 = 30) =>
  words
    .map((w, i) => {
      const y = y0 + i * 19;
      return `${RECT(22, y - 11, 76, 17, i === active ? "pv-panel pv-panel-on" : "pv-panel", 8)}
        ${T(60, y, w, `pv-word pv-word-xs${i === active ? " pv-word-lead" : ""}`)}`;
    })
    .join("");

const wave = (y, cls = "pv-line") => L(`M10 ${y} q12 -10 24 0 t24 0 t24 0 t24 0`, cls);

const clock = (label = "") =>
  `<circle class="pv-ring" cx="60" cy="56" r="25"/>
   ${L("M60 56 V40", "pv-line")}${L("M60 56 L72 62", "pv-line")}
   ${B(60, 56, 2.4)}${[0, 1, 2, 3].map((i) => D(60 + Math.cos((i * Math.PI) / 2) * 25, 56 + Math.sin((i * Math.PI) / 2) * 25, 1.8)).join("")}
   ${label ? T(60, 94, label, "pv-word pv-word-xs") : ""}`;

const blocks = (lifted = false) =>
  `${RECT(34, 82, 52, 12, "pv-panel", 6)}
   ${RECT(40, 64, 40, 12, "pv-panel", 6)}
   ${RECT(48, lifted ? 30 : 46, 24, 11, lifted ? "pv-panel pv-panel-on" : "pv-panel", 5)}
   ${lifted ? L("M60 40 V22", "pv-line") + L("M54 28 L60 21 L66 28", "pv-line") : ""}`;

/* A short line standing for a sentence the practice asks you to write. */
const sentence = (y = 62, width = 76, label = "") =>
  `${L(`M${60 - width / 2} ${y} H${60 + width / 2}`, "pv-line")}${label ? T(60, y - 12, label, "pv-word pv-word-xs") : ""}`;

/* The countdown used by the grounding practices: a large numeral and that many
   dots, so the eye does not need the sentence. */
const countDown = (n, rows = "") => {
  const dots = Array.from({ length: n }, (_, i) => D(60 - (n - 1) * 7 + i * 14, 92, 3.6, i === 0 ? "pv-dot pv-dot-on" : "pv-dot")).join("");
  return `${T(60, 56, String(n), "pv-word pv-word-big")}${dots}${rows}`;
};

/* ---------------- guides ----------------

   One entry per practice. Labels are the practice's own instructions, shortened
   to what fits under the drawing; the steps themselves are unchanged. */

const GUIDES = {
  "pre-conversation": {
    name: "Feet, breath, one intention",
    stages: [
      ["Both feet flat", `${feet()}${T(60, 98, "press, release", "pv-word pv-word-xs")}`],
      ["Breathe in four, out six", durations([["in", 4], ["out", 6]], 0)],
      ["What they should feel", `${RECT(24, 32, 72, 26, "pv-panel", 10)}${L("M46 58 L40 68 L56 58", "pv-panel")}${T(60, 49, "heard", "pv-word pv-word-sm")}${T(60, 84, "name it", "pv-word pv-word-xs")}`],
      ["What is true of you", `${B(60, 32, 5)}${L("M60 40 V90", "pv-line")}${T(74, 66, "steady", "pv-word pv-word-xs", "start")}`],
      ["Walk in with that", `${RECT(32, 26, 30, 68, "pv-panel", 4)}${L("M62 26 L90 40 V92 L62 92 Z", "pv-line")}${T(47, 64, "in", "pv-word pv-word-xs")}`],
    ],
  },

  "five-senses": {
    name: "Five senses down to one",
    stages: [
      ["Five things you can see", ladder([["SEE", 5], ["TOUCH", 4], ["HEAR", 3], ["SMELL", 2], ["TASTE", 1]], 0)],
      ["Four things you can touch", ladder([["SEE", 5], ["TOUCH", 4], ["HEAR", 3], ["SMELL", 2], ["TASTE", 1]], 1)],
      ["Three things you can hear", ladder([["SEE", 5], ["TOUCH", 4], ["HEAR", 3], ["SMELL", 2], ["TASTE", 1]], 2)],
      ["Two things you can smell", ladder([["SEE", 5], ["TOUCH", 4], ["HEAR", 3], ["SMELL", 2], ["TASTE", 1]], 3)],
      ["One thing you can taste", ladder([["SEE", 5], ["TOUCH", 4], ["HEAR", 3], ["SMELL", 2], ["TASTE", 1]], 4)],
      ["One breath, look again", `${wave(52, "pv-faint")}${wave(68)}${T(60, 92, "look around once", "pv-word pv-word-xs")}`],
    ],
  },

  "body-scan": {
    name: "Feet, then slowly up",
    stages: [
      ["Start at the feet", body("feet")],
      ["Move up, slowly", `${body("hips")}${L("M52 100 V36", "pv-flow")}${L("M47 43 L52 35 L57 43", "pv-line")}`],
      ["Where it is tight", `${body("shoulders")}${T(94, 56, "tight", "pv-word pv-word-xs", "start")}`],
      ["Breathe near it, three times", `${body("chest")}${wave(84, "pv-faint")}`],
      ["The whole body at once", body("whole")],
    ],
  },

  "thought-observation": {
    name: "Label it, watch it leave",
    stages: [
      ["Rest on the breath", `${B(60, 60, 6)}<circle class="pv-ring" cx="60" cy="60" r="22"/>`],
      ["Label the thought", `${RECT(22, 40, 76, 22, "pv-panel", 9)}${T(60, 55, "PLANNING", "pv-word pv-word-sm")}`],
      ["Watch it finish", `${RECT(14, 44, 40, 20, "pv-panel", 8)}${L("M60 54 H96", "pv-flow")}${L("M88 48 L97 54 L88 60", "pv-line")}`],
      ["Carried off? Come back", `${L("M78 44 C60 30 38 40 40 60", "pv-flow")}${L("M34 54 L40 61 L47 55", "pv-line")}${B(60, 70, 3.4)}`],
      ["You are the one noticing", `<circle class="pv-ring" cx="60" cy="50" r="20"/><circle class="pv-core" cx="60" cy="50" r="5"/>${T(60, 82, "the watcher", "pv-word pv-word-xs")}`],
    ],
  },

  "emotional-acceptance": {
    name: "Name it, give it room",
    stages: [
      ["Name what is here", tags(["ANGER", "SHAME", "GRIEF", "FEAR"])],
      ["Find it in the body", body("chest")],
      ["This is here, and allowed", `<circle class="pv-ring" cx="60" cy="58" r="30"/>${T(60, 56, "HERE", "pv-word pv-word-sm")}${T(60, 72, "allowed", "pv-word pv-word-xs")}`],
      ["Breathe around it", `<circle class="pv-ring" cx="60" cy="60" r="28" stroke-dasharray="2 6"/><circle class="pv-ring" cx="60" cy="60" r="18"/>${B(60, 60, 4)}${L("M78 34 A34 34 0 0 1 86 62", "pv-flow")}`],
      ["Notice it shift", `${L("M24 66 q18 -14 36 0 t36 0", "pv-line")}${T(60, 88, "nothing stays", "pv-word pv-word-xs")}${T(60, 98, "at one heat", "pv-word pv-word-xs")}`],
    ],
  },

  "mindful-listening": {
    name: "Set the reply down",
    stages: [
      ["Set your reply down", `${panes("them", "reply", 0)}${L("M74 70 H102", "pv-line")}${L("M96 66 L102 70 L96 74", "pv-line")}`],
      ["Listen for the feeling", `${panes("words", "under it", -1)}${L("M14 74 q12 -6 24 0 t24 0", "pv-flow")}`],
      ["Reflect one sentence back", `${panes("them", "you", 0)}${L("M80 34 C64 26 52 30 44 40", "pv-flow")}${L("M50 34 L43 41 L51 47", "pv-line")}`],
      ["Ask one real question", `${RECT(30, 30, 60, 34, "pv-panel", 10)}${T(60, 52, "?", "pv-word pv-word-lg")}${T(60, 84, "before your view", "pv-word pv-word-xs")}`],
      ["Notice composing, come back", `${L("M20 46 H72", "pv-faint")}${L("M20 62 H54", "pv-line")}${T(60, 90, "stop the draft", "pv-word pv-word-xs")}`],
    ],
  },

  transitions: {
    name: "One seam, one breath",
    stages: [
      ["Stop before the next thing", `${RECT(46, 26, 7, 58, "pv-panel", 3)}${RECT(67, 26, 7, 58, "pv-panel", 3)}${T(60, 100, "pause", "pv-word pv-word-xs")}`],
      ["One breath, feel your feet", `${wave(24, "pv-line")}${feet()}`],
      ["What are you still carrying", `${L("M38 48 q22 -16 44 0", "pv-line")}${RECT(40, 54, 40, 30, "pv-panel", 8)}${T(60, 74, "last hour", "pv-word pv-word-xs")}`],
      ["Put it down in one sentence", `${RECT(34, 86, 52, 8, "pv-panel", 4)}${L("M60 60 V82", "pv-flow")}${L("M54 76 L60 83 L66 76", "pv-line")}`],
      ["One word for how you arrive", `${T(60, 66, "HERE", "pv-word pv-word-lg pv-word-lead")}${wave(88, "pv-faint")}`],
    ],
  },

  "transitions": {
    name: "Close one moment, arrive in the next",
    stages: [
      ["Stop before the next thing", `${RECT(28, 34, 64, 52, "pv-panel", 8)}${T(60, 61, "PAUSE", "pv-word pv-word-sm")}`],
      ["Feel your feet", feet()],
      ["Notice what you are carrying", `${L("M20 42 C38 18 82 18 100 42", "pv-line")}${B(60, 42, 7)}${T(60, 84, "last hour", "pv-word pv-word-xs")}`],
      ["Set it down in one sentence", `${RECT(27, 28, 66, 42, "pv-panel", 8)}${L("M38 42 H82 M38 52 H72", "pv-line")}${T(60, 88, "set down", "pv-word pv-word-xs")}`],
      ["Choose how you want to arrive", `${L("M20 72 Q60 18 100 72", "pv-line")}${B(60, 38, 7)}${T(60, 92, "arrive", "pv-word pv-word-xs")}`],
    ],
  },

  "activation": {
    name: "Read the signal, not just the charge",
    stages: [
      ["Rate the charge", `${B(60, 54, 22)}${T(60, 58, "0–10", "pv-word pv-word-sm")}`],
      ["Locate the first body signal", body("chest")],
      ["Look at the moment before", `${L("M18 58 H102", "pv-line")}${B(35, 58, 5)}${B(60, 58, 5)}${B(85, 58, 5)}${T(60, 88, "just before", "pv-word pv-word-xs")}`],
      ["Name what felt at stake", `${ladder([["SAFETY", 4], ["RESPECT", 3], ["BELONGING", 2], ["CONTROL", 1]], 0)}`],
      ["Put the meaning into words", `${RECT(22, 30, 76, 42, "pv-panel", 8)}${L("M34 45 H86 M34 56 H76", "pv-line")}`],
      ["Let the body settle", `${wave(45, "pv-faint")}${wave(60)}${wave(75, "pv-faint")}`],
      ["Rate the charge again", `${B(60, 54, 22)}${T(60, 58, "0–10", "pv-word pv-word-sm")}${T(60, 90, "notice the change", "pv-word pv-word-xs")}`],
    ],
  },

  "triggers": {
    name: "Map the moment and its old meaning",
    stages: [
      ["Choose the moment that lands hard", `${B(60, 54, 19)}${T(60, 58, "moment", "pv-word pv-word-xs")}`],
      ["Finish the sentence in your words", `${RECT(20, 30, 80, 42, "pv-panel", 8)}${L("M32 44 H88 M32 56 H78", "pv-line")}`],
      ["Rate the charge", `${B(60, 54, 22)}${T(60, 58, "0–10", "pv-word pv-word-sm")}`],
      ["Locate the voice behind the meaning", `${B(60, 28, 7)}${L("M60 35 V55 M60 55 L34 82 M60 55 L86 82", "pv-line")}${B(34, 82, 5)}${B(86, 82, 5)}`],
      ["Offer a more accurate sentence", `${RECT(22, 30, 76, 42, "pv-panel", 8)}${L("M34 44 H86 M34 56 H76", "pv-line")}`],
      ["Say it once, then let it be", `${wave(50, "pv-faint")}${T(60, 88, "let it settle", "pv-word pv-word-xs")}`],
    ],
  },

  "rumination": {
    name: "Give the loop a place, then step out",
    stages: [
      ["Name the loop", `${L("M30 55 C30 22 90 22 90 55 C90 88 30 88 30 55", "pv-line")}${T(60, 59, "loop", "pv-word pv-word-xs")}`],
      ["Check for an action", `${L("M24 58 H96", "pv-line")}${B(60, 58, 15)}${T(60, 62, "?", "pv-word pv-word-sm")}`],
      ["Choose action or what it protects", `${L("M60 30 V48 M60 48 L34 78 M60 48 L86 78", "pv-line")}${B(34, 78, 6)}${B(86, 78, 6)}`],
      ["Give it an appointment", `${B(60, 52, 22)}${L("M60 52 V36 M60 52 L74 60", "pv-line")}`],
      ["Move your body for two minutes", `${L("M34 76 L48 54 L60 68 L74 42 L88 56", "pv-line")}${T(60, 91, "move", "pv-word pv-word-xs")}`],
      ["Return only at the appointment", `${L("M25 62 C42 28 78 28 95 62", "pv-line")}${B(60, 45, 6)}${T(60, 90, "not yet", "pv-word pv-word-xs")}`],
    ],
  },

  "self-compassion": {
    name: "The tone you use on yourself",
    stages: [
      ["Something you are hard on", `${B(60, 52, 11)}<circle class="pv-now" cx="60" cy="52" r="18"/>${T(60, 88, "bring it to mind", "pv-word pv-word-xs")}`],
      ["Would you say it to someone you love", `${L("M18 50 L44 44 L40 58 L18 64 Z", "pv-line")}${L("M78 46 H104", "pv-faint")}${L("M78 62 H96", "pv-faint")}`],
      ["A hand where it sits", `${body("chest")}${L("M44 56 q16 14 32 0", "pv-line")}`],
      ["This is hard. May I be gentler", `${sentence(52, 70, "this is hard")}${sentence(74, 50, "be gentler")}`],
      ["What do you actually need", tags(["REST", "REPAIR", "HELP", "HONESTY"], -1, 26)],
      ["One small version, today", `${L("M20 92 H74", "pv-faint")}${L("M46 78 H72", "pv-line")}${B(76, 78, 4)}`],
    ],
  },

  activation: {
    name: "Reading your own charge",
    stages: [
      ["Rate the charge, 0 to 10", dial(6, "charge")],
      ["The first body signal", body("jaw")],
      ["What came just before", `${L("M14 62 H106", "pv-faint")}${D(60, 62, 3.4, "pv-dot pv-dot-on")}${T(60, 48, "30 seconds", "pv-word pv-word-xs")}${T(60, 82, "then this", "pv-word pv-word-xs")}`],
      ["What felt at stake", tags(["SAFETY", "RESPECT", "BELONGING", "CONTROL"])],
      ["My body read this as…", `${sentence(60, 78, "a threat to")}${L("M82 60 H100", "pv-faint")}`],
      ["Breathe out, four times", durations([["in", 4], ["out", 8]], 1)],
      ["Rate the charge again", dial(4, "now")],
    ],
  },

  "stimulus-response": {
    name: "Widening the gap",
    stages: [
      ["Replay it slowly", gapBetween(0)],
      ["The instant before you spoke", gapBetween(1)],
      ["A feeling, a story, or both", gapBetween(2)],
      ["The story, in one sentence", gapBetween(3)],
      ["One other thing also true", gapBetween(4)],
      ["Give me a minute", gapBetween(5)],
    ],
  },

  triggers: {
    name: "Where the trigger came from",
    stages: [
      ["Just the facts", `${[0, 1, 2]
        .map((i) => `${L(`M24 ${42 + i * 16} l4 4 l7 -8`, "pv-line")}${L(`M44 ${42 + i * 16} H96`, "pv-faint")}`)
        .join("")}`],
      ["The first three seconds", `${L("M20 62 H100", "pv-faint")}${[0, 1, 2].map((i) => D(34 + i * 16, 62, 3.4, i === 2 ? "pv-dot pv-dot-on" : "pv-dot")).join("")}`],
      ["What you assumed about you", `${body("head")}${RECT(30, 26, 60, 18, "pv-panel", 9)}${T(60, 39, "they think…", "pv-word pv-word-xs")}`],
      ["When people ___, I hear ___", `${L("M18 56 H56", "pv-faint")}${L("M70 56 H104", "pv-faint")}${T(60, 76, "finish it", "pv-word pv-word-xs")}`],
      ["Where you first learned it", `${L("M18 72 H96", "pv-faint")}${D(30, 72, 2.4)}${D(60, 72, 2.4)}${D(90, 72, 3.6, "pv-dot pv-dot-on")}${L("M34 60 L78 44", "pv-flow")}`],
      ["One truer sentence", `${sentence(58, 84)}${T(60, 82, "you can offer", "pv-word pv-word-xs")}${T(60, 93, "yourself", "pv-word pv-word-xs")}`],
    ],
  },

  "body-signals": {
    name: "What the body is asking for",
    stages: [
      ["Rate the charge first", dial(6, "charge")],
      ["Scan jaw, shoulders, hands, gut", body("jaw")],
      ["Name its shape or temperature", `<circle class="pv-blob" cx="60" cy="58" r="22"/>${T(60, 92, "tight · cold", "pv-word pv-word-xs")}`],
      ["What might it be asking for", `${RECT(26, 34, 68, 26, "pv-panel", 10)}${T(60, 52, "space? water?", "pv-word pv-word-xs")}`],
      ["Do the smallest thing", `${RECT(46, 46, 28, 40, "pv-panel", 6)}${L("M46 58 H74", "pv-faint")}${L("M46 70 H74", "pv-faint")}`],
      ["Rate the charge again", dial(4, "now")],
    ],
  },

  "thought-vs-fact": {
    name: "Thought, or fact",
    stages: [
      ["The thought, exactly", sideBySide(0)],
      ["How true it feels", sideBySide(1)],
      ["What a camera would record", sideBySide(2)],
      ["What you cannot see", sideBySide(3)],
      ["The generous alternative", sideBySide(4)],
      ["Rate it again", sideBySide(5)],
    ],
  },

  rumination: {
    name: "Loop, then the way out",
    stages: [
      ["Name the loop", loop(false)],
      ["Is there an action? If yes, do it", `${L("M60 88 V44", "pv-flow")}${L("M54 52 L60 43 L66 52", "pv-line")}${T(60, 98, "one action", "pv-word pv-word-xs")}`],
      ["If no, what is it preventing", `${L("M60 40 l24 10 v18 q0 20 -24 28 q-24 -8 -24 -28 V50 Z", "pv-ring")}${B(60, 62, 4)}`],
      ["A fifteen-minute appointment", clock("later today")],
      ["Move for two minutes", `${L("M34 96 H52", "pv-faint")}${L("M64 96 H82", "pv-faint")}${L("M40 84 H58", "pv-faint")}${L("M70 84 H88", "pv-faint")}`],
      ["Return only at the appointment", `${clock("and close it")}`],
    ],
  },

  "after-difficult": {
    name: "Let the body finish first",
    stages: [
      ["Rate how activated you are", dial(7, "activated")],
      ["Ten longer exhales", durations([["in", 4], ["out", 7]], 1)],
      ["What I meant", sentence(62, 78, "what I meant")],
      ["What I said", sentence(62, 78, "what I said")],
      ["What I would keep", sentence(62, 78, "what I keep")],
      ["One thing to repair", `${L("M18 60 H50", "pv-flow")}${L("M42 54 L51 60 L42 66", "pv-line")}${L("M70 60 H102", "pv-faint")}${T(60, 84, "one repair", "pv-word pv-word-xs")}`],
      ["One thing you handled better", `${L("M60 30 L66 50 L86 52 L70 66 L75 86 L60 74 L45 86 L50 66 L34 52 L54 50 Z", "pv-panel pv-panel-on")}`],
      ["Rate it once more", dial(5, "now")],
    ],
  },

  "ninety-second-reset": {
    name: "Ninety seconds, no decisions",
    stages: [
      ["Phone face down, or on hold", `${RECT(36, 30, 48, 62, "pv-panel", 8)}${RECT(44, 38, 32, 44, "pv-faint", 3)}${T(60, 100, "face down", "pv-word pv-word-xs")}`],
      ["Feet, and a slow exhale", `${wave(24)}${feet()}`],
      ["Name it: anger, shame, fear, grief", tags(["ANGER", "SHAME", "FEAR", "GRIEF"], 0, 28)],
      ["Breathe the full ninety seconds", `${wave(58)}${T(96, 46, "90s", "pv-word pv-word-xs", "end")}${D(88, 54, 2.4)}`],
      ["Now: what do you want next", `${L("M20 62 H82", "pv-flow")}${L("M74 56 L83 62 L74 68", "pv-line")}${T(60, 90, "after the wave", "pv-word pv-word-xs")}`],
    ],
  },

  "return-to-yourself": {
    name: "Back to your own weather",
    stages: [
      ["Stop performing", `${L("M22 92 H98", "pv-faint")}${L("M34 64 q6 -22 22 -22 q16 0 22 22 q-9 18 -22 18 q-13 0 -22 -18 z", "pv-line")}${D(50, 60, 2.4)}${D(72, 60, 2.4)}${T(94, 76, "off", "pv-word pv-word-xs", "end")}`],
      ["What do you actually think", sentence(58, 80, "when nobody is asking")],
      ["One thing you agreed with but did not mean", `${L("M24 56 H80", "pv-line")}${L("M70 46 L86 66", "pv-line")}`],
      ["One thing you wanted and did not ask", `${L("M40 62 q20 -18 40 0", "pv-line")}${L("M40 62 v18 q20 12 40 0 V62", "pv-line")}`],
      ["One small honest act", `${L("M20 92 H70", "pv-faint")}${L("M44 78 H68", "pv-line")}${B(72, 78, 4)}`],
    ],
  },

  "before-you-respond": {
    name: "Read, feel, then rewrite",
    stages: [
      ["Read it once, no reply", `${RECT(20, 38, 80, 46, "pv-panel", 8)}${L("M30 52 H84", "pv-faint")}${L("M30 64 H76", "pv-faint")}${L("M30 76 H60", "pv-faint")}`],
      ["The feeling, and the ask", tags(["THE FEELING", "THE ASK"], 0, 40)],
      ["Write it, do not send", `${sentence(52, 80, "first draft")}${L("M88 50 L104 66", "pv-line")}${L("M104 50 L88 66", "pv-line")}`],
      ["One less accusation, one more request", `${sentence(50, 74, "draft one")}${sentence(78, 50, "draft two")}`],
      ["Send the second, or wait", `${L("M34 40 H86", "pv-panel")}${L("M34 40 V96 H86 V40", "pv-line")}${L("M34 60 H86", "pv-faint")}`],
    ],
  },

  "overthinking-pause": {
    name: "Six versions, one page",
    stages: [
      ["The scenario, in one line", versionsPage(0)],
      ["Fact, assumption, fear", versionsPage(1)],
      ["Worst version: one real step", versionsPage(2)],
      ["Best version: am I ready", versionsPage(3)],
      ["I will know more when I know more", versionsPage(4)],
    ],
  },

  "release-the-loop": {
    name: "Empty the loop onto a page",
    stages: [
      ["Write the loop at the top", `${RECT(24, 32, 72, 56, "pv-faint", 6)}${L("M32 46 H88", "pv-line")}${L("M32 58 H74", "pv-faint")}`],
      ["List everything considered", `${[0, 1, 2, 3, 4, 5].map((i) => D(34 + (i % 3) * 22, 50 + Math.floor(i / 3) * 18, 3)).join("")}`],
      ["Circle the one still open", `<circle class="pv-ring" cx="56" cy="68" r="10"/>${D(56, 68, 3, "pv-dot pv-dot-on")}`],
      ["Next action, and when", `${L("M22 32 H84", "pv-line")}${L("M22 44 H64", "pv-faint")}${L("M76 66 V60", "pv-line")}${L("M76 66 L84 70", "pv-line")}${B(76, 66, 2.2)}<circle class="pv-ring" cx="76" cy="76" r="16"/>${[0, 1, 2, 3].map((i) => D(76 + Math.cos((i * Math.PI) / 2) * 16, 76 + Math.sin((i * Math.PI) / 2) * 16, 1.4)).join("")}${T(76, 104, "when", "pv-word pv-word-xs")}`],
      ["Close the page", `${RECT(26, 36, 52, 56, "pv-panel", 5)}${L("M78 36 L96 30 V86 L78 92 Z", "pv-line")}`],
      ["Breathe out longer until it fades", durations([["in", 4], ["out", 8]], 1)],
    ],
  },

  "weather-report": {
    name: "Weather, then forecast",
    stages: [
      ["Name the weather", `${L("M30 66 q0 -16 18 -14 q4 -12 16 -8 q14 2 14 14 q10 2 10 10 H30 q-6 -2 -4 -12 z", "pv-line")}${[46, 58, 70].map((x, i) => L(`M${x} 74 l-5 10`, "pv-faint")).join("")}`],
      ["The temperature", `${L("M52 34 q0 -8 8 -8 q8 0 8 8 v34 q8 6 0 14 q-8 6 -16 0 q-8 -8 0 -14 z", "pv-ring")}${B(60, 74, 4)}`],
      ["What is moving, what is stuck", `${L("M20 52 H66", "pv-flow")}${L("M58 46 L67 52 L58 58", "pv-line")}${L("M78 76 H102", "pv-faint")}`],
      ["The forecast", `${L("M18 74 H86", "pv-faint")}${L("M76 66 L88 74 L76 82", "pv-line")}${D(30, 74, 3)}`],
      ["Share the forecast, not just the storm", `${RECT(16, 40, 40, 28, "pv-panel", 10)}${RECT(64, 40, 40, 28, "pv-panel pv-panel-on", 10)}${T(36, 82, "weather", "pv-word pv-word-xs")}${T(84, 82, "forecast", "pv-word pv-word-xs")}`],
    ],
  },

  "moment-of-perspective": {
    name: "Step back to see the shape",
    stages: [
      ["Three neutral sentences", `${L("M20 44 H96", "pv-faint")}${L("M20 58 H88", "pv-faint")}${L("M20 72 H94", "pv-faint")}`],
      ["The story you added", `${L("M20 44 H96", "pv-faint")}${L("M20 58 H88", "pv-faint")}${wave(76)}`],
      ["A week, a year, five years", `${RECT(40, 40, 40, 40, "pv-faint", 6)}${RECT(28, 28, 64, 64, "pv-faint", 8)}${RECT(16, 16, 88, 88, "pv-panel", 10)}`],
      ["Someone who loves you and disagrees", `${B(32, 54, 6)}${B(88, 54, 6)}${L("M42 54 H78", "pv-flow")}`],
      ["What is this asking you to get better at", `${L("M20 96 H64", "pv-faint")}${L("M64 96 V84")}${L("M58 90 L64 83 L70 90", "pv-line")}${T(66, 74, "one step", "pv-word pv-word-xs", "start")}`],
    ],
  },

  "inner-safety": {
    name: "A room inside the room",
    stages: [
      ["Back supported, feet down", `${L("M40 30 V72 H78", "pv-line")}${L("M40 72 V94 M78 72 V94", "pv-line")}${L("M30 96 H86", "pv-faint")}${RECT(46, 62, 26, 6, "pv-faint", 2)}`],
      ["A place where nothing is required", `${L("M14 84 Q60 34 106 84", "pv-faint")}${B(60, 70, 5)}`],
      ["Light, temperature, one sound", `${D(84, 34, 7)}${L("M84 24 V18 M94 34 H100 M84 44 V50 M74 34 H68", "pv-faint")}${T(60, 100, "one detail", "pv-word pv-word-xs")}`],
      ["Your body is still here", body("whole")],
      ["I can come back here", `${RECT(26, 38, 68, 42, "pv-panel", 10)}${T(60, 55, "I can", "pv-word pv-word-xs")}${T(60, 68, "come back", "pv-word pv-word-xs")}`],
      ["Keep one detail with you", `${L("M60 34 L65 52 L84 54 L69 67 L73 86 L60 75 L47 86 L51 67 L36 54 L55 52 Z", "pv-panel pv-panel-on")}`],
    ],
  },

  "sensory-grounding": {
    name: "Five, four, three, two, one",
    stages: [
      ["Five things you can see", countDown(5, T(60, 76, "one at a time", "pv-word pv-word-xs"))],
      ["Four things you can feel", countDown(4, T(60, 76, "texture, temperature", "pv-word pv-word-xs"))],
      ["Three things you can hear", countDown(3, T(60, 76, "the quietest too", "pv-word pv-word-xs"))],
      ["Two things you can smell", countDown(2, T(60, 76, "now or in memory", "pv-word pv-word-xs"))],
      ["One thing you can taste", countDown(1, T(60, 76, "shoulders drop", "pv-word pv-word-xs"))],
    ],
  },

  "bandwidth-unload": {
    name: "Set one thing down",
    stages: [
      ["Three things taking up room", `${RECT(26, 34, 68, 16, "pv-panel", 6)}${RECT(26, 54, 68, 16, "pv-panel", 6)}${RECT(26, 74, 68, 16, "pv-panel", 6)}`],
      ["A task, a feeling, or their weather", tags(["A TASK", "A FEELING", "THEIR WEATHER"], 0, 34)],
      ["Set one down for an hour", blocks(true)],
      ["What you will do instead", sentence(62, 80, "one sentence")],
      ["Notice the space", `${L("M18 84 H60", "pv-faint")}${L("M70 84 H102", "pv-faint")}${L("M56 60 H64", "pv-line")}${L("M50 54 L58 60 L50 66", "pv-line")}${L("M70 54 L62 60 L70 66", "pv-line")}`],
    ],
  },

  "tension-space": {
    name: "Give the brace room",
    stages: [
      ["Rate the tension first", dial(6, "tension")],
      ["Where are you working hardest", body("jaw")],
      ["Notice its edges", `${G(60, 56, 10)}${L("M44 52 H36 M44 60 H38 M76 52 H84 M76 60 H82", "pv-faint")}`],
      ["Breathe behind the tension", `${body("shoulders")}${wave(94, "pv-faint")}`],
      ["Widen to the body, then the room", `${body("whole")}${L("M14 20 H106", "pv-faint")}${L("M14 108 H106", "pv-faint")}`],
      ["Rate it once more", dial(3, "now")],
    ],
  },

  "ego-unhook": {
    name: "The thought at arm's length",
    stages: [
      ["Bring the sentence to mind", `${T(60, 42, "the one that", "pv-word pv-word-xs")}${T(60, 52, "keeps returning", "pv-word pv-word-xs")}${L("M18 62 H102", "pv-line")}`],
      ["I am having the thought that…", `${RECT(14, 36, 92, 34, "pv-panel", 8)}${T(60, 50, "I am having", "pv-word pv-word-xs")}${T(60, 61, "the thought", "pv-word pv-word-xs")}`],
      ["A shape, a colour, a weight", `${B(84, 52, 9)}${L("M70 52 H26", "pv-faint")}${T(60, 86, "arm's length", "pv-word pv-word-xs")}`],
      ["Do not argue with it", `${L("M28 48 H42", "pv-line")}${L("M72 48 H86", "pv-line")}${L("M46 76 H74", "pv-faint")}${B(60, 62, 5)}`],
      ["One action that does not need it", `${L("M24 96 H74", "pv-faint")}${L("M46 80 H70", "pv-line")}${B(74, 80, 4)}`],
    ],
  },

  "sigh-tone": {
    name: "Sigh down, then hum",
    stages: [
      ["Two inhales: one, then a sniff", `${L("M26 96 V64 H60 V44 H96", "pv-line")}${D(60, 60, 2.6)}${D(96, 40, 2.6, "pv-dot pv-dot-on")}`],
      ["A long, unforced exhale", `${L("M26 40 C52 40 66 56 96 96", "pv-line")}${B(96, 96, 4)}`],
      ["Three rounds, your own pace", `${L("M18 62 q16 -14 32 0", "pv-faint")}${L("M44 62 q16 -14 32 0", "pv-faint")}${L("M70 62 q16 -14 32 0", "pv-line")}`],
      ["Hum one low note", `${wave(56)}${wave(72, "pv-faint")}${T(60, 90, "buzz in chest", "pv-word pv-word-xs")}${T(60, 100, "and lips", "pv-word pv-word-xs")}`],
      ["Your first sentence, slowly", `${RECT(22, 42, 76, 26, "pv-panel", 10)}${L("M32 54 H86", "pv-faint")}${L("M32 62 H70", "pv-faint")}`],
    ],
  },
};


/* ---------------- breathing guides ----------------

   Six breathing practices, six shapes of breath. Every figure here is driven by
   the practice's own clock: the studio writes --pv-fill (0 empty, 1 full) on
   the card on every frame, so the drawing is the breath being asked for rather
   than a picture standing beside it. Nothing in these figures animates on its
   own, and the shape holds still when motion is reduced — the phase words and
   the count still change with the clock, so the practice stays followable.

   The geometry follows the practice, not the other way round:

   - the sigh fills in two steps, because the practice asks for two inhales;
   - the square is walked a side per count, so the marker travels at a steady
     speed and each corner lands on a count;
   - the extended exhale is drawn as a dial whose lit arc is twice as long as
     the inhale's, which is what "longer than you breathed in" means;
   - four-seven-eight keeps the same full circle through the hold, so the hold
     is visibly a hold and not another breath;
   - the belly practice moves the belly first and the chest only a little;
   - the grounding breath widens a ring against a fixed horizon. */

const SQUARE_PATH = "M26 26 H94 V94 H26 Z";

/* A point on a circle around the figure's centre, measured clockwise from the
   top, so an arc can be read as the share of the breath it stands for. */
const polar = (deg, r) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [60 + Math.cos(a) * r, 58 + Math.sin(a) * r];
};

const ringArc = (from, to, r = 44, cls = "pv-arc") => {
  const [x1, y1] = polar(from, r);
  const [x2, y2] = polar(to, r);
  const large = to - from > 180 ? 1 : 0;
  return `<path class="${cls}" d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" vector-effect="non-scaling-stroke"/>`;
};

/* The lungs themselves: one disc whose size is --pv-fill, inside a fixed
   aperture that shows where full is. */
const breathBody = (extra = "") => `
  <circle class="pv-aperture" cx="60" cy="58" r="36" vector-effect="non-scaling-stroke"/>
  <circle class="pv-lung" cx="60" cy="58" r="36" vector-effect="non-scaling-stroke"/>
  <circle class="pv-lung-core" cx="60" cy="58" r="2.2"/>
  ${extra}`;

/* Two inhales: the ring at 62% is where the first breath ends and the sniff
   begins, and it is the only thing that changes between those two stages. */
const sighArt = (i) =>
  breathBody(
    `<circle class="pv-mark${i === 1 ? " pv-mark-on" : ""}" cx="60" cy="58" r="22.3" vector-effect="non-scaling-stroke"/>`
  );

/* Four equal sides, one per count. The side being breathed is the lit one, the
   dot is the count, and the word in the middle is the phase — one word at a
   time, because four labels around a 68-unit square only ever collided. */
const boxArt = (i) => {
  const sides = ["M26 26 H94", "M94 26 V94", "M94 94 H26", "M26 94 V26"];
  const words = ["IN", "HOLD", "OUT", "HOLD"];
  return `${L(SQUARE_PATH, "pv-faint")}
    ${sides.map((d, k) => L(d, k === i ? "pv-side-on" : "pv-faint")).join("")}
    <text class="pv-word pv-word-sm pv-word-lead" x="60" y="63" text-anchor="middle">${words[i]}</text>
    ${[[26, 26], [94, 26], [94, 94], [26, 94]].map(([x, y]) => D(x, y, 1.8, "pv-dot")).join("")}`;
};

/* Four in, eight out: the dial is cut in thirds, and the exhale is two of them. */
const exhaleArt = (i) =>
  breathBody(
    `${ringArc(0, 120, 44, i === 0 ? "pv-arc pv-arc-on" : "pv-arc")}
     ${ringArc(120, 360, 44, i === 1 ? "pv-arc pv-arc-on" : "pv-arc")}`
  );

/* In, hold, out. The ring stays at full size through the hold, so the pause is
   drawn as a pause; only its shimmer says "still holding". */
const holdArt = (i) =>
  breathBody(
    `<circle class="pv-hold${i === 1 ? " pv-hold-on" : ""}" cx="60" cy="58" r="44" vector-effect="non-scaling-stroke"/>`
  );

/* The belly practice: a person with the belly as the shape that moves, and the
   chest moving only a tenth as far. The outline is the same figure the other
   body practices are drawn on, so it reads as a body and not as a diagram. */
const bellyArt = () => `
  <circle class="pv-faint" cx="60" cy="16" r="8"/>
  ${L("M52 25 q8 6 16 0", "pv-faint")}
  ${L("M42 38 q18 -8 36 0", "pv-faint")}
  ${L("M46 40 L52 70 H68 L74 40", "pv-faint")}
  ${L("M43 41 L29 72 M77 41 L91 72", "pv-faint")}
  ${L("M55 70 L52 104 M65 70 L68 104", "pv-faint")}
  ${L("M47 104 H56 M64 104 H73", "pv-faint")}
  <ellipse class="pv-chest" cx="60" cy="47" rx="13" ry="7" vector-effect="non-scaling-stroke"/>
  <ellipse class="pv-belly" cx="60" cy="64" rx="15" ry="11" vector-effect="non-scaling-stroke"/>`;

/* A breath against a fixed line: the rings widen on the in-breath and settle
   back to the horizon as it leaves. */
const groundArt = () => `
  ${L("M18 96 H102", "pv-faint")}
  ${L("M60 90 V102", "pv-seam")}
  <circle class="pv-ripple" cx="60" cy="58" r="24" vector-effect="non-scaling-stroke"/>
  ${breathBody()}
  <circle class="pv-ripple" cx="60" cy="58" r="47" vector-effect="non-scaling-stroke"/>`;

const breathGuide = (id, spec) => {
  const art = {
    "physiological-sigh": sighArt,
    "box-breath": boxArt,
    "extended-exhale": exhaleArt,
    "four-seven-eight": holdArt,
    diaphragmatic: bellyArt,
    "grounding-breath": groundArt,
  }[id];
  return spec.phases.map((phase, i) => [phase.label, art ? art(i) : breathBody()]);
};

/* ---------------- building the card ---------------- */

const short = (text, words = 7) => {
  const clean = String(text).replace(/\s+/g, " ").trim();
  const parts = clean.split(" ");
  const cut = parts.slice(0, words).join(" ");
  return parts.length > words ? cut.replace(/[,.;:]$/, "") + "…" : cut.replace(/[.]$/, "");
};

const fallbackArt = (index, total) => {
  const dots = Array.from({ length: total }, (_, i) =>
    D(60 - (total - 1) * 7 + i * 14, 72, 3.2, i === index ? "pv-dot pv-dot-on" : "pv-dot")
  ).join("");
  return `${T(60, 48, String(index + 1), "pv-word pv-word-big")}${dots}`;
};

/* One practice's stages, guaranteed to have exactly as many stages as the
   practice has instructions. If a guide is missing, its steps still drive the
   drawing, so no practice is left with a decorative loop. */
function guideFor(id) {
  const ex = EXERCISES.find((e) => e.id === id);
  const breath = BREATHS[id];
  if (breath) {
    const stages = breathGuide(id, breath);
    return { name: "Breathe with the shape", stages, breath: true };
  }
  const steps = ex ? (ex.guided ? ex.guided.map((g) => g.text) : ex.steps) : [];
  const own = GUIDES[id];
  const stages = steps.map((step, i) => {
    const entry = own && own.stages[i];
    return entry ? [entry[0], entry[1]] : [short(step), fallbackArt(i, steps.length)];
  });
  if (!stages.length) stages.push(["Take one slow breath", fallbackArt(0, 1)]);
  return { name: own ? own.name : "Follow each step", stages };
}

export function visualMarkup(id) {
  const guide = guideFor(id);
  const kind = SKY[id] || "bloom";
  /* Five practices trade their film for a picture you can touch. */
  const gv = INTERACTIVE[id];
  /* One picture per step, painted a little further along than the last, so the
     card shows the practice moving without a single word inside the frame. The
     words of each step sit under the card, where they can be read. */
  const practiceImage = PRACTICE_ART[id];
  const practiceArt = practiceImage
    ? `<span class="pv-practice-art pv-art--${esc(id)}" data-practice-art aria-hidden="true"><img class="pv-art-image" src="/assets/37-motion-graphics/PNG/${practiceImage}" alt="" loading="lazy" decoding="async"><span class="pv-art-shade"></span><span class="pv-art-phase" data-breath-phase>${esc(guide.stages[0]?.[0] || "Begin")}</span><span class="pv-art-stages">${guide.stages.map(([label], i) => `<i data-at="${i}" data-label="${esc(label)}"></i>`).join("")}</span></span>`
    : "";
  const stages = guide.stages
    .map(([label], i) => {
      const u = guide.stages.length > 1 ? i / (guide.stages.length - 1) : 0.6;
      return `<g class="pv-stage" data-at="${i}" data-label="${esc(label)}">${skyArt(kind, u)}</g>`;
    })
    .join("");
  const names = guide.stages.map(([label]) => label);
  /* A filmed picture has no drawn steps, so it gets a ring of ticks at its rim:
     one tick per instruction, in the same order as the words. The tick that is
     bright is the step you are on, so the moving window still guides the
     practice, and its name says the step. */
  const ticks = guide.stages
    .map(([label], i) => {
      const n = guide.stages.length;
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const x = (60 + Math.cos(a) * 51).toFixed(1);
      const y = (60 + Math.sin(a) * 51).toFixed(1);
      return `<g class="pv-stage" data-at="${i}" data-label="${esc(label)}"><circle class="pv-tick" cx="${x}" cy="${y}" r="2.2"/></g>`;
    })
    .join("");
  /* A thin dark band under the ticks, so they stay visible on the bright part
     of a film as well as on its night. */
  const trackBase = FILM[id] && !gv
    ? `<circle class="pv-track-base" cx="60" cy="60" r="51" fill="none" stroke="rgba(10, 6, 26, 0.34)" stroke-width="9"/>`
    : "";
  const filmTrack = `<span class="pv-sky-art pv-film-track${gv ? " pv-gv-track" : ""}" aria-hidden="true"><svg class="pv-sky-svg pv-track-svg" viewBox="0 0 120 120" role="presentation" focusable="false">${trackBase}${ticks}</svg></span>`;
  return `<button class="pv${gv ? " pv-has-gv" : ""}${practiceArt ? " pv-has-practice-art" : ""}" type="button" data-orb data-run="false" data-stage="idle" data-steps="${guide.stages.length}"${guide.breath ? ' data-breath-phase-index="0"' : ""} data-name="${esc(guide.name)}" aria-label="Start this practice and follow the drawing">
    <span class="pv-frame">
      ${practiceArt || skyMarkup(id, stages)}${gv ? interactiveMarkup(id) + (practiceArt ? "" : filmTrack) : ""}
      <span class="pv-wash"></span>
      <span class="pv-tap" aria-hidden="true"><span class="pv-tap-ring"></span><span class="pv-tap-txt">Tap to begin</span></span>
      ${guide.breath ? `<span class="pv-count" data-pv-count aria-hidden="true"></span>` : ""}
    </span>
    <span class="pv-name">${esc(guide.name)}</span>
    ${gv ? interactiveHint(id) : ""}
    <span class="pv-steps" aria-hidden="true">${names.map((_, i) => `<i class="pv-step" data-i="${i}"></i>`).join("")}</span>
    <span class="pv-note">The light follows this practice: notice, make space, and choose your next step.</span>
  </button>`;
}

/* The sky is mounted after the card is in the page, because the canvas needs a
   size to draw into. Only one practice card is open at a time, so one scene is
   kept at a time: opening another card takes the first one down instead of
   leaving it drawing into a canvas nobody can see. */
let sky = null;

export function mountGuide(orb) {
  /* A filmed card has no drawn sky, so it is started before the sky check:
     the round window must move the moment the card opens. */
  const film = orb && orb.querySelector("video[data-film]");
  if (film) keepFilmAlive(film);
  /* A card with a touchable picture starts its canvas instead of a scene. */
  if (orb && orb.querySelector("canvas[data-gv]")) mountInteractive(orb);
  const host = orb && orb.querySelector("[data-pv-sky]");
  if (sky) {
    sky.destroy();
    sky = null;
  }
  if (!host) return null;
  sky = mountScene(host, host.getAttribute("data-pv-sky"), { controls: false, intensity: 0.95 });
  if (sky) sky.setProgress(0.22);
  return sky;
}

/* The breath is shared with the sky: the same number that fills the drawn
   lungs swells the wave or the rings behind them. */
/* Closing or redrawing a card takes its moving picture down with it. */
export function releaseGuide() {
  if (sky) {
    sky.destroy();
    sky = null;
  }
  /* A released practice no longer owns its film. Pause it before its card is
     removed or the room is disposed; ambient sound belongs to the room and
     deliberately continues. */
  filmsOnPage().forEach((video) => video.pause());
  stopInteractive();
  stopFilmWatchdog();
  if (filmObserver) {
    filmObserver.disconnect();
    filmObserver = null;
  }
}

export function setGuideLevel(orb, fill) {
  if (!sky || !orb || !orb.contains(sky.el)) return;
  sky.setLevel(fill);
}

/* The studio calls this whenever the practice's own clock moves to a new step,
   so the picture, the highlighted instruction, and the spoken line are always
   the same step. index -1 returns the card to rest. */
/* The film runs only with the practice: start, it plays; pause or reset, it
   holds on its poster. Reduced motion keeps it still, and a hidden tab stops
   it so a phone in a pocket is not decoding video. */
const filmsOnPage = () => Array.from(document.querySelectorAll("[data-detail] video[data-film]"));

/* A phone does not always let a film start the first time it is asked: a
   phone in Low Power Mode, or one set to stop auto-play, refuses even a muted
   film, and the refusal is silent, so the circle would sit on its poster for
   ever. So the start is asked again at every moment a phone may allow it —
   when the film is ready, when it scrolls into view, when the tab comes back,
   and on the first touch or key press — until the film is really running. */
function playFilm(video) {
  if (!video || !video.isConnected) return;
  if (document.documentElement.dataset.motion === "reduced" || document.hidden) return;
  if (!video.paused && video.readyState >= 2) return;
  /* The phone only allows an unmuted film to start inside a tap; this one is
     always muted, so it may start on its own. Muted is set here as a property
     as well as an attribute, because a browser that ignored the attribute
     refuses to play. */
  video.muted = true;
  video.defaultMuted = true;
  const attempt = video.play();
  if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
}

/* One slow nudge per second and a half, and only while a stuck film is on the
   page. A running film costs nothing, so the timer leaves as soon as every
   film moves, and the card closing stops it. */
let filmWatchdog = 0;
let filmObserver = null;
function watchFilms() {
  if (filmWatchdog) return;
  filmWatchdog = setInterval(() => {
    const films = filmsOnPage();
    if (!films.length) return stopFilmWatchdog();
    if (document.documentElement.dataset.motion === "reduced" || document.hidden) return;
    films.forEach((video) => {
      if (video.paused && video.readyState >= 2) playFilm(video);
    });
  }, 1500);
}
function stopFilmWatchdog() {
  if (filmWatchdog) clearInterval(filmWatchdog);
  filmWatchdog = 0;
}

/* A card that is still hidden when it mounts cannot start its film: the browser
   refuses to play what nobody can see. So the film is started once more when
   it first scrolls into view, and again when it is ready to play. */
function keepFilmAlive(video) {
  if (!video) return;
  /* The user's own quiet setting wins over the autoplay attribute: a film that
     the page asked to start is stopped again here, and the switch starts it
     when the setting goes back to full. */
  if (document.documentElement.dataset.motion === "reduced") {
    video.pause();
    return;
  }
  playFilm(video);
  watchFilms();
  if (video.dataset.alive === "1") return;
  video.dataset.alive = "1";
  const go = () => playFilm(video);
  ["canplay", "loadeddata", "canplaythrough", "stalled"].forEach((type) =>
    video.addEventListener(type, go)
  );
  if (typeof IntersectionObserver !== "undefined") {
    if (filmObserver) filmObserver.disconnect();
    filmObserver = new IntersectionObserver(
      (entries) => entries.forEach((entry) => { if (entry.isIntersecting) go(); }),
      { threshold: 0.06 }
    );
    filmObserver.observe(video);
  }
}

/* The first touch or key press anywhere on the page is the one moment a phone
   is certain to allow a film, so every film with a card open starts then. */
function unlockFilms() {
  filmsOnPage().forEach(playFilm);
}

export function setFilm(orb, on) {
  const video = orb && orb.querySelector("video[data-film]");
  if (!video) return;
  /* The film follows the practice clock: pause and reset hold the frame, and
     resume starts it again. This avoids motion continuing after the practice
     itself has stopped. */
  if (!on) {
    video.pause();
    return;
  }
  keepFilmAlive(video);
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    filmsOnPage().forEach((video) => {
      if (document.hidden) video.pause();
      else playFilm(video);
    });
  });
  /* The first touch or key press is the sure moment to start a film that the
     phone held back, so each one is taken as the chance to start it. */
  ["pointerdown", "touchstart", "keydown", "click"].forEach((type) =>
    document.addEventListener(type, unlockFilms, { capture: true, passive: true })
  );
  /* The app's own motion switch can change while a practice is open. */
  new MutationObserver(() => {
    if (document.documentElement.dataset.motion === "reduced") filmsOnPage().forEach((v) => v.pause());
    else filmsOnPage().forEach(playFilm);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
}

export function markStage(orb, index) {
  if (!orb) return;
  const stages = Array.from(orb.querySelectorAll("[data-at]"));
  if (!stages.length) return;
  const n = stages.length;
  const i = index == null ? null : Math.max(-1, Math.min(n - 1, index));
  if (i == null) return;
  orb.setAttribute("data-stage", i < 0 ? "idle" : String(i));
  if (orb.classList.contains("pv-has-practice-art")) orb.setAttribute("data-art-stage", String(i));
  stages.forEach((el, k) => {
    el.setAttribute("data-state", k < i ? "past" : k === i ? "now" : "next");
  });
  const dots = Array.from(orb.querySelectorAll(".pv-step"));
  dots.forEach((el, k) => el.setAttribute("data-state", k < i ? "past" : k === i ? "now" : "next"));
  /* The sky lights up a step at a time with the words. At rest it keeps a
     little light on, so a closed practice is not an empty circle. */
  if (sky && orb.contains(sky.el)) sky.setProgress(i < 0 ? 0.22 : (i + 1) / n);
  const breathPhase = orb.querySelector("[data-breath-phase]");
  if (breathPhase && i >= 0) breathPhase.textContent = stages[i].getAttribute("data-label") || "Breathe";
  if (breathPhase && i >= 0) orb.setAttribute("data-breath-phase-index", String(i));
  const name = orb.querySelector(".pv-name");
  if (name) {
    name.textContent =
      i < 0
        ? orb.getAttribute("data-name") || ""
        : stages[i].getAttribute("data-label") || orb.getAttribute("data-name") || "";
  }
  orb.setAttribute("aria-label", i < 0 ? "Start this practice and follow the drawing" : `Step ${i + 1} of ${n}: ${stages[i].getAttribute("data-label") || ""}`);
}
