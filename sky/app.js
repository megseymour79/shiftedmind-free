/* ShiftedMind — free edition, rebuilt.
   One local profile per browser, one sky, no server. Everything here is
   plain DOM: no framework, no third-party script, nothing sent anywhere. */

import { mountScenes } from "./motionlib.js?v=20261213Tspiralrelease";
import { mountCelestial } from "./celestial.js?v=20261213Tmotionfix";

export const KEY = "shiftedmind.free.v2";

/* Establish the calm default before the sky canvas or practice illustrations
   are mounted. A previously saved, explicit full-motion choice is respected. */
export function applyInitialMotionPreference() {
  let preference = null;
  try {
    preference = localStorage.getItem("shiftedmind.motion");
  } catch {
    /* Private browsing or storage restrictions must not block the app. */
  }
  document.documentElement.dataset.motion = preference === "full" ? "full" : "reduced";
}

applyInitialMotionPreference();

/* ---------------- opening with no connection ----------------

   Every page imports this module, so registering the offline copy here covers
   the whole app. The worker keeps its own cache of the pages and modules and
   only stands in when the network does not answer, so a deploy is still picked
   up the next time there is a connection. Failure is silent: without it the
   app simply behaves as it did before. */

/* The single-page test copy marks its shell with data-no-sw: a cache holding an
   older build is the last thing anyone testing it needs. Every other build is
   unaffected and keeps its offline copy. */
