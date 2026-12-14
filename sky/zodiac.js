/* The Communication Zodiac.

   A wheel of the twelve signs, a page for each one, and the week's
   communication reading. Every word of the readings lives in library.js: this
   module only lays it out, moves between the signs, and remembers which one
   belongs to the person using the app. No new zodiac content is written here. */

import { SIGNS, SIGN_COMMS, bySign, weeklyFor } from "./library.js?v=20261212T185707";
import * as sky from "./app.js?v=20261212T185707";

const esc = sky.escapeHtml;
/* A trailing text-presentation selector keeps the signs as drawn glyphs rather
   than the phone's colour emoji, which are wide and loud on the wheel. */
const glyph = (sign) => `${sign.glyph}\uFE0E`;
const ELEMENT_LINE = {
  fire: "act first, feel after",
  earth: "steady, slow to move",
  air: "think by talking",
  water: "feel the room first",
};

let current = null;

export function mount() {
  sky.mountChrome("/zodiac");
  sky.mountFooter();
  paintWheel();
  paintGrid();
  paintWeekLine();
  paintSelected();

  const asked = new URLSearchParams(location.search).get("sign");
  const saved = sky.load().sign;
  const first = asked && bySign(asked) ? asked : saved && bySign(saved) ? saved : null;
  if (first) {
    open(first, { scroll: false, remember: false });
  } else {
    document.querySelector("[data-reading]").hidden = true;
  }

  /* The browser's back button should step out of a sign, not out of the page. */
  window.addEventListener("popstate", () => {
    const id = new URLSearchParams(location.search).get("sign");
    if (id && bySign(id)) open(id, { scroll: false, remember: false });
    else close();
  });
}

/* ---------------- the wheel ---------------- */

function paintWheel() {
  const host = document.querySelector("[data-zw-buttons]");
  if (!host) return;
  const n = SIGNS.length;
  host.innerHTML = SIGNS.map((sign, i) => {
    const angle = (i / n) * Math.PI * 2;
    const x = 50 + 38 * Math.sin(angle);
    const y = 50 - 38 * Math.cos(angle);
    return `<a class="zw-sign" href="/zodiac?sign=${sign.id}#reading" data-wheel-sign="${sign.id}"
        style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%"
        aria-label="${esc(sign.name)}, ${esc(sign.dates)}">
        <span aria-hidden="true">${glyph(sign)}</span>
      </a>`;
  }).join("");
  host.querySelectorAll("[data-wheel-sign]").forEach((a) =>
    a.addEventListener("click", (event) => {
      event.preventDefault();
      open(a.getAttribute("data-wheel-sign"));
    })
  );
}

function paintGrid() {
  const host = document.querySelector("[data-sign-grid]");
  if (!host) return;
  host.innerHTML = SIGNS.map(
    (sign) => `<a class="sign-tile" href="/zodiac?sign=${sign.id}#reading" data-grid-sign="${sign.id}">
      <span class="sign-tile__glyph" aria-hidden="true">${glyph(sign)}</span>
      <span class="sign-tile__name">${esc(sign.name)}</span>
      <span class="sign-tile__dates">${esc(sign.dates)}</span>
      <span class="sign-tile__line">${esc(shortLine(sign))}</span>
    </a>`
  ).join("");
  host.querySelectorAll("[data-grid-sign]").forEach((a) =>
    a.addEventListener("click", (event) => {
      event.preventDefault();
      open(a.getAttribute("data-grid-sign"));
    })
  );
}

/* The tile carries one line, and it is the sign's own first sentence about its
   pace — not a new description written for the tile. */
function shortLine(sign) {
  const sentence = String(sign.pace).match(/.*?[.!?](?=\s|$)/);
  return sentence ? sentence[0] : sign.pace;
}

function paintWeekLine() {
  const line = document.querySelector("[data-week-line]");
  if (!line) return;
  const week = weeklyFor(SIGNS[0].id).week;
  line.textContent = `${week.label} · this week: ${week.module.theme}`;
}

