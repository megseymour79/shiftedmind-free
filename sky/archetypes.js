/* The four archetypes and the reading that finds yours.
   Questions and descriptions are the ones the app has always used. */

export const ARCHETYPES = [
  {
    id: "spark",
    name: "The Comet",
    emoji: "☄️",
    element: "Velocity",
    tagline: "You move fast, burn bright, and trust instinct.",
    description:
      "Comets cross the whole sky in minutes, and so do you: your instinct fires first and the world warms up around you. People feel your arrival — decisions get made, things get moving. Your gift is momentum most people can't summon. The discipline is remembering that a comet that never slows never gets to choose its orbit.",
    shadow:
      "Burning through moments faster than you can mean them — and occasionally burning out before the thing is finished.",
    practice:
      "Once a day, before one reaction, take three slow breaths and ask: 'Am I answering this moment, or the last one?' Then let the same fire out — aimed.",
    intentions: [
      { text: "Breathe first, then decide", moment: "When plans change" },
      { text: "Get curious before I get defensive", moment: "When receiving feedback" },
      { text: "Notice the urge, don't obey it", moment: "When plans change" },
    ],
  },
  {
    id: "anchor",
    name: "The North Star",
    emoji: "🌟",
    element: "Constancy",
    tagline: "You are the fixed point other people steer by.",
    description:
      "While everything else drifts, you hold position. Your word lands, your judgment is weighed carefully, and people navigate by you — often without saying so. Your gift is reliability that outlasts moods and trends. The discipline is remembering that even fixed stars precess: staying constant on purpose is different from staying still by default.",
    shadow:
      "Holding a position long after it stopped serving you — and mistaking stillness for strength.",
    practice:
      "Give small decisions a one-minute deadline and commit. For the big ones, write down what you actually need, then answer the moment in front of you instead of the one in your head.",
    intentions: [
      { text: "One thing at a time, all the way through", moment: "On slow mornings" },
      { text: "Speak slower than I think", moment: "In big meetings" },
      { text: "Adapt the plan, keep the goal", moment: "When plans change" },
    ],
  },
  {
    id: "current",
    name: "The Moon",
    emoji: "🌙",
    element: "Reflection",
    tagline: "You move in phases and read every light in the room.",
    description:
      "You wax, you wane, and you notice — rooms, moods, the unspoken thing under the words. You adapt without being asked, and people feel understood around you in a way they can't quite explain. Your gift is a permeability that makes you fluent in others. The discipline is keeping some light that is only yours.",
    shadow:
      "Reflecting everyone so faithfully that you lose track of what you actually wanted.",
    practice:
      "Once a day, name what you want before checking what's convenient. Then adapt around that — not instead of it.",
    intentions: [
      { text: "Adapt the plan, keep the goal", moment: "When plans change" },
      { text: "Let the other person finish", moment: "In hard conversations" },
      { text: "Notice the urge, don't obey it", moment: "In hard conversations" },
    ],
  },
  {
    id: "bloom",
    name: "The Nebula",
    emoji: "🌌",
    element: "Emergence",
    tagline: "You are raw potential — always forming something new.",
    description:
      "Nebulae are where stars are born, and you live there: in the space between what is and what could be. You see options before others see problems, and your openness is generative — people leave conversations with you carrying ideas they didn't have coming in. Your gift is possibility. The discipline is choosing which cloud collapses into a star.",
    shadow:
      "Starting galaxies and finishing none — openness that never hardens into a decision.",
    practice:
      "For every yes you hand out today, give one to yourself. 'I'll help' and 'I need a minute' can live in the same conversation.",
    intentions: [
      { text: "Stay curious when the answer feels obvious", moment: "In big meetings" },
      { text: "Leave the work at the door tonight", moment: "Before I sleep" },
      { text: "Get curious before I get defensive", moment: "When receiving feedback" },
    ],
  },
];