if (typeof navigator !== "undefined" && "serviceWorker" in navigator && document.documentElement.dataset.noSw !== "1") {
  const register = () =>
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      /* Also ask for a newer worker on every open, so the offline copy is
         brought up to date now rather than whenever the browser next decides
         to check. Registration already succeeded by this point, so a failure
         here only means it waits for the browser's own schedule. */
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

/* Five destinations, and only five. Every other address in the app is a room
   inside one of them: the bar stays learnable, and a phone never has to scroll
   sideways to find the fifth thing. */
/* A new page starts at the top. Browsers restore the last scroll position on a
   reload, which used to drop a reader halfway down a room they had just
   opened. Hash links still jump to their section. */
if (typeof history !== "undefined" && "scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

/* The bar's icons are the ones in the reference picture: a house, a lotus, the
   Pisces sign, two speech bubbles, a compass, an open book and a star. */
const NAV = [
  ["/dashboard", "Home", "Home", '<path d="M4 11.2L12 4.5l8 6.7"/><path d="M6.2 10.4v8.9h11.6v-8.9"/>'],
  ["/studio", "Exercises", "Exercises", '<path d="M12 6.4c2 2.4 2.9 4.8 2.9 6.8 0 2-1.2 3.6-2.9 4.4-1.7-.8-2.9-2.4-2.9-4.4 0-2 .9-4.4 2.9-6.8z"/><path d="M12 17.6c-2.9 0-5.3-1.2-6.5-3.2 1.6-.8 3.3-.8 4.5 0"/><path d="M12 17.6c2.9 0 5.3-1.2 6.5-3.2-1.6-.8-3.3-.8-4.5 0"/><path d="M5.4 19.4c2 1.2 4.2 1.8 6.6 1.8s4.6-.6 6.6-1.8"/>'],
  ["/reset", "Reset", "Reset", '<path d="M12 3.2l2.4 6.4 6.4 2.4-6.4 2.4L12 20.8l-2.4-6.4L3.2 12l6.4-2.4z"/>'],
  ["/connect", "Connect", "Connect", '<path d="M4.2 5.6h9a2 2 0 012 2v4.2a2 2 0 01-2 2H8.4l-3.2 2.6v-2.6H4.2a2 2 0 01-2-2V7.6a2 2 0 012-2z"/><path d="M17.4 9.4h2.4a2 2 0 012 2v3.6a2 2 0 01-2 2h-.6v2.4l-2.9-2.4h-2.9"/>'],
  ["/zodiac", "Communication Zodiac", "Zodiac", '<path d="M5 7c2.2-2 4.4-2 7 0 2.6-2 4.8-2 7 0"/><path d="M5 17c2.2 2 4.4 2 7 0 2.6 2 4.8 2 7 0"/><path d="M12 7v10"/>'],
  ["/explore", "Explore", "Explore", '<circle cx="12" cy="12" r="8.5"/><path d="M15.4 8.6l-2 4.8-4.8 2 2-4.8z"/>'],
  ["/journal", "Journal", "Journal", '<path d="M12 6.6C10 5.2 7.6 4.6 5 4.6v13.2c2.6 0 5 .6 7 2 2-1.4 4.4-2 7-2V4.6c-2.6 0-5 .6-7 2z"/><path d="M12 6.6v13.2"/>'],
 ];

/* Which destination each room belongs to. Nothing was deleted to make this
   list: the old rooms keep their addresses, they just stop competing for the
   bar. Connect is where the relationship and communication rooms live. */
const GROUP = {
  "/reset": [
    "/reset", "/reset/settle", "/reset/mind", "/reset/before-after",
    "/three-minute-reset",
  ],
  "/studio": ["/studio", "/breathe"],
  "/explore": [
    "/explore", "/explore/reflections", "/explore/thoughts", "/explore/emotions", "/explore/perspective", "/explore/self-awareness",
    "/zodiac", "/journal",
    "/assessments", "/quiz", "/observatory", "/signature",
    "/outlook", "/method",
  ],
  "/connect": [
    "/connect", "/connect/understand", "/connect/words", "/connect/practise",
    "/connect/reflect", "/communicate", "/messages", "/community", "/tone-lab",
  ],
};

function navActive(active) {
  const path = String(active || "").replace(/\/+$/, "") || "/dashboard";
  if (path === "/" || path === "/dashboard" || path === "/welcome") return "/dashboard";
  for (const [tab, rooms] of Object.entries(GROUP)) {
    if (rooms.includes(path)) return tab;
  }
  /* An unknown address still highlights something rather than nothing. */
  return path;
}

const WISHES = [
  "Leave the work at the door tonight",
  "Stay curious when the answer feels obvious",
  "Speak slower than I think",
  "Let the silence hold its weight",
  "One thing at a time, all the way through",
  "Get curious before I get defensive",
];

export function wishes() {
  return WISHES;
}

export function moments() {
  return MOMENTS;
}

const MOMENTS = [
  ["🌙", "Before I sleep"],
  ["☀️", "On slow mornings"],
  ["🫂", "In hard conversations"],
  ["🌪️", "When plans change"],
  ["💼", "In big meetings"],
  ["🎯", "When receiving feedback"],
];

/* ---------------- storage ---------------- */

export function load() {
  let state = null;
  try {
    state = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    state = null;
  }
  if (!state || state.version !== 2) {
    state = { version: 2, profile: null, stars: [], focused: null, kept: [], seeded: false };
  }
  /* Older saves predate the studio, assessments and signature tools. Merge
     the newer fields in so every page can assume they exist. */
  state = Object.assign(
    {
      version: 2,
      profile: null,
      stars: [],
      focused: null,
      kept: [],
      seeded: false,
      social: { seeded: false, posts: [], threads: [] },
      favorites: [],
      reflections: [],
      practices: [],
      results: {},
      interests: [],
      sign: null,
    },
    state
  );
  if (!state.social || typeof state.social !== "object") state.social = { seeded: false, posts: [], threads: [] };
  if (!state.results || typeof state.results !== "object") state.results = {};
  /* Earlier builds offered an optional email. It was never used for anything
     and nothing could deliver it, so it is removed from saves on load rather
     than left sitting in the browser. */
  if (state.profile && "email" in state.profile) delete state.profile.email;
  save(state);
  return state;
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // A full disk should not take the page down with it.
  }
  return state;
}

export function uid(prefix = "id") {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}

export function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeNext(value, fallback = "/dashboard") {
  const v = String(value || "");
  if (!v.startsWith("/") || v.startsWith("//")) return fallback;
  return v;
}

/* ---------------- profile ---------------- */

export function createProfile(name) {
  const state = load();
  const clean = String(name || "").trim().slice(0, 40);
  if (!clean) return null;
  state.profile = {
    name: clean,
    since: state.profile?.since || Date.now(),
  };
  save(state);
  return state.profile;
}

/* Nobody is asked for anything before the app works. A first visit is a guest
   sky under a neutral name, kept in this browser like every other save; the
   account card can change the name at any time. */
export function ensureProfile(name = "Stargazer") {
  const state = load();
  if (!state.profile) {
    state.profile = { name: String(name || "Stargazer").trim() || "Stargazer", since: Date.now() };
    save(state);
  }
  return state;
}

export function rename(name) {
  const state = load();
  if (!state.profile) return null;
  const clean = String(name || "").trim().slice(0, 40);
  if (clean) state.profile.name = clean;
  save(state);
  return state.profile;
}

export function signOut() {
  const state = load();
  state.profile = null;
  state.focused = null;
  save(state);
}

export function wipe() {
  /* Remove every ShiftedMind-owned local-storage record, not just the main
     profile. Preferences and locally saved feedback live under separate keys. */
  const keys = [
    KEY,
    "shiftedmind.motion",
    "shiftedmind.motionHint",
    "shiftedmind.sound",
    "shiftedmind.voice",
    "shiftedmind.feedback.v1",
    "shiftedmind.startHidden",
    "shiftedmind.free.archetype",
    "sm-gym-best",
  ];
  try {
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    /* Storage can be disabled by the browser; never crash the delete flow. */
  }
}

/* ---------------- the sky ---------------- */

export function addStar(text, moment = "") {
  const state = load();
  const body = String(text || "").trim().slice(0, 160);
  if (!body) return null;
  const star = {
    id: uid("star"),
    text: body,
    moment: String(moment || "").slice(0, 40),
    x: 12 + Math.random() * 76,
    y: 14 + Math.random() * 58,
    createdAt: Date.now(),
  };
  state.stars.push(star);
  state.focused = star.id;
  keepTonight(state);
  save(state);
  return star;
}

export function moveStar(id, x, y) {
  const state = load();
  const star = state.stars.find((s) => s.id === id);
  if (!star) return;
  star.x = Math.min(90, Math.max(10, x));
  star.y = Math.min(78, Math.max(12, y));
  save(state);
}

export function focusStar(id) {
  const state = load();
  if (!state.stars.some((s) => s.id === id)) return;
  state.focused = state.focused === id ? null : id;
  if (state.focused) keepTonight(state);
  save(state);
}

export function removeStar(id) {
  const state = load();
  state.stars = state.stars.filter((s) => s.id !== id);
  if (state.focused === id) state.focused = null;
  save(state);
}

function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function keepTonight(state) {
  const today = dayKey();
  if (!state.kept.includes(today)) state.kept.push(today);
}

export function keptLast30(state) {
  const out = [];
  const now = new Date();
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    out.push({ key: dayKey(d.getTime()), date: d, kept: state.kept.includes(dayKey(d.getTime())) });
  }
  return out;
}

export function timeGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return "Up late, still stargazing";
  if (h < 12) return "Good morning, still stargazing";
  if (h < 18) return "Afternoon light, clear sky";
  if (h < 23) return "Evening, the sky is yours";
  return "Up late, still stargazing";
}

