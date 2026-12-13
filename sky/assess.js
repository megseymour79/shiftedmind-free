/* Reflective assessments: real scoring, real explanations, no diagnosis. */

import { ASSESSMENTS, ASSESSMENT_NOTE, byAssessment } from "./content.js?v=20261212T185707";
import * as sky from "./app.js?v=20261212T185707";

const esc = sky.escapeHtml;

function store() {
  const s = sky.load();
  if (!s.results || typeof s.results !== "object") s.results = {};
  if (!s.assessmentHistory || typeof s.assessmentHistory !== "object") s.assessmentHistory = {};
  return s;
}

/* Every take is kept, not just the last one. A retake is a new line in a
   short history, so you can see movement rather than only where you are now. */
function historyFor(s, id) {
  if (!Array.isArray(s.assessmentHistory[id])) s.assessmentHistory[id] = [];
  return s.assessmentHistory[id];
}

const shortDate = (ts) => new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" });

const answers = {};
let current = null;
let index = 0;

function idFromUrl() {
  const parts = location.pathname.split("/").filter(Boolean);
  if (parts[0] === "assessments" && parts[1]) return parts[1];
  return new URLSearchParams(location.search).get("a") || "";
}

export function mount() {
  sky.mountChrome("/explore");
  sky.mountFooter();
  const id = idFromUrl();
  const assessment = id ? byAssessment(id) : null;
  if (id && !assessment) {
    document.querySelector("[data-host]").innerHTML = `<div class="card"><p class="eyebrow">Not found</p><h2>That one isn't here</h2><p>It may have moved. The full set is on <a href="/assessments" style="color:var(--amber)">the assessments page</a>.</p></div>`;
    return;
  }
  if (assessment) run(assessment);
  else library();

  window.addEventListener("popstate", () => {
    const next = idFromUrl();
    if (!next) library();
    else if (byAssessment(next)) run(byAssessment(next));
  });
}

/* Nine equal doors asked the reader to work out which one was theirs. The four
   clusters below are the questions people actually arrive with; every address
   and every assessment is unchanged. */
const GROUPS = [
  ["How I communicate", ["communication-style", "tone-profile", "bandwidth-style"]],
  ["How I react", ["reactivity", "loop-trigger"]],
  ["How I hold a line", ["boundaries", "values"]],
  ["How I come back", ["repair", "self-compassion"]],
];

function library() {
  current = null;
  const s = store();
  const host = document.querySelector("[data-host]");
  const ordered = GROUPS.map(([title, ids]) => [title, ids.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean)]);
  /* Anything added later that is not in a cluster still appears, rather than
     silently disappearing from the only page that lists the whole set. */
  const grouped = new Set(GROUPS.flatMap(([, ids]) => ids));
  const rest = ASSESSMENTS.filter((a) => !grouped.has(a.id));
  if (rest.length) ordered.push(["Also here", rest]);

  const card = (a) => {
    const hist = historyFor(s, a.id);
    const done = hist.length ? hist[hist.length - 1] : s.results[a.id];
    const previous = hist.length > 1 ? hist[hist.length - 2] : null;
    const delta = previous && done ? done.pct - previous.pct : 0;
    return `<article class="card assess-card">
      <p class="eyebrow" style="margin:0">${esc(a.kicker)} · ${a.minutes} min</p>
      <h3><a href="/assessments/?a=${a.id}">${esc(a.title)}</a></h3>
      <p>${esc(a.intro.split(". ")[0])}.</p>
      <p class="ex-meta">${done ? "Last time: " + esc(done.title) + " · " + done.pct : "Not taken yet"}</p>
      ${hist.length > 1 ? `<p class="small trend-line">${hist.length} takes · ${delta === 0 ? "no change since " + shortDate(previous.at) : (delta > 0 ? "+" : "−") + Math.abs(delta) + " since " + shortDate(previous.at)}</p>` : ""}
      <a class="btn btn--small" href="/assessments/?a=${a.id}">${done ? "Take it again" : "Begin"}</a>
    </article>`;
  };

  host.innerHTML = `
    ${ordered
      .map(
        ([title, items]) => `<section class="assess-group">
          <h2 class="assess-group__title">${esc(title)}</h2>
          <div class="lib-grid">${items.map(card).join("")}</div>
        </section>`
      )
      .join("")}
    <section class="card" style="margin-top:1.4rem">
      <p class="eyebrow">Before you start</p>
      <p style="margin-top:0.4rem">${esc(ASSESSMENT_NOTE)}</p>
      <p class="small" style="margin-top:0.7rem">Answer for the last month, not your best week. The useful result is the one that makes you pause, not the one that flatters you.</p>
    </section>
    <p class="note" style="margin-top:1rem">Looking for the archetype quiz instead? <a href="/quiz" style="color:var(--amber)">The four skies →</a></p>
  `;
}

