/* Small global chrome: a quiet mode switcher and two corner controls.

   The switcher exists so the three-step reset is one tap away from anywhere
   without adding a fourth item to the main navigation. Motion and storage are
   persistent because both are preferences about the whole app, not a room:
   reduced motion should survive navigation, and the journal is where the local
   copy lives and leaves. */

import { KEY } from "./app.js?v=20261212T185707";

const MKEY = "shiftedmind.motion";

/* Replaced with the day and time this copy of the app was built (see
   prepare.sh), so a phone can say which version it is actually running — two
   builds on one day used to look identical. The time is UTC, the clock the
   build runs on. A build made without the stamp leaves this as "dev". */
const BUILD = "12 December 2026 at 18:57 UTC";

function stored() {
  try {
    return localStorage.getItem(MKEY);
  } catch {
    return null;
  }
}

/* ---------------- the one-time motion note ----------------

   The streaks are the default for everyone, whatever the phone asks for,
   because inheriting an operating-system setting silently made the app look
   broken for anyone who had never touched it. That trade only feels fair if
   turning it off is offered in plain sight, on the page they are already on,
   rather than buried behind a gear icon. So the first time the app opens with
   motion on, one quiet line says what is moving and offers to calm it. It
   never appears again, whichever answer is given. */

const HKEY = "shiftedmind.motionHint";

/* One switch, several places that show it: the note here and the chip inside
   Settings. Whichever one is used, both have to say the same thing. */
function syncMotionChips() {
  const reduced = motionValue() === "reduced";
  document.querySelectorAll("[data-motion]").forEach((el) => {
    el.setAttribute("aria-pressed", String(reduced));
  });
  document.querySelectorAll("[data-motion-label]").forEach((el) => {
    el.textContent = reduced ? "On" : "Off";
  });
}

/* The note waits until there is a sky to move through. Firing it over the
   first-visit form asked people to decide about motion before they had typed
   a name, and the streaks it describes were still a page away. */
function hasSky() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const state = JSON.parse(raw);
    return Boolean(state && state.profile && state.profile.name);
  } catch {
    return false;
  }
}

function mountMotionHint() {
  if (motionValue() === "reduced") return;
  if (!hasSky()) return;
  try {
    if (localStorage.getItem(HKEY)) return;
    localStorage.setItem(HKEY, "shown");
  } catch {
    return;
  }
  const note = document.createElement("div");
  note.className = "motion-hint";
  note.setAttribute("role", "status");
  note.innerHTML = `
    <p>Motion is on — the dive between pages, the sparkles, the drifting sky. If that's too much for you, it can all go quiet.</p>
    <div class="motion-hint__row">
      <button class="btn btn--small btn--ghost" type="button" data-hint-calm>Calm it down</button>
      <button class="motion-hint__close" type="button" data-hint-close aria-label="Keep motion on and close this note">Keep it on</button>
    </div>`;
  document.body.appendChild(note);
  let goodbye = 0;
  const close = () => {
    clearTimeout(goodbye);
    note.remove();
  };
  note.querySelector("[data-hint-calm]").addEventListener("click", () => {
    toggleMotion();
    applyMotion(motionValue());
    syncMotionChips();
    close();
  });
  note.querySelector("[data-hint-close]").addEventListener("click", close);
  requestAnimationFrame(() => note.classList.add("is-in"));

  /* It floats over the page, so it must never outstay its welcome: gone after
     twelve seconds, and gone on the first press anywhere (the press still
     reaches whatever was underneath). */
  goodbye = setTimeout(close, 12000);
  window.addEventListener(
    "pointerdown",
    () => close(),
    { once: true, capture: true }
  );
}

/* Respect the device's accessibility preference unless the person has
   explicitly chosen a setting inside ShiftedMind. An explicit app choice wins:
   "full" remains full, and "reduced" remains reduced across every room. */
export function motionValue() {
  const preference = stored();
  if (preference === "reduced") return "reduced";
  if (preference === "full") return "full";
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduced" : "full";
  } catch {
    return "full";
  }
}

export function applyMotion(value) {
  document.documentElement.dataset.motion = value;
}

export function toggleMotion() {
  const next = motionValue() === "reduced" ? "full" : "reduced";
  try {
    localStorage.setItem(MKEY, next);
  } catch {
    /* preference is not worth breaking a page over */
  }
  applyMotion(next);
  return next;
}

/* ---------------- tap stars ----------------

   A small reward for the physical act of tapping: a few stars leave the
   fingertip and fade. It is decoration, not feedback — the button still does
   its own job — so it stays off when motion is reduced, and it never blocks a
   subsequent tap. */

