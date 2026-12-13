/* Reflection drawings.

   Every practice ends with one question, and the drawing beside that question
   is about the question itself: the two things it asks you to hold side by
   side (first breath / last breath, the guard / the goal, the event / the
   story), or the shape it asks you to look at (a loop, a seam, a gap).

   They are deliberately still. This is the part of a practice where the person
   is thinking, and a moving picture next to a question competes with the
   answer. The caption under each one names what the drawing shows, so it reads
   as a prompt rather than decoration.

   The moving drawings that run alongside the steps live in motion.js. */

const R = {
  breathPair: `<path class="pv-faint" d="M34 102 V18 M86 102 V18"/>
    <path class="pv-line" d="M22 102 H46 M22 18 H46 M74 102 H98 M74 18 H98"/>
    <circle class="pv-ball" cx="34" cy="96" r="5"/>
    <circle class="pv-ball" cx="86" cy="30" r="5"/>
    <path class="pv-faint" d="M40 88 C52 70 24 62 34 44" stroke-dasharray="2 4"/>`,
  scatter: `<circle class="pv-faint" cx="60" cy="58" r="21"/>
    <circle class="pv-ball" cx="60" cy="58" r="5"/>
    <circle class="pv-dot" cx="24" cy="28" r="3"/>
    <circle class="pv-dot" cx="100" cy="34" r="3"/>
    <circle class="pv-dot" cx="30" cy="94" r="3"/>
    <circle class="pv-dot" cx="98" cy="90" r="3"/>
    <circle class="pv-dot" cx="78" cy="16" r="2.5"/>`,
  pace: `<path class="pv-line" d="M12 44 q6 -14 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>
    <path class="pv-faint" d="M12 82 q20 -22 40 0 t40 0 q10 0 16 -6"/>`,
  /* The cycle drawn as what it is: a ring of four counts, with the first one
     in full light because that is the one the practice says is hard. The ring
     is drawn thick and the four numbers sit inside it, so at the size of a
     phone thumbnail it still reads as four beats and not as an empty circle. */
  fourParts: `<path class="pv-line" style="stroke-width:16;stroke:rgba(255,226,172,0.16)" d="M68.7 18.9 A42 42 0 0 1 101.1 51.3"/>
    <path class="pv-line" style="stroke-width:9" d="M68.7 18.9 A42 42 0 0 1 101.1 51.3"/>
    <path class="pv-faint" style="stroke-width:9;stroke:rgba(255,222,158,0.52)" d="M101.1 68.7 A42 42 0 0 1 68.7 101.1"/>
    <path class="pv-faint" style="stroke-width:9;stroke:rgba(255,222,158,0.52)" d="M51.3 101.1 A42 42 0 0 1 18.9 68.7"/>
    <path class="pv-faint" style="stroke-width:9;stroke:rgba(255,222,158,0.52)" d="M18.9 51.3 A42 42 0 0 1 51.3 18.9"/>
    <text class="pv-word pv-word-lead" style="font-size:17px;font-weight:600" x="79" y="40.9" text-anchor="middle" dominant-baseline="middle">1</text>
    <text class="pv-word" style="font-size:17px" x="79" y="79.1" text-anchor="middle" dominant-baseline="middle">2</text>
    <text class="pv-word" style="font-size:17px" x="41" y="79.1" text-anchor="middle" dominant-baseline="middle">3</text>
    <text class="pv-word" style="font-size:17px" x="41" y="40.9" text-anchor="middle" dominant-baseline="middle">4</text>`,
  shoulders: `<path class="pv-faint" d="M16 44 Q40 30 60 38 Q80 30 104 44"/>
    <path class="pv-line" d="M16 82 Q40 68 60 76 Q80 68 104 82"/>
    <path class="pv-faint" d="M60 46 V66" stroke-dasharray="2 4"/>
    <circle class="pv-ball" cx="60" cy="76" r="4"/>`,
  hereNow: `<circle class="pv-faint" cx="60" cy="56" r="30"/>
    <circle class="pv-ball" cx="60" cy="56" r="5"/>
    <path class="pv-faint" d="M14 92 H106" stroke-dasharray="3 5"/>`,
  guardGoal: `<path class="pv-line" d="M36 32 h28 v22 q0 20 -14 30 q-14 -10 -14 -30 z"/>
    <path class="pv-faint" d="M86 100 V44"/>
    <path class="pv-line" d="M76 54 L86 40 L96 54"/>`,
  sensesRow: `<circle class="pv-ball" cx="22" cy="60" r="5"/>
    <circle class="pv-dot" cx="42" cy="60" r="4"/>
    <circle class="pv-dot" cx="60" cy="60" r="4"/>
    <circle class="pv-dot" cx="78" cy="60" r="4"/>
    <circle class="pv-dot" cx="98" cy="60" r="4"/>
    <circle class="pv-faint" cx="42" cy="60" r="12"/>
    <path class="pv-faint" d="M16 84 H104"/>`,
  bodyHeld: `<circle class="pv-faint" cx="60" cy="24" r="9"/>
    <path class="pv-faint" d="M60 34 V74 M60 44 L40 62 M60 44 L80 62 M60 74 L46 104 M60 74 L74 104"/>
    <circle class="pv-ball" cx="60" cy="54" r="5"/>`,
  loop: `<circle class="pv-faint" cx="60" cy="60" r="27" stroke-dasharray="7 6"/>
    <path class="pv-line" d="M60 33 l-8 5 M60 33 l2 9"/>
    <circle class="pv-ball" cx="60" cy="60" r="4"/>`,
  resist: `<path class="pv-faint" d="M30 60 q0 -26 30 -26 q30 0 30 26 q0 26 -30 26 q-30 0 -30 -26 z"/>
    <path class="pv-line" d="M44 68 q0 -20 16 -20 q16 0 20 18"/>
    <circle class="pv-ball" cx="60" cy="72" r="4"/>`,
  listen: `<circle class="pv-ball" cx="34" cy="60" r="5"/>
    <path class="pv-faint" d="M48 42 A24 24 0 0 1 48 78"/>
    <path class="pv-faint" d="M62 32 A34 34 0 0 1 62 88"/>
    <path class="pv-line" d="M76 24 A44 44 0 0 1 76 96"/>`,
  hour: `<path class="pv-seam" d="M60 14 V106"/>
    <rect class="pv-panel" x="20" y="44" width="34" height="32" rx="5"/>
    <rect class="pv-panel pv-half" x="66" y="44" width="34" height="32" rx="5"/>`,
  friend: `<circle class="pv-faint" cx="42" cy="58" r="20"/>
    <circle class="pv-glow" cx="84" cy="58" r="20"/>
    <circle class="pv-line" cx="84" cy="58" r="20"/>
    <circle class="pv-faint" cx="42" cy="58" r="5"/>
    <circle class="pv-ball" cx="84" cy="58" r="5"/>`,
  protect: `<path class="pv-line" d="M60 22 l26 10 v22 q0 24 -26 34 q-26 -10 -26 -34 V32 Z"/>
    <circle class="pv-ball" cx="60" cy="54" r="6"/>`,
  gap: `<rect class="pv-panel" x="16" y="44" width="28" height="32" rx="6"/>
    <rect class="pv-panel" x="76" y="44" width="28" height="32" rx="6"/>
    <path class="pv-faint" d="M50 40 Q60 30 70 40"/>
    <circle class="pv-ball" cx="60" cy="62" r="5"/>`,
  voice: `${[0, 1, 2, 3]
    .map((i) => {
      const a = (-90 + i * 90) * (Math.PI / 180);
      const x = 60 + Math.cos(a) * 34;
      const y = 62 + Math.sin(a) * 34;
      return `<path class="pv-faint" d="M60 62 L${x.toFixed(1)} ${y.toFixed(1)}"/>
        <circle class="pv-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`;
    })
    .join("")}<circle class="pv-ball" cx="60" cy="62" r="6"/>`,
  prediction: `<path class="pv-seam" d="M60 14 V106"/>
    <rect class="pv-faint" x="22" y="44" width="28" height="32" rx="6" stroke-dasharray="4 4"/>
    <rect class="pv-panel" x="70" y="44" width="28" height="32" rx="6"/>`,
  repairRest: `<path class="pv-faint" d="M14 46 H44" stroke-dasharray="6 5"/>
    <path class="pv-line" d="M52 46 H106"/>
    <path class="pv-faint" d="M14 82 H106" stroke-dasharray="1 7"/>
    <circle class="pv-ball" cx="48" cy="46" r="4"/>`,
  ninety: `<circle class="pv-faint" cx="60" cy="60" r="36"/>
    <path class="pv-line" d="M60 60 V30"/>
    <path class="pv-line" d="M60 60 L84 72"/>
    <circle class="pv-dot" cx="60" cy="30" r="3"/>
    <circle class="pv-ball" cx="60" cy="60" r="4"/>`,
  returnHome: `<circle class="pv-faint" cx="60" cy="60" r="36"/>
    <circle class="pv-ball" cx="60" cy="60" r="6"/>
    <circle class="pv-dot" cx="90" cy="32" r="5"/>
    <path class="pv-faint" d="M86 38 Q74 52 68 56" stroke-dasharray="2 4"/>`,
  draft: `<path class="pv-line" d="M14 46 H74"/>
    <path class="pv-faint" d="M80 46 H106" stroke-dasharray="3 5"/>
    <path class="pv-line" d="M14 74 H98"/>`,
  insurance: `<rect class="pv-faint" x="20" y="20" width="80" height="80" rx="12" stroke-dasharray="4 6"/>
    <rect class="pv-faint" x="28" y="28" width="64" height="64" rx="10"/>
    <rect class="pv-panel" x="46" y="46" width="28" height="28" rx="6"/>`,
  forecast: `<path class="pv-line" d="M12 44 q24 -18 48 0 t48 0"/>
    <path class="pv-faint" d="M12 66 q24 -18 48 0 t48 0"/>
    <path class="pv-faint" d="M12 88 q24 -18 48 0 t48 0"/>`,
  zoom: `<rect class="pv-faint" x="34" y="34" width="52" height="52" rx="6"/>
    <rect class="pv-faint" x="22" y="22" width="76" height="76" rx="8" stroke-dasharray="4 6"/>
    <rect class="pv-faint" x="10" y="10" width="100" height="100" rx="10" stroke-dasharray="2 8"/>
    <rect class="pv-panel" x="50" y="50" width="20" height="20" rx="3"/>`,
  space: `<path class="pv-faint" d="M16 90 Q60 22 104 90"/>
    <path class="pv-line" d="M34 90 Q60 54 86 90"/>
    <circle class="pv-ball" cx="60" cy="78" r="6"/>`,
  unhook: `<circle class="pv-ball" cx="32" cy="60" r="9"/>
    <rect class="pv-panel" x="68" y="46" width="36" height="28" rx="8"/>
    <path class="pv-faint" d="M46 60 H62" stroke-dasharray="3 5"/>`,
  unload: `<rect class="pv-panel" x="32" y="80" width="56" height="12" rx="6"/>
    <rect class="pv-panel" x="40" y="60" width="40" height="12" rx="6"/>
    <rect class="pv-panel" x="48" y="26" width="24" height="10" rx="5"/>
    <path class="pv-faint" d="M60 44 V54"/>`,
  unwind: `<path class="pv-line" d="M60 60 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 1 0 12 -12 a18 18 0 1 1 -18 18 a24 24 0 1 0 24 -24"/>`,
  hum: `<path class="pv-line" d="M12 52 q6 -16 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>
    <path class="pv-faint" d="M14 84 H106"/>
    <circle class="pv-ball" cx="60" cy="84" r="4"/>`,
  countdown: `<circle class="pv-ball" cx="22" cy="52" r="8"/>
    <circle class="pv-dot" cx="44" cy="56" r="7"/>
    <circle class="pv-dot" cx="64" cy="60" r="6"/>
    <circle class="pv-dot" cx="82" cy="64" r="5"/>
    <circle class="pv-dot" cx="98" cy="68" r="4"/>`,
};

/* One line per practice: what the drawing shows, and the drawing. The caption
   is written as the two poles of the question, so the picture can be used to
   think with instead of watched. */
const REFLECT = {
  "physiological-sigh": ["First breath · last breath", R.breathPair],
  "box-breath": ["Wandered · back to the count", R.scatter],
  "extended-exhale": ["The pace you arrived in · this one", R.pace],
  "four-seven-eight": ["Four counts · the one that is hard", R.fourParts],
  diaphragmatic: ["As you arrived · shoulders lower", R.shoulders],
  "grounding-breath": ["What the worrying left out", R.hereNow],
  "pre-conversation": ["The guard · the goal", R.guardGoal],
  "five-senses": ["Five senses · the one that pulled", R.sensesRow],
  "body-scan": ["Head to feet · one area at a time", R.bodyHeld],
  "thought-observation": ["The returning thought · what it protects", R.loop],
  "emotional-acceptance": ["Held tight · let be", R.resist],
  "mindful-listening": ["Preparing your answer · what you heard", R.listen],
  transitions: ["Last hour · this one", R.hour],
  "self-compassion": ["A friend · you", R.friend],
  activation: ["What the body protects", R.protect],
  "stimulus-response": ["The impulse · the breath between", R.gap],
  triggers: ["The trigger · whose voice", R.voice],
  "body-signals": ["The quick scan · what you name", R.bodyHeld],
  "thought-vs-fact": ["Certainty · prediction", R.prediction],
  rumination: ["The loop · what it keeps you from", R.loop],
  "after-difficult": ["Repair · rest", R.repairRest],
  "ninety-second-reset": ["The first ninety seconds", R.ninety],
  "return-to-yourself": ["Out there · back here", R.returnHome],
  "before-you-respond": ["The first draft · what it needed", R.draft],
  "overthinking-pause": ["Information · insurance", R.insurance],
  "release-the-loop": ["The loop · what it never gives", R.unwind],
  "weather-report": ["The storm · the forecast", R.forecast],
  "moment-of-perspective": ["The event · the story around it", R.zoom],
  "inner-safety": ["The room · the space inside it", R.space],
  "ego-unhook": ["The thought · at arm's length", R.unhook],
  "sigh-tone": ["The hum · the long out-breath", R.hum],
  "sensory-grounding": ["Five · one", R.countdown],
  "bandwidth-unload": ["Carried · set down", R.unload],
  "tension-space": ["The knot · loosening", R.unwind],
};

/* The drawing that sits with the question. Still, small, and captioned. A
   practice mapped to null has no drawing: its reflection is just the question
   and the place to answer it. */
export function reflectMarkup(id) {
  const entry = REFLECT[id];
  if (!entry) return "";
  return `<figure class="reflect-visual">
      <span class="rv-frame" aria-hidden="true"><svg viewBox="0 0 120 120" role="presentation" focusable="false">${entry[1]}</svg></span>
      <figcaption>${entry[0]}</figcaption>
    </figure>`;
}
