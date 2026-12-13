/* The core reset: Release → Shift → Anchor.

   Three steps, roughly three minutes, and no requirement to complete any of
   them. The writing in step one is deliberately not stored: it is a place to
   put something down. Only the intention at the end is kept. */

import { currentWeek } from "./library.js?v=20261213Tfixall";
import { playScene, speak, stopVoice } from "./audio.js?v=20261213Tfixall";
import * as sky from "./app.js?v=20261213Tfixall";

const TOTAL = 30;
/* Each tone has its own real breath, in seconds. The copy used to flip every
   four seconds whatever the tone was, so "out for four" could be read while
   the screen still said "in". The phase now carries its own length, and the
   spoken line changes on the same beat. */
const TONES = {
  settle: {
    scene: "tide",
    phases: [
      { label: "Breathe in through the nose,", seconds: 4 },
      { label: "and out for longer.", seconds: 6 },
    ],
  },
  steady: {
    scene: "rain",
    phases: [
      { label: "In for four,", seconds: 4 },
      { label: "out for four.", seconds: 4 },
    ],
  },
  soften: {
    scene: "ember",
    phases: [
      { label: "Breathe in, unhurried,", seconds: 4 },
      { label: "and let the exhale be easy.", seconds: 6 },
    ],
  },
};

let index = 0;
let tone = null;
let tick = null;
let left = TOTAL;
let breathScene = null;
let releaseScene = null;