export function todayLine(date = new Date()) {
  return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

export function firstName(name) {
  return String(name || "").trim().split(/\s+/)[0] || "Stargazer";
}

/* ---------------- chrome ---------------- */

const SHELL_STYLE_VERSION = "20261214Tnavigationclarity";

function refreshShellStylesheet() {
  const link = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).find((item) => {
    try {
      return new URL(item.href, location.href).pathname === "/sky/shell.css";
    } catch {
      return false;
    }
  });
  if (!link) return;
  const target = `/sky/shell.css?v=${SHELL_STYLE_VERSION}`;
  if (!link.href.endsWith(target)) link.href = target;
}

/* ---------------- page-to-page movement ----------------
   A short, consistent transition for ordinary same-site navigation. We keep
   native navigation and browser history intact; only delay a normal link by
   the duration of the outgoing fade. Hash jumps, downloads, external links,
   modified clicks and new-tab links are left alone. */
let pageTransitionsInstalled = false;
let transitionTimer = null;
function installPageTransitions() {
  if (pageTransitionsInstalled || typeof document === "undefined") return;
  pageTransitionsInstalled = true;
  const reduce = () => document.documentElement.dataset.motion === "reduced";
  document.body.classList.add("sm-page-enter");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.body.classList.remove("sm-page-enter");
  }));
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduce()) return;
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link || link.target || link.hasAttribute("download") || link.dataset.noTransition !== undefined) return;
    /* Normal internal links belong to the cinematic Dive handler in ui.js.
       The page fade is only the fallback for controls that explicitly opt out
       of Dive (for example, links inside the sound/settings chrome). */
    if (!link.closest(".settings, .sheet, .sound, .ui-tools, [data-no-dive]")) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    if (url.origin !== location.origin || url.pathname === location.pathname && url.search === location.search) return;
    if (url.hash && url.pathname === location.pathname) return;
    event.preventDefault();
    document.body.classList.remove("sm-page-enter");
    document.body.classList.add("sm-page-leave");
    /* A second tap during the fade chooses the newer destination instead of
       leaving two delayed navigations racing each other. */
    if (transitionTimer) window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => { location.assign(url.href); }, 190);
  }, true);
}