const STAR_GLYPHS = ["✦", "✧", "✦"];
const STAR_COLORS = ["var(--glow)", "var(--accent)", "#fff3dd"];
let starsLive = 0;
let starsMounted = false;

/* Three sizes of gesture, so the burst says something about what was tapped:
   a main action opens wider than a small chip. Soft targets get few, small,
   short-lived stars because a filter chip should feel brushed, not celebrated. */
const BURSTS = {
  primary: { touch: 16, mouse: 11, size: [18, 16], spread: [62, 92], rise: 30, life: [2150, 1300], stagger: 22, opacity: 1 },
  mid: { touch: 11, mouse: 8, size: [14, 12], spread: [42, 60], rise: 19, life: [1750, 950], stagger: 20, opacity: 0.95 },
  soft: { touch: 7, mouse: 4, size: [10, 9], spread: [27, 41], rise: 12, life: [1350, 750], stagger: 18, opacity: 0.9 },
};

function burstKind(target) {
  if (target.matches(".chip, .ui-tool, .btn--quiet, .btn--ghost, .tag")) return "soft";
  if (target.matches(".answer, .btn--small")) return "mid";
  return "primary";
}

/* Fast tapping is the normal case on a phone: answers come one after another.
   Rather than stacking full bursts until the screen is full of stars, recent
   taps borrow from one shared budget, so the second and third tap still answer
   instantly but bloom a little less. The budget refills after a pause. */
const recentTaps = [];
function tapBudget(now, target) {
  while (recentTaps.length && now - recentTaps[0].at > 700) recentTaps.shift();
  const previous = recentTaps[recentTaps.length - 1];
  const sameSpot = previous && previous.target === target && now - previous.at < 160;
  recentTaps.push({ at: now, target });
  const crowd = 1 - Math.min(0.42, (recentTaps.length - 1) * 0.15);
  return crowd * (sameSpot ? 0.6 : 1);
}

function starLayer() {
  let layer = document.querySelector(".tap-stars");
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "tap-stars";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }
  return layer;
}