function run(a) {
  current = a;
  index = 0;
  Object.keys(answers).forEach((k) => delete answers[k]);
  paintQuestion();
}

function paintQuestion() {
  const a = current;
  const q = a.questions[index];
  const host = document.querySelector("[data-host]");
  const pct = Math.round((index / a.questions.length) * 100);
  const picked = answers[index];

  host.innerHTML = `
    <div class="quiz-head">
      <p class="eyebrow" style="margin:0">${esc(a.kicker)}</p>
      <span class="small">${index + 1} of ${a.questions.length}</span>
    </div>
    <div class="steps" aria-hidden="true">${a.questions.map((_, i) => `<span data-done="${i <= index}"></span>`).join("")}</div>
    <h2 style="margin-top:1.1rem">${esc(q.t)}</h2>
    <div class="answers" role="group" aria-label="Answers">
      ${q.opts
        .map(
          (o, i) => `<button class="answer" type="button" data-opt="${i}" aria-pressed="${picked === i}">
            <span>${esc(o.t)}</span><span class="arrow" aria-hidden="true">${picked === i ? "●" : "→"}</span>
          </button>`
        )
        .join("")}
    </div>
    <div class="quiz-foot">
      <button class="btn--quiet" type="button" data-back ${index === 0 ? "disabled" : ""}>← Back</button>
      <span class="small">${a.questions.length} questions · ${a.type === "quad" ? "two dimensions" : "scored 0–100, not a grade"}</span>
    </div>
    <p class="small" style="margin-top:0.8rem">${esc(ASSESSMENT_NOTE)}</p>
    <div style="height:4px"></div>
  `;

  host.querySelectorAll("[data-opt]").forEach((b) =>
    b.addEventListener("click", () => {
      answers[index] = Number(b.getAttribute("data-opt"));
      if (index === a.questions.length - 1) finish();
      else {
        index += 1;
        paintQuestion();
      }
    })
  );
  host.querySelector("[data-back]").addEventListener("click", () => {
    if (index > 0) {
      index -= 1;
      paintQuestion();
    }
  });
}

function score(a) {
  if (a.type === "pick") {
    const keys = Object.keys(a.profiles);
    const tally = {};
    keys.forEach((k) => (tally[k] = 0));
    a.questions.forEach((q, i) => {
      const opt = q.opts[answers[i]] || q.opts[0];
      tally[opt.tag] = (tally[opt.tag] || 0) + 1;
    });
    /* Highest count wins; a tie goes to the earlier profile, so the result is
       stable rather than random. */
    const top = keys.slice().sort((x, y) => tally[y] - tally[x] || keys.indexOf(x) - keys.indexOf(y))[0];
    return {
      type: "pick",
      profile: a.profiles[top],
      key: top,
      pct: Math.round((tally[top] / a.questions.length) * 100),
      tally,
    };
  }

  const total = a.questions.reduce((sum, q, i) => sum + (q.opts[answers[i]] || q.opts[0]).v, 0);
  if (a.type === "quad") {
    const d = a.questions.reduce((sum, q, i) => sum + (q.opts[answers[i]] || q.opts[0]).d, 0);
    const w = a.questions.reduce((sum, q, i) => sum + (q.opts[answers[i]] || q.opts[0]).w, 0);
    const dp = Math.round((d / (a.questions.length * 3)) * 100);
    const wp = Math.round((w / (a.questions.length * 3)) * 100);
    const key = (dp >= 50 ? "high" : "low") + "-" + (wp >= 50 ? "high" : "low");
    return { type: "quad", profile: a.profiles[key], key, dims: [dp, wp] };
  }
  const pct = Math.round((total / (a.questions.length * 3)) * 100);
  const band = a.bands.find((b) => pct <= b.upTo) || a.bands[a.bands.length - 1];
  return { type: "scale", band, pct };
}

