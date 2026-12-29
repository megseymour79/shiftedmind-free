/* The calm studio: a library you can actually sit inside. */

import { EXERCISES, CATEGORIES, BREATHS, byExercise } from "./content.js?v=20261213T220000";
import * as sky from "./app.js?v=20261213Tpagetransition";
import { reflectMarkup } from "./visuals.js?v=20261212T185707";
import { bodyMapMarkup, mountBodyMap } from "./bodymap.js?v=20261212T185707";
import { visualMarkup, markStage, mountGuide, setGuideLevel, setFilm, releaseGuide } from "./motion.js?v=20261229Tpracticeart6";
import {
  playScene,
  stop as stopSound,
  chime,
  speak,
  stopVoice,
  voicePrefs,
  setVoiceStyle,
  setVoiceOn,
  voiceAvailable,
  VOICE_STYLES,
} from "./audio.js?v=20261212T185707";

import { bindGuidedAutoPause } from "./visibility.js?v=20261214Tguidedautopause";
import { guidedClockTick, guidedClockPause } from "./guided-clock.js?v=20261214Tpauseprecision";

const esc = sky.escapeHtml;
const DURATIONS = [1, 3, 5, 10, 15];

function store() {
  const s = sky.load();
  if (!Array.isArray(s.favorites)) s.favorites = [];
  if (!Array.isArray(s.reflections)) s.reflections = [];
  if (!Array.isArray(s.practices)) s.practices = [];
  return s;
}

function save(s) {
  sky.save(s);
}

const state = {
  cat: "all",
  max: 0,
  query: "",
  view: "all",
  open: null,
  minutes: null,
  timer: null,
};

let tick = null;
let guidedTick = null;
let releaseGuidedVisibility = null;
const guided = { index: 0, left: 0, total: 0, elapsed: 0, paused: false, running: false, waitingForSpeech: false, answers: {}, renderedAsk: null, lastTickAt: null };
/* The step of a plain practice the voice last read, so a new one is only
   spoken when the timer actually moves on to it. */
let lastStep = -1;
/* A running paced-breathing practice: one clock for the words and the drawing. */
let breath = null;
/* The guided body map, mounted only while the body awareness scan is open. */
let bodyMap = null;

