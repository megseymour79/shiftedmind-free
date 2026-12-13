/* ShiftedMind — the practice library.

   Every exercise here is written to be used, not admired: a purpose, a
   moment it fits, real steps, a reflection, and a sound that suits it.
   Nothing in this file is diagnostic, and nothing is sent anywhere.

   Exercises are ordered by how quickly someone might need them on a bad
   day, not by how impressive the list looks. */

const ex = (id, cat, title, minutes, purpose, when, steps, reflection, scene, guided = null, anchor = null) => ({
  id,
  cat,
  title,
  minutes,
  purpose,
  when,
  steps,
  reflection,
  scene,
  /* guided, when present, is a step-by-step run with its own timing: the
     short interactive exercises use it instead of an evenly split timer.
     anchor is the sentence offered at the end, written to be kept. */
  guided,
  anchor,
});

export const CATEGORIES = [
  { key: "all", label: "Everything" },
  { key: "breathe", label: "Breath" },
  { key: "mindful", label: "Mindfulness" },
  { key: "regulate", label: "Regulation" },
  { key: "signature", label: "Everyday" },
];

export const EXERCISES = [
  /* ---------------- breath ---------------- */
  ex(
    "physiological-sigh",
    "breathe",
    "The physiological sigh",
    1,
    "A quick down-shift many people find useful: two inhales, one long exhale — close to the pattern a body often makes after crying. It does not suit everyone, and it is not a treatment.",
    "When your chest is tight and you have about sixty seconds before you have to speak.",
    [
      "Sit or stand however you are. Let your shoulders drop once.",
      "Inhale through the nose, then add a second small sniff on top of the same breath — you will feel the extra air in the upper chest.",
      "Exhale slowly through the mouth, longer than the inhale, until you are empty.",
      "Repeat three to five times. Stop if you feel light-headed and breathe normally.",
    ],
    "What changed in your body between the first breath and the last?",
    "rain"
  ),
  ex(
    "box-breath",
    "breathe",
    "Box breathing",
    3,
    "Steady four-count breathing that gives a busy mind something simple to hold, so it stops rehearsing the conversation.",
    "Before a meeting, after a message you did not expect, when you need to be steady rather than calm.",
    [
      "Breathe out fully to start.",
      "Inhale through the nose for four counts.",
      "Hold for four. Keep the hold light — no clamping.",
      "Exhale through the nose or mouth for four.",
      "Hold empty for four, then begin again. Ten rounds is plenty.",
    ],
    "Where did your attention go when the counting stopped?",
    "wind"
  ),
  ex(
    "extended-exhale",
    "breathe",
    "Extended exhalation",
    3,
    "A longer out-breath often nudges the body toward its rest state. It is one of the least dramatic tools there is — helpful for many people, less so for others, and never a substitute for care.",
    "When you are winding down, or when your heart is still going after an argument.",
    [
      "Inhale through the nose for a comfortable four counts.",
      "Exhale for eight, without forcing. If eight is too long, shorten it to a comfortable count.",
      "Keep the inhale quiet and the exhale smooth, like fogging a window.",
      "Continue for about three minutes, then let your breath find its own rhythm.",
    ],
    "What would it look like to speak from this pace instead of the one you arrived in?",
    "tide"
  ),
  ex(
    "four-seven-eight",
    "breathe",
    "4-7-8 breathing",
    1,
    "The long hold and long exhale slow a racing system. Best learned when you are not in crisis, so it is familiar when you are.",
    "At night, or in the minutes before a hard conversation you have been avoiding.",
    [
      "Rest the tip of your tongue behind your top front teeth.",
      "Exhale completely through the mouth.",
      "Inhale through the nose for four.",
      "Hold gently for seven. If the hold feels strained, stop the pattern and return to comfortable, uncounted breathing.",
      "Exhale through the mouth for eight. Four rounds, then rest.",
    ],
    "Which part of the cycle was hardest to allow?",
    "garden"
  ),
  ex(
    "diaphragmatic",
    "breathe",
    "Diaphragmatic breathing",
    2,
    "Many of us breathe into the top of the chest. This practices letting the breath drop lower, where it tends to feel steadier.",
    "When breathing feels shallow all day, or your shoulders are up near your ears.",
    [
      "One hand on your chest, one on your belly.",
      "Inhale through the nose so the lower hand moves first and furthest. The upper hand should barely lift.",
      "Exhale slowly, letting the belly fall.",
      "Do ten slow rounds. If your chest leads, try lying down with your knees bent.",
    ],
    "What did you notice in your shoulders once the breath dropped lower?",
    "tide"
  ),
  ex(
    "grounding-breath",
    "breathe",
    "Breathe first, then land",
    2,
    "When your thoughts are in six different futures, the breath is a way back to the room you are actually in.",
    "First thing after waking, or any time you notice you have been somewhere else for an hour.",
    [
      "Feel the surface under you — chair, floor, bed.",
      "Take three ordinary breaths, no controlling.",
      "On the next inhale, name silently: breathing in.",
      "On the exhale: breathing out. Repeat for ten breaths.",
      "Then widen your attention to sound, temperature and light in the room.",
    ],
    "What is actually here, right now, that your worrying was not accounting for?",
    "wind"
  ),
  ex(
    "pre-conversation",
    "breathe",
    "Before you walk in",
    3,
    "A three-minute settling practice so you arrive as yourself rather than as your nerves.",
    "Outside the door, in the car, or with the call connecting.",
    [
      "Put both feet flat. Press them down for a moment and release.",
      "Breathe in for four, out for six, five times.",
      "Name one thing you want the other person to feel: heard, respected, at ease.",
      "Name one thing you want to be true of you, whatever they do.",
      "Walk in with that second thing, not a script.",
    ],
    "Which do you usually carry into the room — your goal, or your guard?",
    "ember"
  ),

  /* ---------------- mindfulness ---------------- */
  ex(
    "five-senses",
    "mindful",
    "Five senses, back in the room",
    5,
    "A portable anchor. It interrupts the loop by giving your attention five specific places to land.",
    "After a shock, a difficult message, or a spiral that has been running too long.",
    [
      "Name five things you can see. Say them to yourself plainly.",
      "Four things you can touch — the fabric, the table, your own hands.",
      "Three things you can hear, including the quiet ones.",
      "Two things you can smell, or two smells you like.",
      "One thing you can taste.",
      "Then take one slow breath and look around once more.",
    ],
    "Which sense pulled you back the furthest?",
    "rain"
  ),
  ex(
    "body-scan",
    "mindful",
    "Body awareness scan",
    10,
    "Reading the body before it has to shout. Tension usually arrives long before the headache does.",
    "In the evening, or before a conversation you are dreading.",
    [
      "Lie down or sit back. Let your arms rest.",
      "Start at the feet. Notice temperature, weight, contact — not whether it is 'right'.",
      "Move slowly up: calves, knees, hips, belly, chest, hands, arms, shoulders, jaw, forehead.",
      "Where you find tightness, do not fix it. Breathe near it and let it be as it is for three breaths.",
      "Finish with the whole body at once, then open your eyes.",
    ],
    "What did you notice? Did anything feel different afterwards?",
    "tide"
  ),
  ex(
    "thought-observation",
    "mindful",
    "Watching thoughts pass",
    5,
    "Thoughts feel like facts because they are loud. This practice puts a little distance between you and the volume.",
    "When one sentence keeps repeating and you are tired of arguing with it.",
    [
      "Sit comfortably and let your attention rest on the breath.",
      "When a thought arrives, label it lightly: planning, remembering, judging, worrying.",
      "Do not push it away. Watch it finish, the way a car leaves a road.",
      "If you get carried off, that is the practice — notice, and come back.",
      "After five minutes, ask: was I the thought, or the one who noticed it?",
    ],
    "Which thought kept returning, and what was it protecting?",
    "wind"
  ),
  ex(
    "emotional-acceptance",
    "mindful",
    "Letting the feeling be there",
    5,
    "Trying not to feel something takes more energy than feeling it. This is the quieter route.",
    "When you are fighting your own reaction and losing.",
    [
      "Name what is here: anger, shame, grief, fear, or several at once.",
      "Find it in the body. Size, temperature, edge.",
      "Say inwardly: this is here, and it is allowed to be here for now.",
      "Breathe around it rather than through it. You are not agreeing with it.",
      "When it shifts, notice that too. Nothing stays at one temperature.",
    ],
    "What did you expect to happen if you stopped resisting it — and what actually happened?",
    "tide"
  ),
  ex(
    "mindful-listening",
    "mindful",
    "Listening without rehearsing",
    3,
    "Most 'listening' is waiting with your reply loaded. This is the other kind.",
    "During a conversation, especially one where you expect to disagree.",
    [
      "Before they speak, silently set down your reply.",
      "Listen for the feeling under the words, not only the content.",
      "When they pause, reflect back one sentence: 'So the part that stung was…'",
      "Ask one genuine question before offering your view.",
      "Notice the moment you start composing. Come back.",
    ],
    "What did you hear that you would have missed while preparing your answer?",
    "ember"
  ),
  ex(
    "transitions",
    "mindful",
    "Mindful transitions",
    1,
    "The gap between two things is where the day usually runs over you. One minute can mark the seam.",
    "Between meetings, getting home, closing the laptop.",
    [
      "Stop before the next thing. Hand off the last one on purpose.",
      "Take one breath and feel your feet.",
      "Ask: what am I carrying that belongs to the last hour?",
      "Set it down in one sentence, out loud if you can.",
      "Choose one word for how you want to arrive next.",
    ],
    "How much of the last hour did you bring into this one?",
    "wind"
  ),
  ex(
    "self-compassion",
    "mindful",
    "A kinder inner voice",
    10,
    "Self-criticism feels productive. It usually just makes the next attempt harder.",
    "After a mistake, or when the internal commentary has been cruel for days.",
    [
      "Bring to mind something you are currently giving yourself a hard time about.",
      "Notice the tone you use. Would you say it to someone you love?",
      "Put a hand where the feeling sits — chest, stomach, throat.",
      "Say: this is hard. Hard things are part of being a person. May I be gentler with myself here.",
      "Ask what you actually need: rest, repair, help, honesty.",
      "Give yourself one small version of that need before the day ends.",
    ],
    "What would you have to believe to treat yourself the way you treat a friend?",
    "keys"
  ),

  /* ---------------- regulation ---------------- */
  ex(
    "activation",
    "regulate",
    "Understanding your activation",
    3,
    "Learn your own early-warning system so a reaction stops being a mystery.",
    "Soon after you notice you are wound up, while it is still fresh.",
    [
      "Rate the charge from 0 to 10.",
      "Name the first bodily signal you noticed — jaw, chest, stomach, heat, stillness.",
      "Name what happened in the thirty seconds before it.",
      "Ask: what did my system decide was at stake? Safety, respect, belonging, control?",
      "Write the sentence: 'My body read this as a threat to ___.'",
    ],
    "What does your body protect most fiercely?",
    "ember",
    [
      { text: "Rate the charge in your body right now. First number, no analysis.", seconds: 25, ask: { kind: "rate", key: "chargeStart", label: "How charged are you, 0 to 10?", min: 0, max: 10, value: 6, low: "Calm", high: "Flooded" } },
      { text: "Where did you notice it first? Tap the place, not the idea of the place.", seconds: 20, ask: { kind: "pick", key: "signal", label: "The first body signal", options: ["Jaw", "Chest", "Stomach", "Shoulders", "Hands", "Heat", "Stillness"] } },
      { text: "What happened in the thirty seconds before it? One plain line, no interpretation.", seconds: 30, ask: { kind: "text", key: "before", label: "Just before it", placeholder: "A message, a tone, a look, a silence…", maxlength: 160 } },
      { text: "Your system made a very fast decision about what was at stake. Which one fits best?", seconds: 25, ask: { kind: "pick", key: "stake", label: "What felt at stake", options: ["Safety", "Respect", "Belonging", "Control", "Being seen"] } },
      { text: "Now put it into one sentence, using that word.", seconds: 30, ask: { kind: "text", key: "sentence", label: "Your sentence", placeholder: "My body read this as a threat to…", maxlength: 200 } },
      { text: "Breathe out longer than you breathe in, four times. Keep it easy, not forced.", seconds: 45, cue: "The long exhale is the part that shifts the system. Do not rush it." },
      { text: "Same question as the start. Do not think about your first answer.", seconds: 20, ask: { kind: "rate", key: "chargeEnd", label: "How charged are you now?", min: 0, max: 10, value: 4, low: "Calm", high: "Flooded" } },
    ],
    "My body read this as a threat to ___. I can name it instead of obeying it."
  ),
  ex(
    "stimulus-response",
    "regulate",
    "The space between",
    5,
    "Between what happens and what you do, there is a gap. Most of us have never measured it. It can be widened.",
    "When you keep answering too fast and regretting it.",
    [
      "Recall a recent moment you reacted before deciding.",
      "Replay it slowly. Find the exact instant before you spoke.",
      "Notice: was there a feeling, a story, or both?",
      "Write the story you told yourself in one sentence.",
      "Now write one other thing that could also have been true.",
      "Rehearse the pause: 'Give me a minute, I want to answer that properly.'",
    ],
    "What would one extra breath have changed?",
    "keys",
    [
      { text: "Choose the moment you will rehearse. A real one, recent enough to still have a charge.", seconds: 20, ask: { kind: "pick", key: "moment", label: "The moment", options: ["A message", "A meeting", "A family moment", "Something I said out loud"] } },
      { text: "Replay it up to the instant before you spoke. What was there at that exact point?", seconds: 25, ask: { kind: "pick", key: "first", label: "At the instant before", options: ["A feeling", "A story", "Both", "Just speed"] } },
      { text: "Write the story you told yourself, in one sentence. The unflattering version is the useful one.", seconds: 40, ask: { kind: "text", key: "story", label: "The story under the reaction", placeholder: "They were… / This meant…", maxlength: 200 } },
      { text: "Now write one other thing that could also have been true, without being generous for its own sake.", seconds: 40, ask: { kind: "text", key: "other", label: "Also possible", placeholder: "Maybe they were… / It could also have been…", maxlength: 200 } },
      { text: "Rehearse the pause itself. Press and hold while you breathe all the way out.", seconds: 10, ask: { kind: "hold", key: "pause", label: "Hold for one slow exhale", seconds: 6 }, cue: "This is what the extra beat feels like in the body." },
      { text: "Choose the line you will actually use. Not the perfect one — the one you will say.", seconds: 25, ask: { kind: "pick", key: "line", label: "Your pause line", options: ["Give me a minute — I want to answer that properly.", "Let me think and come back to you.", "I need a second before I reply."] } },
    ],
    "One breath before I answer is allowed."
  ),
  ex(
    "triggers",
    "regulate",
    "Mapping a trigger",
    10,
    "Triggers are not random. They are old lessons about what is dangerous to need.",
    "When the same kind of moment keeps landing too hard.",
    [
      "Describe the last time it happened, in plain facts.",
      "What did you feel in the first three seconds?",
      "What did you assume about the other person's view of you?",
      "Finish: 'When people ___, I take it to mean ___.'",
      "Trace it back: where did you first learn that? No need to resolve it tonight.",
      "Write one more accurate sentence you could offer yourself in that moment.",
    ],
    "Whose voice is it, when the trigger speaks?",
    "rain",
    [
      { text: "Pick the kind of moment that lands too hard.", seconds: 20, ask: { kind: "pick", key: "kind", label: "The moment that keeps landing", options: ["Being dismissed", "Being misunderstood", "Being left out", "Being controlled", "Being blamed"] } },
      { text: "Finish the sentence in your own words. Do not polish it.", seconds: 40, ask: { kind: "text", key: "sentence", label: "When people ___, I take it to mean ___", placeholder: "When people go quiet, I take it to mean they are angry with me…", maxlength: 220 } },
      { text: "How strong is the charge when it lands? Rate it.", seconds: 20, ask: { kind: "rate", key: "charge", label: "The charge, 0 to 10", min: 0, max: 10, value: 7, low: "Mild", high: "Flooding" } },
      { text: "Whose voice does the meaning sound like? Not to blame anyone — just to locate it.", seconds: 25, ask: { kind: "pick", key: "voice", label: "It sounds like", options: ["A parent", "A teacher", "An old friend", "My own", "Not sure yet"] } },
      { text: "Write one more accurate sentence you could offer yourself in that moment.", seconds: 45, ask: { kind: "text", key: "better", label: "A more accurate sentence", placeholder: "When people go quiet, it might only mean they are tired.", maxlength: 220 } },
      { text: "Say it once out loud, or under your breath. Then let it be there.", seconds: 20, cue: "The old meaning does not have to disappear for the new one to count." },
    ],
    "When people ___, I take it to mean ___. It might mean something else."
  ),
  ex(
    "body-signals",
    "regulate",
    "Reading the body's signals",
    3,
    "Your body reports on a conversation before your mind admits anything.",
    "Midday, or in the middle of a tense exchange.",
    [
      "Scan quickly: jaw, shoulders, hands, gut.",
      "Name the strongest sensation and give it a shape or temperature.",
      "Ask what it might be asking for: space, movement, water, honesty, rest.",
      "Do the smallest thing that answers it.",
      "Rate the charge again. Note the change, however small.",
    ],
    "What did you notice first, and what was easiest or hardest to name?",
    "tide",
    [
      { text: "Rate the charge before you touch it, so you have something to compare against.", seconds: 20, ask: { kind: "rate", key: "chargeStart", label: "The charge, 0 to 10", min: 0, max: 10, value: 6, low: "Quiet", high: "Loud" } },
      { text: "Scan quickly: where is the strongest sensation right now? Tap it.", seconds: 20, ask: { kind: "pick", key: "zone", label: "Where it is loudest", options: ["Jaw", "Shoulders", "Chest", "Stomach", "Hands", "Legs"] } },
      { text: "Give it a shape or a temperature. There is no right answer.", seconds: 25, ask: { kind: "text", key: "shape", label: "What it feels like", placeholder: "Tight and hot, like a band…", maxlength: 160 } },
      { text: "Ask what it might be asking for. Take the first answer, not the most flattering one.", seconds: 25, ask: { kind: "pick", key: "need", label: "What it asks for", options: ["Space", "Movement", "Water", "Honesty", "Rest", "Nothing yet"] } },
      { text: "Do the smallest version of that, now. Not the ideal version — the smallest real one.", seconds: 30, cue: "Stand up, sip water, say the honest sentence, or simply stop for a moment." },
      { text: "Rate the charge again. Note the change, however small.", seconds: 20, ask: { kind: "rate", key: "chargeEnd", label: "The charge now, 0 to 10", min: 0, max: 10, value: 4, low: "Quiet", high: "Loud" } },
    ],
    "My body asks for small real things, and small real things count."
  ),
  ex(
    "thought-vs-fact",
    "regulate",
    "Thought or fact?",
    5,
    "A thought can be true in feeling and wrong in content. Separating the two is a skill you can practice.",
    "When a conclusion about someone arrives with total confidence.",
    [
      "Write the thought exactly as it appeared. Do not tidy it.",
      "Ask: what evidence would a camera have recorded?",
      "Ask: what am I assuming that I cannot see?",
      "Write the most generous plausible alternative.",
      "Write a version you can hold with some confidence: 'I don't know yet, but it seems…'",
    ],
    "Which of your certainties today were actually predictions?",
    "wind",
    [
      { text: "Write the thought exactly as it arrived. Do not tidy it.", seconds: 40, ask: { kind: "text", key: "thought", label: "The thought", placeholder: "They think I am useless.", maxlength: 220 } },
      { text: "How true does it feel, right now, before you test it?", seconds: 20, ask: { kind: "scale", key: "feelStart", label: "How true it feels", min: 0, max: 100, low: "Not at all", high: "Completely" } },
      { text: "What would a camera have recorded? Only what could be seen or heard.", seconds: 40, ask: { kind: "text", key: "camera", label: "The camera version", placeholder: "They said… / They did…", maxlength: 220 } },
      { text: "What are you assuming that you cannot see?", seconds: 30, ask: { kind: "text", key: "assume", label: "The assumption", placeholder: "I am assuming that…", maxlength: 220 } },
      { text: "Write the most generous plausible alternative. Plausible, not comforting.", seconds: 40, ask: { kind: "text", key: "other", label: "Also possible", placeholder: "It could also be that…", maxlength: 220 } },
      { text: "Rate it again, with the evidence in front of you.", seconds: 20, ask: { kind: "scale", key: "feelEnd", label: "How true it feels now", min: 0, max: 100, low: "Not at all", high: "Completely" } },
    ],
    "A thought can be true in feeling and still not be the whole fact."
  ),
  ex(
    "rumination",
    "regulate",
    "Breaking the loop",
    5,
    "Rumination is problem-solving aimed at the past. It feels like work. It is not.",
    "When you have replayed the same conversation more than three times.",
    [
      "Name the loop in one sentence.",
      "Ask: is there an action available to me right now? If yes, write it down and stop.",
      "If no, name what the loop is trying to prevent.",
      "Give the loop a fifteen-minute appointment later today, then close it.",
      "Move your body for two minutes. Walking interrupts a replay more reliably than sitting it out.",
      "Come back only at the appointment. Often it has nothing new to say.",
    ],
    "What is the loop protecting you from feeling?",
    "keys",
    [
      { text: "Name the loop in one sentence. The version you would say out loud.", seconds: 30, ask: { kind: "text", key: "loop", label: "The loop", placeholder: "I keep replaying…", maxlength: 220 } },
      { text: "Is there an action available to you right now — something that would actually change it?", seconds: 20, ask: { kind: "pick", key: "action", label: "Is there an action available?", options: ["Yes", "No", "Not today"] } },
      { text: "If yes, write the action. If no, name what the loop is trying to prevent.", seconds: 40, ask: { kind: "text", key: "next", label: "The action, or what it prevents", placeholder: "Email Sam the correction / It is trying to prevent…", maxlength: 220 } },
      { text: "Give the loop an appointment later today, so it has somewhere to go.", seconds: 20, ask: { kind: "pick", key: "appointment", label: "The appointment", options: ["In an hour", "Tonight at eight", "Tomorrow morning"] } },
      { text: "Stand up and move for two minutes. The loop lives in stillness.", seconds: 120, cue: "Walk to the window, up the stairs, around the room. You do not have to feel like it." },
      { text: "Come back only at the appointment. If it speaks before then, say: not yet, we have a time.", seconds: 30, cue: "Most appointments arrive with nothing new to say." },
    ],
    "I have a time for this. It does not get all of today."
  ),
  ex(
    "after-difficult",
    "regulate",
    "After a hard conversation",
    5,
    "Recovery is part of the conversation. Skipping it means carrying the residue into the next one.",
    "In the ten minutes after something difficult has ended.",
    [
      "Do not review what you said yet. First, let the body finish.",
      "Exhale longer than you inhale for ten breaths.",
      "Drink water. Unclench your jaw deliberately.",
      "Now write three things: what I meant, what I said, what I would keep.",
      "Choose one thing to repair, and one thing to leave alone.",
      "Give yourself credit for one thing you handled better than last time.",
    ],
    "What needs repair, and what only needs rest?",
    "tide",
    [
      { text: "Before reviewing anything, rate how activated you still are.", seconds: 20, ask: { kind: "rate", key: "chargeStart", label: "How activated are you now?", min: 0, max: 10, value: 7, low: "Settled", high: "Wired" } },
      { text: "Let the body finish first: exhale longer than you inhale, ten times.", seconds: 60, cue: "Long, quiet out-breaths. Nothing to solve yet." },
      { text: "Now write what you meant.", seconds: 35, ask: { kind: "text", key: "meant", label: "What I meant", placeholder: "I wanted them to know that…", maxlength: 220 } },
      { text: "What you actually said. Plainly, without defending it.", seconds: 35, ask: { kind: "text", key: "said", label: "What I said", placeholder: "I said…", maxlength: 220 } },
      { text: "What you would keep from it.", seconds: 30, ask: { kind: "text", key: "keep", label: "What I would keep", placeholder: "The part I stand behind is…", maxlength: 220 } },
      { text: "Choose one thing to repair. Recovery is not a review of everything.", seconds: 25, ask: { kind: "pick", key: "repair", label: "One thing to repair", options: ["A short apology", "A clarification", "A question I did not ask", "Nothing — it needs rest"] } },
      { text: "Give yourself credit for one thing you handled better than last time.", seconds: 25, ask: { kind: "text", key: "credit", label: "One thing that was better", placeholder: "I paused before replying…", maxlength: 160 } },
      { text: "Rate it once more. The point is the direction, not the number.", seconds: 20, ask: { kind: "rate", key: "chargeEnd", label: "How activated are you now?", min: 0, max: 10, value: 5, low: "Settled", high: "Wired" } },
    ],
    "What needs repair, I will repair. What needs rest, I will leave alone."
  ),

  /* ---------------- signature ---------------- */
  ex(
    "ninety-second-reset",
    "signature",
    "The 90-second reset",
    1,
    "Ninety seconds is long enough for a wave of feeling to peak and start to fall. You do not have to make it shorter.",
    "Right after the message lands badly, before you reply.",
    [
      "Put the phone face down, or the conversation on hold with one honest sentence.",
      "Feel your feet and exhale slowly.",
      "Name it: anger, shame, fear, grief. Naming is not wallowing.",
      "Breathe for the full ninety seconds without deciding anything.",
      "When the wave has moved, ask: what do I actually want to happen next?",
    ],
    "What did you almost send in the first ninety seconds?",
    "rain"
  ),
  ex(
    "return-to-yourself",
    "signature",
    "Return to yourself",
    3,
    "When you have spent the day adjusting to everyone else's weather, this is the way back to your own.",
    "After a long meeting, a family visit, or a day of being agreeable.",
    [
      "Sit down and stop performing for three minutes.",
      "Ask: what do I actually think about this, when nobody is asking?",
      "Name one thing you agreed with that you did not mean.",
      "Name one thing you wanted and did not ask for.",
      "Choose one small honest act for later today.",
    ],
    "Where did you leave yourself today?",
    "keys"
  ),
  ex(
    "before-you-respond",
    "signature",
    "Before you respond",
    1,
    "A one-minute protocol for the messages that make your thumbs move faster than your judgement.",
    "Any time a reply is already written in your head and your heart rate is up.",
    [
      "Read it once without replying.",
      "Ask: what is the feeling, and what is the ask?",
      "Write the reply you want to send, then do not send it.",
      "Rewrite it with one less accusation and one more request.",
      "Send only the second one, or wait an hour if you can.",
    ],
    "What did the first draft want that the second one did not need?",
    "ember",
    [
      { text: "Pause before touching the reply. Read the message once, then put the phone down for a moment.", seconds: 15, cue: "The pause is part of the exercise. You do not have to answer now." },
      { text: "Name the feeling and the need underneath the first reaction.", seconds: 15, ask: { kind: "text", key: "feeling", label: "What am I feeling, and what do I need?", placeholder: "I feel dismissed. I need to know this matters…", maxlength: 300 }, cue: "Use your own words. A short phrase is enough." },
      { text: "Write the reply you want to send. Do not send it.", seconds: 20, ask: { kind: "text", key: "firstDraft", label: "First draft — write it as it comes", placeholder: "Write the reply you are tempted to send…", maxlength: 1200 }, cue: "This is a private draft. Nothing here sends a message." },
      { text: "Rewrite it with one less accusation and one clearer request.", seconds: 20, ask: { kind: "text", key: "revisedDraft", label: "Second draft — what you actually want to say", placeholder: "When… I felt… What I would like is…", maxlength: 1200 }, cue: "Keep the truth. Change the part that makes it harder to hear." },
      { text: "Choose what happens next. Sending is optional; waiting is a valid choice.", seconds: 10, ask: { kind: "pick", key: "nextChoice", label: "What feels like the wisest next step?", options: ["Wait and reread later", "Talk in person", "Send the revised message", "Do not send anything"] }, cue: "You remain in charge. The exercise will not send anything for you." },
    ],
    "Keep the revised draft here, or copy it only when you decide you are ready."
  ),
  ex(
    "overthinking-pause",
    "signature",
    "The overthinking pause",
    3,
    "For the mind that has built six versions of a conversation that has not happened.",
    "The night before, or the hour before something uncertain.",
    [
      "Write the scenario you are rehearsing in one line.",
      "Mark what is fact, what is assumption, and what is fear.",
      "Ask: if the worst version happened, what would I do? Write one real step.",
      "Ask: if the best version happened, would I be ready?",
      "Set the scenario down with a sentence: I will know more when I know more.",
    ],
    "How much of tonight's thinking was information, and how much was insurance?",
    "wind"
  ),
  ex(
    "release-the-loop",
    "signature",
    "Release the mental loop",
    5,
    "A longer version of the loop-break for evenings, when the mind has more room to run.",
    "When you are tired but your brain will not clock off.",
    [
      "Write the loop at the top of a page.",
      "Under it, list everything it has already considered. All of it.",
      "Circle the only item that is still open.",
      "Write the next physical action for that item, and when you will do it.",
      "Close the page. Put it somewhere out of sight.",
      "Breathe out longer than you breathe in until the pull to reopen it fades.",
    ],
    "What were you hoping the loop would give you that it never does?",
    "rain"
  ),
  ex(
    "weather-report",
    "signature",
    "The emotional weather report",
    3,
    "A way to describe your inner state without turning it into a verdict about your life.",
    "Check-ins, or before you explain yourself to someone.",
    [
      "Name the weather: storm, fog, drizzle, clear, brittle cold, warm front.",
      "Name the temperature — how intense, not how valid.",
      "Name what is moving and what is stuck.",
      "Name the forecast: what you need in the next few hours.",
      "If you share it, share the forecast too, not only the weather.",
    ],
    "What would change if you told someone the forecast instead of the storm?",
    "tide"
  ),
  ex(
    "moment-of-perspective",
    "signature",
    "A moment of perspective",
    3,
    "Zoom out far enough to see the shape of the thing instead of the sharpest edge of it.",
    "When a single moment has taken over the whole day.",
    [
      "Describe what happened in three neutral sentences.",
      "Name the story you added to it.",
      "Ask: how much will this matter in a week, a year, five years?",
      "Ask: what would someone who loves me and disagrees with me say?",
      "Name one thing this is asking you to become better at.",
    ],
    "Which is more accurate: the event, or the story you have been living in?",
    "keys"
  ),
  ex(
    "inner-safety",
    "signature",
    "The inner safety space",
    5,
    "A place to return to when the outer room is not calm and you cannot leave it.",
    "Before sleep, or in a situation you have to stay in.",
    [
      "Sit with your back supported and both feet down.",
      "Imagine a place — real or made — where nothing is required of you.",
      "Give it detail: light, temperature, one sound, one smell.",
      "Notice that your body is here, in this room, and the place is available to it.",
      "Say: I can come back here. Nothing here needs me to be different.",
      "Stay for a few breaths, then open your eyes and keep one detail with you.",
    ],
    "What did the space give you that the room could not?",
    "tide"
  ),

  /* ---------------- the guided short set ----------------

     Four to five small interactions rather than one long sit. Each is written
     to end in a sentence you can hang as an intention. */

  ex(
    "ego-unhook",
    "regulate",
    "The ego unhook",
    2,
    "Put a little distance between you and the sentence you keep repeating, so it stops speaking as you.",
    "When a thought has been circling for an hour and arguing with it has not helped.",
    [
      "Bring the sentence to mind exactly as it sounds in your head.",
      "Add four words in front: 'I'm having the thought that…'.",
      "Give the thought a shape, color or weight, and let it sit at arm's length.",
      "Do not prove it or disprove it. Just let it be there, smaller than the room.",
      "Choose one small action that does not depend on the thought being true.",
    ],
    "What is available to you that was not available while you were arguing with it?",
    "focus",
    [
      { text: "Bring the sentence to mind. The one that keeps returning.", seconds: 20, ask: { kind: "text", key: "sentence", label: "The sentence, in your words", placeholder: "I always ruin these things.", maxlength: 200 }, cue: "No need to fix it yet. Just let it arrive." },
      { text: "Say quietly: “I'm having the thought that…”", seconds: 20, cue: "The words in front change the distance, not the content." },
      { text: "Give it a shape, a color, a weight. Let it sit at arm's length.", seconds: 30, cue: "If it shrinks a little, that is enough." },
      { text: "Stop arguing. Let it be there without answering it.", seconds: 30, cue: "You are not agreeing with it. You are just not wrestling." },
      { text: "Pick one small action that does not depend on it being true.", seconds: 25, ask: { kind: "text", key: "action", label: "The next small action", placeholder: "Answer the email anyway…", maxlength: 160 }, cue: "Something for the next ten minutes, not the next ten years." },
    ],
    "Choose the next small action instead of arguing with the thought."
  ),
  ex(
    "sigh-tone",
    "breathe",
    "Physiological sigh, then settle the tone",
    2,
    "Two inhales and a long exhale to come down, then a quiet hum to settle the voice you will actually speak in.",
    "Before a call, a text you are dreading, or walking into a room still carrying the last one.",
    [
      "Take a normal inhale through the nose, then a second small sniff on top of it.",
      "Let the exhale be long and unforced, longer than the inhale.",
      "Repeat three times, then breathe normally.",
      "Hum one low, easy note on the out-breath and feel where it buzzes.",
      "Say your first sentence out loud, at that pace.",
    ],
    "What did your voice do that your mind could not?",
    "tide",
    [
      { text: "Inhale through the nose. Then a second small sniff on top.", seconds: 15, cue: "You will feel the extra air high in the chest." },
      { text: "Exhale slowly through the mouth until you are empty.", seconds: 20, cue: "Longer out than in. No forcing." },
      { text: "Three more rounds, at your own pace.", seconds: 45, cue: "The tide behind this scene is breathing with you." },
      { text: "Hum one low note on the out-breath.", seconds: 25, cue: "Feel the buzz in your chest and lips." },
      { text: "Say your first sentence out loud, slowly.", seconds: 20, cue: "The pace you speak in now is the one they will hear." },
    ],
    "Say one sentence at the pace I want to be heard at."
  ),
  ex(
    "sensory-grounding",
    "mindful",
    "5-4-3-2-1 landing",
    3,
    "Walk down through your senses until the room is more real than the story in your head.",
    "When you are spinning, dissociated, or halfway through a panic that has no obvious cause.",
    [
      "Name five things you can see, slowly, one at a time.",
      "Notice four things you can feel — texture, temperature, pressure.",
      "Listen for three sounds, including the quietest one.",
      "Find two things you can smell, or two you remember clearly.",
      "Notice one thing you can taste, then let your shoulders drop once.",
    ],
    "Which sense brought you back furthest?",
    "garden",
    [
      { text: "Five things you can see. Name them in your head, one at a time.", seconds: 40, cue: "Slow enough that each one gets a second look." },
      { text: "Four things you can feel. Texture, temperature, the chair, your feet.", seconds: 30, cue: "Let your hands notice what they are touching." },
      { text: "Three things you can hear — including the quietest.", seconds: 30, cue: "The crickets count. So does the room tone." },
      { text: "Two things you can smell, now or in memory.", seconds: 25, cue: "Memory is allowed here." },
      { text: "One thing you can taste. Then let your shoulders drop.", seconds: 25, cue: "You are here. That is the whole exercise." },
    ],
    "Come back to the room before I answer."
  ),
  ex(
    "bandwidth-unload",
    "regulate",
    "Emotional bandwidth unload",
    3,
    "Put down one of the things you are carrying so the rest is possible to hold.",
    "When everything feels urgent at once, or you cannot start because the list is too loud.",
    [
      "Name the three things taking up the most room right now.",
      "Mark each one: a task, a feeling, or someone else's weather.",
      "Choose the one you can set down for an hour, not forever.",
      "Say what you will do instead, in one sentence.",
      "Notice the space that opens, even a little.",
    ],
    "What did you put down, and what did you keep?",
    "ember",
    [
      { text: "Three things taking up the most room. Let them be named, not solved.", seconds: 35, ask: { kind: "text", key: "three", label: "The three things, one line each", placeholder: "The report\nMy mother's silence\nWhether I said the wrong thing", maxlength: 240 }, cue: "Rough words are fine. This is a list, not a plan." },
      { text: "For each: is it a task, a feeling, or someone else's weather?", seconds: 25, ask: { kind: "pick", key: "kind", label: "The loudest one is", options: ["A task", "A feeling", "Someone else's weather", "A mix"] }, cue: "Naming the kind often shrinks it." },
      { text: "Choose one to set down for the next hour.", seconds: 35, cue: "Not forever. An hour is a real boundary." },
      { text: "Say what you will do instead, in one sentence.", seconds: 30, ask: { kind: "text", key: "instead", label: "Instead, for the next hour, I will", placeholder: "Close the laptop and eat something.", maxlength: 160 }, cue: "Something small and concrete." },
      { text: "Notice the space, even if it is only a centimetre.", seconds: 20, cue: "That is the bandwidth coming back." },
    ],
    "Set one thing down for an hour."
  ),
  ex(
    "tension-space",
    "regulate",
    "Tension to space scan",
    3,
    "Find where your body is bracing, and give each place more room instead of more instruction.",
    "After a long screen day, or when you notice you have been holding your jaw for an hour.",
    [
      "Scan for the place that is working hardest — jaw, shoulders, hands, belly.",
      "Do not relax it. Just notice its edges.",
      "Breathe as if the breath could arrive behind the tension.",
      "Widen your attention to the whole body, then to the room.",
      "Stay one more breath before you move.",
    ],
    "What changed when you stopped trying to fix it?",
    "wind",
    [
      { text: "Before you go looking, rate how much tension you are carrying.", seconds: 20, ask: { kind: "rate", key: "tensionStart", label: "Tension, 0 to 10", min: 0, max: 10, value: 6, low: "Loose", high: "Braced" } },
      { text: "Scan for the place working hardest: jaw, shoulders, hands, belly.", seconds: 25, ask: { kind: "pick", key: "zone", label: "Working hardest", options: ["Jaw", "Shoulders", "Hands", "Belly", "Forehead", "Somewhere else"] }, cue: "Let your attention choose, not your idea of where it should be." },
      { text: "Notice its edges. Do not relax it yet.", seconds: 40, cue: "Bracing usually loosens when it is seen, not when it is told." },
      { text: "Breathe as if the air arrived behind the tension.", seconds: 40, cue: "The wind here is slow. Let it set the pace." },
      { text: "Widen out to the whole body, then to the room around you.", seconds: 30, cue: "Attention can be wide without being vague." },
      { text: "Stay one more breath, then rate it once more.", seconds: 20, ask: { kind: "rate", key: "tensionEnd", label: "Tension now, 0 to 10", min: 0, max: 10, value: 4, low: "Loose", high: "Braced" } },
    ],
    "Give the tension space instead of instructions."
  ),
];