function finish() {
  const a = current;
  const result = score(a);
  const s = store();
  const entry = {
    at: Date.now(),
    title: result.type === "scale" ? result.band.title : result.profile.title,
    pct: result.type === "quad" ? Math.round((result.dims[0] + result.dims[1]) / 2) : result.pct,
    key: result.type === "quad" || result.type === "pick" ? result.key : null,
    dims: result.type === "quad" ? result.dims.slice() : null,
  };
  const hist = historyFor(s, a.id);
  hist.push(entry);
  /* A short history, not a lifelong record: the last twelve takes. */
  if (hist.length > 12) hist.splice(0, hist.length - 12);
  s.results[a.id] = { at: entry.at, title: entry.title, pct: entry.pct };
  sky.save(s);

  const previous = hist.length > 1 ? hist[hist.length - 2] : null;
  const delta = previous ? entry.pct - previous.pct : null;
  const historyHtml = hist.length > 1
    ? `<div class="panel-note" style="margin-top:1.1rem">
        <div class="toolbar-row"><p class="eyebrow" style="margin:0">Across your takes</p><span class="small">${hist.length} so far · newest first</span></div>
        <div class="take-list">
          ${hist
            .slice()
            .reverse()
            .map((h) => `<div class="take"><span class="take-date">${shortDate(h.at)}</span><span class="take-name">${esc(h.title)}</span><span class="take-pct">${h.pct}</span></div>`)
            .join("")}
        </div>
        <p class="small" style="margin-top:0.6rem">${delta === 0 ? "Unchanged since last time — that is information too." : delta > 0 ? `${delta} higher than last time (${shortDate(previous.at)}).` : `${Math.abs(delta)} lower than last time (${shortDate(previous.at)}). Scores move; that is not a verdict on you.`} A retake adds a line here instead of overwriting the old one.</p>
      </div>`
    : "";

  const view = result.type === "scale" ? result.band : result.profile;
  const subtitle =
    result.type === "quad"
      ? `${a.dims.x} ${result.dims[0]} · ${a.dims.y} ${result.dims[1]}`
      : result.type === "pick"
        ? `${result.pct}% of your answers pointed this way`
        : `${result.pct} out of 100 on this reflection`;

  let barsHtml;
  if (result.type === "quad") {
    barsHtml = `<div class="bars" style="margin-top:1rem">
      <div class="bar-row"><span class="name">${a.dims.x}</span><span class="track"><span class="fill" style="width:${result.dims[0]}%"></span></span><span class="v">${result.dims[0]}</span></div>
      <div class="bar-row"><span class="name">${a.dims.y}</span><span class="track"><span class="fill" style="width:${result.dims[1]}%"></span></span><span class="v">${result.dims[1]}</span></div>
    </div>`;
  } else if (result.type === "pick") {
    const keys = Object.keys(a.profiles);
    barsHtml = `<div class="bars" style="margin-top:1rem">${keys
      .map(
        (k) => `<div class="bar-row"><span class="name">${esc(a.profiles[k].title)}</span><span class="track"><span class="fill" style="width:${Math.round((result.tally[k] / a.questions.length) * 100)}%"></span></span><span class="v">${result.tally[k]}</span></div>`
      )
      .join("")}</div>`;
  } else {
    barsHtml = `<div class="bars" style="margin-top:1rem"><div class="bar-row"><span class="name">This reflection</span><span class="track"><span class="fill" style="width:${result.pct}%"></span></span><span class="v">${result.pct}</span></div></div>`;
  }

  const host = document.querySelector("[data-host]");
  host.innerHTML = `
    <div class="card outcome">
      <p class="eyebrow">Your reflection</p>
      <div class="outcome-head">
        <span class="outcome-glyph" aria-hidden="true">${result.type === "scale" ? "◐" : "✧"}</span>
        <div>
          <h2 class="outcome-name">${esc(view.title)}</h2>
          <p class="small">${subtitle}</p>
        </div>
      </div>
      <p class="outcome-body">${esc(view.body)}</p>

      ${barsHtml}

      ${historyHtml}

      <div class="split" style="margin-top:1.2rem">
        <div>
          <p class="eyebrow">What this seems to hold</p>
          <ul class="list">${view.strengths.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
        <div>
          <p class="eyebrow">Where the growth is</p>
          <ul class="list">${view.growth.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="panel-note">
        <p class="eyebrow">Take this somewhere</p>
        <p>${esc(view.prompt)}</p>
      </div>

      <div class="fit-list">
        ${view.practices.map((p) => `<a class="fit" href="${p.href}"><span>${esc(p.label)}</span><span class="fit-go">Open →</span></a>`).join("")}
      </div>

      <div class="outcome-actions">
        <a class="btn btn--small btn--ghost" href="/signature#unsent">Write it down privately</a>
        <button class="btn--quiet" type="button" data-retake>Take it again</button>
        <a class="btn--quiet" href="/assessments">All assessments</a>
      </div>

      <p class="small" style="margin-top:1rem">${esc(ASSESSMENT_NOTE)}</p>
    </div>
  `;
  host.querySelector("[data-retake]").addEventListener("click", () => run(a));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