export function mountChrome(active) {
  /* Force the shared control-contrast repair to load even from an installed
     home-screen copy that still references an older stylesheet URL. */
  refreshShellStylesheet();
  installPageTransitions();
  /* The first chrome mount of a page puts the page at its top. A hash waits for
     the browser's own jump, which comes after this. */
  if (!mountChrome.topped) {
    mountChrome.topped = true;
    /* Reassert the initial position after layout. On mobile, late fonts and
       fixed chrome can otherwise leave a new room at a restored mid-page
       offset. Hash destinations remain intact. */
    if (!location.hash) {
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        });
      });
    }
  }
  const state = load();
  const current = navActive(active);
  const top = document.querySelector("[data-top]");
  if (!top) return;
  mountTabbar(current);
  mountCelestial();
  /* Pages ask for a moving drawing with a plain data attribute; the chrome is
     the one place every page passes through, so the library is mounted here
     once rather than imported by each page. */
  mountScenes();
  /* On a normal page this is always the first call, so the guard never fires.
     The single-page test build draws the header once and then only moves the
     highlight: redrawing it would throw away the sound and settings tools
     living in it, and with them the sound that is supposed to keep playing. */
  if (top.dataset.chrome === "ready") return;
  const name = state.profile ? firstName(state.profile.name) : "Stargazer";
  const initial = name.charAt(0).toUpperCase();
  /* On the welcome screen the whole page is the setup, so a button pointing
     back at it would only reload it. It is left off there. */
  const onWelcome = String(active || "").replace(/\/+$/, "") === "/welcome";

  /* The profile button lives in the menu now, with the other tools, so the
     header can be the picture's three things: menu, wordmark, search. */
  const profileHtml = state.profile
    ? `<button class="who" data-who aria-label="Your profile: ${escapeHtml(state.profile.name)}">
         <span class="dot" aria-hidden="true">${escapeHtml(initial)}</span>
         <span class="who-name">${escapeHtml(name)}</span>
       </button>`
    : onWelcome
      ? ""
      : `<a class="btn btn--small btn--ghost" href="/welcome?next=${encodeURIComponent(active || "/dashboard")}">Set up</a>`;

  top.innerHTML = `
    <button class="icon-btn menu-btn" type="button" data-menu-open aria-label="Open menu" aria-expanded="false" aria-controls="appDrawer">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
    <a class="brand" href="/dashboard" aria-label="ShiftedMind — my sky">
      <svg class="brand-star" viewBox="0 0 32 32" aria-hidden="true" fill="none">
        <path d="M16 1.5l3.4 11.1L30.5 16l-11.1 3.4L16 30.5l-3.4-11.1L1.5 16l11.1-3.4z" fill="#ffd489" />
      </svg>
      <span class="brand-text">
        <span class="brand-name">Shifted<em>Mind</em></span>
        <span class="brand-tag">Pause · Understand · Shift · Connect</span>
      </span>
    </a>
    <div class="top-tools">
      <button class="icon-btn" type="button" data-search-open aria-label="Search rooms and tools" aria-expanded="false" aria-controls="appDrawer">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>
      </button>
    </div>
  `;

  top.dataset.chrome = "ready";

  /* The menu is wired once the header's own buttons exist, so the search and
     menu buttons open the panel they are meant to open. */
  mountDrawer(profileHtml);

  /* The sound room is mounted once per page, never auto-played. */
  import("./audio.js?v=20261212T185707")
    .then((audio) => audio.mountPlayer())
    .catch(() => {});

  /* Global chrome: the reset switcher and the motion/storage corners. */
  import("./ui.js?v=20261213T090000")
    .then((ui) => ui.mountUi())
    .catch(() => {});

  requestAnimationFrame(() => mountChapters());

  const who = document.querySelector("[data-who]");
  if (who) {
    who.addEventListener("click", () => {
      document.querySelector("[data-drawer-close]")?.click();
      const menu = document.querySelector("[data-account]");
      if (!menu) return;
      /* The device card sits out of sight at the bottom of Home; the menu is
         its way in, so it comes out of hiding before the page scrolls to it. */
      const fold = menu.closest("details");
      if (fold) {
        fold.classList.add("is-shown");
        fold.open = true;
      } else menu.hidden = !menu.hidden;
      if (fold || !menu.hidden) menu.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
}

/* ---------------- the menu ----------------

   Every destination and every room in one panel, with a search box that filters
   the list as you type. The bottom bar keeps the seven places a thumb needs;
   this is the map for everything else. It is plain links, so back, focus and
   screen readers behave as they always did. */

const DRAWER_GROUPS = [
  ["Explore and reflect", [
    ["/zodiac", "Communication Zodiac", "A reflective guide to communication styles and this week's conversation theme."],
    ["/assessments", "Self-reflections", "Structured questions to help you notice patterns and preferences."],
    ["/quiz", "Quizzes", "Short interactive ways to explore a topic."],
    ["/observatory", "Observatory", "Look more closely at themes and patterns."],
    ["/signature", "Writing worksheets", "Longer guided writing tools and personal exercises."],
    ["/outlook", "Weekly outlook", "A broader view of the themes for the week."],
  ]],
  ["Your notes", [
    ["/journal", "My journal", "Return to reflections you have chosen to keep on this device."],
    ["/messages", "Notes", "Read the saved notes and messages area."],
  ]],
  ["Conversation tools", [
    ["/tone-lab", "Tone lab", "Explore how wording and tone can change a message."],
    ["/community", "Community examples", "Read examples and perspectives from the community area."],
  ]],
  ["About and help", [
    ["/method", "How ShiftedMind works", "Understand the approach and how the app is organized."],
    ["/privacy", "Privacy", "See what stays on this device and how local data works."],
    ["/terms", "Terms", "Read the terms for using ShiftedMind."],
  ]],
];

function mountDrawer(profileHtml = "") {
  let drawer = document.querySelector("[data-drawer]");
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.className = "drawer";
    drawer.id = "appDrawer";
    drawer.setAttribute("data-drawer", "");
    drawer.setAttribute("data-open", "false");
    drawer.innerHTML = `
      <div class="drawer-scrim" data-drawer-close></div>
      <aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="drawer-head">
          <p class="drawer-title">Shifted<em>Mind</em></p>
          <button class="icon-btn" type="button" data-drawer-close aria-label="Close menu">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <label class="drawer-search">
          <span class="sr-only">Search rooms and tools</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>
          <input type="search" data-drawer-search placeholder="Search rooms and tools" autocomplete="off" />
        </label>
        <div class="drawer-tools" data-drawer-tools>
          <p class="drawer-label">Your profile and settings</p>
          ${profileHtml}
        </div>
        <div class="drawer-guidance">
          <b>Main areas</b>
          <p>Use the five buttons along the bottom to move between Home, Reset, Studio, Connect and Explore. This menu is for the extra rooms and tools within those areas.</p>
        </div>
        <nav class="drawer-nav" data-drawer-nav aria-label="Additional rooms and tools">
          ${DRAWER_GROUPS.map(
            ([group, links]) => `
            <div class="drawer-group">
              <p class="drawer-label">${group}</p>
              ${links
                .map(
                  ([href, label, description]) =>
                    `<a href="${href}" data-nav-description="${description.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">
                      <span class="drawer-link-copy"><span class="drawer-link-title">${label}</span><span class="drawer-link-description">${description}</span></span>
                      <span class="drawer-arrow" aria-hidden="true">→</span>
                    </a>`
                )
                .join("")}
            </div>`
          ).join("")}
          <p class="drawer-empty" data-drawer-empty hidden>No room matches that word.</p>
        </nav>
        <p class="drawer-tag">The bottom navigation takes you between the main areas. Choose a room here when you want a more specific tool.</p>
      </aside>`;
    document.body.appendChild(drawer);
  }

  if (drawer.dataset.bound === "1") return;
  drawer.dataset.bound = "1";

  const panel = drawer.querySelector(".drawer-panel");
  const search = drawer.querySelector("[data-drawer-search]");
  const empty = drawer.querySelector("[data-drawer-empty]");
  const openers = document.querySelectorAll("[data-menu-open], [data-search-open]");

  let returnFocus = null;
  function setOpen(open, focusSearch = false) {
    const wasOpen = drawer.getAttribute("data-open") === "true";
    if (open && !wasOpen) returnFocus = document.activeElement;
    drawer.setAttribute("data-open", String(open));
    document.documentElement.classList.toggle("drawer-open", open);
    document.querySelectorAll("[data-menu-open], [data-search-open]").forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) {
      const target = focusSearch ? search : panel.querySelector("[data-drawer-close]");
      requestAnimationFrame(() => target?.focus());
    } else if (wasOpen && returnFocus && typeof returnFocus.focus === "function") {
      const target = returnFocus;
      returnFocus = null;
      requestAnimationFrame(() => target.focus());
    }
  }

  openers.forEach((btn) =>
    btn.addEventListener("click", () => setOpen(true, btn.hasAttribute("data-search-open")))
  );
  drawer.querySelectorAll("[data-drawer-close]").forEach((b) => b.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (drawer.getAttribute("data-open") !== "true") return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== "Tab") return;
    const items = [...panel.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])")].filter(
      (el) => !el.hidden && el.offsetParent !== null,
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  });

  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    drawer.querySelectorAll(".drawer-group").forEach((group) => {
      let inGroup = 0;
      group.querySelectorAll("a").forEach((a) => {
        const haystack = (a.textContent + " " + (a.dataset.navDescription || "") + " " + a.getAttribute("href")).toLowerCase();
        const hit = !q || haystack.includes(q);
        a.hidden = !hit;
        if (hit) inGroup += 1;
      });
      group.hidden = inGroup === 0;
      shown += inGroup;
    });
    empty.hidden = shown > 0;
  });
}