/* Participatory guides for reflective practices.
   Keep the original written instructions, but put the questions inside the
   activity so people can work through them in sequence and keep their notes. */
const PARTICIPATORY_GUIDES = {
  "pre-conversation": [
    { text: "Feel both feet on the floor and take a comfortable breath in and out.", seconds: 20, cue: "Let the exhale be easy. Do not force a particular breathing pattern." },
    { text: "Choose the quality you want to bring into the conversation.", seconds: 20, ask: { kind: "text", key: "quality", label: "How do I want to show up?", placeholder: "Steady, curious, honest, respectful…", maxlength: 240 } },
    { text: "Name one value you can act on regardless of the other person's response.", seconds: 20, ask: { kind: "text", key: "value", label: "What do I want to stay true to?", placeholder: "I can listen without abandoning my own view…", maxlength: 240 } },
  ],
  "five-senses": [
    { text: "Look around slowly and name five things you can see.", seconds: 15, ask: { kind: "text", key: "see", label: "5 things I can see", placeholder: "Window, lamp, blue mug…", maxlength: 300 } },
    { text: "Notice four points of physical contact or texture.", seconds: 15, ask: { kind: "text", key: "touch", label: "4 things I can feel", placeholder: "Feet in shoes, fabric on my arms…", maxlength: 300 } },
    { text: "Listen for three sounds, including quiet or distant ones.", seconds: 15, ask: { kind: "text", key: "hear", label: "3 things I can hear", placeholder: "Fan, traffic, my breathing…", maxlength: 300 } },
    { text: "Notice two smells. If you cannot smell anything, name two familiar scents.", seconds: 15, ask: { kind: "text", key: "smell", label: "2 smells", placeholder: "Coffee, soap…", maxlength: 200 } },
    { text: "Notice one taste or the feeling inside your mouth.", seconds: 15, ask: { kind: "text", key: "taste", label: "1 taste or mouth sensation", placeholder: "Mint, water, neutral…", maxlength: 160 } },
  ],
  "thought-observation": [
    { text: "Let one recurring thought come into focus without trying to solve it.", seconds: 20, ask: { kind: "text", key: "thought", label: "The thought I noticed", placeholder: "Write the thought as it appears…", maxlength: 400 } },
    { text: "Give the thought a light label: predicting, judging, remembering, or worrying.", seconds: 20, ask: { kind: "text", key: "label", label: "What kind of thought is it?", placeholder: "Worrying / predicting / judging…", maxlength: 160 } },
    { text: "Choose one thing you can return your attention to in the room.", seconds: 20, ask: { kind: "text", key: "anchor", label: "My anchor right now", placeholder: "The chair under me, a sound, my next task…", maxlength: 200 } },
  ],
  "emotional-acceptance": [
    { text: "Name the feeling without judging it or explaining it away.", seconds: 20, ask: { kind: "text", key: "feeling", label: "What feeling is here?", placeholder: "Anger, grief, fear, relief, several at once…", maxlength: 240 } },
    { text: "Notice where the feeling shows up physically, if you can locate it.", seconds: 20, ask: { kind: "text", key: "body", label: "Where do I notice it in my body?", placeholder: "Tight jaw, heavy chest, warm face…", maxlength: 240 } },
    { text: "Choose one supportive response that does not require the feeling to disappear.", seconds: 20, ask: { kind: "text", key: "support", label: "What would support me right now?", placeholder: "Space, water, movement, asking for help…", maxlength: 240 } },
  ],
  "mindful-listening": [
    { text: "Listen for the feeling or concern beneath the other person's words.", seconds: 20, cue: "You do not need to agree. Try to understand what matters to them." },
    { text: "Reflect back what you heard in one sentence.", seconds: 20, ask: { kind: "text", key: "reflection", label: "What I heard them say", placeholder: "It sounds like the part that mattered most was…", maxlength: 400 } },
    { text: "Prepare one open question that helps you understand more.", seconds: 20, ask: { kind: "text", key: "question", label: "One genuine question I can ask", placeholder: "Can you tell me more about…?", maxlength: 240 } },
  ],
  "transitions": [
    { text: "Pause at the boundary between the last activity and the next.", seconds: 15, cue: "Let the previous task be finished for this moment." },
    { text: "Name what you are carrying forward from the last hour.", seconds: 20, ask: { kind: "text", key: "carry", label: "What am I still carrying?", placeholder: "A worry, an unfinished task, a conversation…", maxlength: 300 } },
    { text: "Choose one word for how you want to arrive in the next part of your day.", seconds: 20, ask: { kind: "text", key: "arrival", label: "How do I want to arrive?", placeholder: "Present, patient, focused, open…", maxlength: 120 } },
  ],
  "self-compassion": [
    { text: "Notice the self-critical sentence without treating it as the whole truth.", seconds: 20, ask: { kind: "text", key: "critical", label: "What am I saying to myself?", placeholder: "I should have known better…", maxlength: 400 } },
    { text: "Write what you might say to someone you care about in the same situation.", seconds: 25, ask: { kind: "text", key: "kind", label: "A kinder, still-honest response", placeholder: "This was difficult. I can take responsibility and still…", maxlength: 500 } },
    { text: "Identify one practical need or repair step.", seconds: 20, ask: { kind: "text", key: "need", label: "What would help now?", placeholder: "Rest, an apology, asking for support, trying again…", maxlength: 240 } },
  ],
  "return-to-yourself": [
    { text: "Set aside what other people expect for a moment and notice your own view.", seconds: 20, ask: { kind: "text", key: "view", label: "What do I actually think?", placeholder: "My honest view is…", maxlength: 400 } },
    { text: "Name one agreement or yes that did not reflect what you wanted.", seconds: 20, ask: { kind: "text", key: "yes", label: "Where did I say yes when I meant something else?", placeholder: "I agreed to…", maxlength: 300 } },
    { text: "Choose one small, respectful action that brings you back into alignment.", seconds: 20, ask: { kind: "text", key: "action", label: "One honest next step", placeholder: "Clarify, ask, pause, set a boundary…", maxlength: 240 } },
  ],
  "overthinking-pause": [
    { text: "Write the scenario your mind keeps rehearsing in one sentence.", seconds: 20, ask: { kind: "text", key: "scenario", label: "What am I rehearsing?", placeholder: "The situation I keep imagining…", maxlength: 400 } },
    { text: "Separate what you know from what you are predicting or fearing.", seconds: 25, ask: { kind: "text", key: "facts", label: "What is fact, and what is assumption or fear?", placeholder: "Fact: … Assumption: … Fear: …", maxlength: 600 } },
    { text: "Choose one useful action, or decide when you will revisit the question.", seconds: 20, ask: { kind: "text", key: "action", label: "One next step or revisit time", placeholder: "I can ask tomorrow / check this at 3 PM…", maxlength: 240 } },
  ],
  "release-the-loop": [
    { text: "Put the repeating thought or problem on the page.", seconds: 20, ask: { kind: "text", key: "loop", label: "What is the loop about?", placeholder: "Write the repeating thought…", maxlength: 500 } },
    { text: "Identify what is genuinely unresolved, if anything.", seconds: 20, ask: { kind: "text", key: "open", label: "What is still open or actionable?", placeholder: "The one thing I can still influence is…", maxlength: 300 } },
    { text: "Choose a physical next action and when you will do it. If there is no action, name when you will let it rest.", seconds: 25, ask: { kind: "text", key: "plan", label: "My next step or time to set this down", placeholder: "I will… at… / I will revisit this tomorrow…", maxlength: 300 } },
  ],
  "weather-report": [
    { text: "Describe your inner weather without turning it into a verdict about your life.", seconds: 20, ask: { kind: "text", key: "weather", label: "What is my emotional weather?", placeholder: "Foggy, stormy, clear with some clouds…", maxlength: 200 } },
    { text: "Notice the intensity, not whether the feeling is justified.", seconds: 15, ask: { kind: "rate", key: "intensity", label: "How intense does it feel?", min: 0, max: 10, value: 5, low: "Low", high: "Very intense" } },
    { text: "Name what you need in the next few hours.", seconds: 20, ask: { kind: "text", key: "forecast", label: "What would help next?", placeholder: "Quiet, connection, a practical step, food, rest…", maxlength: 240 } },
  ],
  "moment-of-perspective": [
    { text: "Describe the event in neutral, observable language.", seconds: 20, ask: { kind: "text", key: "event", label: "What happened?", placeholder: "The observable facts are…", maxlength: 500 } },
    { text: "Notice the meaning or story your mind added to the event.", seconds: 20, ask: { kind: "text", key: "story", label: "What story did I add?", placeholder: "I interpreted it as…", maxlength: 400 } },
    { text: "Choose a more balanced perspective or a useful next step without dismissing what happened.", seconds: 25, ask: { kind: "text", key: "perspective", label: "A balanced perspective or next step", placeholder: "Another possibility is… / What I can do now is…", maxlength: 400 } },
  ],
  "inner-safety": [
    { text: "Imagine a place, real or imagined, where you can feel a little more settled. You can skip this if imagery is uncomfortable.", seconds: 20, cue: "Keep your eyes open and use a real safe-feeling object or place if that works better." },
    { text: "Choose one sensory detail that makes the place feel distinct.", seconds: 20, ask: { kind: "text", key: "detail", label: "One detail I can picture or notice", placeholder: "Warm light, a familiar chair, ocean sound…", maxlength: 240 } },
    { text: "Choose one grounding detail you can access in the room you are actually in.", seconds: 20, ask: { kind: "text", key: "anchor", label: "A real-world anchor I can use", placeholder: "My feet on the floor, a textured object, the doorway…", maxlength: 240 } },
  ],
};