function starBurst(x, y, target, pointerType) {
  /* Reduce motion used to switch the sparkle off entirely, which reads as a
     dead tap. It now keeps a still, three-star glow that fades where the
     finger landed — no travel, no drift. */
  const calm = motionValue() === "reduced";
  const kind = burstKind(target);
  const preset = BURSTS[kind];
  const budget = tapBudget(performance.now(), target);
  const base = pointerType === "touch" ? preset.touch : preset.mouse;
  /* Reduced motion keeps the reward and drops the travel: a handful of larger,
     still stars that glow where the finger landed. Three faint ones read as a
     dead tap, which is worse than no promise of motion at all. */
  const count = calm ? Math.min(8, Math.max(5, Math.round(base * 0.6))) : Math.max(2, Math.round(base * budget));
  const strength = Math.min(1, 0.55 + budget * 0.45);
  const layer = starLayer();

  /* A long roll of taps can't be allowed to pile up indefinitely; the oldest
     stars leave early instead of the newest burst being refused. */
  while (starsLive + count > 44 && layer.firstElementChild) {
    const oldest = layer.firstElementChild;
    oldest.dataset.spent = "1";
    oldest.getAnimations().forEach((a) => a.cancel());
    oldest.remove();
    starsLive--;
  }

  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    star.className = "tap-star";
    star.textContent = STAR_GLYPHS[i % STAR_GLYPHS.length];
    star.style.left = `${x + (Math.random() - 0.5) * 8}px`;
    star.style.top = `${y + (Math.random() - 0.5) * 8}px`;
    star.style.fontSize = `${preset.size[0] + Math.random() * preset.size[1]}px`;
    star.style.color = STAR_COLORS[i % STAR_COLORS.length];
    layer.appendChild(star);
    starsLive++;

    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.7;
    const distance = (preset.spread[0] + Math.random() * preset.spread[1]) * strength;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - preset.rise;
    const spin = Math.round((-34 + Math.random() * 68) * strength);
    const peak = preset.opacity * (0.8 + budget * 0.2);

    if (calm) {
      /* Small ring around the fingertip rather than a cluster under it: on a
         phone the thumb covers the point you pressed, so stars centred there
         are invisible. They stay still and simply glow, then let go. */
      const ringAngle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const ring = 9 + Math.random() * 13;
      star.style.left = `${x + Math.cos(ringAngle) * ring}px`;
      star.style.top = `${y + Math.sin(ringAngle) * ring}px`;
      star.style.fontSize = `${(preset.size[0] + Math.random() * preset.size[1]) * 1.75}px`;
      const still = star.animate(
        [
          { transform: "translate(-50%, -50%) scale(.55)", opacity: 0 },
          { transform: "translate(-50%, -50%) scale(1.06)", opacity: peak, offset: 0.14 },
          { transform: "translate(-50%, -50%) scale(1)", opacity: peak, offset: 0.6 },
          { transform: "translate(-50%, -50%) scale(.94)", opacity: 0 },
        ],
        { duration: 1750, delay: i * 55, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }
      );
      still.onfinish = () => {
        if (star.dataset.spent) return;
        star.dataset.spent = "1";
        star.remove();
        starsLive--;
        if (!layer.childElementCount) layer.remove();
      };
      continue;
    }

    const anim = star.animate(
      [
        { transform: "translate(-50%, -50%) scale(.35) rotate(0deg)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.62}px), calc(-50% + ${dy * 0.62}px)) scale(${1.02 + (kind === "primary" ? 0.12 : 0)}) rotate(${spin * 0.4}deg)`, opacity: peak, offset: 0.3 },
        { transform: `translate(calc(-50% + ${dx * 0.96}px), calc(-50% + ${dy * 0.96 - preset.rise * 0.85}px)) scale(${1.04 + (kind === "primary" ? 0.12 : 0)}) rotate(${spin * 0.85}deg)`, opacity: peak, offset: 0.9 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy - preset.rise}px)) scale(.6) rotate(${spin}deg)`, opacity: 0 },
      ],
      {
        duration: preset.life[0] + Math.random() * preset.life[1],
        delay: i * preset.stagger,
        easing: "cubic-bezier(.16,.7,.2,1)",
        fill: "forwards",
      }
    );
    anim.onfinish = () => {
      if (star.dataset.spent) return;
      star.dataset.spent = "1";
      star.remove();
      starsLive--;
      if (!layer.childElementCount) layer.remove();
    };
  }
}

export function mountTapStars() {
  if (starsMounted) return;
  starsMounted = true;

  /* The stars are the whole response to a tap. There is no click or beep
     layered on top: a phone that chirps at every answer gets tiring fast, and
     the burst already says the tap landed. */
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const target = event.target instanceof Element ? event.target.closest("button, [role='button'], a.btn, a.chip, a.ui-tool, .chip") : null;
      if (!target || target.disabled || target.getAttribute("aria-disabled") === "true") return;
      starBurst(event.clientX, event.clientY, target, event.pointerType);
    },
    { passive: true }
  );
}

/* ---------------- the dive ----------------

   "Dive deeper" used to be a plain link. Now it opens the sky: stars stretch
   into streaks, the middle of the screen darkens into a well, and the page
   arrives on the other side. It is decoration around a normal navigation —
   reduced motion goes straight there, and so does a second tap. */

/* The single-page test build hands internal navigation to its own router, so a
   dive ends by changing the room instead of loading a page. Every other build
   leaves this unset and behaves exactly as before. */
let navigate = null;
export function useNavigator(fn) {
  navigate = fn;
}

function leave(target) {
  if (navigate && navigate(target)) return;
  location.href = target;
}

export function diveTo(target, origin) {
  /* A dive already in flight means the second tap just wants to get on with
     it, whatever the motion preference. */
  if (document.querySelector(".dive")) {
    leave(target);
    return;
  }
  const calm = motionValue() === "reduced";
  const overlay = document.createElement("div");
  overlay.className = "dive";
  overlay.setAttribute("aria-hidden", "true");
  /* The well opens where the card you pressed sits, not the middle of the
     screen, so the room feels like it was inside the thing you tapped. */
  if (origin && Number.isFinite(origin.x) && Number.isFinite(origin.y)) {
    overlay.style.setProperty("--from-x", `${Math.round(origin.x)}px`);
    overlay.style.setProperty("--from-y", `${Math.round(origin.y)}px`);
  }
  /* Reduced motion keeps the arrival and drops the flight: the screen settles
     gently to dark, then the next page fades up out of it. A third of a second
     was too quick to read as a transition — it looked like a blink — so this
     takes about two thirds of a second, still with no travel. */
  if (calm) {
    overlay.classList.add("dive--calm");
    document.body.appendChild(overlay);
    document.documentElement.classList.add("diving");
    /* The fade is driven with the animation API rather than a CSS transition:
       reduced-motion stylesheets switch transitions off with !important, which
       would turn this into a hard cut to black.

       Two thirds of a second of gentle darkening read as nothing on a phone, so
       the quiet arrival now commits: the screen goes properly dark, holds for a
       beat, and the next page comes up out of it. No travel, nothing to make
       anyone dizzy — but unmistakably a transition. */
    overlay.animate(
      [
        { opacity: 0 },
        { opacity: 0.82, offset: 0.45 },
        { opacity: 1 },
      ],
      { duration: 700, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" }
    );
    setTimeout(() => leave(target), 740);
    return;
  }

  const streaks = window.matchMedia("(max-width: 560px)").matches ? 46 : 80;
  for (let i = 0; i < streaks; i++) {
    const streak = document.createElement("i");
    streak.className = "streak";
    streak.style.setProperty("--a", `${(360 / streaks) * i + Math.random() * 6}deg`);
    streak.style.setProperty("--d", `${Math.random() * 0.18}s`);
    streak.style.setProperty("--l", `${0.55 + Math.random() * 0.6}`);
    overlay.appendChild(streak);
  }
  document.body.appendChild(overlay);
  document.documentElement.classList.add("diving");
  requestAnimationFrame(() => overlay.classList.add("go"));
  setTimeout(() => leave(target), 1600);
}

/* Which taps dive: every link or [data-dive] that stays inside this site, on
   every page and every list, so the arrival is the same wherever you press.
   Support mail links and files stay instant, and anything opened in a new tab
   or with a modifier key is left to the browser. A link can opt out with
   [data-no-dive], and the settings, sheet, sound and header tools are left out
   because they are controls, not places. */
const DIVE_TARGETS = "a[href], [data-dive]";
const DIVE_SKIP = ".settings, .sheet, .sound, .ui-tools, [data-no-dive]";
const DIVE_FILE = /\.(zip|pdf|png|jpe?g|webp|gif|svg|mp3|wav|json)$/i;

/* Same origin, or a plain path on this site. Anything else is a different
   site and is not ours to decorate. */
function internal(target) {
  if (!target) return false;
  if (target.startsWith("//") || target.startsWith("/\\")) return false;
  if (target.startsWith("/")) return !DIVE_FILE.test(target.split(/[?#]/)[0]);
  try {
    const url = new URL(target, location.href);
    return url.origin === location.origin && !DIVE_FILE.test(url.pathname);
  } catch {
    return false;
  }
}

export function mountDive() {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const trigger = event.target instanceof Element ? event.target.closest(DIVE_TARGETS) : null;
    if (!trigger || trigger.closest(DIVE_SKIP)) return;
    const target = trigger.getAttribute("data-dive") || trigger.getAttribute("href");
    if (!target || target.startsWith("#") || target.startsWith("mailto:") || target.startsWith("tel:")) return;
    if (trigger.getAttribute("target") === "_blank" || trigger.hasAttribute("download")) return;
    if (!target.startsWith("/") && !internal(target)) return;
    /* A link to the page you are already on only needs the arrival, not a
       flight away from it: let the browser reload it. */
    try {
      const here = new URL(target, location.href);
      if (here.pathname === location.pathname && here.search === location.search && here.hash) return;
    } catch {}
    event.preventDefault();
    const box = trigger.getBoundingClientRect();
    diveTo(target, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  });

  /* A page restored from the history cache can come back with the overlay
     frozen over it, so clear the well on the way in from back or forward. */
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    document.querySelectorAll(".dive").forEach((node) => node.remove());
    document.documentElement.classList.remove("diving");
    document.querySelectorAll(".page").forEach((node) => node.getAnimations().forEach((a) => a.cancel()));
  });
}

/* The other half of the calm arrival: the page you land on fades up from the
   dark instead of snapping in. Under reduced motion the stylesheet shortens
   every CSS animation to nothing, so this is driven by the animation API too. */
function calmArrival() {
  if (motionValue() !== "reduced") return;
  const page = document.querySelector(".page");
  if (!page) return;
  /* Opacity and a 6px settle, nothing that travels across the screen. Long
     enough to be seen as an arrival rather than a flash of white. */
  page.animate(
    [
      { opacity: 0, transform: "translateY(6px)" },
      { opacity: 1, transform: "none" },
    ],
    {
      duration: 620,
      delay: 30,
      easing: "cubic-bezier(.25,.6,.3,1)",
      fill: "backwards",
    }
  );
}

export function mountUi() {
  if (document.querySelector(".ui-tools")) return;
  const systemMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (systemMotion) {
    const syncSystemPreference = () => {
      if (stored() !== null) return;
      applyMotion(systemMotion.matches ? "reduced" : "full");
      syncMotionChips();
    };
    if (systemMotion.addEventListener) systemMotion.addEventListener("change", syncSystemPreference);
    else if (systemMotion.addListener) systemMotion.addListener(syncSystemPreference);
  }
  applyMotion(motionValue());
  mountTapStars();
  mountDive();
  calmArrival();
  mountMotionHint();
  mountFeedback();

  const path = location.pathname.replace(/\/+$/, "") || "/";
  const top = document.querySelector("[data-top]");
  if (!top) return;

  /* These live in the header rather than floating over the page: on a phone a
     fixed pill or corner rail covers the very answers and buttons people are
     trying to tap. Sound and settings both start here, so neither is a hunt. */
  const tools = document.createElement("div");
  tools.className = "ui-tools";
  tools.innerHTML = `
    ${path === "/three-minute-reset" ? "" : `<a class="ui-tool ui-tool--pill" href="/three-minute-reset" aria-label="Three-minute reset" title="Three-minute reset"><span class="ui-tool__glyph" aria-hidden="true">✦</span><span>3 min</span></a>`}
    <button class="ui-tool" type="button" data-sound aria-expanded="false" aria-label="Sound room" title="Sound room"><svg class="ui-tool__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 9H3v6h3.5L11 19z" /><path d="M15 8.6a4.6 4.6 0 0 1 0 6.8" /><path d="M17.8 6a8 8 0 0 1 0 12" /></svg><span class="ui-tool__label">Sound</span></button>
    <button class="ui-tool" type="button" data-settings aria-expanded="false" aria-label="Settings" title="Settings"><span aria-hidden="true">⚙</span><span class="ui-tool__label">Settings</span></button>
  `;
  /* The header is the picture's three things only, so the tools live in the
     menu, under the search box, where nothing is lost. */
  const holder = document.querySelector("[data-drawer-tools]") || top.querySelector(".top-tools") || top;
  const who = holder.querySelector(".who");
  if (who) who.before(tools);
  else holder.appendChild(tools);

  /* A tool opens its own panel, so the menu gets out of the way first. */
  const closeDrawer = () => document.querySelector("[data-drawer-close]")?.click();

  /* ---------------- the sound room, from the header ---------------- */
  const soundBtn = tools.querySelector("[data-sound]");
  let audio = null;
  import("./audio.js?v=20261212T185707")
    .then((mod) => {
      audio = mod;
      audio.mountPlayer();
    })
    .catch(() => {});

  soundBtn.addEventListener("click", async () => {
    closeDrawer();
    if (!audio) audio = await import("./audio.js?v=20261212T185707").catch(() => null);
    if (!audio) return;
    audio.enableSound();
    audio.mountPlayer();
    const open = !audio.panelOpen();
    audio.openPanel(open);
    soundBtn.setAttribute("aria-expanded", String(open));
    soundBtn.dataset.on = String(open);
  });

  /* ---------------- settings ---------------- */
  const sheet = document.createElement("div");
  sheet.className = "settings";
  sheet.hidden = true;
  sheet.innerHTML = `
    <div class="settings-panel" role="dialog" aria-label="Settings" aria-modal="true">
      <div class="settings-head">
        <p class="eyebrow" style="margin:0">Settings</p>
        <button class="sheet-close" type="button" data-close aria-label="Close settings">✕</button>
      </div>

      <div class="settings-row">
        <div>
          <b>Sound</b>
          <small>Eight sound scenes. Seven are synthesised here; one is a short recording. Nothing plays until you press play.</small>
        </div>
        <button class="btn btn--small btn--ghost" type="button" data-open-sound>Open sound room</button>
      </div>

      <div class="settings-row">
        <div>
          <b>Voice</b>
          <small>Hear the line a practice would read, before you start one.</small>
        </div>
        <button class="btn btn--small btn--ghost" type="button" data-voice-test>Test the voice</button>
      </div>
      <p class="settings-note" data-voice-test-note hidden></p>

      <div class="settings-row">
        <div>
          <b>Reduce motion</b>
          <small>Keeps taps still and softens the change between pages. When off, the sky plays in full.</small>
        </div>
        <button class="chip" type="button" data-motion aria-pressed="false"><span data-motion-label>Off</span></button>
      </div>

      <div class="settings-row settings-row--stack">
        <div>
          <b>A copy of your sky</b>
          <small>Download your stars, notes and reflections as one file, then load it back on this phone or a new one.</small>
        </div>
        <div class="settings-actions">
          <button class="btn btn--small btn--ghost" type="button" data-backup>Download a copy</button>
          <button class="btn btn--small btn--ghost" type="button" data-restore>Load a copy</button>
        </div>
        <input type="file" accept=".json,application/json" data-restore-input hidden />
        <p class="settings-note" data-backup-note hidden></p>
      </div>

      <div class="settings-row">
        <div>
          <b>Your name and data</b>
          <small>Change how the sky greets you, or erase this device.</small>
        </div>
        <a class="btn btn--small btn--ghost" href="/dashboard#account">Open</a>
      </div>

      <div class="settings-row">
        <div>
          <b>Privacy</b>
          <small>Everything stays in this browser. No account, no sync.</small>
        </div>
        <a class="btn btn--small btn--ghost" href="/privacy">Read</a>
      </div>

      <p class="settings-note">ShiftedMind is a reflection tool, not therapy or medical care.</p>
      <p class="settings-note" data-build>Updated ${BUILD}</p>
    </div>
  `;
  document.body.appendChild(sheet);

  const settingsBtn = tools.querySelector("[data-settings]");
  const panel = sheet.querySelector(".settings-panel");
  let cameFrom = null;
  /* Opening moves the cursor into the sheet and closing puts it back on the
     gear, so a keyboard or screen-reader user is never dropped at the top of
     the page with no idea where they are. */
  const openSettings = (open) => {
    sheet.hidden = !open;
    settingsBtn.setAttribute("aria-expanded", String(open));
    document.documentElement.classList.toggle("settings-open", open);
    if (open) {
      cameFrom = document.activeElement;
      const first = panel.querySelector("[data-close]");
      if (first) first.focus();
    } else if (cameFrom && cameFrom.focus) {
      cameFrom.focus();
      cameFrom = null;
    }
  };
  settingsBtn.addEventListener("click", () => {
    closeDrawer();
    openSettings(sheet.hidden);
  });
  sheet.querySelector("[data-close]").addEventListener("click", () => openSettings(false));
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet) openSettings(false);
  });
  document.addEventListener("keydown", (event) => {
    if (sheet.hidden) return;
    if (event.key === "Escape") {
      openSettings(false);
      return;
    }
    if (event.key !== "Tab") return;
    const items = [...panel.querySelectorAll("button, a[href], input:not([hidden]), select, textarea")].filter(
      (el) => el.offsetParent !== null,
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  sheet.querySelector("[data-open-sound]").addEventListener("click", () => {
    openSettings(false);
    soundBtn.click();
  });

  const motion = sheet.querySelector("[data-motion]");
  const motionLabel = sheet.querySelector("[data-motion-label]");
  const paintMotion = () => syncMotionChips();
  motion.addEventListener("click", () => {
    toggleMotion();
    paintMotion();
  });
  paintMotion();

  /* ---------------- testing the voice ----------------

     The one thing a phone decides for itself is whether it will speak at all,
     and iOS only allows that from inside a tap. This button is that tap: the
     line goes out immediately, in whichever tone is chosen, so two seconds
     here answers the question before a practice ever starts. */

  const voiceTest = sheet.querySelector("[data-voice-test]");
  const voiceNote = sheet.querySelector("[data-voice-test-note]");
  const LINE = "This is your practice voice.";
  voiceTest.addEventListener("click", async () => {
    const audio = await import("./audio.js?v=20261212T185707").catch(() => null);
    voiceNote.hidden = false;
    voiceNote.dataset.bad = "0";
    if (!audio || !audio.voiceAvailable()) {
      voiceNote.textContent = "This browser has no voice engine, so practices will be silent here.";
      voiceNote.dataset.bad = "1";
      return;
    }
    const spoke = audio.speak(LINE, { delay: 0, immediate: true, force: true });
    if (!spoke) {
      voiceNote.textContent = "The voice could not start. Reload the page once and try again.";
      voiceNote.dataset.bad = "1";
      return;
    }
    const name = audio.voiceName();
    const muted = !audio.voicePrefs().on;
    voiceNote.textContent = `${name ? `Spoken in ${name}. ` : ""}If you heard nothing, check the switch on the side of the phone and the volume, then tap again.${
      muted ? " Voice is set to Silent, so practices themselves will stay quiet until you pick a tone." : ""
    }`;
  });

  /* ---------------- a copy of the sky ----------------

     Everything lives in this browser, so clearing site data or moving to a
     new phone would lose it. One button writes the whole save to a file the
     person keeps; the other reads such a file back. The file is plain text
     and never leaves the device on its own. */

  const backupBtn = sheet.querySelector("[data-backup]");
  const restoreBtn = sheet.querySelector("[data-restore]");
  const fileInput = sheet.querySelector("[data-restore-input]");
  const backupNote = sheet.querySelector("[data-backup-note]");
  const say = (message, bad = false) => {
    backupNote.hidden = false;
    backupNote.textContent = message;
    backupNote.dataset.bad = bad ? "1" : "0";
  };

  /* Accepts our own backup file, and also a bare save from an older copy, so
     a file found in an old download folder still works. */
  const unpack = (text) => {
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      return null;
    }
    const state = data && data.state ? data.state : data;
    const record = (value) => !!value && typeof value === "object" && !Array.isArray(value);
    if (!record(state) || state.version !== 2) return null;

    /* Settings restore replaces the whole local save, so validate the same
       nested shapes that the journal relies on before offering that action. */
    const arrays = [
      "stars", "kept", "favorites", "reflections", "practices", "interests",
      "persp", "dialogue", "unsent", "checkins", "worksheets",
    ];
    if (!Array.isArray(state.stars) || arrays.some((key) => key in state && !Array.isArray(state[key]))) return null;
    const records = ["social", "results", "room", "assessmentHistory"];
    if (records.some((key) => key in state && !record(state[key]))) return null;
    if ("profile" in state && state.profile !== null && !record(state.profile)) return null;
    if ("focused" in state && state.focused !== null && typeof state.focused !== "string") return null;
    if ("sign" in state && state.sign !== null && typeof state.sign !== "string") return null;
    for (const key of ["weeklyIntent", "plan"]) {
      if (key in state && state[key] !== null && !record(state[key])) return null;
    }
    if ("room" in state && Object.values(state.room).some((value) => !record(value))) return null;
    if ("assessmentHistory" in state && Object.values(state.assessmentHistory).some((value) => !Array.isArray(value))) return null;
    return state;
  };

  backupBtn.addEventListener("click", () => {
    let state = null;
    try {
      state = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch {
      state = null;
    }
    if (!state || !Array.isArray(state.stars)) {
      say("There is nothing saved in this browser yet.", true);
      return;
    }
    try {
      const payload = {
        app: "ShiftedMind",
        kind: "sky-backup",
        version: 2,
        exportedAt: new Date().toISOString(),
        note: "A copy of your free ShiftedMind sky. Load it back from Settings on any device.",
        state,
      };
      const name = `shiftedmind-sky-${new Date().toISOString().slice(0, 10)}.json`;
      const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      const stars = state.stars.length;
      say(`Saved ${name} — ${stars} star${stars === 1 ? "" : "s"} and everything written alongside them.`);
    } catch {
      say("This browser blocked the download. Try again from its menu.", true);
    }
  });

  restoreBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (Number(file.size) > 10 * 1024 * 1024) {
      say("That backup is larger than 10 MB. Nothing on this device changed.", true);
      fileInput.value = "";
      return;
    }
    let text = "";
    try {
      text = await file.text();
    } catch {
      say("That file could not be read. Nothing changed.", true);
      fileInput.value = "";
      return;
    }
    const state = unpack(text);
    if (!state) {
      say("That is not a ShiftedMind backup. Nothing on this device changed.", true);
      fileInput.value = "";
      return;
    }
    const stars = state.stars.length;
    const when = state.profile && state.profile.name ? `the sky of ${state.profile.name}` : "a sky";
    const go = window.confirm(
      `Load ${when}? The file holds ${stars} star${stars === 1 ? "" : "s"}. Everything currently in this browser will be replaced, and this cannot be undone.`
    );
    if (!go) {
      say("Nothing changed.");
      fileInput.value = "";
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      say("This browser refused to save it — storage may be full.", true);
      fileInput.value = "";
      return;
    }
    say("Restored. Reloading your sky…");
    window.setTimeout(() => location.reload(), 600);
  });
}

/* ---------------- share feedback ----------------

   One small control in a corner, never in the way. Two questions, always the
   same two, so what comes back is comparable: what felt calm, and what was
   confusing. Like everything else here the answers are kept in this browser;
   the mail link is the only way one leaves, and only when someone presses it. */

const FKEY = "shiftedmind.feedback.v1";
const SUPPORT = "shiftedmindapp@gmail.com";

function mountFeedback() {
  if (!document.body || document.querySelector(".feedback-btn")) return;

  const btn = document.createElement("button");
  btn.className = "feedback-btn";
  btn.type = "button";
  btn.textContent = "Feedback";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-expanded", "false");
  document.body.appendChild(btn);

  const sheet = document.createElement("div");
  sheet.className = "feedback";
  sheet.hidden = true;
  sheet.innerHTML = `
    <div class="feedback-panel" role="dialog" aria-modal="true" aria-labelledby="feedbackTitle">
      <div class="feedback-head">
        <p class="eyebrow" style="margin:0">User review</p>
        <button class="sheet-close" type="button" data-fb-close aria-label="Close feedback">✕</button>
      </div>
      <h2 id="feedbackTitle">One question, then anything else</h2>
      <p class="small" style="margin:0.2rem 0 0.6rem">Nothing is sent automatically. Your answers stay in this browser.</p>
      <label for="fbCalm">What almost stopped you from hanging your first intention?</label>
      <textarea id="fbCalm" rows="3" maxlength="600" placeholder="“I didn't know what to write”, “the button was not where I looked”, “nothing, it was easy”…"></textarea>
      <label for="fbBroken">Anything confusing or broken?</label>
      <textarea id="fbBroken" rows="3" maxlength="600" placeholder="The part that did not…"></textarea>
      <p class="err" data-fb-err hidden></p>
      <p class="small feedback-done" data-fb-done hidden></p>
      <div class="feedback-actions">
        <button class="btn--quiet" type="button" data-fb-close>Not now</button>
        <button class="btn btn--small" type="button" data-fb-save>Send feedback</button>
      </div>
    </div>`;
  document.body.appendChild(sheet);

  const calm = sheet.querySelector("#fbCalm");
  const broken = sheet.querySelector("#fbBroken");
  const err = sheet.querySelector("[data-fb-err]");
  const done = sheet.querySelector("[data-fb-done]");
  let cameFrom = null;

  const open = (state) => {
    sheet.hidden = !state;
    btn.setAttribute("aria-expanded", String(state));
    if (state) {
      cameFrom = document.activeElement;
      err.hidden = true;
      done.hidden = true;
      calm.focus();
    } else if (cameFrom && cameFrom.focus) {
      cameFrom.focus();
      cameFrom = null;
    }
  };

  btn.addEventListener("click", () => open(sheet.hidden));
  /* The footer says "Feedback" on every page; it opens the same sheet, so no
     one has to find the corner button while the page is scrolled. */
  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest("[data-feedback-open]");
    if (!link) return;
    event.preventDefault();
    open(true);
  });
  sheet.querySelectorAll("[data-fb-close]").forEach((b) => b.addEventListener("click", () => open(false)));
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet) open(false);
  });
  document.addEventListener("keydown", (event) => {
    if (sheet.hidden) return;
    if (event.key === "Escape") {
      open(false);
      return;
    }
    if (event.key !== "Tab") return;
    const items = [...sheet.querySelector(".feedback-panel").querySelectorAll(
      "button, a[href], input:not([hidden]), select, textarea",
    )].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* The button floats in a corner, so it would otherwise sit on top of
     whatever is being read. It hides on the first scroll and returns shortly
     after the page settles; a keyboard or touch focus brings it straight back
     so it can never become unreachable. */
  const root = document.documentElement;
  let settle = 0;
  const tuck = () => {
    if (sheet.hidden === false) return;
    root.classList.add("feedback-tucked");
    clearTimeout(settle);
    settle = setTimeout(() => root.classList.remove("feedback-tucked"), 550);
  };
  window.addEventListener("scroll", tuck, { passive: true });
  btn.addEventListener("focus", () => {
    clearTimeout(settle);
    root.classList.remove("feedback-tucked");
  });

  sheet.querySelector("[data-fb-save]").addEventListener("click", () => {
    const calmText = calm.value.trim().slice(0, 600);
    const brokenText = broken.value.trim().slice(0, 600);
    if (!calmText && !brokenText) {
      err.textContent = "One line in either box is enough — even just “the stars” or “the sound”.";
      err.hidden = false;
      calm.focus();
      return;
    }
    err.hidden = true;
    const entry = { page: location.pathname, at: new Date().toISOString(), calm: calmText, broken: brokenText };
    try {
      const saved = JSON.parse(localStorage.getItem(FKEY) || "[]");
      const list = Array.isArray(saved) ? saved : [];
      list.push(entry);
      localStorage.setItem(FKEY, JSON.stringify(list.slice(-50)));
      const lines = `What almost stopped you from hanging your first intention:\n${calmText || "—"}\n\nAnything confusing or broken:\n${brokenText || "—"}\n\nPage: ${location.pathname}`;
      done.textContent = "";
      const thanks = document.createElement("span");
      thanks.textContent = "Saved on this device — thank you. ";
      const mail = document.createElement("a");
      mail.href = `mailto:${SUPPORT}?subject=${encodeURIComponent("ShiftedMind feedback")}&body=${encodeURIComponent(lines)}`;
      mail.textContent = "Email it to me instead";
      mail.style.color = "var(--amber)";
      done.append(thanks, mail);
      done.hidden = false;
      calm.value = "";
      broken.value = "";
    } catch {
      done.textContent = "This browser would not save it. Copy your words and email them to " + SUPPORT + " instead.";
      done.hidden = false;
    }
  });
}