export const QUESTIONS = [
  {
    question: "When your mind goes quiet and nobody's watching, where does it drift?",
    emoji: "🌌",
    answers: [
      { label: "To what's next — I'm three steps ahead before I notice", style: "spark" },
      { label: "To what's steady — the things that never let me down", style: "anchor" },
      { label: "To everyone else — I narrate the room even when I'm alone", style: "current" },
      { label: "Everywhere — ideas arrive uninvited and I let them stay", style: "bloom" },
    ],
  },
  {
    question: "Choose the pull that costs you the most to resist:",
    emoji: "✨",
    answers: [
      { label: "Saying the true thing right now", style: "spark" },
      { label: "Fixing the thing that's out of place", style: "anchor" },
      { label: "Soothing the tension in the room", style: "current" },
      { label: "Following the interesting detour", style: "bloom" },
    ],
  },
  {
    question: "How do you actually recharge — not the posted answer, the real one?",
    emoji: "🔋",
    answers: [
      { label: "A trusted routine: same walk, same tea, same order", style: "anchor" },
      { label: "Momentum — moving fast is the rest", style: "spark" },
      { label: "Low-stakes time near people who get me", style: "current" },
      { label: "A blank afternoon with nothing planned", style: "bloom" },
    ],
  },
  {
    question: "Friends would call your superpower…",
    emoji: "🏅",
    answers: [
      { label: "Following through, every time", style: "anchor" },
      { label: "Setting stuck things on fire (lovingly)", style: "spark" },
      { label: "Reading between every line", style: "current" },
      { label: "Seeing what something could become", style: "bloom" },
    ],
  },
  {
    question: "And the shadow you'd rather not name…",
    emoji: "🌑",
    answers: [
      { label: "I stay too long where I should have moved", style: "anchor" },
      { label: "I move before I've understood", style: "spark" },
      { label: "I dissolve into keeping everyone comfortable", style: "current" },
      { label: "I open doors and walk through none", style: "bloom" },
    ],
  },
  {
    question: "A decision is due tomorrow. Tonight, honestly, you…",
    emoji: "🌙",
    answers: [
      { label: "Sleep on it — it's made by morning", style: "anchor" },
      { label: "Decide it in the shower and sleep great", style: "spark" },
      { label: "Take one more quiet reading of everyone involved", style: "current" },
      { label: "Fall in love with three options at once", style: "bloom" },
    ],
  },
  {
    question: "What does your favorite room feel like?",
    emoji: "🪟",
    answers: [
      { label: "Everything in its place, doors I control", style: "anchor" },
      { label: "Loud, warm, mid-argument, alive", style: "spark" },
      { label: "Mirrors — I can see everyone from here", style: "current" },
      { label: "Half-finished projects everywhere, and I love them", style: "bloom" },
    ],
  },
  {
    question: "You have one completely free hour. The honest you picks…",
    emoji: "⏳",
    answers: [
      { label: "The thing I promised myself last week", style: "anchor" },
      { label: "The thing that makes the pulse jump", style: "spark" },
      { label: "Whoever's nearby — company first", style: "current" },
      { label: "The new thing I haven't tried yet", style: "bloom" },
    ],
  },
  {
    question: "Which silence are you most at home in?",
    emoji: "🤫",
    answers: [
      { label: "The settled quiet after everything's handled", style: "anchor" },
      { label: "The held breath right before I act", style: "spark" },
      { label: "A shared pause — comfortable, two-sided", style: "current" },
      { label: "The hum of my own head, generating", style: "bloom" },
    ],
  },
  {
    question: "Pick the pull that matches your energy:",
    emoji: "🌈",
    answers: [
      { label: "Cyan — steady, deep, constant", style: "anchor" },
      { label: "Gold — fast, bright, catching", style: "spark" },
      { label: "Pink — flexible, shifting, alive", style: "current" },
      { label: "Green — open, growing, becoming", style: "bloom" },
    ],
  },
];

function shuffled(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* Eight of the ten, shuffled, so a retake doesn't feel like a form. */
export function drawQuestions(count = 8) {
  return shuffled(QUESTIONS)
    .slice(0, Math.min(count, QUESTIONS.length))
    .map((q) => ({ ...q, answers: shuffled(q.answers) }));
}

export function resolve(scores) {
  let winner = ARCHETYPES[0];
  let best = -1;
  for (const archetype of ARCHETYPES) {
    const score = scores[archetype.id] || 0;
    if (score > best) {
      best = score;
      winner = archetype;
    }
  }
  return winner;
}

export function byId(id) {
  return ARCHETYPES.find((a) => a.id === id) || null;
}
