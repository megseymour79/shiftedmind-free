/* The signature room. Six reflective tools, all local, none of them a test. */

import { PERSPECTIVES, DISTORTIONS, RELATIONSHIP_ROOM, dailyFor } from "./library.js?v=20261212T185707";
import * as sky from "./app.js?v=20261212T185707";

const esc = sky.escapeHtml;

function store() {
  const s = sky.load();
  if (!Array.isArray(s.persp)) s.persp = [];
  if (!Array.isArray(s.dialogue)) s.dialogue = [];
  if (!Array.isArray(s.unsent)) s.unsent = [];
  if (!Array.isArray(s.checkins)) s.checkins = [];
  if (!s.room || typeof s.room !== "object") s.room = {};
  if (!s.plan || typeof s.plan !== "object") s.plan = { intention: "", actions: [], review: "", weekNo: null };
  return s;
}

const toast = (host, message) => {
  const el = host.querySelector("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
};

export function mount() {
  sky.mountChrome("/explore");
  sky.mountFooter();
  const s = store();
  paintPerspective(s);
  paintDialogue(s);
  paintUnsent(s);
  paintJourney(s);
  paintRoom(s);
  paintPatterns(s);
  document.querySelector("[data-dialogue-save]").addEventListener("click", dialogueSubmit);
  document.querySelector("[data-unsent-save]").addEventListener("click", unsentSubmit);
  const day = dailyFor();
  document.querySelector("[data-daily-title]").textContent = day.title;
  document.querySelector("[data-daily-body]").textContent = day.body;
  document.querySelector("[data-daily-prompt]").textContent = day.prompt;
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
}

/* ---------------- perspective shift ---------------- */

let perspId = PERSPECTIVES[0].id;

function paintPerspective(s) {
  const chips = document.querySelector("[data-persp-chips]");
  chips.innerHTML = PERSPECTIVES.map(
    (p) => `<button class="chip" type="button" data-p="${p.id}" aria-pressed="${p.id === perspId}">${esc(p.label)}</button>`
  ).join("");
  chips.querySelectorAll("[data-p]").forEach((b) =>
    b.addEventListener("click", () => {
      perspId = b.getAttribute("data-p");
      chips.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      renderPersp();
    })
  );
  renderPersp();
}

function renderPersp() {
  const p = PERSPECTIVES.find((x) => x.id === perspId);
  const host = document.querySelector("[data-persp-body]");
  host.innerHTML = `
    <div class="persp">
      <p class="eyebrow">The situation</p>
      <p class="scenario">${esc(p.situation)}</p>
      <p class="eyebrow" style="margin-top:1rem">The first read</p>
      <p class="first-read">“${esc(p.first)}”</p>
      <p class="small" style="margin-top:0.4rem">Underneath: ${esc(p.assumption)}</p>
      <button class="btn btn--small" type="button" data-more style="margin-top:0.9rem">What else could be true</button>
      <div data-more-body hidden style="margin-top:1rem">
        <p class="eyebrow">Other readings</p>
        <ul class="list">${p.alternatives.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
        <p class="eyebrow" style="margin-top:0.8rem">What you're missing</p>
        <p>${esc(p.missing)}</p>
        <div class="panel-note">
          <p class="eyebrow">A more balanced read</p>
          <p>${esc(p.balanced)}</p>
        </div>
        <label class="instrument-label" for="perspNote">Your own version, in your words</label>
        <textarea class="instrument" id="perspNote" data-persp-note maxlength="800" placeholder="What is a version of this you could actually hold?"></textarea>
        <div class="instrument-row">
          <button class="btn btn--small" type="button" data-persp-save>Keep this</button>
          <span class="small" data-persp-count>${s_perspCount()} kept</span>
        </div>
        <p class="toast" data-toast hidden></p>
        ${s_perspList()}
      </div>
    </div>
  `;
  host.querySelector("[data-more]").addEventListener("click", () => {
    host.querySelector("[data-more-body]").hidden = false;
    host.querySelector("[data-more]").hidden = true;
  });
  host.querySelector("[data-persp-save]").addEventListener("click", () => {
    const next = store();
    const text = host.querySelector("[data-persp-note]").value.trim();
    if (!text) {
      toast(host, "One line is enough — write the version you want to keep.");
      return;
    }
    next.persp.push({ id: sky.uid("persp"), scenario: p.label, text: text.slice(0, 800), at: Date.now() });
    sky.save(next);
    renderPersp();
    const again = document.querySelector("[data-persp-body]");
    again.querySelector("[data-more-body]").hidden = false;
    again.querySelector("[data-more]").hidden = true;
    again.querySelector("[data-persp-count]").textContent = store().persp.length + " kept";
    toast(again, "Kept. This one has a different shape now.");
  });
}

function s_perspCount() {
  return store().persp.length + " kept";
}

function s_perspList() {
  const list = store().persp.slice(-3).reverse();
  if (!list.length) return "";
  return `<div class="reflect-list">${list
    .map((r) => `<p class="reflect-item"><time>${new Date(r.at).toLocaleDateString()}</time> <b>${esc(r.scenario)}</b> — ${esc(r.text)}</p>`)
    .join("")}</div>`;
}

/* ---------------- inner dialogue ---------------- */

let distortion = DISTORTIONS[0].id;

function paintDialogue(s) {
  const chips = document.querySelector("[data-distortions]");
  chips.innerHTML = DISTORTIONS.map(
    (d) => `<button class="chip" type="button" data-d="${d.id}" aria-pressed="${d.id === distortion}">${esc(d.name)}</button>`
  ).join("");
  chips.querySelectorAll("[data-d]").forEach((b) =>
    b.addEventListener("click", () => {
      distortion = b.getAttribute("data-d");
      chips.querySelectorAll("[data-d]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      paintDistortion();
    })
  );
  paintDistortion();
  paintDialogueSaved(s);
}

function paintDistortion() {
  const d = DISTORTIONS.find((x) => x.id === distortion);
  document.querySelector("[data-distortion-note]").innerHTML = `<b>${esc(d.name)}.</b> ${esc(d.example)} <span class="small">Ask: ${esc(d.ask)}</span>`;
}

function paintDialogueSaved(s) {
  const host = document.querySelector("[data-dialogue-saved]");
  host.innerHTML = s.dialogue.length
    ? `<p class="eyebrow">Kept reframes</p><div class="reflect-list">${s.dialogue
        .slice(-4)
        .reverse()
        .map((d) => `<p class="reflect-item"><time>${new Date(d.at).toLocaleDateString()}</time> <b>“${esc(d.thought)}”</b> → ${esc(d.reframe)}</p>`)
        .join("")}</div>`
    : `<p class="small">Nothing kept yet. A reframe you write yourself is worth more than one you are given.</p>`;
}

export function dialogueSubmit() {
  const host = document.querySelector("[data-dialogue]");
  const thought = host.querySelector("[data-thought]").value.trim();
  const evidence = host.querySelector("[data-evidence]").value.trim();
  const against = host.querySelector("[data-against]").value.trim();
  const kinder = host.querySelector("[data-kinder]").value.trim();
  if (!thought) {
    toast(host, "Start with the sentence in your head, exactly as it sounds.");
    return;
  }
  const d = DISTORTIONS.find((x) => x.id === distortion);
  const parts = [
    `The thought: “${thought}”`,
    `The pattern: ${d.name.toLowerCase()} — ${d.ask}`,
    evidence ? `What supports it: ${evidence}` : "",
    against ? `What complicates it: ${against}` : "",
    kinder ? `A fairer version: ${kinder}` : "",
  ].filter(Boolean);
  const next = store();
  next.dialogue.push({ id: sky.uid("dial"), thought: thought.slice(0, 300), reframe: kinder || "Still looking for a fairer version.", full: parts.join(" "), at: Date.now() });
  sky.save(next);
  host.querySelector("[data-reframe-out]").innerHTML = `<div class="panel-note"><p class="eyebrow">Your reframe</p><p>${esc(parts.join(" "))}</p></div>`;
  host.querySelector("[data-reframe-out]").hidden = false;
  paintDialogueSaved(store());
}

/* ---------------- unsent words ---------------- */

function paintUnsent(s) {
  const host = document.querySelector("[data-unsent-list]");
  host.innerHTML = s.unsent.length
    ? `<p class="eyebrow">Kept, unsent</p>${s.unsent
        .slice()
        .reverse()
        .map(
          (u) => `<article class="unsent-item">
            <div class="post-head"><span class="small">${new Date(u.at).toLocaleDateString()}</span>
            <button class="quiet" type="button" data-del-unsent="${u.id}">Delete</button></div>
            <p class="post-text">${esc(u.text)}</p>
            ${u.need ? `<p class="small">What I need: ${esc(u.need)}</p>` : ""}
            ${u.conversation ? `<p class="small">${esc(u.conversation)}</p>` : ""}
          </article>`
        )
        .join("")}`
    : `<p class="small">Nothing here. This space is for the message you are not going to send.</p>`;
  host.querySelectorAll("[data-del-unsent]").forEach((b) =>
    b.addEventListener("click", () => {
      const next = store();
      next.unsent = next.unsent.filter((u) => u.id !== b.getAttribute("data-del-unsent"));
      sky.save(next);
      paintUnsent(store());
    })
  );
}

export function unsentSubmit() {
  const host = document.querySelector("[data-unsent]");
  const text = host.querySelector("[data-unsent-text]").value.trim();
  const need = host.querySelector("[data-unsent-need]").value.trim();
  const decision = host.querySelector("[data-unsent-decision]").value;
  if (!text) {
    toast(host, "Write it as if they will never read it. That is the point.");
    return;
  }
  const map = {
    yes: "Worth a real conversation — plan it for a calm moment, not tonight if you are both tired.",
    maybe: "Not yet. Let it sit for a day and see whether it is still true tomorrow.",
    no: "Some things are for you to understand, not for them to hear. This can stay here.",
  };
  const next = store();
  next.unsent.push({
    id: sky.uid("unsent"),
    text: text.slice(0, 1600),
    need: need.slice(0, 300),
    conversation: map[decision] || "",
    at: Date.now(),
  });
  sky.save(next);
  host.querySelector("[data-unsent-text]").value = "";
  host.querySelector("[data-unsent-need]").value = "";
  paintUnsent(store());
  toast(host, "Kept, unsent. Nothing was sent anywhere.");
}

/* ---------------- intention to action ---------------- */

function paintJourney(s) {
  const plan = s.plan;
  const host = document.querySelector("[data-journey]");
  const saved = s.weeklyIntent && typeof s.weeklyIntent.text === "string" ? s.weeklyIntent.text : "";
  host.innerHTML = `
    <div class="split">
      <div>
        <label class="instrument-label" for="weeklyIntention">This week, I want to…</label>
        <textarea class="instrument" id="weeklyIntention" data-intention maxlength="200" placeholder="Say one true thing before Wednesday.">${esc(plan.intention || saved)}</textarea>
        <p class="eyebrow" style="margin-top:1rem">Three small actions</p>
        ${[0, 1, 2]
          .map(
            (i) => `<div class="action-row">
              <input type="checkbox" name="done-${i}" data-done="${i}" aria-label="Action ${i + 1} done" ${plan.actions[i] && plan.actions[i].done ? "checked" : ""} />
              <input class="input" name="action" data-action="${i}" aria-label="Action ${i + 1} of three" maxlength="120" placeholder="${["Text one person one true sentence", "Wait an hour before replying to one message", "Ask one question instead of assuming"][i]}" value="${esc(plan.actions[i] ? plan.actions[i].text : "")}" />
            </div>`
          )
          .join("")}
        <div class="instrument-row">
          <button class="btn btn--small" type="button" data-plan-save>Keep this week</button>
          <span class="small" data-plan-progress></span>
        </div>
        <p class="toast" data-toast hidden></p>
      </div>
      <div>
        <p class="eyebrow">The week in review</p>
        <textarea class="instrument" name="review" data-review aria-label="The week in review" maxlength="800" placeholder="What actually happened? What got in the way? What would you keep?">${esc(plan.review || "")}</textarea>
        <div class="instrument-row">
          <button class="btn btn--small btn--ghost" type="button" data-review-save>Save review</button>
          <span class="small">No streak. No reset. Nothing is lost if you skip a week.</span>
        </div>
      </div>
    </div>
  `;

  const paintProgress = () => {
    const checked = host.querySelectorAll("[data-done]:checked").length;
    host.querySelector("[data-plan-progress]").textContent = checked + " of 3 done · small counts";
  };
  host.querySelectorAll("[data-done]").forEach((c) => c.addEventListener("change", paintProgress));
  paintProgress();

  host.querySelector("[data-plan-save]").addEventListener("click", () => {
    const next = store();
    next.plan.intention = host.querySelector("[data-intention]").value.trim();
    next.plan.intentionAt = Date.now();
    next.plan.actions = [0, 1, 2].map((i) => ({
      text: host.querySelector(`[data-action="${i}"]`).value.trim(),
      done: host.querySelector(`[data-done="${i}"]`).checked,
    })).filter((a) => a.text);
    sky.save(next);
    toast(host, "Kept for this week. Nothing is being scored.");
  });
  host.querySelector("[data-review-save]").addEventListener("click", () => {
    const next = store();
    next.plan.review = host.querySelector("[data-review]").value.trim();
    next.plan.reviewAt = Date.now();
    sky.save(next);
    toast(host, "Review saved. One honest paragraph is enough.");
  });
}

/* ---------------- relationship room ---------------- */

function paintRoom(s) {
  const host = document.querySelector("[data-room]");
  host.innerHTML = RELATIONSHIP_ROOM.map(
    (r) => `<details class="room-card">
      <summary><span>${esc(r.title)}</span><span class="topic-plus" aria-hidden="true">+</span></summary>
      <div class="topic-body">
        <p>${esc(r.blurb)}</p>
        <ul class="list">${r.prompts.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <textarea class="instrument" name="note-${r.id}" data-room-note="${r.id}" aria-label="${esc(r.title)}: your honest note" maxlength="1000" placeholder="The honest version, no performance…">${esc(s.room[r.id] ? s.room[r.id].text : "")}</textarea>
        <div class="instrument-row">
          <button class="btn btn--small" type="button" data-room-save="${r.id}">Keep this</button>
          <span class="small">${s.room[r.id] ? "Kept " + new Date(s.room[r.id].at).toLocaleDateString() : "Private to this browser"}</span>
        </div>
      </div>
    </details>`
  ).join("");
  host.querySelectorAll("[data-room-save]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.getAttribute("data-room-save");
      const next = store();
      const text = host.querySelector(`[data-room-note="${id}"]`).value.trim();
      if (!text) return;
      next.room[id] = { text: text.slice(0, 1000), at: Date.now() };
      sky.save(next);
      const label = b.parentElement.querySelector(".small");
      if (label) label.textContent = "Kept just now";
    })
  );
}