/* One bar, five plain-language destinations. Explore is the directory for
   specialist tools such as the Communication Zodiac; the drawer stays focused
   on those secondary rooms instead of repeating the main destinations. */
const MAIN_DESTINATIONS = ["/dashboard", "/reset", "/studio", "/connect", "/explore"];

function mountTabbar(current) {
  let bar = document.querySelector("[data-tabbar]");
  if (!bar) {
    bar = document.createElement("nav");
    bar.className = "nav tabbar";
    bar.setAttribute("data-tabbar", "");
    bar.setAttribute("aria-label", "Main");
    /* Keep the main areas consistent on every page. Specialist destinations
       remain available from their parent hub and the secondary-room menu. */
    const barItems = MAIN_DESTINATIONS
      .map((href) => NAV.find(([h]) => h === href))
      .filter(Boolean);
    bar.innerHTML =
      barItems
        .map(
          ([href, label, short, path]) => `
      <a href="${href}" aria-label="${label}">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"
             stroke-linecap="round" stroke-linejoin="round">${path}</svg>
        <span class="full">${label}</span><span class="short" aria-hidden="true">${short}</span>
      </a>`
        )
        .join("") +
      ""
    document.body.appendChild(bar);
  }
  bar.querySelectorAll("a").forEach((a) => {
    if (a.getAttribute("href") === current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  /* mountChrome can run more than once in the single-page test harness. Bind
     each persistent tab once, and consult its live aria-current state rather
     than closing over the page that happened to mount it first. */
  if (bar.dataset.bound !== "1") {
    bar.dataset.bound = "1";
    bar.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", (event) => {
        if (a.getAttribute("aria-current") !== "page") return;
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  /* Other destinations remain available from the header menu. */
}

export function mountFooter() {
  const foot = document.querySelector("[data-foot]");
  if (!foot) return;
  foot.innerHTML = `
    <nav aria-label="Elsewhere">
      <a href="/method">Method</a>
      <a href="/privacy">Privacy</a>
      <a href="/terms">Terms</a>
      <a href="mailto:shiftedmindapp@gmail.com">Support</a>
      <button class="linklike" type="button" data-feedback-open>Feedback</button>
    </nav>
    <nav class="foot-sub" aria-label="Also here">
      <a href="/community">Community <span class="foot-sub__tag">(examples)</span></a>
      <a href="/messages">Notes</a>
    </nav>
    <p class="fine">ShiftedMind. Your profile, sky and notes live in this browser only — nothing is uploaded, and clearing site data erases them. © ${new Date().getFullYear()} ShiftedMind.</p>
  `;
}

/* ---------------- chapters ----------------

   Long rooms used to ask for one long scroll. Instead the first few sections
   stay open and the rest fold into labelled chapters you can open when you
   want them. Nothing is removed: every section is still on the page, one tap
   away, and its label is written from the section itself. */

const CHAPTER_PLAN = {
  "/method": 3,
  "/signature": 3,
  "/outlook": 3,
  "/studio": 3,
  "/connect/practise": 2,
  "/connect/words": 3,
};

/* The hub pages hold one collection per topic. Keeping the first open and
   folding the rest means the page opens on a few choices instead of thirty,
   and each folded row says how much is inside it. */
const HUB_FOLD = {
  "/reset": 1,
  "/explore": 1,
  "/connect": 1,
};

/* On a phone the two hub pages are the whole journey: the intro, the two
   doors, three rooms and the note under them. That is more than one screen
   even at the tightest spacing, so on a phone every collection folds into its
   own row. Nothing is removed; the row carries the section's title and its
   opening line, and one tap lays the whole collection back out. Wide screens
   keep both collections standing. */
const HUB_FOLD_MOBILE = {
  "/reset": 0,
  "/connect": 0,
};

/* Pages made of paragraphs rather than rooms: the legal pair and the notes
   intro. On a phone every block folds into a row that keeps its own heading in
   view, so the page opens on one screen and one tap lays the words back out.
   Wide screens never fold these — the rows would only take away space they
   already have. */
const PHONE_FOLD = {
  "/terms": "main > div.card",
  "/privacy": "main > div.card",
  "/messages": "main > header > .notice",
  /* The signature room is seven rooms stacked one after another. On a phone it
     opens as an index: one row per tool, each labelled with the tool's own
     title, and one tap lays that room out underneath. */
  "/signature": "main > section.card",
};

/* Pages whose folded rooms already contain rows of their own (the eight
   relationship rooms). They still fold: a nested row is how the page keeps a
   short first screen, and the inner rows work exactly as before. */
const PHONE_FOLD_NESTED = {
  "/signature": true,
};

function chapterLabel(section) {
  /* The section's own title first: some pages carry a short marketing line in
     the eyebrow ("9 ideas · 12 conversations · 5 tones") that reads badly as a
     chapter heading. The eyebrow is the fallback for cards that have no title. */
  const head = section.querySelector("h2, h3");
  if (head && head.textContent.trim()) return head.textContent.trim();
  const eyebrow = section.querySelector(".eyebrow, [class*='eyebrow']");
  if (eyebrow && eyebrow.textContent.trim()) return eyebrow.textContent.trim();
  return "More";
}

function foldSection(section, { plain = false, words = false, cards = false, phoneOnly = false, brief = false, nested = false } = {}) {
  if (!section || section.closest("details.chapter")) return;
  if (section.matches(".sky-wrap") || section.querySelector(".sky")) return;
  /* A section that already folds itself (the eight reflection rooms, the
     messaging studio) is left standing on its own: wrapping it in a chapter
     gives two levels of open/close rows for the same thing. */
  if (!nested && section.querySelector("details")) return;
  /* A block can name itself for the phone only (the signature room's daily
     card, whose title is written at run time), leaving a wide screen exactly as
     it was. */
  const label =
    (phoneOnly ? section.getAttribute("data-chapter-phone") : null) ||
    section.getAttribute("data-chapter") ||
    chapterLabel(section);
  /* A hub collection counts its own kind of card: practice rows, the two
     doors, or a room tile. */
  const rooms = cards ? section.querySelectorAll(".room-card").length : 0;
  const doors = cards ? section.querySelectorAll(".door").length : 0;
  const practices = section.querySelectorAll(".hub-item").length;
  const count = rooms || doors || practices;
  /* On a hub page a section with no cards at all holds only words; folding it
     would leave a row that opens onto a paragraph. It stays standing. */
  if (!count && plain && !words) return;
  /* The section's own line under its title says what is inside, in the words
     the page already uses. It moves into the row and returns when it opens. */
  const subEl = section.querySelector(":scope > .sub");
  /* A card of plain words has no sub-heading; its opening sentence does the
     same job, so the row still says what it opens onto. */
  const opening = subEl
    ? ""
    : ([...section.children].find(
        (el) => el.tagName === "P" && !el.classList.contains("eyebrow")
      )?.textContent || "");
  const subText = (subEl ? subEl.textContent : opening).replace(/\s+/g, " ").trim();
  /* Opening sentence only: a folded row is a door, not a synopsis. The rest of
     the line is still there the moment the chapter opens. A section can ask for
     a later sentence when its opening line is too short to say anything. */
  const sentences = subText.match(/.*?[.!?](?=\s|$)|.+/g) || [subText];
  const pick = Math.max(1, parseInt(subEl?.dataset.rowSentence || "1", 10) || 1);
  /* A short row needs no second line; the words are all still inside it. */
  const sub = brief ? "" : (sentences[pick - 1] || sentences[0] || subText).trim();
  const cue = rooms
    ? `${rooms} room${rooms === 1 ? "" : "s"}`
    : doors
      ? `${doors} door${doors === 1 ? "" : "s"}`
      : count
        ? `${count} practice${count === 1 ? "" : "s"}`
        : "Open";
  const details = document.createElement("details");
  details.className = plain ? "chapter chapter--plain" : "chapter";
  if (plain) details.dataset.hubFold = "";
  if (phoneOnly) details.dataset.phoneFold = "";
  const summary = document.createElement("summary");
  summary.innerHTML =
    `<span class="chapter-text"><span class="chapter-label">${escapeHtml(label)}</span>` +
    (sub ? `<span class="chapter-sub">${escapeHtml(sub)}</span>` : "") +
    `</span><span class="chapter-cue">${cue}</span>`;
  section.parentNode.insertBefore(details, section);
  details.append(summary, section);
}

/* One chapter open at a time: opening a row closes the one above it, so a page
   never grows back into the long scroll the chapters were meant to prevent. */
function mountAccordion() {
  if (mountAccordion.done) return;
  mountAccordion.done = true;
  document.addEventListener(
    "toggle",
    (event) => {
      const opened = event.target;
      if (!(opened instanceof HTMLDetailsElement)) return;
      if (!opened.classList.contains("chapter") || !opened.open) return;
      opened.parentElement.querySelectorAll(":scope > details.chapter[open]").forEach((other) => {
        if (other !== opened) other.open = false;
      });
    },
    true
  );
}

/* A link can point inside a folded chapter (the jump links at the top of a
   room, or a link from another page such as /signature#unsent). Without this,
   the browser scrolls to a section that is still collapsed and the reader
   lands on a closed bar with nothing under it. */
function revealHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  const chapter = target.closest("details.chapter");
  if (chapter && !chapter.open) {
    chapter.open = true;
    chapter.scrollIntoView({ block: "start" });
  }
}

export function mountChapters() {
  const path = location.pathname.replace(/\/+$/, "") || "/";

  // Sections that say so themselves, on any page.
  document.querySelectorAll("section[data-chapter]").forEach(foldSection);

  const from = CHAPTER_PLAN[path];
  const root = document.querySelector("main") || document.querySelector(".page");

  /* Some pages use <main>, others put everything in .page; both count. Empty
     sections are skipped so a chapter never opens onto nothing. */
  if (typeof from === "number" && root) {
    const sections = [...root.querySelectorAll("section")].filter(
      (section) => !section.parentElement.closest("section") && section.offsetHeight > 40
    );
    sections.slice(from).forEach(foldSection);
  }

  /* The phone plan comes first: it folds the hub pages from the top so the
     page itself is one screen. On a wide screen the standing collections are
     kept, because there is room for them. */
  const narrow = window.matchMedia("(max-width: 639px)").matches;
  const mobile = narrow ? HUB_FOLD_MOBILE[path] : undefined;
  const keep = typeof mobile === "number" ? mobile : HUB_FOLD[path];
  if (typeof keep === "number" && root) {
    [...root.querySelectorAll("section.hub-block")]
      .slice(keep)
      .forEach((section) => foldSection(section, { plain: true, cards: narrow }));
  }

  /* On a phone the hub's closing note is the last thing between the reader
     and the footer. It folds into a labelled row like the collections above
     it, and its opening sentence stays on the row. */
  if (narrow) {
    document
      .querySelectorAll("main > section.card.hub-close")
      .forEach((section) => foldSection(section, { plain: true, words: true }));
  }

  /* The pages of plain words fit a phone the same way: each block becomes a
     row, labelled from its own heading (or, for the notes notice, from the
     words in the page). */
  if (narrow) {
    const selector = PHONE_FOLD[path];
    if (selector) {
      const nested = Boolean(PHONE_FOLD_NESTED[path]);
      document
        .querySelectorAll(selector)
        .forEach((block) => foldSection(block, { plain: true, words: true, phoneOnly: true, brief: true, nested }));
    }
  }

  mountAccordion();
  revealHash();
  /* A page load runs this once. The single-page test build runs it again for
     every room, so the listener is only ever attached once. */
  if (!mountChapters.listening) {
    mountChapters.listening = true;
    window.addEventListener("hashchange", revealHash);
    /* Reapply the phone layout in both directions. Without the narrow
       branch, a page opened wide and then returned to a phone stayed expanded
       and lost the compact chapter index until it was reloaded. */
    const wide = window.matchMedia("(min-width: 640px)");
    wide.addEventListener("change", (event) => {
      if (event.matches) {
        document.querySelectorAll("details.chapter[data-hub-fold]").forEach((fold) => {
          fold.open = true;
        });
        /* A page folded only for a phone gives its blocks straight back: a wide
           screen has the room, and a row there would just be a lid. */
        document.querySelectorAll("details.chapter[data-phone-fold]").forEach((fold) => {
          [...fold.children].forEach((child) => {
            if (child.tagName === "SUMMARY") return;
            fold.parentNode.insertBefore(child, fold);
          });
          fold.remove();
        });
        return;
      }

      /* The collections already wrapped on wide screens become compact again. */
      document.querySelectorAll("details.chapter[data-hub-fold]").forEach((fold) => {
        fold.open = false;
      });

      const mobileKeep = HUB_FOLD_MOBILE[path];
      const keep = typeof mobileKeep === "number" ? mobileKeep : HUB_FOLD[path];
      if (typeof keep === "number" && root) {
        [...root.querySelectorAll("section.hub-block")]
          .slice(keep)
          .forEach((section) => foldSection(section, { plain: true, cards: true }));
      }
      document.querySelectorAll("main > section.card.hub-close").forEach((section) => {
        foldSection(section, { plain: true, words: true });
      });

      const selector = PHONE_FOLD[path];
      if (selector) {
        const nested = Boolean(PHONE_FOLD_NESTED[path]);
        document.querySelectorAll(selector).forEach((block) => {
          foldSection(block, { plain: true, words: true, phoneOnly: true, brief: true, nested });
        });
      }
      revealHash();
    });
  }
}

/* ---------------- intention sheet ---------------- */

export function mountSheet({ onSave }) {
  const sheet = document.querySelector("[data-sheet]");
  if (!sheet) return {};
  const panel = sheet.querySelector(".sheet-panel");
  const text = sheet.querySelector("#intentText");
  const count = sheet.querySelector("[data-count]");
  const err = sheet.querySelector("[data-sheet-err]");
  const saveBtn = sheet.querySelector("[data-sheet-save]");
  let moment = "";
  let returnFocus = null;

  function open(prefill = "") {
    if (sheet.dataset.open !== "true") {
      returnFocus = document.activeElement;
    }
    text.value = prefill;
    moment = "";
    count.textContent = `${text.value.length}/160`;
    err.hidden = true;
    sheet.querySelectorAll("[data-moment]").forEach((c) => c.setAttribute("aria-pressed", "false"));
    sheet.dataset.open = "true";
    setTimeout(() => text.focus(), 80);
  }

  function close() {
    if (sheet.dataset.open !== "true") return;
    sheet.dataset.open = "false";
    const target = returnFocus;
    returnFocus = null;
    if (target && target !== document.body && target.isConnected && typeof target.focus === "function") {
      requestAnimationFrame(() => target.focus());
    }
  }

  sheet.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
  sheet.addEventListener("mousedown", (e) => {
    if (!panel.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (sheet.dataset.open !== "true") return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const items = [...panel.querySelectorAll(
      "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
    )].filter((el) => !el.hidden && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  });

  /* Ready-made wishes live in the sheet; they fill the field, they don't post it. */
  sheet.querySelectorAll("[data-wish]").forEach((chip) => {
    chip.addEventListener("click", () => {
      text.value = chip.getAttribute("data-wish");
      count.textContent = `${text.value.length}/160`;
      text.focus();
    });
  });

  sheet.querySelectorAll("[data-moment]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = chip.getAttribute("data-moment");
      moment = moment === value ? "" : value;
      sheet
        .querySelectorAll("[data-moment]")
        .forEach((c) => c.setAttribute("aria-pressed", String(c.getAttribute("data-moment") === moment)));
    });
  });

  text.addEventListener("input", () => {
    count.textContent = `${Math.min(text.value.length, 160)}/160`;
  });

  saveBtn.addEventListener("click", () => {
    const body = text.value.trim();
    if (!body) {
      err.textContent = "Say the thing you want to be, even roughly.";
      err.hidden = false;
      text.focus();
      return;
    }
    onSave(body, moment);
    close();
  });

  return { open, close };
}

/* ---------------- the sky canvas ---------------- */

export function mountSky({ onFocus }) {
  const sky = document.querySelector("[data-sky]");
  if (!sky) return;
  const state = load();
  const empty = sky.querySelector("[data-sky-empty]");

  /* An empty sky is a real state: nothing is ever written here on someone's
     behalf, so the sky only holds intentions they hung themselves. */
  empty.hidden = state.stars.length > 0;

  state.stars.forEach((star) => {
    const btn = document.createElement("button");
    btn.className = "star";
    btn.type = "button";
    btn.style.left = `${star.x}%`;
    btn.style.top = `${star.y}%`;
    btn.dataset.id = star.id;
    const focused = state.focused === star.id;
    btn.dataset.side = star.x < 35 ? "left" : star.x > 65 ? "right" : "center";
    btn.dataset.note = star.y > 62 ? "above" : "below";
    btn.dataset.focus = String(focused);
    btn.setAttribute("aria-pressed", String(focused));
    btn.setAttribute("aria-label", `${star.text}${star.moment ? " — " + star.moment : ""}`);
    /* What you tapped is said in full, under the star itself. The label used
       to appear only on hover and clip to an ellipsis on a phone, which left
       the intention unreadable exactly when it mattered. */
    btn.innerHTML = `<span class="core" aria-hidden="true"></span><span class="star-note">${escapeHtml(
      star.text
    )}${star.moment ? `<span class="star-note-moment">${escapeHtml(star.moment)}</span>` : ""}</span>`;

    /* Drag to arrange; a press without movement is a tap that sets focus. */
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;

    btn.addEventListener("pointerdown", (e) => {
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      btn.setPointerCapture(e.pointerId);
    });

    btn.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 6) moved = true;
      if (!moved) return;
      const rect = sky.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      const cx = Math.min(90, Math.max(10, x));
      btn.style.left = `${cx}%`;
      const cy = Math.min(78, Math.max(12, y));
      btn.style.top = `${cy}%`;
      btn.dataset.side = cx < 35 ? "left" : cx > 65 ? "right" : "center";
      btn.dataset.note = cy > 62 ? "above" : "below";
    });

    btn.addEventListener("pointerup", () => {
      dragging = false;
      if (!moved) {
        focusStar(star.id);
        onFocus && onFocus();
        return;
      }
      moveStar(star.id, parseFloat(btn.style.left), parseFloat(btn.style.top));
      onFocus && onFocus();
    });

    /* A system gesture or interrupted touch can cancel a pointer before
       pointerup. Do not leave an unsaved visual position on screen. */
    btn.addEventListener("pointercancel", () => {
      dragging = false;
      moved = false;
      btn.style.left = `${star.x}%`;
      btn.style.top = `${star.y}%`;
      btn.dataset.side = star.x < 35 ? "left" : star.x > 65 ? "right" : "center";
      btn.dataset.note = star.y > 62 ? "above" : "below";
    });

    /* Keyboard: arrows nudge within the same bounds as pointer dragging;
       Enter and Space activate the star just as a tap does. */
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        focusStar(star.id);
        onFocus && onFocus();
        /* The page refresh redraws the stars; return keyboard focus to the
           same intention so the next key press continues where it began. */
        requestAnimationFrame(() => {
          const replacement = [...document.querySelectorAll(".star")].find((item) => item.dataset.id === star.id);
          replacement?.focus();
        });
        return;
      }
      const step = e.shiftKey ? 4 : 1.5;
      const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (!map[e.key]) return;
      e.preventDefault();
      const x = Math.min(90, Math.max(10, parseFloat(btn.style.left) + map[e.key][0]));
      const y = Math.min(78, Math.max(12, parseFloat(btn.style.top) + map[e.key][1]));
      moveStar(star.id, x, y);
      btn.style.left = `${x}%`;
      btn.style.top = `${y}%`;
      btn.dataset.side = x < 35 ? "left" : x > 65 ? "right" : "center";
      btn.dataset.note = y > 62 ? "above" : "below";
    });

    sky.appendChild(btn);
  });
}

