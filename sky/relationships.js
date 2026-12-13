/* Closest relationships: a private, local-first role-play worksheet.
   Prompt wording follows the supplied Jotform. Responses stay in the existing
   ShiftedMind browser profile and are never submitted to Jotform or a server. */
import * as sky from "./app.js?v=20261213Trelationships";

const KEY = "relationshipExplorations";
const TITLE = "Exploration of My Closest Relationships: Getting Closer to Myself and Others";
const STEPS = [
  {
    title: "Set the scene",
    intro: "Think of this as a conversation on paper. Choose one relationship to explore. You can pause or leave any prompt blank.",
    fields: [
      ["yourName", "Your name", "text"],
      ["relationshipName", "Name of one of your closest relationships", "text"],
    ],
  },
  {
    title: "Part 1: Your Voice",
    intro: "Write from your own point of view. There is no need to make your answers polished or fair-sounding; this is a private reflection.",
    fields: [
      ["least", "What I like least about them"],
      ["most", "What I like most about them"],
      ["worry", "Something I worry about them"],
      ["excited", "Something I'm excited for them to experience"],
      ["admire", "Something I'm proud of them for / admire about them"],
      ["memory", "A favorite memory I have of them"],
      ["support", "How they support me"],
      ["supportNeed", "How I would like them to support me"],
      ["say", "Something I would like to say to them"],
      ["safeAlternative", "If that doesn't feel safe to say to them in real life, is there anything that does?"],
    ],
  },
  {
    title: "Mini Break · Shift Your Perspective",
    intro: "Stand up if you can, and take two steps to a different spot in the room. Imagine you are looking at the situation from a completely different angle, as if you're a curious observer. This exercise will help you feel more embodied, interactive, and aligned with this exercise.",
    fields: [],
  },
  {
    title: "Part 2: Their Voice (Role Play as Them)",
    intro: "Now imagine the other person's perspective. These are your reflections and guesses—not facts about what the other person thinks or feels.",
    fields: [
      ["theirLeast", "What do you like least about (you)?"],
      ["theirMost", "What do you like most about (you)?"],
      ["theirWorry", "Something you worry about (you):"],
      ["theirExcited", "Something you're excited for (you) to experience:"],
      ["theirAdmire", "Something you're proud of or admire about (you):"],
      ["theirMemory", "A favorite memory of (you):"],
      ["theirSupport", "How you try to support (you):"],
      ["theirSay", "Something you want to say to (you):"],
    ],
  },
  {
    title: "Mini Break · Check in With Your Body",
    intro: "Pause for a moment. Close your eyes if you like. Notice any sensations in your body: warmth, tension, lightness, heaviness. Write a few words to describe what you feel right now. There's no right or wrong, just noticing.",
    fields: [["bodyCheck", "What do you notice in your body right now?"]],
  },
  {
    title: "Further reflection",
    intro: "What did you notice when you shifted perspectives? What felt familiar, surprising, difficult, or important?",
    fields: [["further", "Further reflection"]],
  },
];

let record;
let step = 0;
const esc = sky.escapeHtml;

function records() {
  const s = sky.load();
  if (!Array.isArray(s[KEY])) s[KEY] = [];
  return s[KEY];
}

function persist() {
  const s = sky.load();
  if (!Array.isArray(s[KEY])) s[KEY] = [];
  record.updatedAt = Date.now();
  const index = s[KEY].findIndex((item) => item.id === record.id);
  if (index < 0) s[KEY].push(record);
  else s[KEY][index] = record;
  sky.save(s);
  const status = document.querySelector("[data-save-status]");
  if (status) status.textContent = "Saved privately on this device.";
}

function fieldHtml([key, label, type]) {
  const value = esc(record.answers[key] || "");
  const id = "relationship-" + key;
  if (type === "text") {
    return `<label class="worksheet-field" for="${id}"><span>${esc(label)}</span><input class="instrument" id="${id}" name="${key}" data-answer="${key}" type="text" maxlength="100" value="${value}" autocomplete="off"></label>`;
  }
  return `<label class="worksheet-field" for="${id}"><span>${esc(label)}</span><textarea class="instrument" id="${id}" name="${key}" data-answer="${key}" rows="3" maxlength="3000">${value}</textarea></label>`;
}

function paint() {
  const host = document.querySelector("[data-relationship-step]");
  const current = STEPS[step];
  const fields = current.fields.map(fieldHtml).join("");
  host.innerHTML = `
    <div class="worksheet-progress" aria-label="Step ${step + 1} of ${STEPS.length}">
      <span>STEP ${String(step + 1).padStart(2, "0")} / ${String(STEPS.length).padStart(2, "0")}</span>
      <div class="worksheet-progress__track"><span style="width:${((step + 1) / STEPS.length) * 100}%"></span></div>
    </div>
    <h2 class="display h2">${esc(current.title)}</h2>
    <p class="sub">${esc(current.intro)}</p>
    ${fields || '<p class="worksheet-pause">Take the pause at your own pace. You can continue when you are ready.</p>'}
    <div class="worksheet-actions">
      <button class="btn btn--ghost" type="button" data-prev ${step === 0 ? "disabled" : ""}>Back</button>
      <button class="btn" type="button" data-next>${step === STEPS.length - 1 ? "Finish reflection" : "Next"}</button>
    </div>
    <p class="settings-note" role="status" data-save-status>Saved privately on this device.</p>`;
  host.querySelectorAll("[data-answer]").forEach((field) => {
    field.addEventListener("input", () => {
      record.answers[field.dataset.answer] = field.value;
      persist();
    });
  });
  host.querySelector("[data-prev]").addEventListener("click", () => {
    if (step === 0) return;
    step -= 1;
    paint();
  });
  host.querySelector("[data-next]").addEventListener("click", () => {
    persist();
    if (step < STEPS.length - 1) {
      step += 1;
      paint();
      document.querySelector("#main")?.scrollIntoView({ block: "start", behavior: "auto" });
      return;
    }
    record.completedAt = Date.now();
    persist();
    const done = document.querySelector("[data-relationship-done]");
    done.hidden = false;
    done.focus?.();
    done.scrollIntoView({ block: "nearest", behavior: "auto" });
  });
}

export function mount() {
  sky.mountChrome("/connect/relationships");
  sky.mountFooter();
  const previous = records().filter((item) => item && item.answers && !item.completedAt).sort((a,b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  record = previous || { id: sky.uid("relationship-reflection"), createdAt: Date.now(), updatedAt: Date.now(), answers: {} };
  if (!previous) persist();
  document.querySelector("[data-relationship-title]").textContent = TITLE;
  paint();
}