/* ---------------- emotional pattern explorer ---------------- */

const EMOTIONS = ["anxious", "angry", "sad", "ashamed", "lonely", "numb", "calm", "glad"];
const CONTEXTS = ["work", "family", "partner", "friends", "alone", "health"];

function paintPatterns(s) {
  const host = document.querySelector("[data-patterns]");
  const recent = s.checkins.slice(-40);
  const counts = {};
  EMOTIONS.forEach((e) => (counts[e] = 0));
  recent.forEach((c) => (counts[c.emotion] = (counts[c.emotion] || 0) + 1));
  const ctx = {};
  CONTEXTS.forEach((c) => (ctx[c] = 0));
  recent.forEach((c) => (ctx[c.context] = (ctx[c.context] || 0) + 1));
  const topEmotion = EMOTIONS.slice().sort((a, b) => counts[b] - counts[a])[0];
  const topContext = CONTEXTS.slice().sort((a, b) => ctx[b] - ctx[a])[0];
  const max = Math.max(1, ...Object.values(counts));
  const fortnight = recent.filter((c) => Date.now() - c.at < 14 * 86400000).length;

  host.innerHTML = `
    <div class="split">
      <div>
        <label class="instrument-label" for="emo">What was strongest?</label>
        <select class="input" id="emo" data-emo>${EMOTIONS.map((e) => `<option value="${e}">${e}</option>`).join("")}</select>
        <label class="instrument-label" for="intensity">How strong, 1–5</label>
        <input class="input" id="intensity" type="range" min="1" max="5" value="3" data-intensity />
        <p class="small" data-intensity-label>3 — noticeable</p>
        <p class="eyebrow" style="margin-top:0.8rem">Where</p>
        <div class="chips" data-contexts>${CONTEXTS.map((c) => `<button class="chip" type="button" data-ctx="${c}" aria-pressed="false">${c}</button>`).join("")}</div>
        <label class="instrument-label" for="note">Anything you noticed (optional)</label>
        <textarea class="instrument" id="note" data-note maxlength="300" placeholder="What was happening just before?"></textarea>
        <div class="instrument-row">
          <button class="btn btn--small" type="button" data-checkin>Add a check-in</button>
          <span class="small">${s.checkins.length} kept</span>
        </div>
        <p class="toast" data-toast hidden></p>
      </div>
      <div>
        <p class="eyebrow">Last ${recent.length} check-ins</p>
        <p class="small" style="margin:0.3rem 0 0.7rem">${fortnight} in the last fortnight. This is a small, self-reported sample — a pattern to be curious about, never a diagnosis.</p>
        <div class="bars">
          ${EMOTIONS.map(
            (e) => `<div class="bar-row"><span class="name">${e}</span><span class="track"><span class="fill" style="width:${(counts[e] / max) * 100}%"></span></span><span class="v">${counts[e]}</span></div>`
          ).join("")}
        </div>
        ${
          recent.length
            ? `<div class="panel-note"><p class="eyebrow">What stands out</p><p>Most often <b>${topEmotion}</b>, usually around <b>${topContext}</b>. One useful question: what tends to happen in the hour before that feeling shows up?</p></div>`
            : `<p class="small" style="margin-top:0.8rem">Nothing logged yet. Two or three check-ins are enough to see a shape.</p>`
        }
        <div class="reflect-list">${recent
          .slice(-6)
          .reverse()
          .map((c) => `<p class="reflect-item"><time>${new Date(c.at).toLocaleDateString()}</time> ${esc(c.emotion)} · ${c.intensity}/5 · ${esc(c.context)}${c.note ? " — " + esc(c.note) : ""}</p>`)
          .join("")}</div>
        ${s.checkins.length ? `<button class="quiet" type="button" data-clear-checkins>Clear all check-ins</button>` : ""}
      </div>
    </div>
  `;

  let context = "";
  host.querySelectorAll("[data-ctx]").forEach((b) =>
    b.addEventListener("click", () => {
      context = context === b.getAttribute("data-ctx") ? "" : b.getAttribute("data-ctx");
      host.querySelectorAll("[data-ctx]").forEach((x) => x.setAttribute("aria-pressed", String(x.getAttribute("data-ctx") === context)));
    })
  );
  const intensity = host.querySelector("[data-intensity]");
  intensity.addEventListener("input", () => {
    host.querySelector("[data-intensity-label]").textContent = `${intensity.value} — ${["faint", "mild", "noticeable", "strong", "overwhelming"][Number(intensity.value) - 1]}`;
  });
  host.querySelector("[data-checkin]").addEventListener("click", () => {
    if (!context) {
      toast(host, "Pick where it happened — it is the part that makes the picture useful.");
      return;
    }
    const next = store();
    next.checkins.push({
      id: sky.uid("chk"),
      emotion: host.querySelector("[data-emo]").value,
      intensity: Number(intensity.value),
      context,
      note: host.querySelector("[data-note]").value.trim().slice(0, 300),
      at: Date.now(),
    });
    sky.save(next);
    paintPatterns(next);
    const fresh = document.querySelector("[data-patterns]");
    toast(fresh, "Logged. No interpretation imposed — just the shape of it.");
  });
  const clear = host.querySelector("[data-clear-checkins]");
  if (clear)
    clear.addEventListener("click", () => {
      if (!confirm("Clear all emotional check-ins from this browser?")) return;
      const next = store();
      next.checkins = [];
      sky.save(next);
      paintPatterns(next);
    });
}