/* ---------------- one sign ---------------- */

function open(id, { scroll = true, remember = true } = {}) {
  const sign = bySign(id);
  if (!sign) return;
  current = id;
  const host = document.querySelector("[data-reading]");
  if (!host) return;
  const comms = SIGN_COMMS[id];
  const week = weeklyFor(id).week;
  const saved = sky.load().sign === id;
  const at = SIGNS.findIndex((s) => s.id === id);
  const prev = SIGNS[(at - 1 + SIGNS.length) % SIGNS.length];
  const next = SIGNS[(at + 1) % SIGNS.length];

  host.innerHTML = `
    <div class="week-head">
      <div class="sign-badge" aria-hidden="true">${glyph(sign)}</div>
      <div>
        <p class="eyebrow" style="margin:0">The Communication Zodiac · ${esc(week.label)}</p>
        <h2 class="display h2" style="margin:0.15rem 0 0">${esc(sign.name)}</h2>
        <p class="small">${esc(sign.dates)} · ${esc(sign.element)} sign · ${esc(ELEMENT_LINE[sign.element] || "")}</p>
      </div>
    </div>

    <div class="reading-grid">
      <div class="reading-block reading-block--lead">
        <p class="eyebrow">How you move</p>
        <p>${esc(sign.pace)}</p>
      </div>
      <div class="reading-block">
        <p class="eyebrow">Your strength in a room</p>
        <p>${esc(sign.strength)}</p>
      </div>
      <div class="reading-block">
        <p class="eyebrow">The blind spot</p>
        <p>${esc(sign.blind)}</p>
      </div>
      <div class="reading-block">
        <p class="eyebrow">How you are easily misread</p>
        <p>${esc(sign.misread)}</p>
      </div>
      <div class="reading-block">
        <p class="eyebrow">How you connect</p>
        <p>${esc(sign.connection)}</p>
      </div>
    </div>

    <div class="zodiac-week">
      <div class="toolbar-row zodiac-week-head">
        <div>
          <p class="eyebrow" style="margin:0">This week in conversation</p>
          <h3 style="margin:0.25rem 0 0">${esc(comms.theme)}</h3>
        </div>
        <span class="small">${esc(comms.tone)}</span>
      </div>
      <div class="zodiac-week-body">
        <div class="comms-grid">
          <div><p class="eyebrow">Lean into</p><p>${esc(comms.lean)}</p></div>
          <div><p class="eyebrow">Ease off</p><p>${esc(comms.avoid)}</p></div>
          <div><p class="eyebrow">Sensitive texts and talks</p><p>${esc(comms.text)}</p></div>
        </div>
        <p class="eyebrow" style="margin-top:1.1rem">Pair it with</p>
        <div class="jump">
          <a href="/studio?ex=${esc(comms.pair.exercise)}">Practice · ${esc(comms.pair.practice)}</a>
          <a href="/connect/practise">Practise the sentence</a>
          <a href="/signature#journey">Intention · “${esc(comms.pair.intention)}”</a>
        </div>
      </div>
    </div>

    <div class="zodiac-actions">
      <button class="btn btn--small" type="button" data-set-sign ${saved ? "disabled" : ""}>
        ${saved ? "Your sign ✓" : "This is my sign"}
      </button>
      <a class="btn--quiet" href="/outlook">The full weekly outlook →</a>
    </div>
    <p class="toast" data-toast hidden></p>

    <nav class="zodiac-nav" aria-label="Move between signs">
      <button class="btn btn--ghost btn--small" type="button" data-go="${prev.id}">
        <span class="nav-label">← ${esc(prev.name)}</span>
        <span class="nav-sub">${glyph(prev)} ${esc(prev.dates)}</span>
      </button>
      <button class="btn btn--ghost btn--small nav-next" type="button" data-go="${next.id}">
        <span class="nav-label">${esc(next.name)} →</span>
        <span class="nav-sub">${glyph(next)} ${esc(next.dates)}</span>
      </button>
    </nav>

    <p class="small zodiac-note">
      The Communication Zodiac is astrology-inspired reflection, written to help you notice how you talk. It is not a prediction, not a scientific
      personality assessment, and not advice about anyone else's behaviour.
    </p>
  `;

  host.hidden = false;
  host.querySelectorAll("[data-go]").forEach((b) =>
    b.addEventListener("click", () => open(b.getAttribute("data-go")))
  );
  const setBtn = host.querySelector("[data-set-sign]");
  if (setBtn && !saved) {
    setBtn.addEventListener("click", () => {
      const state = sky.load();
      state.sign = id;
      sky.save(state);
      setBtn.disabled = true;
      setBtn.textContent = "Your sign ✓";
      const toast = host.querySelector("[data-toast]");
      toast.hidden = false;
      toast.textContent = `${sign.name} is your sign. The weekly outlook and Home will use it.`;
      paintSelected();
    });
  }

  document.querySelectorAll("[data-wheel-sign]").forEach((a) =>
    a.setAttribute("aria-current", String(a.getAttribute("data-wheel-sign") === id))
  );
  document.querySelectorAll("[data-grid-sign]").forEach((a) =>
    a.setAttribute("aria-current", String(a.getAttribute("data-grid-sign") === id))
  );
  paintCore(sign);
  if (remember && history.pushState) {
    /* Keep the wheel as a real history entry: Back should close a selected
       sign (or return to the previous sign), not leave the Zodiac page. */
    history.pushState(null, "", `/zodiac?sign=${id}#reading`);
  }
  if (scroll) {
    const top = host.getBoundingClientRect().top + window.scrollY - 16;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

function close() {
  current = null;
  const host = document.querySelector("[data-reading]");
  if (host) {
    host.hidden = true;
    host.innerHTML = "";
  }
  document.querySelectorAll("[data-wheel-sign]").forEach((a) => a.setAttribute("aria-current", "false"));
  document.querySelectorAll("[data-grid-sign]").forEach((a) => a.setAttribute("aria-current", "false"));
  paintCore(null);
}

/* The middle of the wheel names what is chosen, and returns to the whole wheel
   when nothing is. */
function paintCore(sign) {
  const glyphEl = document.querySelector("[data-zw-glyph]");
  const name = document.querySelector("[data-zw-name]");
  const sub = document.querySelector("[data-zw-sub]");
  if (!glyphEl || !name) return;
  if (sign) {
    glyphEl.textContent = glyph(sign);
    name.textContent = sign.name;
    if (sub) sub.textContent = sign.dates;
  } else {
    glyphEl.textContent = "✦";
    name.textContent = "The Communication Zodiac";
    if (sub) sub.textContent = "Twelve signs · twelve ways of saying it";
  }
}

function paintSelected() {
  const saved = sky.load().sign;
  document.querySelectorAll("[data-wheel-sign]").forEach((a) =>
    a.setAttribute("data-mine", String(a.getAttribute("data-wheel-sign") === saved))
  );
  document.querySelectorAll("[data-grid-sign]").forEach((a) =>
    a.setAttribute("data-mine", String(a.getAttribute("data-grid-sign") === saved))
  );
  const line = document.querySelector("[data-mine-line]");
  const sign = saved ? bySign(saved) : null;
  if (line) {
    line.hidden = !sign;
    if (sign) {
      line.innerHTML = `Your sign: <b>${esc(sign.name)}</b> ${glyph(sign)} — <a href="/outlook">this week in conversation →</a>`;
    }
  }
}

export function startAtSign() {
  /* Used when the page is opened with ?sign= after a full load. */
  const id = new URLSearchParams(location.search).get("sign");
  if (id && bySign(id) && current !== id) open(id, { scroll: false, remember: false });
}