/* ---------------- observatory data ---------------- */

const CHARTS = [
  {
    title: "Self-compassion practices",
    by: "Kristin Neff · UT Austin · self-paced",
    body:
      "Free guided exercises from the researcher who defined self-compassion — the base layer that makes every other mindset shift survivable.",
    href: "https://self-compassion.org/",
    label: "self-compassion.org",
  },
  {
    title: "The brain-changing benefits of exercise",
    by: "Wendy Suzuki · TED · 13 min",
    body:
      "A neuroscientist on why movement is the fastest lever you have on mood and memory — and how little of it is enough.",
    href: "https://www.ted.com/talks/wendy_suzuki_the_brain_changing_benefits_of_exercise",
    label: "Watch the talk",
  },
  {
    title: "A simple way to break a bad habit",
    by: "Judson Brewer · TED · 9 min",
    body:
      "The loop of trigger, behavior, reward — and why curiosity beats willpower when you want to step out of it.",
    href: "https://www.ted.com/talks/judson_brewer_a_simple_way_to_break_a_bad_habit",
    label: "Watch the talk",
  },
  {
    title: "The power of believing you can improve",
    by: "Carol Dweck · TED · 10 min",
    body:
      "Where a fixed story about yourself comes from, and what changes when you treat it as a draft instead.",
    href: "https://www.ted.com/talks/carol_dweck_the_power_of_believing_that_you_can_improve",
    label: "Watch the talk",
  },
  {
    title: "The happy secret to better work",
    by: "Shawn Achor · TED · 12 min",
    body:
      "Why the lens you look through changes what you can see — and three small practices that shift it.",
    href: "https://www.ted.com/talks/shawn_achor_the_happy_secret_to_better_work",
    label: "Watch the talk",
  },
  {
    title: "The science of making and breaking habits",
    by: "Huberman Lab · 1h 40m",
    body:
      "A longer listen on the mechanics of habit formation, task bracketing and the limits of motivation.",
    href: "https://www.hubermanlab.com/episode/the-science-of-making-and-breaking-habits",
    label: "Listen",
  },
];

export function chartOfTheDay(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date - start) / 86400000);
  return CHARTS[day % CHARTS.length];
}

export function wormholes(date = new Date()) {
  const day = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  const start = day % CHARTS.length;
  /* Never repeat tonight's chart in the wormhole list. */
  return [1, 2, 3].map((n) => CHARTS[(start + n) % CHARTS.length]);
}