EXERCISES.forEach((exercise) => {
  const guide = PARTICIPATORY_GUIDES[exercise.id];
  if (guide) exercise.guided = guide;
});

/* ---------------- paced breathing -------------

   A breathing practice cannot be timed like a reading practice. "Inhale for
   four, exhale for eight" read once at the top of a three-minute timer leaves
   someone holding a breath while the clock ticks, which is where the out-of-
   breath feeling came from. These are the real shapes of the breath, in
   seconds, so one clock can speak each part and move the drawing with it.

   `to` is how full the lungs are at the END of the phase: 0 is empty, 1 is
   full. The square keeps its four equal sides, walked one side a count. */

export const BREATHS = {
  "physiological-sigh": {
    rounds: 4,
    phases: [
      { label: "Breathe in through your nose", say: "Breathe in", seconds: 3, to: 0.62 },
      { label: "One more small sniff on top", say: "One more sniff", seconds: 2, to: 1 },
      { label: "Long, slow exhale until empty", say: "Long exhale", seconds: 8, to: 0 },
    ],
  },
  "box-breath": {
    rounds: 10,
    visual: "square",
    phases: [
      { label: "Breathe in, four counts", say: "Breathe in", seconds: 4, to: 0.25 },
      { label: "Hold, lightly", say: "Hold", seconds: 4, to: 0.5 },
      { label: "Breathe out, four counts", say: "Breathe out", seconds: 4, to: 0.75 },
      { label: "Hold, empty", say: "Hold", seconds: 4, to: 1 },
    ],
  },
  "extended-exhale": {
    rounds: 15,
    phases: [
      { label: "Breathe in through your nose", say: "Breathe in", seconds: 4, to: 1 },
      { label: "Breathe out, longer than you breathed in", say: "Breathe out, slowly", seconds: 8, to: 0 },
    ],
  },
  "four-seven-eight": {
    rounds: 4,
    phases: [
      { label: "Breathe in through your nose", say: "Breathe in", seconds: 4, to: 1 },
      { label: "Hold, gently", say: "Hold", seconds: 7, to: 1 },
      { label: "Breathe out through your mouth", say: "Breathe out", seconds: 8, to: 0 },
    ],
  },
  diaphragmatic: {
    rounds: 10,
    phases: [
      { label: "Breathe in, so the belly moves first", say: "Breathe into the belly", seconds: 4, to: 1 },
      { label: "Let the belly fall", say: "Let it fall", seconds: 6, to: 0 },
    ],
  },
  "grounding-breath": {
    rounds: 10,
    phases: [
      { label: "Breathing in", say: "Breathing in", seconds: 4, to: 1 },
      { label: "Breathing out", say: "Breathing out", seconds: 6, to: 0 },
    ],
  },
};

