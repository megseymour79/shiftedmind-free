/* The art of communication: what to say, how it lands, and why. */

import { UNDERSTAND, CONVERSATIONS, STUDIO_INTENTS, PHRASES } from "./library.js?v=20261212T185707";
import { analyze, variants, MODES } from "./tone.js?v=20261212T185707";
import * as sky from "./app.js?v=20261212T185707";

const esc = sky.escapeHtml;
let mode = "softer";

export function mount(active = "/connect") {
  /* The same material is now split across four rooms, so each page mounts only
     the pieces it holds. Every renderer is a no-op when its host is missing. */
  sky.mountChrome(active);
  sky.mountFooter();
  renderUnderstand();
  renderConversations();
  renderStudio();
  renderSwaps();
  mountRewrite();
}

function renderUnderstand() {
  const host = document.querySelector("[data-understand]");
  if (!host) return;
  host.innerHTML = UNDERSTAND.map(
    (t) => `<details class="topic">
      <summary><span>${esc(t.title)}</span><span class="topic-plus" aria-hidden="true">+</span></summary>
      <div class="topic-body">
        <p>${esc(t.idea)}</p>
        <p class="try-line"><b>Try this.</b> ${esc(t.tryThis)}</p>
        <p class="watch-line"><b>Watch for.</b> ${esc(t.watch)}</p>
      </div>
    </details>`
  ).join("");
}

function renderConversations() {
  const host = document.querySelector("[data-conversations]");
  if (!host) return;
  host.innerHTML = CONVERSATIONS.map(
    (c) => `<details class="topic topic--script">
      <summary><span>${esc(c.title)}</span><span class="topic-plus" aria-hidden="true">+</span></summary>
      <div class="topic-body">
        <p class="scene-line">${esc(c.scene)}</p>
        <p class="eyebrow" style="margin-top:0.9rem">A way in</p>
        <p class="script-line">“${esc(c.opening)}”</p>
        <div class="avoid-better">
          <div class="avoid"><span class="eyebrow">Usually backfires</span><p>${esc(c.avoid)}</p></div>
          <div class="better"><span class="eyebrow">Why this works</span><p>${esc(c.better)}</p></div>
        </div>
        <p class="after-line"><b>Afterwards.</b> ${esc(c.followUp)}</p>
      </div>
    </details>`
  ).join("");
}

function renderStudio() {
  const host = document.querySelector("[data-studio]");
  if (!host) return;
  /* Eight scenarios, each with five routes, made the page enormous. Each one is
     its own row, all closed: on a phone the room opens on the eight situations
     rather than on a worked example that pushes the rest of the page away. */
  host.innerHTML = STUDIO_INTENTS.map(
    (intent, i) => `<details class="chapter chapter--plain">
      <summary><span class="chapter-label">“${esc(intent.intention)}”</span><span class="chapter-cue" aria-hidden="true">${intent.tones.length} routes</span></summary>
      <article class="card intent">
      <p class="eyebrow">The intention</p>
      <h3>“${esc(intent.intention)}”</h3>
      <div class="tone-options">
        ${intent.tones
          .map(
            (t) => `<div class="tone-option" data-tone="${t.key}">
              <div class="tone-option-head">
                <span class="tone-badge">${esc(t.label)}</span>
                <button class="copy" type="button" data-copy="${esc(t.line)}">Copy</button>
              </div>
              <p class="tone-line">“${esc(t.line)}”</p>
              <p class="tone-note">${esc(t.note)}</p>
            </div>`
          )
          .join("")}
      </div>
      </article>
    </details>`
  ).join("");

  host.querySelectorAll("[data-copy]").forEach((b) =>
    b.addEventListener("click", async () => {
      const text = b.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = "Copied";
        setTimeout(() => (b.textContent = "Copy"), 1600);
      } catch {
        b.textContent = "Select it";
      }
    })
  );
}

function renderSwaps() {
  const host = document.querySelector("[data-swaps]");
  if (!host) return;
  host.innerHTML = PHRASES.map(
    (p) => `<div class="swap">
      <p class="swap-old">“${esc(p.instead)}”</p>
      <p class="swap-new">“${esc(p.tryThis)}”</p>
      <p class="swap-why">${esc(p.why)}</p>
    </div>`
  ).join("");
}

function mountRewrite() {
  const input = document.querySelector("[data-msg]");
  const modes = document.querySelector("[data-modes]");
  const out = document.querySelector("[data-rewrites]");
  const read = document.querySelector("[data-read]");
  const meters = document.querySelector("[data-meters]");
  const flags = document.querySelector("[data-flags]");
  if (!input || !modes || !out) return;

  /* Every shape from tone.js, with the sentence that says what it does. The
     old row of one-word chips made "direct" and "softer" look like a volume
     knob, and nobody could tell that one of these keeps a refusal intact. */
  modes.innerHTML = MODES.map(
    (m) => `<button class="mode" type="button" data-mode="${m.key}" aria-pressed="${m.key === mode}">
      <b>${esc(m.label)}</b><span>${esc(m.note)}</span>
    </button>`
  ).join("");

  const modeLabel = document.querySelector("[data-mode-label]");
  const paintModeLabel = () => {
    const found = MODES.find((m) => m.key === mode);
    if (modeLabel) modeLabel.textContent = found ? found.label : "";
  };
  paintModeLabel();

  const showRead = () => {
    const text = input.value.trim();
    if (!text) {
      read.innerHTML = "";
      meters.innerHTML = "";
      flags.innerHTML = "";
      out.innerHTML = "";
      return;
    }
    const a = analyze(text);
    read.innerHTML = `<p class="reading">${esc(a.primary)}</p><p class="tone-detail">${esc(a.detail)}</p>`;
    meters.innerHTML = a.meters
      .map(
        (m) => `<div class="meter" data-tone="${m.key}"><span class="k">${m.label}</span><span class="track"><span class="fill" style="width:${m.value}%"></span></span><span class="v">${m.value}</span></div>`
      )
      .join("");
    flags.innerHTML = a.flags.length
      ? a.flags.map((f) => `<p class="flag" data-kind="${f.kind}"><b>${esc(f.match)}</b> — ${esc(f.tip)}</p>`).join("")
      : `<p class="flag"><b>Nothing shouting.</b> The wording itself is not the problem — check the timing and the medium.</p>`;
    out.innerHTML = variants(text, mode)
      .map(
        (v, i) => `<li class="variant">
          <p>${esc(v)}</p>
          <button class="copy" type="button" data-copy="${esc(v)}" aria-label="Copy version ${i + 1}">Copy</button>
        </li>`
      )
      .join("");
    out.querySelectorAll("[data-copy]").forEach((b) =>
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(b.getAttribute("data-copy"));
          b.textContent = "Copied";
          setTimeout(() => (b.textContent = "Copy"), 1600);
        } catch {
          b.textContent = "Select";
        }
      })
    );
  };

  modes.querySelectorAll("[data-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.getAttribute("data-mode");
      modes.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      paintModeLabel();
      showRead();
    })
  );
  input.addEventListener("input", showRead);
  document.querySelector("[data-sample]").addEventListener("click", () => {
    input.value = "I've asked you three times already. You need to just DO IT and stop wasting everyone's time, obviously!!";
    showRead();
    input.focus();
  });
}
