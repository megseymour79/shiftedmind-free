/* Reading tone, and rewriting it — all in this browser, nothing sent.

   The word lists and the scoring match the original tone lab, so a message
   reads the same as it always did. Two things changed in the rewrites: the
   softer option no longer repeats the whole message back at you, and every
   sentence is finished cleanly instead of leaving a space before its full stop. */

const RUDE = [
  "stupid", "idiot", "idiots", "dumb", "moron", "pathetic", "useless", "trash",
  "garbage", "ridiculous", "shut up", "get lost", "hate you", "hate this team",
  "you people", "nobody cares", "don't care", "do not care", "whatever", "duh", "wtf", "wth",
];

const DEMAND = [
  "you need to", "you have to", "you must", "you should", "i said", "do it now",
  "right now", "asap", "no excuses", "deal with it", "calm down", "relax",
  "listen to me", "obviously", "clearly you", "obviously you",
];

const ABSOLUTE = ["always", "never", "every time", "constantly", "you always", "you never"];

const HEDGE = [
  "just", "kind of", "kinda", "sort of", "sorry to bother", "sorry to ask",
  "if you don't mind", "i guess", "maybe just", "not sure but",
];

const POLITE = [
  "please", "thank", "thanks", "appreciate", "sorry", "no rush",
  "when you get a chance", "would you mind", "could you", "i might", "i think",
  "maybe", "wondering", "hope",
];

const WARM = [
  "glad", "love", "great", "nice", "wonderful", "excited", "proud", "congrats",
  "congratulations", "good job", "well done", "team", "together", "grateful",
];

const FUNNY = [
  "lol", "lmao", "haha", "hahaha", "😂", "🤣", "😄", "😆", ";)",
  ";p", ":p", ":-p", "just kidding", "jk", "kidding", "meme", "dying",
];

const TASK = [
  "i need", "i want", "i expect", "deadline", "by tomorrow", "by friday",
  "by monday", "by today", "must", "priority", "asap", "action item",
  "follow up", "do this", "the fix", "blocking",
];

/* Playful / plainer swaps, applied before any rewrite. */
const REWRITES = [
  [/\bstupid\b/gi, "not working"],
  [/\bidiot(s)?\b/gi, "confusing moment"],
  [/\bdumb\b/gi, "unclear"],
  [/\bpathetic\b/gi, "disappointing"],
  [/\buseless\b/gi, "not helping"],
  [/\btrash\b/gi, "not great"],
  [/\bgarbage\b/gi, "not great"],
  [/\bridiculous\b/gi, "surprising"],
  [/\bshut up\b/gi, "let's pause here"],
  [/\bget lost\b/gi, "let's take a break"],
  [/\bhate (you|this)\b/gi, "am frustrated with $1"],
  [/\bwtf\b/gi, "wait — what"],
  [/\byou people\b/gi, "folks"],
  [/\bcalm down\b/gi, "let's both take a breath"],
];

