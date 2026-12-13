/* The weekly outlook: a reflective communication forecast, not a prediction. */

import { SIGNS, bySign, weeklyFor, currentWeek, SIGN_COMMS } from "./library.js?v=20261212T185707";
import * as sky from "./app.js?v=20261212T185707";

const esc = sky.escapeHtml;

function store() {
  const s = sky.load();
  if (!s.sign) s.sign = null;
  return s;
}

export function mount() {
  sky.mountChrome("/explore");
  sky.mountFooter();
  const s = store();
  paintSigns(s);
  paintWeek(s);
  if (s.sign) paintReading(s.sign);
  document.querySelector("[data-reading]").hidden = !s.sign;
  document.querySelector("[data-empty]").hidden = Boolean(s.sign);
}

function paintSigns(s) {
  const host = document.querySelector("[data-signs]");
  host.innerHTML = SIGNS.map(
    (sign) => `<button class="sign-chip" type="button" data-sign="${sign.id}" aria-pressed="${s.sign === sign.id}">
      <span class="sign-glyph" aria-hidden="true">${sign.glyph}</span>
      <span class="sign-name">${sign.name}</span>
      <span class="sign-dates">${sign.dates}</span>
    </button>`
  ).join("");
  host.querySelectorAll("[data-sign]").forEach((b) =>
    b.addEventListener("click", () => {
      const next = store();
      next.sign = b.getAttribute("data-sign");
      sky.save(next);
      host.querySelectorAll("[data-sign]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      document.querySelector("[data-empty]").hidden = true;
      paintReading(next.sign);
      document.querySelector("[data-reading]").hidden = false;
      document.querySelector("[data-reading]").scrollIntoView({ behavior: "smooth", block: "start" });
    })
  );
}

function paintWeek() {
  const w = currentWeek();
  document.querySelector("[data-week-label]").textContent = w.label;
  document.querySelector("[data-week-theme]").textContent = w.module.theme;
  document.querySelector("[data-week-line]").textContent = w.module.headline;
}

function paintReading(id) {
  const sign = bySign(id);
  if (!sign) return;
  const reading = weeklyFor(id);
  const host = document.querySelector("[data-reading]");
  const week = reading.week;
  const comms = SIGN_COMMS[sign.id];

  host.innerHTML = `
    <div class="week-head">
      <div class="sign-badge" aria-hidden="true">${sign.glyph}</div>
      <div>
        <p class="eyebrow" style="margin:0">${esc(week.label)} · ${esc(week.module.theme)}</p>
        <h2 class="display h2" style="margin:0.15rem 0 0">${esc(sign.name)}</h2>
        <p class="small">${esc(sign.dates)} · ${esc(sign.element)} sign · ${sign.element === "fire" ? "act first, feel after" : sign.element === "earth" ? "steady, slow to move" : sign.element === "air" ? "think by talking" : "feel the room first"}</p>
      </div>
    </div>

    <div class="card comms-card">
      <div class="toolbar-row">
        <p class="eyebrow" style="margin:0">This week in conversation · ${esc(comms.theme)}</p>
        <span class="small">${esc(comms.tone)}</span>
      </div>
      <div class="comms-grid">
        <div><p class="eyebrow">Lean into</p><p>${esc(comms.lean)}</p></div>
        <div><p class="eyebrow">Ease off</p><p>${esc(comms.avoid)}</p></div>
        <div><p class="eyebrow">Sensitive texts and talks</p><p>${esc(comms.text)}</p></div>
      </div>
      <p class="eyebrow" style="margin-top:1.1rem">Recommended pairing</p>
      <div class="jump">
        <a href="/studio?ex=${esc(comms.pair.exercise)}">Practice · ${esc(comms.pair.practice)}</a>
        <a href="/communicate#studio">Tone shift · ${esc(comms.pair.tone)}</a>
        <a href="/signature#journey">Intention · “${esc(comms.pair.intention)}”</a>
      </div>
    </div>

    <div class="reading-grid">
      ${reading.sections
        .map(
          (section, i) => `<div class="reading-block${i === 0 ? " reading-block--lead" : ""}">
            <p class="eyebrow">${esc(section.k)}</p>
            <p>${esc(section.v)}</p>
          </div>`
        )
        .join("")}
    </div>

    <div class="companion card" style="margin-top:1.1rem">
      <p class="eyebrow">Conversation companion</p>
      <div class="companion-grid">
        <div><p class="eyebrow">Try saying this</p><p class="script-line">“${esc(week.module.trySaying)}”</p></div>
        <div><p class="eyebrow">Ask yourself</p><p>${esc(week.module.ask)}</p></div>
        <div><p class="eyebrow">A conversation worth having</p><p>${esc(week.module.conversation)}</p></div>
        <div><p class="eyebrow">This week's intention</p><p>${esc(week.module.intention)}</p></div>
      </div>
    </div>

    <div class="week-actions">
      <button class="btn btn--small" type="button" data-take>Take this into my week</button>
      <a class="btn--quiet" href="/studio?ex=${esc(week.module.practice)}">A practice for this week →</a>
      <a class="btn--quiet" href="/signature#journey">Turn it into an action →</a>
      <button class="btn--quiet" type="button" data-clear>Change my sign</button>
    </div>
    <p class="toast" data-toast hidden></p>

    <p class="small" style="margin-top:1.2rem;line-height:1.6">
      Astrology-inspired reflection, offered as a prompt for communication — not a prediction of events, not a scientific personality assessment, and not
      advice about other people's behavior. No planetary transits are claimed or invented; the weekly theme rotates on a calendar cycle and each reading is
      built from the temperament traditionally associated with the sign plus that week's theme. Take what is useful and leave the rest.
    </p>
  `;

  host.querySelector("[data-take]").addEventListener("click", () => {
    const next = store();
    next.weeklyIntent = { weekNo: week.weekNo, text: week.module.intention, sign: id, at: Date.now() };
    sky.save(next);
    const toast = host.querySelector("[data-toast]");
    toast.textContent = `Saved for this week: “${week.module.intention}” — it is waiting in Intention to action.`;
    toast.hidden = false;
  });

  host.querySelector("[data-clear]").addEventListener("click", () => {
    const next = store();
    next.sign = null;
    sky.save(next);
    document.querySelectorAll("[data-sign]").forEach((x) => x.setAttribute("aria-pressed", "false"));
    host.hidden = true;
    document.querySelector("[data-empty]").hidden = false;
    document.querySelector("[data-signs]").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