export function mount() {
  sky.mountChrome("/three-minute-reset");
  sky.mountFooter();
  const scenes = [...document.querySelectorAll("[data-motion-scene]")].map((el) => el._motionScene).filter(Boolean);
  releaseScene = scenes.find((scene) => scene.el.dataset.motionScene === "release") || null;
  breathScene = scenes.find((scene) => scene.el.dataset.motionScene === "wave") || null;
  const loadField = document.querySelector("[data-load]");
  loadField?.addEventListener("input", () => releaseScene?.setProgress(Math.min(1, loadField.value.trim().length / 90)));

  document.querySelectorAll("[data-next]").forEach((b) =>
    b.addEventListener("click", () => {
      if (index === 0) releaseScene?.setProgress(1);
      go(index + 1);
    })
  );
  document.querySelectorAll("[data-back]").forEach((b) =>
    b.addEventListener("click", () => go(index - 1))
  );

  /* Step one: naming the kind is the small useful act. */
  document.querySelectorAll("[data-kind]").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll("[data-kind]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      document.querySelector("[data-kind-note]").textContent =
        b.getAttribute("data-kind") === "a task"
          ? "A task can be scheduled, delayed, or shrunk. It rarely needs to be solved tonight."
          : b.getAttribute("data-kind") === "a feeling"
            ? "A feeling wants to be named and heard, not fixed. You have just named it."
            : "Someone else's weather is not yours to manage. Notice it, then hand it back.";
    })
  );

  /* Step two: thirty seconds of paced breathing in a chosen tone. */
  document.querySelectorAll("[data-tone]").forEach((b) =>
    b.addEventListener("click", () => {
      tone = b.getAttribute("data-tone");
      document.querySelectorAll("[data-tone]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      document.querySelector("[data-tones]").dataset.attention = "false";
      /* Name the choice back, so a tap is visibly a tap. */
      document.querySelector("[data-breath-phase]").textContent = `${
        b.querySelector("h3").textContent
      } chosen. Press Begin 30 seconds when you are ready.`;
      stopBreath();
      left = TOTAL;
      breathScene?.setLevel(0);
      paintBreath();
    })
  );
  document.querySelector("[data-breath]").addEventListener("click", startBreath);
  document.querySelector("[data-breath-stop]").addEventListener("click", () => {
    stopBreath();
    document.querySelector("[data-breath-phase]").textContent = "Stopped. Nothing is lost.";
  });

  /* Step three: borrow the weekly line, or write your own, then hang it. */
  const week = currentWeek();
  document.querySelector("[data-borrow]").addEventListener("click", () => {
    document.querySelector("[data-intention]").value = week.module.intention;
    document.querySelector("[data-intention]").focus();
  });

  document.querySelector("[data-anchor]").addEventListener("click", () => {
    const field = document.querySelector("[data-intention]");
    const text = field.value.trim();
    const err = document.querySelector("[data-err]");
    if (!text) {
      err.textContent = "One sentence is enough — even a rough one.";
      err.hidden = false;
      field.focus();
      return;
    }
    err.hidden = true;
    sky.addStar(text, "After a reset");
    const state = sky.load();
    state.weeklyIntent = { weekNo: week.weekNo, text, sign: state.sign || null, at: Date.now() };
    sky.save(state);

    stopBreath();
    document.querySelector("[data-done]").hidden = false;
    document.querySelector("[data-done-text]").textContent = `“${text}” — kept for this week, with no reminder attached.`;
    document.querySelector("[data-anchor]").hidden = true;
    document.querySelector("[data-intention]").disabled = true;
    document.querySelector("[data-done]").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* Deep links: /three-minute-reset#shift and friends. */
  const hash = (location.hash || "").replace("#", "");
  const at = ["release", "shift", "anchor"].indexOf(hash);
  go(at >= 0 ? at : 0, true);
}

function go(next, silent = false) {
  if (next < 0 || next > 2) return;
  index = next;
  if (next !== 1) stopBreath();
  /* The step markers only. The body also carries data-step (the CSS uses it),
     and matching every [data-step] on the page counted the body as step one —
     which left "01 Release" looking current on step two. */
  document.querySelectorAll(".reset-steps [data-step]").forEach((el, i) => {
    el.dataset.state = i < index ? "done" : i === index ? "current" : "next";
    if (i === index) el.setAttribute("aria-current", "step");
    else el.removeAttribute("aria-current");
  });
  document.querySelector("[data-progress]").textContent = `Step ${index + 1} of 3`;
  /* .reset-panel, not [data-panel]: the sound player uses the same attribute. */
  document.querySelectorAll(".reset-panel").forEach((p, i) => (p.hidden = i !== index));
  document.body.dataset.step = String(index + 1);

  /* Land on the step itself, not on the page introduction again. */
  if (!silent) {
    const panel = document.querySelectorAll(".reset-panel")[index];
    const top = document.querySelector("[data-top]");
    const offset = (top ? top.getBoundingClientRect().height : 0) + 12;
    const y = panel.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }
}

function paintBreath() {
  const clock = document.querySelector("[data-clock]");
  const bar = document.querySelector("[data-bar]");
  if (clock) clock.textContent = "00:" + String(Math.max(0, left)).padStart(2, "0");
  if (bar) bar.style.width = `${((TOTAL - left) / TOTAL) * 100}%`;
}

function startBreath() {
  if (!tone) {
    document.querySelector("[data-breath-phase]").textContent = "Choose settle, steady or soften first.";
    /* Point at the three cards instead of only nagging: they flash and come
       into view, so the next tap has somewhere obvious to go. */
    const tones = document.querySelector("[data-tones]");
    if (tones) {
      tones.dataset.attention = "false";
      void tones.offsetWidth;
      tones.dataset.attention = "true";
      tones.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => (tones.dataset.attention = "false"), 1800);
    }
    return;
  }
  stopBreath();
  left = TOTAL;
  paintBreath();
  playScene(TONES[tone].scene);
  document.querySelector("[data-breath]").hidden = true;
  document.querySelector("[data-breath-stop]").hidden = false;
  const phases = TONES[tone].phases;
  const phaseEl = document.querySelector("[data-breath-phase]");
  let phase = 0;
  let phaseLeft = 0;
  /* The line on screen and the spoken line change together, both from the
     phase's own length, so the words always describe the breath that is
     actually happening. */
  const enterPhase = (i) => {
    phase = i;
    phaseLeft = phases[i].seconds;
    phaseEl.textContent = phases[i].label;
    breathScene?.setLevel(phase === 0 ? 1 : 0);
    speak(phases[i].label, { delay: 0, immediate: true });
  };
  /* The first line is spoken inside the tap, which is what lets a phone hear
     the rest. */
  enterPhase(0);
  tick = setInterval(() => {
    left -= 1;
    phaseLeft -= 1;
    paintBreath();
    if (left <= 0) {
      stopBreath();
      phaseEl.textContent = "Thirty seconds. Notice the pace you would speak in now.";
      speak("Thirty seconds. Notice the pace you would speak in now.");
      return;
    }
    if (phaseLeft <= 0) enterPhase((phase + 1) % phases.length);
  }, 1000);
}

function stopBreath() {
  if (tick) clearInterval(tick);
  tick = null;
  stopVoice();
  breathScene?.setLevel(0);
  const start = document.querySelector("[data-breath]");
  const stop = document.querySelector("[data-breath-stop]");
  if (start) start.hidden = false;
  if (stop) stop.hidden = true;
}

/* See studio.js: the breathing clock and the spoken line stop when the screen
   goes away, and the chosen tone's scene keeps playing underneath. */
export function dispose() {
  if (tick) clearInterval(tick);
  tick = null;
  left = TOTAL;
  index = 0;
  tone = null;
  breathScene?.setLevel(0);
  stopVoice();
}