const HEDGE_TRIM =
  /\b(just|kinda|kind of|sort of|sorry to bother you|sorry to bother|sorry to ask|if you don't mind|i guess|not sure but)\b[,\s]?/gi;

/* Five shapes, not four politeness dials. Each one changes the structure of
   the message rather than just its temperature: what comes first, whether the
   ask is softened, and — for a boundary — whether the refusal survives at all.
   The notes are shown next to the buttons, because "direct" and "hold the
   line" sound alike until someone says what they actually do. */
export const MODES = [
  { key: "softer", label: "Clearer", note: "same ask, less heat" },
  { key: "kinder", label: "Warmer", note: "lead with the person" },
  { key: "direct", label: "Point first", note: "hedges off, ask up front" },
  { key: "boundary", label: "Hold the line", note: "a no stays a no" },
  { key: "lighter", label: "Lighter", note: "take the weight out" },
];

export const SAMPLES = [
  "I've asked you three times already. You need to just DO IT and stop wasting everyone's time, obviously!!",
  "Hey! When you get a chance could you take a look at the doc? No rush at all, thanks so much :)",
  "Just a quick thing, sorry to bother you, maybe we could possibly look at the numbers I guess?",
];

function hits(haystack, list) {
  let total = 0;
  for (const term of list) {
    if (haystack.includes(term)) total += 1;
  }
  return total;
}

function pct(a, b) {
  return Math.round(100 * (a / (a + b)));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function flagsFor(lower, raw, demandHits) {
  const found = [];
  const flag = (kind, match, tip) => found.push({ kind, match, tip });

  for (const term of RUDE) {
    if (lower.includes(term)) flag("harsh", term, "This word carries heat — a plainer word lands softer.");
  }
  for (const term of DEMAND) {
    if (lower.includes(term)) flag("demand", term, "It reads as an order. An invitation gets more yes.");
  }
  if (/!{2,}/.test(raw)) flag("shout", "!!!", "Stacked exclamation marks read as volume, not urgency.");
  if (/\b[A-Z]{4,}\b/.test(raw)) flag("shout", "CAPS", "All caps is the text version of raising your voice.");
  if (/\?!|!\?/.test(raw)) flag("shout", "?!", "A slammed question mark can feel like an accusation.");
  for (const term of ABSOLUTE) {
    if (lower.includes(term)) flag("absolute", term, "Absolutes box people in — describe this instance instead.");
  }
  if (lower.includes("calm down") || lower.includes("relax")) {
    flag("harsh", "calm down", "Telling someone to calm down reliably does the opposite.");
  }
  if (found.length === 0) {
    for (const term of HEDGE) {
      if (lower.includes(term)) flag("hedge", term, "This softener undercuts your own message.");
    }
  }
  return found.slice(0, 4);
}

export function analyze(raw) {
  const text = String(raw || "");
  const lower = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  let rudeScore = hits(lower, RUDE) * 3;
  const demandHits = hits(lower, DEMAND);
  rudeScore += demandHits * 1.6;
  if (/!{2,}/.test(text)) rudeScore += 1.6;
  if (/\b[A-Z]{4,}\b/.test(text)) rudeScore += 1.4;
  if (/\?!|!\?/.test(text)) rudeScore += 0.8;
  if (/\.\s*\.|…/.test(text) && words < 8) rudeScore += 0.4;

  const politeHits = hits(lower, POLITE);
  const warmHits = hits(lower, WARM);
  const emoji = (text.match(/[\u{1F600}-\u{1F64F}\u{2700}-\u{27BF}]/gu) || []).length;

  rudeScore = Math.max(0, rudeScore - politeHits * 1.1 - warmHits * 0.6 - emoji * 0.5);

  let warmScore = warmHits * 1.4 + emoji * 1.2 + politeHits * 0.8;
  if (/!/.test(text) && !/!{2,}/.test(text)) warmScore += 0.5;

  let directScore = demandHits * 0.9 + hits(lower, TASK) * 1.2;
  if (/\d/.test(text)) directScore += 0.6;
  if (lower.includes("you")) directScore += 0.4;
  directScore = Math.max(0, directScore - hits(lower, HEDGE) * 0.6);

  let funnyScore = hits(lower, FUNNY) * 2.4;
  funnyScore += hits(lower, ["kidding", "lol"]) * 0.5;

  const neutralRaw =
    rudeScore + directScore + funnyScore + warmScore < 3.5
      ? Math.max(0, 8 - (rudeScore + directScore + funnyScore + warmScore))
      : 0;

  const meters = [
    { key: "rude", label: "Rude", value: pct(rudeScore, 6) },
    { key: "direct", label: "Direct", value: pct(directScore, 5) },
    { key: "funny", label: "Funny", value: pct(funnyScore, 4) },
    { key: "warm", label: "Warm", value: pct(warmScore, 6) },
    { key: "neutral", label: "Even", value: Math.min(96, pct(neutralRaw, 2.5)) },
  ];

  const rudePct = pct(rudeScore, 6);
  const directPct = pct(directScore, 5);
  const funnyPct = pct(funnyScore, 4);
  const warmPct = pct(warmScore, 6);

  let primary = "Neutral & even";
  let detail = "Calm and level. This will land the way it reads — quietly.";

  if (rudePct >= 30 && demandHits >= 1) {
    primary = "Rude with an edge";
    detail = "There's heat here, and it's aimed at someone. It'll sting before it informs.";
  } else if (rudePct >= 30) {
    primary = "Rude";
    detail = "Some words carry more heat than the message needs. The point may get lost in the sting.";
  } else if (directPct >= 30 && warmPct >= 35) {
    primary = "Warm & direct";
    detail = "Clear ask, kind packaging. This is the sweet spot — it will get done and nobody bleeds.";
  } else if (directPct >= 30) {
    primary = "Direct";
    detail = "Blunt and businesslike. Efficient — just make sure the reader knows you're on their side.";
  } else if (funnyPct >= 50) {
    primary = "Playful";
    detail = "Light and joking. Read it once more if the topic is heavy — humour can land sideways in text.";
  } else if (warmPct >= 35) {
    primary = "Warm";
    detail = "Friendly and open. This builds the relationship while it communicates.";
  }

  const spread = Math.max(rudeScore, directScore, funnyScore, warmScore) -
    Math.min(rudeScore, directScore, funnyScore, warmScore);
  const confidence = clamp(58 + Math.round(spread * 1.6) + Math.min(words, 60) * 0.3, 52, 97);

  return {
    primary,
    detail,
    confidence,
    meters,
    flags: flagsFor(lower, text, demandHits),
    words,
  };
}

/* ---------------- rewrites ---------------- */

/* A sentence that has become a question should end like one.

   soften() turns "you need to" into "could you", which left rewrites ending
   "Could you ask someone else." — a request wearing a full stop, reading like a
   statement. Only the last sentence is inspected, and only to choose between
   "." and "?", so a message that already ends in punctuation is untouched. */
const QUESTION_OPENERS = /^(could|would|can|will|are|is|do|does|did|was|were|have|has|had|should|might|may|shall)\b/;

function finish(text) {
  let out = String(text).replace(/\s+/g, " ").trim();
  out = out.replace(/\s+([.,?!;:…])/g, "$1");
  /* Removing a word can leave its comma behind: "time, obviously!!" became
     "time, !" once "obviously" was taken out. A comma has no business sitting
     in front of a full stop, so it goes. */
  out = out.replace(/\s*[,;:]+\s*(?=[.!?…])/g, "");
  out = out.replace(/\s*[,;:]+\s*$/, "");
  const last = (out.match(/[^.!?…]+[.!?…]?$/) || [""])[0].trim().toLowerCase();
  const asking = QUESTION_OPENERS.test(last);
  if (!/[.!?…]$/.test(out)) out += asking ? "?" : ".";
  /* The message may already have ended in a full stop that stopped being true
     when "you need to" became "could you". Same sentence, wrong mark. */
  else if (asking && /\.$/.test(out)) out = out.replace(/\.$/, "?");
  return out;
}

/* Shouting is shouting whatever the word's length: DO IT counts. After the
   swaps, tidy the joins — a lowercased "i" and a sentence that starts
   mid-sentence are the two ways a rewrite betrays itself. */
function tidy(text) {
  let out = String(text).replace(/\s+/g, " ").trim();
  out = out.replace(/\bi\b/g, "I");
  out = out.replace(/(^|[.!?]\s+)([a-z])/g, (match, lead, letter) => lead + letter.toUpperCase());
  return out;
}

function lowerFirst(text) {
  const clean = String(text).trim();
  /* Never turn "I've" into "i've" — the pronoun keeps its capital. */
  if (/^I('|’|\s|$)/.test(clean)) return clean;
  /* Nor a one-word answer: "No." mid-sentence keeps its capital, because
     "Quick thought: no." reads like a shrug and the refusal loses its spine. */
  const firstSentence = (clean.match(/^[^.!?]+[.!?]/) || [""])[0].trim();
  if (firstSentence && !/\s/.test(firstSentence)) return clean;
  return clean ? clean.charAt(0).toLowerCase() + clean.slice(1) : clean;
}

function soften(raw) {
  let out = String(raw);
  for (const [pattern, replacement] of REWRITES) out = out.replace(pattern, replacement);
  out = out.replace(/!{2,}/g, "!").replace(/\?!|!\?/g, "?");
  out = out.replace(/\b[A-Z]{2,}\b/g, (m) => m.toLowerCase());
  out = out.replace(/\byou (need|have) to\b/gi, "could you");
  out = out.replace(/\byou must\b/gi, "it would help to");
  out = out.replace(/\byou should\b/gi, "you might");
  out = out.replace(/\bobviously\b[,\s]*/gi, "");
  out = out.replace(/\bclearly you\b/gi, "it seems");
  out = out.replace(/\balways\b/gi, "this time");
  out = out.replace(/\bnever\b/gi, "haven't yet");
  out = out.replace(/\bjust\b\s/gi, "");
  return finish(tidy(out));
}

function stripHedges(raw) {
  let out = String(raw);
  for (const [pattern, replacement] of REWRITES) out = out.replace(pattern, replacement);
  out = out.replace(HEDGE_TRIM, " ");
  out = out.replace(/!{2,}/g, ".").replace(/\?!|!\?/g, "?");
  out = out.replace(/\b[A-Z]{2,}\b/g, (m) => m.toLowerCase());
  return finish(tidy(out));
}

/* A limit is not a tone problem.

   Every other shape here runs the message through soften(), which turns
   "you need to" into "could you" and trims hedges in. Applied to a boundary,
   that quietly converts a decision into a request — the reader hears an
   opening to negotiate, and the person who set the limit ends up defending it.

   So this shape does the smallest possible job: it takes out insults, shouting
   and stacked punctuation, keeps the sentence and the refusal exactly as
   written, and adds no apology, no hedge and no "when you get a chance".
   It cannot know whether refusing is right. It only refuses to argue with you. */
function holdLine(raw) {
  let out = String(raw);
  /* Insults and shouting go; the "calm down → let's both take a breath" swap
     does not belong here, because it answers the person instead of delivering
     the limit. Everything that turns a refusal into an invitation is skipped. */
  const crueltyOnly = REWRITES.filter(([pattern]) => !/calm down/.test(String(pattern)));
  for (const [pattern, replacement] of crueltyOnly) out = out.replace(pattern, replacement);
  out = out.replace(/!{2,}/g, "!").replace(/\?!|!\?/g, "?");
  out = out.replace(/\b[A-Z]{2,}\b/g, (m) => m.toLowerCase());
  return finish(tidy(out));
}

export function variants(raw, mode) {
  if (mode === "boundary") {
    const line = holdLine(raw);
    return [
      line,
      `I want to be clear, so there is nothing to read between the lines: ${line}`,
      `${line} I'd rather say it plainly than hint at it and resent it later.`,
    ];
  }

  const base = soften(raw);

  if (mode === "kinder") {
    return [
      `Hey — hope your day is going okay. ${base} Thanks for hearing me out.`,
      `I know this one is a bit annoying — ${lowerFirst(base)} I appreciate you.`,
      `When you get a chance: ${lowerFirst(base)} Thank you.`,
    ];
  }

  if (mode === "direct") {
    const plain = stripHedges(raw);
    return [
      `Bottom line: ${plain}`,
      plain,
      `${plain} What's your read?`,
    ];
  }

  if (mode === "lighter") {
    const light = finish(
      base.replace(/\bhate\b/gi, "am side-eyeing").replace(/\bnever\b/gi, "not yet").replace(/\bneed to\b/gi, "get to")
    );
    return [
      `Okay so — ${lowerFirst(light)} We'll laugh about this later. Probably. 🙂`,
      `${light} No drama, just flagging it.`,
      `${light} (Said with love. Mostly.)`,
    ];
  }

  return [
    base,
    `${base} No rush — whenever you get a moment.`,
    `Quick thought: ${lowerFirst(base)}`,
  ];
}