export function mount() {
  if (!releaseGuidedVisibility) {
    releaseGuidedVisibility = bindGuidedAutoPause(document, () => {
      if (guided.running && !guided.paused) toggleGuided();
    });
  }
  sky.mountChrome("/studio");
  sky.mountFooter();
  const s = store();

  const filters = document.querySelector("[data-cats]");
  filters.innerHTML = CATEGORIES.map(
    (c) => `<button class="chip" type="button" data-cat="${c.key}" aria-pressed="${c.key === "all"}">${c.label}</button>`
  ).join("");
  const durations = document.querySelector("[data-durations]");
  durations.innerHTML = [{ v: 0, label: "Any length" }, ...DURATIONS.map((m) => ({ v: m, label: m + " min" }))]
    .map((d) => `<button class="chip" type="button" data-max="${d.v}" aria-pressed="${d.v === 0}">${d.label}</button>`)
    .join("");

  filters.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.cat = b.getAttribute("data-cat");
      filters.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    })
  );
  durations.querySelectorAll("[data-max]").forEach((b) =>
    b.addEventListener("click", () => {
      state.max = Number(b.getAttribute("data-max"));
      durations.querySelectorAll("[data-max]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    })
  );
  document.querySelector("[data-search]").addEventListener("input", (e) => {
    state.query = e.target.value.trim().toLowerCase();
    render();
  });

  /* Shortcuts answer the question most visitors arrive with: what kind of help
     do I need right now? They use the same search path as typing, so filters,
     counts and results stay in sync. */
  document.querySelectorAll("[data-quick-search]").forEach((button) => {
    button.addEventListener("click", () => {
      const search = document.querySelector("[data-search]");
      search.value = button.getAttribute("data-quick-search") || "";
      state.query = search.value.trim().toLowerCase();
      state.view = "all";
      state.cat = "all";
      state.max = 0;
      const views = document.querySelector("[data-views]");
      views.querySelectorAll("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x.getAttribute("data-view") === "all")));
      filters.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x.getAttribute("data-cat") === "all")));
      durations.querySelectorAll("[data-max]").forEach((x) => x.setAttribute("aria-pressed", String(x.getAttribute("data-max") === "0")));
      render();
      search.focus({ preventScroll: true });
    });
  });

  /* Two views: the whole library, or only what you have kept. Saved practices
     used to be a dead end — a number in the header with nowhere to go. */
  const views = document.querySelector("[data-views]");
  views.innerHTML = [
    ["all", "Everything"],
    ["saved", "Saved only"],
  ]
    .map(([key, label]) => `<button class="chip" type="button" data-view="${key}" aria-pressed="${state.view === key}">${label}</button>`)
    .join("");
  views.querySelectorAll("[data-view]").forEach((b) =>
    b.addEventListener("click", () => {
      state.view = b.getAttribute("data-view");
      views.querySelectorAll("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    })
  );

  render();
  const wanted = new URLSearchParams(location.search).get("ex");

  if (wanted) openDetail(wanted);
}

function filtered() {
  const saved = store().favorites;
  return EXERCISES.filter((e) => {
    if (state.view === "saved" && !saved.includes(e.id)) return false;
    if (state.cat !== "all" && e.cat !== state.cat) return false;
    if (state.max && e.minutes > state.max) return false;
    if (state.query) {
      const hay = (e.title + " " + e.purpose + " " + e.when + " " + e.steps.join(" ")).toLowerCase();
      if (!hay.includes(state.query)) return false;
    }
    return true;
  });
}

function render() {
  const s = store();
  const list = filtered();
  const host = document.querySelector("[data-list]");
  const card = (e) => `
      <article class="card ex" data-open="${e.id}">
        <div class="ex-top">
          <span class="tag">${e.cat}</span>
          <button class="star-btn" type="button" data-fav="${e.id}" aria-pressed="${s.favorites.includes(e.id)}"
            aria-label="${s.favorites.includes(e.id) ? "Remove from favorites" : "Save to favorites"}">${s.favorites.includes(e.id) ? "★" : "☆"}</button>
        </div>
        <h3><button class="ex-open" type="button">${esc(e.title)}</button></h3>
        <p>${esc(e.purpose)}</p>
        <p class="ex-meta">${e.minutes} min · ${e.steps.length} steps</p>
      </article>`;

  /* 34 practices in one column is a very long scroll. The library now opens as
     four folded kinds — the first one out, the rest a tap away — and every kind
     opens at once as soon as you search or filter, because then you asked for
     those results by name. */
  if (!list.length) {
    host.removeAttribute("data-grouped");
    host.innerHTML = `<p class="note">${state.view === "saved" ? "Nothing saved yet. Press the star on a practice and it will wait here." : "Nothing matches that yet. Try a different word, or clear the filters."}</p>`;
  } else {
    host.setAttribute("data-grouped", "true");
    const narrowed = Boolean(state.query || state.max || state.cat !== "all" || state.view === "saved");
    const groups = CATEGORIES.filter((c) => c.key !== "all").map((c) => ({
      label: c.label,
      items: list.filter((e) => e.cat === c.key),
    }));
    const shown = new Set(groups.flatMap((g) => g.items.map((e) => e.id)));
    const rest = list.filter((e) => !shown.has(e.id));
    if (rest.length) groups.push({ label: "More practices", items: rest });
    let first = true;
    host.innerHTML = groups
      .filter((g) => g.items.length)
      .map((g) => {
        const open = narrowed || first;
        first = false;
        const count = `${g.items.length} ${g.items.length === 1 ? "practice" : "practices"}`;
        return `<details class="chapter"${open ? " open" : ""}>
          <summary><span class="chapter-label">${esc(g.label)} · ${count}</span><span class="chapter-cue" aria-hidden="true">Open</span></summary>
          <div class="lib-row">${g.items.map(card).join("")}</div>
        </details>`;
      })
      .join("");
  }

  host.querySelectorAll("[data-fav]").forEach((b) => {
    b.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = b.getAttribute("data-fav");
      const next = store();
      const at = next.favorites.indexOf(id);
      if (at >= 0) next.favorites.splice(at, 1);
      else next.favorites.push(id);
      save(next);
      b.setAttribute("aria-pressed", String(at < 0));
      b.textContent = at < 0 ? "★" : "☆";
      document.querySelector("[data-fav-count]").textContent = String(next.favorites.length);
    });
  });

  host.querySelectorAll("[data-open]").forEach((card) => {
    card.addEventListener("click", () => openDetail(card.getAttribute("data-open")));
  });

  document.querySelector("[data-count]").textContent = String(list.length);
  document.querySelector("[data-fav-count]").textContent = String(s.favorites.length);
  document.querySelector("[data-practice-count]").textContent = String(s.practices.length);
  renderJournal();
}

/* A reflection kept by an older copy, or a hand-edited backup, may have no
   date. Say "Kept" rather than the words "Invalid Date". */
const keptWhen = (ts) => {
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? "Kept" : d.toLocaleDateString();
};

/* Reflections used to live only inside the practice that produced them, so
   there was no way to read your own writing without remembering where it was. */
function renderJournal() {
  const host = document.querySelector("[data-journal-list]");
  if (!host) return;
  const s = store();
  const mine = s.reflections.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  host.innerHTML = mine.length
    ? `<div class="reflect-list">${mine
        .map(
          (r) => {
            /* A line kept by an older copy, or a hand-edited backup, may have no
               text. Show the practice and the date instead of breaking the page. */
            const body = typeof r.text === "string" ? r.text : "";
            const line = body ? (body.length > 160 ? body.slice(0, 160) + "…" : body) : "Kept without a note.";
            const title = r.title ? esc(r.title) : "An earlier reflection";
            return `<button class="reflect-item reflect-item--link" type="button" data-open-reflect="${esc(r.exerciseId)}">
            <time>${keptWhen(r.createdAt)}</time> <b>${title}</b> — ${esc(line)}
          </button>`;
          }
        )
        .join("")}</div>`
    : `<p class="small">Nothing kept yet. Every practice ends with one question, and a line is enough of an answer.</p>`;
  host.querySelectorAll("[data-open-reflect]").forEach((b) =>
    b.addEventListener("click", () => openDetail(b.getAttribute("data-open-reflect")))
  );
}

/* A reflection typed but not yet kept survives a move to the next practice. */
const drafts = {};

/* The practice before and after this one, in the order the library is showing
   right now — so Next means next where you are, not next in some other list,
   and it wraps at either end rather than going dead. */
function neighbour(step) {
  const list = filtered();
  if (list.length < 2 || !state.open) return null;
  const at = list.findIndex((e) => e.id === state.open.id);
  const from = at === -1 ? 0 : at;
  return list[(from + step + list.length) % list.length];
}

function stashDraft() {
  const ex = state.open;
  const box = document.querySelector("[data-detail] [data-reflect]");
  if (!ex || !box) return;
  if (box.value.trim()) drafts[ex.id] = box.value;
  else delete drafts[ex.id];
}

function openDetail(id) {
  const ex = byExercise(id);
  if (!ex) return;
  stopTimer();
  stopGuided();
  state.open = ex;
  state.minutes = ex.minutes;
  /* The address bar follows the open practice, so it can be bookmarked or
     returned to. It used to say only /studio no matter what was open. */
  history.replaceState(null, "", `/studio?ex=${ex.id}`);
  renderDetail();
  document.querySelector("[data-detail-wrap]").hidden = false;
  document.querySelector("[data-detail-wrap]").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderDetail() {
  const ex = state.open;
  if (!ex) return;
  /* The card is redrawn from the top, so any drawing that was running inside
     the old copy has to stop before it is thrown away. */
  if (bodyMap) {
    bodyMap.stop({ announce: false });
    bodyMap = null;
  }
  releaseGuide();
  const s = store();
  const host = document.querySelector("[data-detail]");
  const fav = s.favorites.includes(ex.id);
  const mine = s.reflections.filter((r) => r.exerciseId === ex.id);
  const spoken = voiceAvailable();
  const vp = voicePrefs();
  const voiceRow = spoken ? voiceChips(vp) : "";
  /* Breathing practices are paced, not timed: the practice decides how many
     rounds and how long each part of the breath is. */
  const breathSpec = ex.guided ? null : BREATHS[ex.id];
  const breathSeconds = breathSpec ? breathTotal(breathSpec) : 0;
  const prev = neighbour(-1);
  const next = neighbour(1);
  const draft = drafts[ex.id] || "";
  const reflectArt = reflectMarkup(ex.id);

  host.innerHTML = `
    <div class="detail-head">
      <div>
        <p class="eyebrow" style="margin:0">${ex.minutes} min · ${ex.cat}</p>
        <h2>${esc(ex.title)}</h2>
        <p class="sub" style="margin-top:0.35rem">${esc(ex.purpose)}</p>
      </div>
      <div class="detail-head-actions">
        <button class="star-btn star-btn--lg" type="button" data-detail-fav aria-pressed="${fav}" aria-label="Favorite">${fav ? "★" : "☆"}</button>
        <button class="sheet-close" type="button" data-detail-close aria-label="Close">✕</button>
      </div>
    </div>

    <p class="note"><b>When to use it.</b> ${esc(ex.when)}</p>

    ${
      ex.id === "body-scan"
        ? `<section class="card bodymap-card" aria-labelledby="bodymap-title">
      <div class="toolbar-row">
        <p class="eyebrow" style="margin:0">Guided body map</p>
        <span class="small">region by region</span>
      </div>
      <h3 id="bodymap-title" style="margin:0.3rem 0 0.25rem">One area at a time</h3>
      <p class="small" style="margin:0 0 0.9rem">A ring marks each area as the voice reaches it. Skip an area, pause, or stop whenever you want. The plain timer sits beside the steps if you would rather use that.</p>
      ${bodyMapMarkup()}
    </section>`
        : ""
    }

    <div class="split">
      <div>
        <p class="eyebrow">The steps</p>
        <ol class="step-list" data-steps>
          ${ex.steps.map((step, i) => `<li class="step" data-step="${i}"><span class="step-n">${i + 1}</span><span>${esc(step)}</span></li>`).join("")}
        </ol>
      </div>
      ${
        ex.guided
          ? `<div class="timer-card guided-card">
        <p class="eyebrow">Guided · ${ex.guided.reduce((s, g) => s + g.seconds, 0)} seconds</p>
        <div data-visual>${visualMarkup(ex.id)}</div>
        <div class="guided-step" data-g-step>Press start when you are ready. Each step takes its own time.</div>
        <div class="timer-display" data-g-clock>—</div>
        <div class="timer-bar"><span data-g-bar style="width:0%"></span></div>
        <p class="small" data-g-cue>You can move on early at any point.</p>
        <div class="g-ask" data-g-ask hidden></div>
        <div class="timer-actions">
          <button class="btn btn--small" type="button" data-g-start>Start guided</button>
          <button class="btn btn--small btn--ghost" type="button" data-g-pause hidden>Pause</button>
          <button class="btn--quiet" type="button" data-g-next hidden>Next step →</button>
          <button class="btn--quiet" type="button" data-g-stop hidden>Stop</button>
        </div>
        ${voiceRow}
        <p class="small" data-g-progress hidden></p>
        <div class="g-recap" data-g-recap hidden></div>
        <a class="btn btn--small" data-g-done hidden href="/dashboard?intent=${encodeURIComponent((ex.anchor || ex.purpose).slice(0, 120))}">Hang this as an intention →</a>
      </div>`
          : `<div class="timer-card">
        <p class="eyebrow">${breathSpec ? `Paced · ${breathSpec.rounds} rounds` : ex.id === "body-scan" ? "The plain timer" : "Guided timer"}</p>
        <div data-visual>${visualMarkup(ex.id)}</div>
        <div class="timer-display" data-clock>${pad(breathSpec ? breathSeconds : ex.minutes * 60)}</div>
        <div class="timer-bar"><span data-bar style="width:0%"></span></div>
        <p class="small" data-phase>${breathSpec ? "Press start. The voice sets the pace, and the drawing moves with it." : esc(ex.steps[0])}</p>
        ${breathSpec ? "" : `<div class="chips" data-lengths>
          ${DURATIONS.map((m) => `<button class="chip" type="button" data-min="${m}" aria-pressed="${m === state.minutes}">${m} min</button>`).join("")}
        </div>`}
        ${voiceRow}
        <div class="timer-actions">
          <button class="btn btn--small" type="button" data-start>Start</button>
          <button class="btn btn--small btn--ghost" type="button" data-pause hidden>Pause</button>
          <button class="btn--quiet" type="button" data-stop>Reset</button>
        </div>
        <p class="toast" data-timer-note hidden></p>
        <div class="sound-suggest">
          <button class="quiet" type="button" data-scene="${ex.scene}">Play a sound for this</button>
        </div>
      </div>`
      }
    </div>

    <div class="reflect">
      <p class="eyebrow">Reflection</p>
      <div class="reflect-grid${reflectArt ? "" : " reflect-grid--plain"}">
        <p class="reflect-q">${esc(ex.reflection)}</p>
        ${reflectArt}
        <div class="reflect-body">
          <textarea class="instrument" data-reflect placeholder="However much or little you want to say…" maxlength="1200">${draft ? esc(draft) : ""}</textarea>
          <div class="reflect-row">
            <button class="btn btn--small" type="button" data-save-reflect>Keep this reflection</button>
            <span class="small" data-reflect-note>${mine.length ? mine.length + " kept for this practice" : "Stays on this device"}</span>
          </div>
          ${mine.length ? `<div class="reflect-list">${mine.slice(-3).reverse().map((r) => `<p class="reflect-item"><time>${keptWhen(r.createdAt)}</time> ${esc(r.text)}</p>`).join("")}</div>` : ""}
        </div>
      </div>
    </div>

    <nav class="practice-nav" aria-label="Move between practices">
      <button class="btn btn--ghost btn--small" type="button" data-nav-prev>
        <span class="nav-label">← Back</span>
        <span class="nav-sub">${prev ? esc(prev.title) : "The list"}</span>
      </button>
      <button class="btn btn--ghost btn--small nav-next" type="button" data-nav-next>
        <span class="nav-label">Next →</span>
        <span class="nav-sub">${next ? esc(next.title) : "The list"}</span>
      </button>
    </nav>

    <p class="small" style="margin-top:1rem">Not a substitute for care. If you are struggling, a doctor or therapist is the right next step — or write to <a href="mailto:shiftedmindapp@gmail.com" style="color:var(--amber)">shiftedmindapp@gmail.com</a>.</p>
  `;

  /* The luminous sky inside the frame is a canvas, so it is mounted once the
     card is in the page and has a size to draw into. */
  const skyOrb = host.querySelector("[data-orb]");
  if (skyOrb) mountGuide(skyOrb);

  /* The body awareness scan gains a drawn map above its steps. It keeps its own
     clock and voice order so the highlight, the words and the timing are
     always the same area. */
  if (ex.id === "body-scan") {
    bodyMap = mountBodyMap(host.querySelector("[data-bm]"), {
      onStart: () => {
        stopTimer();
        stopVoice();
      },
      onFinish: () => {
        const next = store();
        next.practices.push({
          id: sky.uid("prac"),
          exerciseId: ex.id,
          title: ex.title,
          minutes: 7,
          at: Date.now(),
        });
        save(next);
        try {
          chime();
        } catch {
          /* no audio is not a failure */
        }
        render();
      },
    });
  }

  host.querySelector("[data-detail-close]").addEventListener("click", closeDetail);
  host.querySelector("[data-detail-fav]").addEventListener("click", (event) => {
    stopTimer();
    const next = store();
    const at = next.favorites.indexOf(ex.id);
    if (at >= 0) next.favorites.splice(at, 1);
    else next.favorites.push(ex.id);
    save(next);
    event.currentTarget.textContent = at < 0 ? "★" : "☆";
    event.currentTarget.setAttribute("aria-pressed", String(at < 0));
    render();
  });
  host.querySelectorAll("[data-min]").forEach((b) =>
    b.addEventListener("click", () => {
      state.minutes = Number(b.getAttribute("data-min"));
      stopTimer();
      renderDetail();
    })
  );
  if (ex.guided) {
    host.querySelector("[data-g-start]").addEventListener("click", startGuided);
    host.querySelector("[data-g-pause]").addEventListener("click", toggleGuided);
    host.querySelector("[data-g-next]").addEventListener("click", advanceGuided);
    host.querySelector("[data-g-stop]").addEventListener("click", () => {
      stopGuided();
      renderDetail();
    });
    /* Choosing a voice takes effect on the step that is playing, so it can be
       tried without starting over. */
    host.querySelectorAll("[data-voice]").forEach((b) =>
      b.addEventListener("click", () => {
        setVoiceStyle(b.getAttribute("data-voice"));
        paintVoiceChips(host);
        if (guided.running && !guided.paused) speak(stepSpeech(ex.guided[guided.index]), { delay: 0 });
      })
    );
    const off = host.querySelector("[data-voice-off]");
    if (off)
      off.addEventListener("click", () => {
        setVoiceOn(!voicePrefs().on);
        paintVoiceChips(host);
        if (!voicePrefs().on) stopVoice();
      });
  } else {
    host.querySelector("[data-start]").addEventListener("click", startTimer);
    host.querySelector("[data-pause]").addEventListener("click", togglePause);
    host.querySelector("[data-stop]").addEventListener("click", () => {
      stopTimer();
      renderDetail();
    });
  }
  /* Every practice can be spoken, not only the step-by-step five: the voice row
     is the same on both cards. Choosing a style takes effect on the line that
     is playing, so it can be tried without starting over. */
  /* The drawing is the button too: it starts the practice, moves a guided
     practice on, and holds a plain timer while a finger rests on it. */
  const pvBtn = host.querySelector("[data-orb]");
  if (pvBtn) {
    pvBtn.setAttribute("aria-label", ex.guided ? "Start, or move to the next step" : "Start, pause or resume this practice");
    pvBtn.addEventListener("click", () => {
      if (ex.guided) {
        if (!guided.running) return startGuided();
        if (guided.paused) return toggleGuided();
        return advanceGuided();
      }
      if (!state.timer) return startTimer();
      return togglePause();
    });
  }
  host.querySelectorAll("[data-voice]").forEach((b) =>
    b.addEventListener("click", () => {
      setVoiceStyle(b.getAttribute("data-voice"));
      paintVoiceChips(host);
      if (ex.guided) {
        if (guided.running && !guided.paused) speak(stepSpeech(ex.guided[guided.index]), { delay: 0, immediate: true });
      } else if (state.timer && !state.timer.paused) {
        speak(ex.steps[Math.max(0, lastStep)], { delay: 0, immediate: true });
      }
    })
  );
  const voiceOff = host.querySelector("[data-voice-off]");
  if (voiceOff)
    voiceOff.addEventListener("click", () => {
      setVoiceOn(!voicePrefs().on);
      paintVoiceChips(host);
      if (!voicePrefs().on) stopVoice();
    });
  /* Guided practices have no sound button of their own: the scene is already
     running behind the voice. */
  const sceneBtn = host.querySelector("[data-scene]");
  if (sceneBtn)
    sceneBtn.addEventListener("click", (e) => {
      playScene(e.currentTarget.getAttribute("data-scene"));
      e.currentTarget.textContent = "Sound playing · change it in the corner";
    });
  /* Moving through the library from the bottom of a practice: the buttons sit
     under the reflection and stay within reach while the card is scrolled, so
     no one has to climb back up to the close button to find the next one. */
  const goTo = (target) => {
    if (!target) return;
    stashDraft();
    openDetail(target.id);
  };
  const navPrev = host.querySelector("[data-nav-prev]");
  const navNext = host.querySelector("[data-nav-next]");
  if (navPrev) navPrev.addEventListener("click", () => goTo(neighbour(-1)));
  if (navNext) navNext.addEventListener("click", () => goTo(neighbour(1)));
  host.querySelector("[data-save-reflect]").addEventListener("click", () => {
    const text = host.querySelector("[data-reflect]").value.trim();
    if (!text) {
      host.querySelector("[data-reflect-note]").textContent = "Write a line first — it can be a fragment.";
      return;
    }
    stopTimer();
    const next = store();
    next.reflections.push({ id: sky.uid("refl"), exerciseId: ex.id, title: ex.title, text: text.slice(0, 1200), createdAt: Date.now() });
    save(next);
    delete drafts[ex.id];
    renderDetail();
    render();
    document.querySelector("[data-reflect-note]").textContent = "Kept on this device";
  });
}

function closeDetail() {
  stashDraft();
  stopTimer();
  stopGuided();
  releaseGuide();
  if (bodyMap) {
    bodyMap.stop({ announce: false });
    bodyMap = null;
  }
  stopSound();
  document.querySelector("[data-detail-wrap]").hidden = true;
  state.open = null;
  if (location.search) history.replaceState(null, "", "/studio");
}

const pad = (n) => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(Math.floor(n % 60)).padStart(2, "0");

/* ---------------- guided short practices ----------------

   These run step by step with their own timing instead of splitting the whole
   practice evenly. Each step can be shortened with Next, and the end offers
   the one-tap handoff into an intention star. */

/* The words a guided step speaks: the instruction, then its quiet cue. */
function stepSpeech(step) {
  if (!step) return "";
  const parts = [step.text];
  const ask = step.ask;
  if (ask && ask.label && !String(step.text).includes(ask.label)) parts.push(ask.label);
  if (step.cue) parts.push(step.cue);
  return parts.filter(Boolean).join(" ");
}

function voiceChips(vp) {
  return `<p class="sound-vol">Voice</p>
        <p class="small" style="margin:0 0 0.4rem">One voice on this device, read at four paces.</p>
        <div class="chips" data-voices>
          ${VOICE_STYLES.map(
            (v) =>
              `<button class="chip" type="button" data-voice="${v.id}" aria-pressed="${vp.on && vp.style === v.id}" title="${v.note}">${v.label}</button>`
          ).join("")}
          <button class="chip" type="button" data-voice-off aria-pressed="${!vp.on}">Silent</button>
        </div>`;
}

function paintVoiceChips(host) {
  const vp = voicePrefs();
  host.querySelectorAll("[data-voice]").forEach((b) =>
    b.setAttribute("aria-pressed", String(vp.on && b.getAttribute("data-voice") === vp.style))
  );
  const off = host.querySelector("[data-voice-off]");
  if (off) off.setAttribute("aria-pressed", String(!vp.on));
}

/* The practice's own drawing: each one moves in the shape of its words, so the
   practice has something to follow with the eyes as well as the ears. A new
   step re-times and restarts the motion, so the ball sets off when the words
   do. It holds still while paused and never moves when motion is reduced. */
function setOrb(on, seconds, stage) {
  const orb = document.querySelector("[data-detail] [data-orb]");
  if (!orb) return;
  /* The drawing has one stage per instruction, and the same clock that moves
     the steps moves the stage, so the picture can never describe a step the
     words have left behind. */
  if (stage !== undefined) markStage(orb, stage);
  const stepSec = Math.max(4, Math.round(Number(seconds) || 10));
  /* A breathing practice keeps its own pace — four counts a side of the square
     is sixteen seconds whatever the timer is set to — while every other
     drawing takes one pass per step. */
  const pace = Number(orb.getAttribute("data-pace")) || 0;
  if (orb.getAttribute("data-sec") !== String(stepSec)) {
    orb.setAttribute("data-sec", String(stepSec));
    orb.style.setProperty("--pv-dur", `${pace || stepSec}s`);
    orb.dataset.run = "false";
    /* Reading the width flushes the style, so flipping the switch back on
       starts the keyframes from the top instead of carrying on mid-path. */
    void orb.offsetWidth;
  }
  /* The chip on the picture says what the next tap will do, so a paused
     practice never asks the reader to begin again from the start. */
  if (on) orb.dataset.started = "1";
  const tapTxt = orb.querySelector(".pv-tap-txt");
  if (tapTxt) tapTxt.textContent = orb.dataset.started === "1" ? "Tap to resume" : "Tap to begin";
  orb.dataset.run = String(Boolean(on));
  /* A filmed picture keeps moving even while the practice is paused, so the
     round window never turns back into a photograph. */
  setFilm(orb, on);
}

/* ---------------- paced breathing ----------------

   The breath practices used to be read as one long sentence at the top of an
   evenly split timer, then left in silence while the clock ran: the voice was
   slower than the breath it described, and the drawing moved on a rhythm of
   its own. Now a single clock owns both. Every phase speaks a short cue and
   moves the marker to the same tick, so the picture and the words cannot
   drift apart, and the practice — not a length chip — decides the rounds. */

const motionReduced = () => document.documentElement.dataset.motion === "reduced";

function breathTotal(spec) {
  return spec.rounds * spec.phases.reduce((sum, phase) => sum + phase.seconds, 0);
}

function orbNode() {
  return document.querySelector("[data-detail] [data-orb]");
}

function restoreOrbName() {
  const orb = orbNode();
  const name = orb && orb.querySelector(".pv-name");
  if (orb && name) name.textContent = orb.getAttribute("data-name") || name.textContent;
}

function startBreathRuntime(spec) {
  stopTimer();
  const host = document.querySelector("[data-detail]");
  if (!host) return;
  const total = breathTotal(spec);
  state.timer = { total, elapsed: 0, startedAt: Date.now(), paused: false };
  host.querySelector("[data-start]").hidden = true;
  const pause = host.querySelector("[data-pause]");
  if (pause) {
    pause.hidden = false;
    pause.textContent = "Pause";
  }
  const stop = host.querySelector("[data-stop]");
  if (stop) stop.hidden = false;
  const now = performance.now();
  breath = {
    spec,
    round: 1,
    index: 0,
    from: 0,
    to: spec.phases[0].to,
    phaseStart: now,
    clockStart: now,
    paused: false,
    pausedAt: 0,
    stage: -1,
    frame: null,
    lastClock: -1,
    waitingForSpeech: false,
    waitStartedAt: null,
  };
  lastStep = -1;
  paintBreath(now, true);
  /* The film starts with the first breath, inside the tap that started it. */
  setFilm(orbNode(), true);
  /* The tap is the moment a phone lets speech start, so the first cue goes out
     inside it — the inhale begins with the word, not after it. */
  speakBreathCue(spec.phases[0].say, { immediate: true });
}

function speakBreathCue(text, { immediate = false } = {}) {
  if (!breath) return;
  breath.waitingForSpeech = true;
  breath.waitStartedAt = performance.now();
  speak(text, { delay: 0, immediate, onComplete: () => {
    if (!breath || breath.paused || !breath.waitingForSpeech) return;
    const waited = Math.max(0, performance.now() - breath.waitStartedAt);
    breath.phaseStart += waited;
    breath.clockStart += waited;
    breath.waitingForSpeech = false;
    breath.waitStartedAt = null;
    breath.frame = requestAnimationFrame(breathFrame);
  }});
}

function paintBreath(now, fresh = false) {
  if (!breath) return;
  const host = document.querySelector("[data-detail]");
  if (!host) return;
  const phase = breath.spec.phases[breath.index];
  const inPhase = Math.min(1, (now - breath.phaseStart) / (phase.seconds * 1000));
  /* A square is counted a side at a time, so its marker travels at a steady
     speed: easing it would make the middle of a four-count side faster than
     its ends and put the corners off the count. The other five figures are
     eased, which is how a real breath turns at the top and the bottom. */
  const eased =
    breath.spec.visual === "square" ? inPhase : inPhase * inPhase * (3 - 2 * inPhase);
  const orb = orbNode();
  if (orb) {
    orb.dataset.run = "true";
    const dot = orb.querySelector(".pv-breath");
    const fill = Math.max(0, Math.min(1, breath.from + (breath.to - breath.from) * (fresh ? 0 : eased)));
    if (dot && !motionReduced()) dot.style.offsetDistance = `${(fill * 100).toFixed(2)}%`;
    /* The picture behind the drawing breathes off the same number, so the
       painted shape and the dot can never disagree about where the breath is. */
    orb.style.setProperty("--pv-fill", String(motionReduced() ? breath.to : fill));
    /* The sky behind the drawing breathes off the same number. */
    setGuideLevel(orb, motionReduced() ? breath.to : fill);
    if (breath.stage !== breath.index) {
      breath.stage = breath.index;
      markStage(orb, breath.index);
    }
    const count = orb.querySelector("[data-pv-count]");
    if (count) count.textContent = String(Math.max(0, Math.ceil(phase.seconds - (now - breath.phaseStart) / 1000)));
  }
  const phaseEl = host.querySelector("[data-phase]");
  const phaseLeft = Math.max(0, Math.ceil(phase.seconds - (now - breath.phaseStart) / 1000));
  if (phaseEl) phaseEl.textContent = `${phase.label} · ${phaseLeft}`;
  const total = breathTotal(breath.spec);
  const elapsed = Math.min(total, (now - breath.clockStart) / 1000);
  const remaining = Math.max(0, Math.ceil(total - elapsed));
  const clock = host.querySelector("[data-clock]");
  if (clock && remaining !== breath.lastClock) {
    clock.textContent = pad(remaining);
    breath.lastClock = remaining;
  }
  const bar = host.querySelector("[data-bar]");
  if (bar) bar.style.width = `${Math.min(100, (100 * elapsed) / total)}%`;
  /* A touchable picture reads the same fraction, so its rim dot travels with
     the countdown and not on a clock of its own. */
  const pace = host.querySelector("[data-orb]");
  if (pace) pace.setAttribute("data-gv-progress", (Math.min(1, elapsed / total)).toFixed(4));
}

function breathFrame(now) {
  if (!breath || breath.paused || breath.waitingForSpeech) return;
  const phase = breath.spec.phases[breath.index];
  if (now - breath.phaseStart >= phase.seconds * 1000) {
    nextBreathPhase(now);
    if (!breath) return;
  }
  paintBreath(now);
  breath.frame = requestAnimationFrame(breathFrame);
}

function nextBreathPhase(now) {
  if (!breath) return;
  const spec = breath.spec;
  let index = breath.index + 1;
  let round = breath.round;
  /* Each round starts again from empty — for the square, from the top-left
     corner, which is the same point the last lap ended on. */
  let from = breath.to;
  if (index >= spec.phases.length) {
    index = 0;
    round += 1;
    from = 0;
    if (round > spec.rounds) {
      finishTimer();
      return;
    }
  }
  breath.index = index;
  breath.round = round;
  breath.from = from;
  breath.to = spec.phases[index].to;
  breath.phaseStart = now;
  const orb = orbNode();
  const dot = orb && orb.querySelector(".pv-breath");
  if (dot && motionReduced()) dot.style.offsetDistance = `${(breath.to * 100).toFixed(2)}%`;
  paintBreath(now, true);
  speakBreathCue(spec.phases[index].say, { immediate: true });
}

function toggleBreathPause() {
  if (!breath) return;
  const pause = document.querySelector("[data-detail] [data-pause]");
  const now = performance.now();
  if (breath.paused) {
    breath.phaseStart += now - breath.pausedAt;
    breath.clockStart += now - breath.pausedAt;
    breath.paused = false;
    state.timer.paused = false;
    if (pause) pause.textContent = "Pause";
    setFilm(orbNode(), true);
    speakBreathCue(breath.spec.phases[breath.index].say, { immediate: true });
    return;
  }
  setFilm(orbNode(), false);
  if (breath.waitingForSpeech && breath.waitStartedAt !== null) {
    const spokenBeforePause = Math.max(0, now - breath.waitStartedAt);
    breath.phaseStart += spokenBeforePause;
    breath.clockStart += spokenBeforePause;
    breath.waitingForSpeech = false;
    breath.waitStartedAt = null;
  }
  breath.paused = true;
  breath.pausedAt = now;
  state.timer.paused = true;
  if (breath.frame) cancelAnimationFrame(breath.frame);
  breath.frame = null;
  if (pause) pause.textContent = "Resume";
  stopVoice();
  const phaseEl = document.querySelector("[data-detail] [data-phase]");
  if (phaseEl) phaseEl.textContent = "Paused. Nothing is lost.";
}

function stopBreathRuntime() {
  if (!breath) return;
  if (breath.frame) cancelAnimationFrame(breath.frame);
  breath = null;
}

/* ---------------- the questions inside a guided practice

   Some practices are not something to listen to; they only work if the person
   actually does something. These controls are the doing: a rating they can
   move, a choice they tap, a sentence they type, a pause they hold. Their
   answers stay on this device, are repeated back at the end, and can be kept
   as a reflection in one tap. */

function askValue(key) {
  return guided.answers[key];
}

function renderAsk(step, host) {
  const box = host.querySelector("[data-g-ask]");
  if (!box) return;
  const ask = step && step.ask;
  if (!ask) {
    box.hidden = true;
    box.innerHTML = "";
    guided.renderedAsk = null;
    return;
  }
  box.hidden = false;
  if (guided.renderedAsk === ask.key) return;
  guided.renderedAsk = ask.key;
  const value = guided.answers[ask.key];

  if (ask.kind === "rate" || ask.kind === "scale") {
    const min = ask.min == null ? 0 : ask.min;
    const max = ask.max == null ? 10 : ask.max;
    const start = value == null ? (ask.value == null ? Math.round((min + max) / 2) : ask.value) : value;
    box.innerHTML = `<p class="g-ask-label">${esc(ask.label)}</p>
      <div class="g-scale">
        <output class="g-scale-val" data-ask-val>${esc(String(start))}</output>
        <input class="g-range" type="range" min="${min}" max="${max}" step="1" value="${start}" aria-label="${esc(ask.label)}" data-ask-range>
        <div class="g-scale-ends"><span>${esc(ask.low || String(min))}</span><span>${esc(ask.high || String(max))}</span></div>
      </div>`;
    const input = box.querySelector("[data-ask-range]");
    const out = box.querySelector("[data-ask-val]");
    input.addEventListener("input", () => {
      out.textContent = input.value;
      guided.answers[ask.key] = Number(input.value);
    });
    return;
  }

  if (ask.kind === "pick") {
    box.innerHTML = `<p class="g-ask-label">${esc(ask.label)}</p>
      <div class="g-picks" role="group" aria-label="${esc(ask.label)}">${(ask.options || [])
        .map((o) => `<button class="chip" type="button" data-ask-pick="${esc(o)}" aria-pressed="${value === o}">${esc(o)}</button>`)
        .join("")}</div>`;
    box.querySelectorAll("[data-ask-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        guided.answers[ask.key] = b.getAttribute("data-ask-pick");
        box.querySelectorAll("[data-ask-pick]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      })
    );
    return;
  }

  if (ask.kind === "text") {
    box.innerHTML = `<label class="g-ask-label" for="ask-${esc(ask.key)}">${esc(ask.label)}</label>
      <textarea class="instrument g-input" id="ask-${esc(ask.key)}" rows="2" maxlength="${ask.maxlength || 200}"
        placeholder="${esc(ask.placeholder || "")}" data-ask-text>${esc(value || "")}</textarea>`;
    const area = box.querySelector("[data-ask-text]");
    const grow = () => {
      area.style.height = "auto";
      area.style.height = Math.min(160, area.scrollHeight) + "px";
    };
    area.addEventListener("input", () => {
      guided.answers[ask.key] = area.value.trim();
      grow();
    });
    grow();
    return;
  }

  if (ask.kind === "hold") {
    const seconds = ask.seconds || 6;
    box.innerHTML = `<p class="g-ask-label">${esc(ask.label)}</p>
      <button class="g-hold" type="button" data-ask-hold aria-pressed="false">
        <span class="g-hold-fill" data-hold-fill></span>
        <span class="g-hold-text" data-hold-text>Press and hold</span>
      </button>
      <p class="small g-hold-note" data-hold-note>Hold for ${seconds} seconds. Let go early and it simply resets.</p>`;
    const btn = box.querySelector("[data-ask-hold]");
    const fill = box.querySelector("[data-hold-fill]");
    const label = box.querySelector("[data-hold-text]");
    const note = box.querySelector("[data-hold-note]");
    let started = 0;
    let frame = null;
    const stop = (done) => {
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      btn.setAttribute("aria-pressed", "false");
      if (done) {
        guided.answers[ask.key] = true;
        fill.style.width = "100%";
        label.textContent = "Held the whole way. Good.";
        note.textContent = "The pause you just took is the skill. It is not a trick of will.";
        return;
      }
      fill.style.width = "0%";
      label.textContent = "Press and hold";
      note.textContent = `Hold for ${seconds} seconds. Let go early and it simply resets.`;
    };
    const tickHold = () => {
      const done = (performance.now() - started) / 1000;
      fill.style.width = `${Math.min(100, (done / seconds) * 100)}%`;
      if (done >= seconds) stop(true);
      else frame = requestAnimationFrame(tickHold);
    };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (guided.answers[ask.key]) return;
      try { btn.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
      started = performance.now();
      btn.setAttribute("aria-pressed", "true");
      label.textContent = "Breathe out, slowly…";
      frame = requestAnimationFrame(tickHold);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((type) =>
      btn.addEventListener(type, () => {
        if (!frame) return;
        stop(guided.answers[ask.key] === true);
      })
    );
  }
}

/* The answers, in the order they were asked, with paired ratings read as a
   movement — "6 → 3" says more than two separate numbers ever could. */
function recapRows(ex) {
  const rows = [];
  const answered = (key) => guided.answers[key] !== undefined && guided.answers[key] !== "";
  ex.guided.forEach((step) => {
    const ask = step.ask;
    if (!ask || !answered(ask.key)) return;
    let value = guided.answers[ask.key];
    if (ask.kind === "rate" || ask.kind === "scale") value = String(value) + (ask.max === 100 ? "%" : "/" + (ask.max == null ? 10 : ask.max));
    else if (ask.kind === "hold") value = "Held for the full pause";
    rows.push({ key: ask.key, q: ask.label, v: String(value) });
  });
  /* A rating taken at the start and again at the end becomes one line. */
  const paired = [];
  const consumed = new Set();
  rows.forEach((r) => {
    const m = /^(.*)Start$/.test(r.key);
    if (m) {
      const end = rows.find((x) => x.key === r.key.replace(/Start$/, "End"));
      if (end) {
        paired.push({ q: end.q, v: r.v + " → " + end.v });
        consumed.add(r.key).add(end.key);
      }
    }
  });
  const rest = rows.filter((r) => !consumed.has(r.key));
  return [...paired, ...rest];
}

function paintGuided() {
  const ex = state.open;
  const host = document.querySelector("[data-detail]");
  if (!ex || !ex.guided || !host) return;
  const step = ex.guided[guided.index];
  setOrb(guided.running && !guided.paused, step.seconds, guided.index);
  const stepEl = host.querySelector("[data-g-step]");
  if (stepEl) stepEl.textContent = `${guided.index + 1} of ${ex.guided.length} — ${step.text}`;
  const cueEl = host.querySelector("[data-g-cue]");
  if (cueEl) cueEl.textContent = step.cue || "";
  /* A question has no clock: it waits, and the answer is what moves it on. */
  const asking = Boolean(step.ask);
  const clock = host.querySelector("[data-g-clock]");
  if (clock) clock.textContent = asking ? "—" : pad(Math.max(0, guided.left));
  const bar = host.querySelector("[data-g-bar]");
  if (bar) bar.style.width = `${Math.min(100, (guided.elapsed / guided.total) * 100)}%`;
  const gvOrb = host.querySelector("[data-orb]");
  if (gvOrb)
    gvOrb.setAttribute("data-gv-progress", (guided.total ? Math.min(1, guided.elapsed / guided.total) : 0).toFixed(4));
  const progress = host.querySelector("[data-g-progress]");
  if (progress) {
    progress.hidden = false;
    progress.textContent = asking
      ? "No clock on this one. Answer in your own time, then continue."
      : guided.waitingForSpeech ? "Listen to the instruction; the timer starts when the voice finishes."
      : `${guided.elapsed} of ${guided.total} seconds`;
  }
  const nextBtn = host.querySelector("[data-g-next]");
  if (nextBtn) nextBtn.textContent = asking ? "Continue →" : "Next step →";
  renderAsk(step, host);
  host.querySelectorAll("[data-step]").forEach((li, i) => li.setAttribute("data-on", String(i === guided.index)));
}

function startGuided() {
  const ex = state.open;
  if (!ex || !ex.guided) return;
  stopGuided();
  const host = document.querySelector("[data-detail]");
  if (!host) return;
  guided.index = 0;
  guided.elapsed = 0;
  guided.paused = false;
  guided.running = true;
  guided.total = ex.guided.reduce((sum, step) => sum + step.seconds, 0);
  guided.left = ex.guided[0].seconds;
  guided.lastTickAt = null;
  guided.waitingForSpeech = true;
  guided.answers = {};
  guided.renderedAsk = null;
  const recap = host.querySelector("[data-g-recap]");
  if (recap) { recap.hidden = true; recap.innerHTML = ""; }
  host.querySelector("[data-g-start]").hidden = true;
  const pause = host.querySelector("[data-g-pause]");
  pause.hidden = false;
  pause.textContent = "Pause";
  host.querySelector("[data-g-next]").hidden = false;
  host.querySelector("[data-g-stop]").hidden = false;
  paintGuided();
  /* The tap on Start is the moment the phone allows speech, so the first step
     itself goes out inside it — a separate silent warm-up would only get in
     the way of the words. */
  lastStep = -1;
  const firstIndex = guided.index;
  speak(stepSpeech(ex.guided[0]), { delay: 0, immediate: true, onComplete: () => {
    if (guided.running && !guided.paused && guided.index === firstIndex) {
      guided.waitingForSpeech = false;
      guided.lastTickAt = Date.now();
      paintGuided();
    }
  }});
  guidedTick = setInterval(() => {
    if (!guided.running || guided.paused || guided.waitingForSpeech) return;
    /* A step that asks something waits for the answer instead of ticking. */
    const asking = state.open && state.open.guided && state.open.guided[guided.index].ask;
    if (asking) {
      guided.lastTickAt = null;
      return;
    }
    const now = Date.now();
    if (guided.lastTickAt === null) {
      guided.lastTickAt = now;
      return;
    }
    const tick = guidedClockTick({ lastTickAt: guided.lastTickAt, now, remaining: guided.left });
    guided.lastTickAt = now;
    guided.left = tick.remaining;
    guided.elapsed += tick.elapsed;
    if (tick.complete) advanceGuided();
    else paintGuided();
  }, 1000);
}

function toggleGuided() {
  if (!guided.running) return;
  const now = Date.now();
  const step = state.open && state.open.guided ? state.open.guided[guided.index] : null;
  if (!guided.paused && step && !step.ask) {
    const boundary = guidedClockPause({
      lastTickAt: guided.lastTickAt,
      now,
      remaining: guided.left,
    });
    guided.left = boundary.remaining;
    guided.elapsed += boundary.elapsed;
  }
  guided.paused = !guided.paused;
  /* Reset the baseline on both sides of a pause: time spent paused never counts.
     On resume, repeat the current cue and hold the clock until narration ends. */
  guided.waitingForSpeech = !guided.paused;
  guided.lastTickAt = null;
  const pause = document.querySelector("[data-g-pause]");
  if (pause) pause.textContent = guided.paused ? "Resume" : "Pause";
  const cue = document.querySelector("[data-g-cue]");
  if (cue && guided.paused) {
    cue.textContent = "Paused. Nothing is lost.";
    /* The circle holds still while paused, so it never paces a breath nobody
       is taking. */
    setOrb(false);
    stopVoice();
  } else {
    paintGuided();
    const step = state.open && state.open.guided ? state.open.guided[guided.index] : null;
    const resumeIndex = guided.index;
    speak(stepSpeech(step), { delay: 0, immediate: true, onComplete: () => {
      if (guided.running && !guided.paused && guided.index === resumeIndex) {
        guided.waitingForSpeech = false;
        guided.lastTickAt = Date.now();
        paintGuided();
      }
    }});
  }
}

function advanceGuided() {
  const ex = state.open;
  if (!ex || !ex.guided || !guided.running) return;
  if (guided.index >= ex.guided.length - 1) {
    finishGuided();
    return;
  }
  /* Time spent on a question counts toward the practice, so the bar keeps
     moving even though the clock waited. */
  if (ex.guided[guided.index].ask) guided.elapsed += ex.guided[guided.index].seconds || 0;
  guided.index += 1;
  guided.left = ex.guided[guided.index].seconds;
  guided.lastTickAt = null;
  guided.waitingForSpeech = true;
  guided.renderedAsk = null;
  guided.paused = false;
  const pause = document.querySelector("[data-g-pause]");
  if (pause) pause.textContent = "Pause";
  paintGuided();
  const nextIndex = guided.index;
  speak(stepSpeech(ex.guided[nextIndex]), { onComplete: () => {
    if (guided.running && !guided.paused && guided.index === nextIndex) {
      guided.waitingForSpeech = false;
      guided.lastTickAt = Date.now();
      paintGuided();
    }
  }});
}

function finishGuided() {
  if (guidedTick) clearInterval(guidedTick);
  guidedTick = null;
  guided.running = false;
  setOrb(false);
  const orbEnd = orbNode();
  if (orbEnd) markStage(orbEnd, -1);
  stopVoice();
  const ex = state.open;
  const host = document.querySelector("[data-detail]");
  if (!ex) return;
  const next = store();
  next.practices.push({
    id: sky.uid("prac"),
    exerciseId: ex.id,
    title: ex.title,
    minutes: Math.max(1, Math.round(guided.total / 60)),
    at: Date.now(),
  });
  save(next);
  document.querySelector("[data-practice-count]").textContent = String(next.practices.length);
  try {
    chime();
  } catch {
    /* no audio is not a failure */
  }
  if (!host) return;
  const step = host.querySelector("[data-g-step]");
  if (step) step.textContent = "Done. Stay a moment longer if you want to.";
  const cue = host.querySelector("[data-g-cue]");
  if (cue) cue.textContent = "Then: " + ex.reflection;
  const clock = host.querySelector("[data-g-clock]");
  if (clock) clock.textContent = "done";
  const bar = host.querySelector("[data-g-bar]");
  if (bar) bar.style.width = "100%";
  ["[data-g-start]", "[data-g-pause]", "[data-g-next]", "[data-g-stop]", "[data-g-progress]"].forEach((sel) => {
    const el = host.querySelector(sel);
    if (el) el.hidden = true;
  });
  const recap = host.querySelector("[data-g-recap]");
  if (recap) {
    const rows = guided.answers && Object.keys(guided.answers).length ? recapRows(ex) : [];
    if (rows.length) {
      recap.hidden = false;
      recap.innerHTML = `<p class="eyebrow">What you noticed</p>
        <dl class="g-recap-list">${rows.map((r) => `<div><dt>${esc(r.q)}</dt><dd>${esc(r.v)}</dd></div>`).join("")}</dl>
        <button class="btn btn--small btn--ghost" type="button" data-g-keep>Keep these notes</button>`;
      recap.querySelector("[data-g-keep]").addEventListener("click", () => {
        const text = rows.map((r) => r.q + " " + r.v).join("\n");
        const nextStore = store();
        nextStore.reflections.push({
          id: sky.uid("refl"),
          exerciseId: ex.id,
          title: ex.title,
          text: text.slice(0, 1200),
          createdAt: Date.now(),
        });
        save(nextStore);
        recap.querySelector("[data-g-keep]").textContent = "Kept on this device";
        recap.querySelector("[data-g-keep]").disabled = true;
      });
    }
  }
  const done = host.querySelector("[data-g-done]");
  if (done) done.hidden = false;
  host.querySelectorAll("[data-step]").forEach((li) => li.setAttribute("data-on", "false"));
}

function stopGuided() {
  if (guidedTick) clearInterval(guidedTick);
  guidedTick = null;
  guided.running = false;
  guided.paused = false;
  guided.waitingForSpeech = false;
  guided.lastTickAt = null;
  setOrb(false);
  const orbIdle = orbNode();
  if (orbIdle) markStage(orbIdle, -1);
  stopVoice();
}

function startTimer() {
  const ex = state.open;
  if (!ex) return;
  /* One clock at a time: starting the plain timer takes the guided map down. */
  if (bodyMap) {
    bodyMap.stop({ announce: false });
    bodyMap = null;
  }
  const spec = BREATHS[ex.id];
  if (spec) return startBreathRuntime(spec);
  stopTimer();
  const total = Math.max(30, (state.minutes || ex.minutes) * 60);
  state.timer = { total, elapsed: 0, startedAt: Date.now(), paused: false };
  const host = document.querySelector("[data-detail]");
  host.querySelectorAll("[data-min]").forEach((b) => (b.disabled = true));
  host.querySelector("[data-start]").hidden = true;
  const pause = host.querySelector("[data-pause]");
  pause.hidden = false;
  pause.textContent = "Pause";
  tick = setInterval(paintTimer, 500);
  lastStep = 0;
  paintTimer();
  /* The tap on Start is the moment a phone allows speech, so the first step is
     read inside it and the rest of the practice can follow. */
  speak(ex.steps[0], { delay: 0, immediate: true });
}

function togglePause() {
  if (breath) return toggleBreathPause();
  const t = state.timer;
  if (!t) return;
  const pause = document.querySelector("[data-pause]");
  if (t.paused) {
    t.startedAt = Date.now();
    t.paused = false;
    tick = setInterval(paintTimer, 500);
    if (pause) pause.textContent = "Pause";
    paintTimer();
    const ex = state.open;
    if (ex) speak(ex.steps[Math.max(0, lastStep)], { delay: 0, immediate: true });
  } else {
    t.elapsed += (Date.now() - t.startedAt) / 1000;
    t.paused = true;
    if (tick) clearInterval(tick);
    tick = null;
    if (pause) pause.textContent = "Resume";
    setOrb(false);
    stopVoice();
    paintTimer();
  }
}

function paintTimer() {
  const t = state.timer;
  const ex = state.open;
  if (!t || !ex) return;
  const host = document.querySelector("[data-detail]");
  if (!host) return;
  const clock = host.querySelector("[data-clock]");
  const bar = host.querySelector("[data-bar]");
  const phase = host.querySelector("[data-phase]");
  const steps = Array.from(host.querySelectorAll("[data-step]"));
  if (!clock) return;
  const elapsed = Math.min(t.total, t.paused ? t.elapsed : t.elapsed + (Date.now() - t.startedAt) / 1000);
  const remaining = Math.max(0, t.total - elapsed);
  const index = Math.min(ex.steps.length - 1, Math.floor((elapsed / t.total) * ex.steps.length));
  clock.textContent = pad(remaining);
  bar.style.width = (100 * elapsed) / t.total + "%";
  phase.textContent = ex.steps[index];
  steps.forEach((li, i) => li.setAttribute("data-on", String(i === index)));
  /* One pass of the drawing per step, so it keeps pace with the practice even
     when someone picks a longer timer — but never so slow that the drawing
     looks frozen, which is what a fifteen-minute choice used to do. */
  setOrb(!t.paused, Math.min(30, t.total / ex.steps.length), index);
  const progOrb = host.querySelector("[data-orb]");
  if (progOrb) progOrb.setAttribute("data-gv-progress", (elapsed / t.total).toFixed(4));
  /* The practice reads itself out: each new step is spoken once, as the timer
     reaches it, so a plain exercise has a voice guide too. */
  if (index !== lastStep && !t.paused) {
    lastStep = index;
    if (index > 0) speak(ex.steps[index]);
  }
  if (elapsed >= t.total) finishTimer();
}

function finishTimer() {
  const t = state.timer;
  const ex = state.open;
  if (!t || !ex) return;
  const paced = breath ? breath.spec : null;
  if (tick) clearInterval(tick);
  tick = null;
  stopBreathRuntime();
  state.timer = null;
  setOrb(false);
  const orbDone = orbNode();
  if (orbDone) markStage(orbDone, -1);
  const next = store();
  next.practices.push({ id: sky.uid("prac"), exerciseId: ex.id, title: ex.title, minutes: Math.round(t.total / 60), at: Date.now() });
  save(next);
  /* A soft cue, because the end of a practice is easy to miss in a quiet room. */
  try {
    chime();
  } catch {
    /* no audio is not a failure */
  }
  /* Reset the controls in place rather than re-rendering: a reflection typed
     during the practice must not be wiped by the timer finishing. */
  const host = document.querySelector("[data-detail]");
  if (!host) return;
  const clock = host.querySelector("[data-clock]");
  if (clock) clock.textContent = "done";
  const bar = host.querySelector("[data-bar]");
  if (bar) bar.style.width = "100%";
  const phase = host.querySelector("[data-phase]");
  if (phase) phase.textContent = "Stay a moment longer if you want to. Then: " + ex.reflection;
  host.querySelectorAll("[data-step]").forEach((li) => li.setAttribute("data-on", "false"));
  host.querySelectorAll("[data-min]").forEach((b) => (b.disabled = false));
  const startBtn = host.querySelector("[data-start]");
  if (startBtn) {
    startBtn.hidden = false;
    startBtn.textContent = "Start again";
  }
  const pauseBtn = host.querySelector("[data-pause]");
  if (pauseBtn) {
    pauseBtn.hidden = true;
    pauseBtn.textContent = "Pause";
  }
  const note = host.querySelector("[data-timer-note]");
  if (note) {
    note.textContent = paced
      ? `Done — ${paced.rounds} paced rounds. Nothing was scored.`
      : `Done — ${Math.round(t.total / 60)} minute${Math.round(t.total / 60) === 1 ? "" : "s"} kept. Nothing was scored.`;
    note.hidden = false;
  }
  if (paced) {
    const orbName = host.querySelector("[data-orb] .pv-name");
    if (orbName) orbName.textContent = "Breathe normally";
  }
  document.querySelector("[data-practice-count]").textContent = String(next.practices.length);
}

function stopTimer() {
  if (tick) clearInterval(tick);
  tick = null;
  stopBreathRuntime();
  state.timer = null;
  lastStep = -1;
  setOrb(false);
  const orbIdle = orbNode();
  if (orbIdle) markStage(orbIdle, -1);
  restoreOrbName();
  stopVoice();
}

/* Called by the single-page test build when the reader leaves this room: the
   timers and the spoken steps belong to the screen that just went away, so they
   stop with it. The ambient scene is deliberately left alone — that is the
   sound a room change is supposed to keep. A normal page load never calls
   this, because the whole document is going away anyway. */
export function dispose() {
  if (releaseGuidedVisibility) releaseGuidedVisibility();
  releaseGuidedVisibility = null;
  releaseGuide();
  if (tick) clearInterval(tick);
  if (guidedTick) clearInterval(guidedTick);
  tick = null;
  guidedTick = null;
  stopBreathRuntime();
  restoreOrbName();
  guided.running = false;
  guided.paused = false;
  state.timer = null;
  lastStep = -1;
  stopVoice();
}