export const byExercise = (id) => EXERCISES.find((e) => e.id === id) || null;

/* ---------------- reflective assessments ----------------

   These are reflection aids, written to help someone notice a pattern and
   choose a next step. They are not validated psychometric instruments and
   they do not diagnose anything. */

export const ASSESSMENT_NOTE =
  "This is reflective self-exploration, not a validated psychological instrument and not a diagnosis. It describes a pattern you may recognize, nothing more. If something here feels too heavy to hold alone, a therapist or doctor is the right next step.";

export const ASSESSMENTS = [
  {
    id: "communication-style",
    title: "What is your communication style?",
    kicker: "Directness × warmth",
    minutes: 3,
    type: "quad",
    intro:
      "Most communication advice assumes one right way to speak. In practice, the useful question is what you default to under mild pressure — and what that default costs you.",
    dims: { x: "Directness", y: "Warmth" },
    questions: [
      {
        t: "Someone has missed a deadline that affects you. Your first move is to…",
        opts: [
          { t: "Say plainly that it is late and ask when it will be done.", d: 3, w: 1 },
          { t: "Check they are okay first, then raise the deadline.", d: 1, w: 3 },
          { t: "Name the impact on you, then ask what they need.", d: 2, w: 2 },
          { t: "Wait and hope it resolves itself.", d: 0, w: 2 },
        ],
      },
      {
        t: "In a disagreement, you are most likely to…",
        opts: [
          { t: "Get to the point and keep it there.", d: 3, w: 1 },
          { t: "Keep the peace even if the point gets lost.", d: 0, w: 3 },
          { t: "Say what you think, then check how it landed.", d: 2, w: 3 },
          { t: "Say less than you think and replay it later.", d: 1, w: 1 },
        ],
      },
      {
        t: "When you need something from someone, your message usually…",
        opts: [
          { t: "States the request and the deadline.", d: 3, w: 1 },
          { t: "Wraps the request in apologies.", d: 0, w: 2 },
          { t: "Explains why it matters to you.", d: 2, w: 3 },
          { t: "Hints and hopes.", d: 0, w: 1 },
        ],
      },
      {
        t: "A friend is upset with you. You…",
        opts: [
          { t: "Ask directly what happened and what they need.", d: 3, w: 2 },
          { t: "Reassure them first, sort the facts later.", d: 1, w: 3 },
          { t: "Explain your side so they understand.", d: 3, w: 0 },
          { t: "Go quiet and wait for it to blow over.", d: 0, w: 0 },
        ],
      },
      {
        t: "Which sentence sounds most like you?",
        opts: [
          { t: "I would rather be clear than liked.", d: 3, w: 0 },
          { t: "I would rather be kind than right.", d: 0, w: 3 },
          { t: "Both matter, and I try to hold them together.", d: 2, w: 2 },
          { t: "I usually know what I mean after the conversation.", d: 0, w: 1 },
        ],
      },
    ],
    profiles: {
      "high-high": {
        title: "The bridge",
        body:
          "You say the true thing and you keep the person with you. That is rarer than it sounds. Your risk is over-functioning: holding both sides of every conversation until you are the only one doing the emotional work.",
        strengths: ["Clear requests without heat", "People feel safe being honest with you", "You can name a problem without making it a verdict"],
        growth: ["Let other people carry their half", "Notice when clarity becomes managing", "Say the hard thing before you are exhausted"],
        practices: [
          { label: "Listen without rehearsing", href: "/studio?ex=mindful-listening" },
          { label: "Before you respond", href: "/studio?ex=before-you-respond" },
        ],
        prompt: "Where are you being clear on someone else's behalf?",
      },
      "high-low": {
        title: "The straight line",
        body:
          "You value precision and you do not dress things up. People know where they stand with you. The cost can be that they hear the content and miss your care — especially when they are already raw.",
        strengths: ["No ambiguity", "Fast, useful decisions", "You do not pretend"],
        growth: ["Name the care out loud, once", "Ask before advising", "Check how it landed, not only whether it was true"],
        practices: [
          { label: "Extended exhalation", href: "/studio?ex=extended-exhale" },
          { label: "The Art of Communication", href: "/communicate" },
        ],
        prompt: "Who currently knows your care, and who only knows your accuracy?",
      },
      "low-high": {
        title: "The softener",
        body:
          "You lead with warmth, and people relax around you. Your risk is that your own needs arrive late, diluted, or as resentment. Warmth without a request is hard for anyone to answer.",
        strengths: ["People open up quickly", "You notice atmosphere early", "You can hold someone else's feeling without panicking"],
        growth: ["Make the request explicit", "Tolerate a moment of disappointment", "Say the thing before the apology"],
        practices: [
          { label: "Return to yourself", href: "/studio?ex=return-to-yourself" },
          { label: "Your boundaries", href: "/assessments/?a=boundaries" },
        ],
        prompt: "What have you been calling kindness that is actually avoidance?",
      },
      "low-low": {
        title: "The observer",
        body:
          "You take things in before you show anything. That can read as calm or as distance, depending on who is looking. Your inner world is often fuller than the room would guess.",
        strengths: ["You do not escalate", "You notice detail others miss", "You are hard to rush"],
        growth: ["Say the small thing early", "Let one person see the working", "Do not mistake silence for resolution"],
        practices: [
          { label: "Weather report", href: "/studio?ex=weather-report" },
          { label: "Unsent words", href: "/signature#unsent" },
        ],
        prompt: "What would someone know about you if you said one true sentence a day?",
      },
    },
  },
  {
    id: "reactivity",
    title: "Are you more reactive or responsive?",
    kicker: "Under pressure",
    minutes: 3,
    type: "scale",
    intro:
      "Reactivity is not a personality flaw; it is a speed. The useful question is how quickly you move from feeling to acting, and whether anything sits between the two.",
    questions: [
      { t: "When a message annoys you, you usually…", opts: [ { t: "Reply immediately.", v: 3 }, { t: "Reply, then soften it.", v: 2 }, { t: "Wait a while, then reply.", v: 1 }, { t: "Sleep on it if you can.", v: 0 } ] },
      { t: "In the middle of a tense conversation, your voice…", opts: [ { t: "Gets louder or sharper before you notice.", v: 3 }, { t: "Tightens, but you keep it level.", v: 2 }, { t: "Slows down on purpose.", v: 1 }, { t: "Stays much the same.", v: 0 } ] },
      { t: "Someone interrupts you twice. You…", opts: [ { t: "Say something pointed.", v: 3 }, { t: "Show it in your face.", v: 2 }, { t: "Wait, then return to your point.", v: 1 }, { t: "Let it go and bring it up later.", v: 0 } ] },
      { t: "How often do you regret something you said in the last month?", opts: [ { t: "More than a few times.", v: 3 }, { t: "Once or twice.", v: 2 }, { t: "Rarely.", v: 1 }, { t: "Almost never.", v: 0 } ] },
      { t: "When you feel criticised, your first instinct is to…", opts: [ { t: "Defend or counter.", v: 3 }, { t: "Explain yourself at length.", v: 2 }, { t: "Ask a question.", v: 1 }, { t: "Take it in and decide later.", v: 0 } ] },
    ],
    bands: [
      { upTo: 25, title: "Steady and responsive", body: "You have a real pause between feeling and acting, and you use it. People can bring you difficult things without bracing. Watch that steadiness does not become delay — some things need a fast, clear response.", strengths: ["You de-escalate without trying", "You can hear criticism without collapsing"], growth: ["Say the hard thing sooner", "Do not let calm become avoidance"], practices: [{ label: "The space between", href: "/studio?ex=stimulus-response" }], prompt: "What are you not saying because you are being reasonable?" },
      { upTo: 50, title: "Mostly responsive", body: "You are usually the one who slows the room down, with occasional fast reactions when you are tired or caught off guard. That is ordinary. The leverage is in noticing your early signals before they decide for you.", strengths: ["You recover quickly", "You can name a feeling without dumping it"], growth: ["Watch the tired hours", "Name the trigger before the reply"], practices: [{ label: "Understanding your activation", href: "/studio?ex=activation" }, { label: "The 90-second reset", href: "/studio?ex=ninety-second-reset" }], prompt: "Which conditions make you someone you do not recognize?" },
      { upTo: 75, title: "Reactive under load", body: "When the stakes are low you are fine. When you are stretched, the response arrives before the thought. This is not a character problem — it is a capacity problem, and capacity can be protected.", strengths: ["You are honest in the moment", "You care enough to react"], growth: ["Build a pause you can actually use", "Repair faster than you defend"], practices: [{ label: "Before you respond", href: "/studio?ex=before-you-respond" }, { label: "After a hard conversation", href: "/studio?ex=after-difficult" }], prompt: "What would need to be different in your week for the pause to be possible?" },
      { upTo: 100, title: "Running hot", body: "Your reactions are quick and strong, and they often make sense to you only afterwards. That is exhausting for you too. Start with the body, not with willpower: sleep, food, and one reliable ninety-second pause will do more than another resolution.", strengths: ["You feel things fully", "You are not indifferent"], growth: ["Protect the pause before the conversation", "Repair explicitly, without a defense attached"], practices: [{ label: "The 90-second reset", href: "/studio?ex=ninety-second-reset" }, { label: "Breaking the loop", href: "/studio?ex=rumination" }], prompt: "Who could you tell, honestly, that this is where you are?" },
    ],
  },
  {
    id: "boundaries",
    title: "How do your boundaries hold?",
    kicker: "Yes, no, and the space between",
    minutes: 3,
    type: "scale",
    intro:
      "Boundaries are not walls and they are not a personality type. They are the terms on which you can stay connected without disappearing. Both too little and too much structure cause damage.",
    questions: [
      { t: "Someone asks for a favor you do not want to do. You…", opts: [ { t: "Say yes and resent it.", v: 0 }, { t: "Say yes, then cancel.", v: 1 }, { t: "Say no, briefly, without a story.", v: 3 }, { t: "Say you need to check and get back to them.", v: 2 } ] },
      { t: "When someone crosses a line, you…", opts: [ { t: "Say nothing and pull back.", v: 0 }, { t: "Hint until they notice.", v: 1 }, { t: "Name it at the time, calmly.", v: 3 }, { t: "Name it later, once you are sure.", v: 2 } ] },
      { t: "A close friend wants more of your time than you have. You…", opts: [ { t: "Give it and lose your own evenings.", v: 0 }, { t: "Give some, resent some.", v: 1 }, { t: "Say what you can offer and mean it.", v: 3 }, { t: "Go quiet until the pressure passes.", v: 1 } ] },
      { t: "How do you feel about other people's boundaries?", opts: [ { t: "I take a no personally at first.", v: 1 }, { t: "I worry I have done something wrong.", v: 0 }, { t: "A no is useful information.", v: 3 }, { t: "I keep my distance so I do not need to find out.", v: 2 } ] },
      { t: "Which is closest to your usual pattern?", opts: [ { t: "I adapt until I cannot recognize my own preferences.", v: 0 }, { t: "I am clear with strangers and porous with people I love.", v: 1 }, { t: "I am clear and warm, and I can be corrected.", v: 3 }, { t: "I keep everyone at a safe distance.", v: 2 } ] },
    ],
    bands: [
      { upTo: 30, title: "Porous", body: "Your yes arrives before your opinion does. That usually comes from an old, sensible lesson: keep the peace, stay needed, do not be a problem. The cost is quiet and cumulative — you end up owed by people who never knew there was a bill.", strengths: ["Generous", "Reads the room early", "Loyal"], growth: ["Buy time before agreeing", "Let one small no be awkward"], practices: [{ label: "Return to yourself", href: "/studio?ex=return-to-yourself" }, { label: "Assertive phrasing", href: "/communicate#studio" }], prompt: "What have you agreed to this week that you did not want?" },
      { upTo: 55, title: "Uneven", body: "You can hold a line at work and lose it at home, or the reverse. Boundaries are usually easiest where the relationship is most secure; the difficulty is not inconsistency, it is where the leak is.", strengths: ["Capable in clear contexts", "Honest about the gap"], growth: ["Notice which relationship is the exception", "Use the same sentence in both places"], practices: [{ label: "Mapping a trigger", href: "/studio?ex=triggers" }, { label: "Before you respond", href: "/studio?ex=before-you-respond" }], prompt: "With whom are you a different, smaller version of yourself?" },
      { upTo: 82, title: "Steady", body: "You can say no without a paragraph, and you can hear one without a wound. You are not rigid about it — there is room for exceptions that you choose rather than ones you are pushed into.", strengths: ["Clear without coldness", "Can renegotiate", "Keeps relationships and self-respect"], growth: ["Check that you are not using clarity as distance", "Offer warmth alongside the limit"], practices: [{ label: "Listening without rehearsing", href: "/studio?ex=mindful-listening" }], prompt: "Where could you be more generous now that you are safe?" },
      { upTo: 100, title: "Walled", body: "What began as protection may now be doing the isolating. If closeness feels like a risk to be managed, the boundary has stopped serving the relationship and started replacing it.", strengths: ["Self-protective", "Consistent", "Hard to exploit"], growth: ["Let one person closer than is comfortable", "Distinguish a limit from a lock"], practices: [{ label: "The inner safety space", href: "/studio?ex=inner-safety" }, { label: "Relationship reflection", href: "/signature#room" }], prompt: "What would you have to risk to be known a little more?" },
    ],
  },
  {
    id: "self-compassion",
    title: "What is your self-compassion profile?",
    kicker: "The voice you live with",
    minutes: 3,
    type: "scale",
    intro:
      "Self-compassion is not letting yourself off. It is the difference between 'that went badly, what do I need now?' and 'I am bad at everything'. One of those helps you try again.",
    questions: [
      { t: "You make a mistake at work. Your inner voice says…", opts: [ { t: "How could you be this stupid.", v: 0 }, { t: "You always do this.", v: 1 }, { t: "That was rough. What happened?", v: 3 }, { t: "Fix it before anyone notices.", v: 2 } ] },
      { t: "When you are struggling, you…", opts: [ { t: "Keep it to yourself; others have it worse.", v: 0 }, { t: "Tell someone, but minimise it.", v: 1 }, { t: "Tell someone honestly.", v: 3 }, { t: "Wait until you have fixed it to speak.", v: 2 } ] },
      { t: "Compared with how you treat a friend in trouble, you are…", opts: [ { t: "Much harsher with myself.", v: 0 }, { t: "Somewhat harsher.", v: 1 }, { t: "About the same.", v: 3 }, { t: "Harder on myself but working on it.", v: 2 } ] },
      { t: "After a bad day, you…", opts: [ { t: "Replay everything you got wrong.", v: 0 }, { t: "Distract yourself until it passes.", v: 1 }, { t: "Let it be a bad day and rest.", v: 3 }, { t: "Make a plan so it cannot happen again.", v: 2 } ] },
      { t: "Which sentence is closest to your belief?", opts: [ { t: "Being hard on myself is the only reason I get anything done.", v: 0 }, { t: "I should be able to handle this without help.", v: 1 }, { t: "Everyone struggles sometimes; I can be one of them.", v: 3 }, { t: "I know it logically but I do not feel it.", v: 2 } ] },
    ],
    bands: [
      { upTo: 30, title: "Harsh inner critic", body: "The commentary is loud and it has been there a long time. It probably started as a way to keep you safe or acceptable. It is working hard, and it is making everything heavier than it needs to be.", strengths: ["High standards", "You notice your own errors", "You take responsibility"], growth: ["Separate accountability from contempt", "Let one kind sentence in without arguing"], practices: [{ label: "A kinder inner voice", href: "/studio?ex=self-compassion" }, { label: "Inner dialogue studio", href: "/signature#dialogue" }], prompt: "Whose voice does the critic sound like when it is at its worst?" },
      { upTo: 60, title: "Fair but tough", body: "You can be reasonable with yourself in theory, and harsh in the moment. Most people live here. The shift is small but repeated: catch the sentence, and offer the version you would offer a friend.", strengths: ["Honest self-assessment", "Willing to look at your part", "Practical"], growth: ["Catch the first sentence, not the tenth", "Add 'and what do I need?' after the honesty"], practices: [{ label: "Thought or fact?", href: "/studio?ex=thought-vs-fact" }, { label: "Thought reframing", href: "/signature#dialogue" }], prompt: "What would change if accountability came with care instead of contempt?" },
      { upTo: 82, title: "Warming", body: "You mostly treat yourself as a person who is allowed to struggle. That does not make you soft — it makes you able to recover and try again. The next edge is letting other people see it, not only giving yourself permission privately.", strengths: ["You recover from setbacks", "You can name your needs"], growth: ["Let support in", "Notice if kindness has become private only"], practices: [{ label: "Emotional acceptance", href: "/studio?ex=emotional-acceptance" }], prompt: "Who knows the kind version of you, not just the competent one?" },
      { upTo: 100, title: "Steady kindness", body: "You can hold both the truth of what happened and the fact that you are a person. This is not complacency; it is the condition that makes honest change possible. Your next edge may be extending it to people you find difficult.", strengths: ["Resilient", "Honest without cruelty", "Can receive care"], growth: ["Extend the same to someone who frustrates you", "Do not confuse kindness with avoiding conflict"], practices: [{ label: "Before you respond", href: "/studio?ex=before-you-respond" }], prompt: "Where could this steadiness make you braver, not just calmer?" },
    ],
  },
  {
    id: "repair",
    title: "How do you repair after conflict?",
    kicker: "The return",
    minutes: 3,
    type: "scale",
    intro:
      "Most relationships are not damaged by conflict. They are damaged by what happens afterwards — or by nothing happening at all. Repair is a learnable move, not a personality trait.",
    questions: [
      { t: "After an argument, you usually…", opts: [ { t: "Wait for them to come to me.", v: 1 }, { t: "Act like it did not happen.", v: 0 }, { t: "Say something small to reopen the door.", v: 3 }, { t: "Replay it until I am sure I was right.", v: 1 } ] },
      { t: "Saying 'I was wrong about that part' feels…", opts: [ { t: "Almost impossible.", v: 0 }, { t: "Risky, but I can do it eventually.", v: 2 }, { t: "Uncomfortable and necessary.", v: 3 }, { t: "Like losing.", v: 1 } ] },
      { t: "When someone tells you that you hurt them, you…", opts: [ { t: "Explain what I meant.", v: 0 }, { t: "Apologize quickly to end it.", v: 1 }, { t: "Ask what it was like for them.", v: 3 }, { t: "Agree, then feel terrible.", v: 2 } ] },
      { t: "The longest you have gone without speaking to someone after a fight is…", opts: [ { t: "Months, or still going.", v: 0 }, { t: "Weeks.", v: 1 }, { t: "A few days.", v: 2 }, { t: "Usually hours.", v: 3 } ] },
      { t: "Which is closest to your view of apologies?", opts: [ { t: "They are usually insincere.", v: 0 }, { t: "They are necessary but humiliating.", v: 1 }, { t: "They are a bridge back, not a verdict.", v: 3 }, { t: "I apologize too much, even when it is not mine.", v: 2 } ] },
    ],
    bands: [
      { upTo: 30, title: "Withdraw", body: "Conflict is followed by distance. Sometimes that is self-protection, sometimes punishment, often both. The other person is left with silence to interpret, and silence is rarely read generously.", strengths: ["You do not escalate", "You take time to think"], growth: ["Send one small signal that the door is not locked", "Name the need to pause instead of disappearing"], practices: [{ label: "After a hard conversation", href: "/studio?ex=after-difficult" }, { label: "Unsent words", href: "/signature#unsent" }], prompt: "What are you hoping the silence will say for you?" },
      { upTo: 55, title: "Wait it out", body: "You get there eventually, once the feeling has settled and the risk feels smaller. The repair is real but late, and by then the other person has often built their own story about what happened.", strengths: ["You cool down before speaking", "You do not say things you cannot retract"], growth: ["Shorten the gap", "Say 'I need an hour, then let's talk'"], practices: [{ label: "The space between", href: "/studio?ex=stimulus-response" }], prompt: "How long does the other person wait while you decide it is safe?" },
      { upTo: 82, title: "Return", body: "You can come back without needing to win. You can own a part without owning everything. This is the skill most relationships live or die on, and you have it.", strengths: ["You can apologize specifically", "You can ask what it was like for them", "You do not need the last word"], growth: ["Repair your own part without taking theirs", "Do not rush the other person's timeline"], practices: [{ label: "Listening without rehearsing", href: "/studio?ex=mindful-listening" }], prompt: "What repair have you been avoiding because it would mean seeing their side fully?" },
      { upTo: 100, title: "Over-repair", body: "You get there first, sometimes before the other person has registered there was a problem. That can look like accountability and function as anxiety — smoothing things over so you do not have to sit with someone being unhappy with you.", strengths: ["You take responsibility", "You move toward rather than away"], growth: ["Let the other person name their part", "Wait before apologizing for something you did not do"], practices: [{ label: "Return to yourself", href: "/studio?ex=return-to-yourself" }, { label: "Your boundaries", href: "/assessments/?a=boundaries" }], prompt: "What would happen if you let the silence last one minute longer?" },
    ],
  },
  {
    id: "values",
    title: "How clear are your values?",
    kicker: "What you are actually choosing",
    minutes: 3,
    type: "scale",
    intro:
      "Values are not slogans. They are the things you are willing to lose something for. Most people can list theirs and cannot tell you where they showed up this week.",
    questions: [
      { t: "If you had to name your three core values right now, you…", opts: [ { t: "Could not, honestly.", v: 0 }, { t: "Could list words I have borrowed.", v: 1 }, { t: "Could name them and give an example.", v: 3 }, { t: "Could name them, but my week does not match.", v: 2 } ] },
      { t: "When you have to choose between being liked and being honest, you…", opts: [ { t: "Usually choose liked and feel bad.", v: 0 }, { t: "Choose honest and feel bad.", v: 2 }, { t: "Try to find a way to have both, and often do.", v: 3 }, { t: "Avoid the choice.", v: 1 } ] },
      { t: "Your calendar last week mostly reflected…", opts: [ { t: "Other people's priorities.", v: 0 }, { t: "Urgency, not intention.", v: 1 }, { t: "A mix I chose.", v: 3 }, { t: "A plan I made and did not follow.", v: 2 } ] },
      { t: "When something you care about is compromised, you…", opts: [ { t: "Let it go, then feel it later.", v: 0 }, { t: "Complain to someone else.", v: 1 }, { t: "Say something, even if it is awkward.", v: 3 }, { t: "Withdraw from the situation.", v: 2 } ] },
      { t: "Which sentence is truest?", opts: [ { t: "I am not sure what I want beyond getting through.", v: 0 }, { t: "I know what matters and struggle to protect it.", v: 2 }, { t: "I know what matters and mostly arrange my life around it.", v: 3 }, { t: "I know what matters to other people.", v: 1 } ] },
    ],
    bands: [
      { upTo: 30, title: "Fog", body: "You are living by other people's weather, and it is hard to tell what you would choose if nobody was watching. That is not a failure; it is what happens when survival has been the priority for a while.", strengths: ["Adaptable", "Good at reading what is needed"], growth: ["Start with one value and one weekly action", "Notice what makes you angry — it usually points at a value"], practices: [{ label: "Return to yourself", href: "/studio?ex=return-to-yourself" }, { label: "Intention to action", href: "/signature#journey" }], prompt: "What have you defended without being able to say why?" },
      { upTo: 55, title: "Borrowed", body: "You can say the words, and they sound like someone else's. Values become yours when they cost you something and you still choose them. Small experiments teach this faster than reflection alone.", strengths: ["Thoughtful", "Open to examining your assumptions"], growth: ["Test one value in a low-stakes choice", "Notice where your words and calendar disagree"], practices: [{ label: "Intention to action", href: "/signature#journey" }, { label: "Values and pressure", href: "/assessments/?a=values" }], prompt: "Which of your values would survive being inconvenient?" },
      { upTo: 82, title: "Clear", body: "You know what you are choosing and you can mostly see where you compromise it. That self-honesty is the useful part. The next step is not more clarity — it is one more visible action.", strengths: ["Can name what matters", "Notices the gap without collapsing"], growth: ["Choose one action this week that costs you something small", "Say no to one thing that contradicts a value"], practices: [{ label: "Before you respond", href: "/studio?ex=before-you-respond" }], prompt: "Where are you clear and still not choosing?" },
      { upTo: 100, title: "Lived", body: "Your values are visible in your week, not just your language. That does not mean perfect alignment; it means the direction is legible. Guard against turning values into a standard you use against other people.", strengths: ["Consistent", "Can tolerate discomfort for something meaningful"], growth: ["Leave room for other people's values", "Revisit them — values change with seasons"], practices: [{ label: "A moment of perspective", href: "/studio?ex=moment-of-perspective" }], prompt: "Where has living your values made you less generous with someone else's?" },
    ],
  },
  {
    id: "tone-profile",
    title: "Communication & tone profile",
    kicker: "Speak, listen, respond",
    minutes: 3,
    type: "pick",
    intro:
      "This is about the shape of your voice under mild pressure: how you open, how you listen, and what happens to your tone when you are stretched. There is no best profile here, only a default and its cost.",
    questions: [
      {
        t: "A message you sent has landed badly. Your first move is to…",
        opts: [
          { t: "Name it directly: 'That came out wrong — here's what I meant.'", tag: "plain" },
          { t: "Ask what they heard before you explain.", tag: "bridge" },
          { t: "Apologize for the tone, then check they are okay.", tag: "soften" },
          { t: "Take the heat out with a quick joke, then clarify.", tag: "spark" },
        ],
      },
      {
        t: "You are interrupted in a meeting. You…",
        opts: [
          { t: "Finish the sentence, then invite theirs.", tag: "plain" },
          { t: "Say 'let me land this, then I want your read.'", tag: "bridge" },
          { t: "Let it go and follow up afterwards.", tag: "soften" },
          { t: "Re-enter with more energy and take the room back.", tag: "spark" },
        ],
      },
      {
        t: "The best way for someone to disagree with you is…",
        opts: [
          { t: "Straight out, no cushioning.", tag: "plain" },
          { t: "With the context of what they are seeing.", tag: "bridge" },
          { t: "Gently, and preferably in private.", tag: "soften" },
          { t: "Quickly, with some energy — no ceremony.", tag: "spark" },
        ],
      },
      {
        t: "Your texts tend to be…",
        opts: [
          { t: "Short. The point and a full stop.", tag: "plain" },
          { t: "Considered, sometimes a paragraph.", tag: "bridge" },
          { t: "Warm, softened, with a few emoji.", tag: "soften" },
          { t: "Fast bursts, one thought per message.", tag: "spark" },
        ],
      },
      {
        t: "When you are stressed, your voice…",
        opts: [
          { t: "Goes flatter and shorter.", tag: "plain" },
          { t: "Slows down and starts checking in.", tag: "bridge" },
          { t: "Apologizes more than it needs to.", tag: "soften" },
          { t: "Speeds up, or starts making jokes.", tag: "spark" },
        ],
      },
      {
        t: "What would you most like to change?",
        opts: [
          { t: "Add warmth so the clarity lands as care.", tag: "plain" },
          { t: "Stop carrying both sides of every conversation.", tag: "bridge" },
          { t: "Say what I need before the apology.", tag: "soften" },
          { t: "Stay for the follow-through, not just the spark.", tag: "spark" },
        ],
      },
    ],
    profiles: {
      plain: {
        title: "The plain speaker",
        body:
          "You say the thing without decoration, and people rarely have to guess. Under stress the economy tightens into flatness, and care that is obvious to you stops being audible to them. Your words are already clear; the work is the temperature around them.",
        strengths: ["No ambiguity", "Fast, useful decisions", "People trust your yes"],
        growth: ["Name the care out loud, once", "Soften the opening, not the content", "Check how it landed"],
        practices: [
          { label: "Before you respond", href: "/studio?ex=before-you-respond" },
          { label: "One intention, five tones", href: "/communicate#studio" },
        ],
        prompt: "Who currently knows your care, and who only knows your accuracy?",
      },
      bridge: {
        title: "The translator",
        body:
          "You can hold your view and someone else's at the same time, which is why people bring you the difficult conversations. The cost is over-functioning: you do the emotional translation for everyone and file it under being good at this.",
        strengths: ["Clear and warm at once", "People feel safe being honest", "You can name a problem without a verdict"],
        growth: ["Let others carry their half", "Say the hard thing before you are tired", "Notice when translating becomes managing"],
        practices: [
          { label: "Listening without rehearsing", href: "/studio?ex=mindful-listening" },
          { label: "Ego unhook", href: "/studio?ex=ego-unhook" },
        ],
        prompt: "Whose half of a conversation are you still carrying?",
      },
      soften: {
        title: "The buffer",
        body:
          "You lead with warmth and you read the room before you speak, so people relax around you. Under pressure the softeners multiply and your actual request arrives last, diluted. Warmth without a clear ask is hard for anyone to answer.",
        strengths: ["People open up quickly", "You notice atmosphere early", "You de-escalate without trying"],
        growth: ["Make the request explicit", "Let one person be briefly disappointed", "Cut two softeners from every message"],
        practices: [
          { label: "Return to yourself", href: "/studio?ex=return-to-yourself" },
          { label: "Boundaries reflection", href: "/assessments/?a=boundaries" },
        ],
        prompt: "What have you been calling kindness that is actually avoidance?",
      },
      spark: {
        title: "The spark",
        body:
          "You bring energy and speed, and humour arrives early — often just before the honest sentence. People enjoy the momentum, which is exactly why it goes unexamined: the joke gets the laugh, the point stays unsaid, and you are already onto the next thing. The cost shows up later, as a conversation that never quite happened.",
        strengths: ["You make hard rooms easier", "Fast, generous energy", "You recover quickly"],
        growth: ["Stay for the follow-through", "Say the plain sentence before the joke", "Slow the last sentence down"],
        practices: [
          { label: "Extended exhalation", href: "/studio?ex=extended-exhale" },
          { label: "Five tiny workouts", href: "/communicate#gym" },
        ],
        prompt: "What have you deflected with humour that still needs saying?",
      },
    },
  },
  {
    id: "loop-trigger",
    title: "What pulls you out of calm?",
    kicker: "Ego and thought loops",
    minutes: 3,
    type: "pick",
    intro:
      "Thought loops usually have a trigger with a familiar shape. Naming yours is more useful than trying to be less reactive in general — you cannot build a pause for a pattern you have not recognized.",
    questions: [
      {
        t: "What most reliably pulls you out of calm?",
        opts: [
          { t: "Getting something slightly wrong that others might notice.", tag: "perfectionism" },
          { t: "Being misunderstood, or having my intentions doubted.", tag: "explaining" },
          { t: "Someone being unhappy with me, even briefly.", tag: "pleasing" },
          { t: "A deadline, a red badge, a message left waiting.", tag: "urgency" },
        ],
      },
      {
        t: "A mistake of yours is noticed. Your body does what first?",
        opts: [
          { t: "Tightens — I start correcting it before I have thought.", tag: "perfectionism" },
          { t: "Warms — I start composing the explanation.", tag: "explaining" },
          { t: "Sinks — I want to make it okay for them.", tag: "pleasing" },
          { t: "Speeds up — everything else can wait.", tag: "urgency" },
        ],
      },
      {
        t: "Before sending an important message, you…",
        opts: [
          { t: "Read it four times for the smallest flaw.", tag: "perfectionism" },
          { t: "Add context so there is no way to misread me.", tag: "explaining" },
          { t: "Add a softener so it cannot land badly.", tag: "pleasing" },
          { t: "Send it fast, before I lose my nerve.", tag: "urgency" },
        ],
      },
      {
        t: "Someone asks for a favor at a bad moment. You…",
        opts: [
          { t: "Say yes only if I can do it properly.", tag: "perfectionism" },
          { t: "Say yes, then explain how hard it will be.", tag: "explaining" },
          { t: "Say yes immediately.", tag: "pleasing" },
          { t: "Say yes because there is no time to discuss it.", tag: "urgency" },
        ],
      },
      {
        t: "The sentence looping in your head at 1am is usually…",
        opts: [
          { t: "I should have done that better.", tag: "perfectionism" },
          { t: "They do not understand what I actually meant.", tag: "explaining" },
          { t: "I have upset someone and I cannot fix it tonight.", tag: "pleasing" },
          { t: "I am already behind and tomorrow is worse.", tag: "urgency" },
        ],
      },
      {
        t: "What would genuinely help in the first minute?",
        opts: [
          { t: "Permission for it to be done, not perfect.", tag: "perfectionism" },
          { t: "Being able to stop explaining and just listen.", tag: "explaining" },
          { t: "Space to notice what I want, not only what they need.", tag: "pleasing" },
          { t: "A pause long enough to choose the order.", tag: "urgency" },
        ],
      },
    ],
    profiles: {
      perfectionism: {
        title: "The standard-keeper",
        body:
          "Your loop is about being seen getting it slightly wrong. Standards that once protected you now run ahead of the task: the fourth read-through, the correction nobody asked for, the day that ends without a finished thing. The useful move is not lowering the standard — it is separating 'good work' from 'safe to be seen'.",
        strengths: ["You notice what others miss", "Your work can be trusted", "You care about the effect, not just the output"],
        growth: ["Define done before you start", "Let one thing be 80% and still sent", "Notice the body before the fourth revision"],
        practices: [
          { label: "Ego unhook", href: "/studio?ex=ego-unhook" },
          { label: "A kinder inner voice", href: "/studio?ex=self-compassion" },
        ],
        prompt: "What would be possible if being seen getting it wrong were survivable?",
      },
      explaining: {
        title: "The over-explainer",
        body:
          "Your loop is about being misunderstood. You add context generously and it reads as defense; the more you explain, the further the point moves away from you. You are usually right about your intention and wrong about how much detail the moment needs.",
        strengths: ["You think things through", "You can see your own reasoning", "You care about being fair"],
        growth: ["Say the headline, then stop", "Let one misunderstanding stand for an hour", "Ask a question instead of adding a paragraph"],
        practices: [
          { label: "Ego unhook", href: "/studio?ex=ego-unhook" },
          { label: "Cut a message down", href: "/communicate#rewrite" },
        ],
        prompt: "Whose understanding do you need before you can feel okay?",
      },
      pleasing: {
        title: "The peace-keeper",
        body:
          "Your loop is someone else's discomfort. You move toward it automatically, which is generous and expensive: the yes arrives before your opinion does, and the resentment arrives later, from nowhere. The work is to let a small disappointment exist without rushing to fix it.",
        strengths: ["You are attuned and generous", "People feel safe with you", "You repair quickly"],
        growth: ["Buy time before agreeing", "Let one person be unhappy for ten minutes", "Say what you want before what they need"],
        practices: [
          { label: "Return to yourself", href: "/studio?ex=return-to-yourself" },
          { label: "Bandwidth unload", href: "/studio?ex=bandwidth-unload" },
        ],
        prompt: "Whose disappointment are you most afraid of, and what would actually happen?",
      },
      urgency: {
        title: "The responder",
        body:
          "Your loop is the waiting thing. Speed feels like competence, so you answer before you have decided, and the day is spent reacting to whatever arrived most recently. The pause you need is not longer — it is earlier, before your hands move.",
        strengths: ["You are responsive and reliable", "You handle pressure", "You finish things"],
        growth: ["Put one thing on paper before opening the inbox", "Use 'I'll come back to you' as a complete sentence", "Protect the first twenty minutes of the day"],
        practices: [
          { label: "Physiological sigh", href: "/studio?ex=physiological-sigh" },
          { label: "The 90-second reset", href: "/studio?ex=ninety-second-reset" },
        ],
        prompt: "What are you afraid will happen in the ten minutes you do not reply?",
      },
    },
  },
  {
    id: "bandwidth-style",
    title: "What does your bandwidth need today?",
    kicker: "Pause, lift, release or clarity",
    minutes: 2,
    type: "pick",
    intro:
      "Resets are not interchangeable. Breathing hard when you are flat makes you flatter; planning when you are scattered adds noise. This tells you which kind of reset fits the state you are actually in.",
    questions: [
      {
        t: "After a hard day, what would help most right now?",
        opts: [
          { t: "Something to bring me back into my body.", tag: "ground" },
          { t: "Something to lift the flatness, gently.", tag: "lift" },
          { t: "Somewhere to put it down and stop carrying it.", tag: "release" },
          { t: "A way to sort the noise into an order.", tag: "clarity" },
        ],
      },
      {
        t: "Your energy is best described as…",
        opts: [
          { t: "Scattered — too many tabs open.", tag: "ground" },
          { t: "Flat — here but not really here.", tag: "lift" },
          { t: "Heavy — carrying more than I can name.", tag: "release" },
          { t: "Foggy — I cannot tell what matters.", tag: "clarity" },
        ],
      },
      {
        t: "When it gets too much, you reach for…",
        opts: [
          { t: "Breath, a walk, something physical.", tag: "ground" },
          { t: "Music, movement, a change of scene.", tag: "lift" },
          { t: "Writing it down, or talking it out.", tag: "release" },
          { t: "A list, a plan, one small decision.", tag: "clarity" },
        ],
      },
      {
        t: "Which do you avoid most?",
        opts: [
          { t: "Stillness — I do not want to feel what is there.", tag: "ground" },
          { t: "Dullness — I need something to move toward.", tag: "lift" },
          { t: "Holding it in — I need it outside me.", tag: "release" },
          { t: "Ambiguity — I need to know the next step.", tag: "clarity" },
        ],
      },
      {
        t: "You have twenty free minutes. You would rather…",
        opts: [
          { t: "Sit outside and breathe.", tag: "ground" },
          { t: "Do something small and enjoyable.", tag: "lift" },
          { t: "Write the unsent thing, then close it.", tag: "release" },
          { t: "Tidy one surface and plan the next hour.", tag: "clarity" },
        ],
      },
      {
        t: "What do you want from a reset, honestly?",
        opts: [
          { t: "To feel like I am in the room again.", tag: "ground" },
          { t: "To feel a little more alive.", tag: "lift" },
          { t: "To stop carrying it for a while.", tag: "release" },
          { t: "To know what to do next.", tag: "clarity" },
        ],
      },
    ],
    profiles: {
      ground: {
        title: "Breathe first",
        body:
          "This is not a thinking problem. When you are scattered like this, more analysis adds noise — the body is what is asking to be dealt with first: feet on the floor, one slow exhale, the temperature of the room. Ten minutes of that, and the thinking gets easier on its own.",
        strengths: ["You notice when something is off", "You are willing to slow down", "Simple physical anchors actually work on you"],
        growth: ["Do the short version first, not the long one", "Let the pause be enough on its own", "Name the state out loud once"],
        practices: [
          { label: "5-4-3-2-1 landing", href: "/studio?ex=sensory-grounding" },
          { label: "Physiological sigh", href: "/studio?ex=physiological-sigh" },
        ],
        prompt: "What is one thing in this room that is definitely real?",
      },
      lift: {
        title: "A gentle lift",
        body:
          "Flat is not the same as tired. You can sleep well and still feel like a gray version of yourself, because nothing in the day has asked anything of you or given anything back. More stillness deepens this rather than fixing it. What shifts the state is one concrete input — warmth, movement, a thing that goes well in the next hour — and the goal is a better hour, not a new direction.",
        strengths: ["You can tell flat from exhausted", "You still want something", "Small good things actually reach you"],
        growth: ["Choose one input, not a new life", "Move for five minutes before deciding how you feel", "Let one good hour be the whole goal"],
        practices: [
          { label: "Weather report", href: "/studio?ex=weather-report" },
          { label: "A five-minute shift", href: "/communicate#gym" },
        ],
        prompt: "What did you enjoy last week that you have not repeated since?",
      },
      release: {
        title: "Quiet release",
        body:
          "You are carrying something you have already thought about enough. More thinking will not move it; it keeps the same sentence in circulation. What helps is getting it outside your head in a fixed form — written in full, said aloud, or set down for a stated hour — so it stops asking for attention every few minutes. The aim is not resolution. It is one fewer thing to hold.",
        strengths: ["You know when you are carrying something", "You can put it into words when asked", "You do not need it resolved to move on"],
        growth: ["Write it once, in full, then stop editing", "Name the hour you will pick it back up", "Leave one thing unresolved on purpose"],
        practices: [
          { label: "Bandwidth unload", href: "/studio?ex=bandwidth-unload" },
          { label: "Unsent words", href: "/signature#unsent" },
        ],
        prompt: "What are you still thinking about that you have already decided?",
      },
      clarity: {
        title: "Structured clarity",
        body:
          "Your fog is mostly unmade decisions. When five things are equally undefined, none of them can start, and the stuckness feels emotional when it is structural. One sentence about what this hour is for does more than an hour of sorting feelings. The risk is over-planning: a plan detailed enough to be reassuring is usually detailed enough to collapse.",
        strengths: ["You act once the shape is clear", "You think in steps, not moods", "You are reliable when the brief is real"],
        growth: ["Decide the next step, not the whole week", "Write the one sentence before opening anything else", "Say out loud that the plan is provisional"],
        practices: [
          { label: "Before you respond", href: "/studio?ex=before-you-respond" },
          { label: "Intention to action", href: "/signature#journey" },
        ],
        prompt: "Which single decision would make the other four easier?",
      },
    },
  },
];

export const byAssessment = (id) => ASSESSMENTS.find((a) => a.id === id) || null;
