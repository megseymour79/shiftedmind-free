/* The body awareness map.

   A film with one soft ring that marks one area at a time, in the same order
   as the written practice, with the voice, the clock and the ring always on
   the same region. It is an addition to the existing practice: the steps, the
   reflection and the plain timer are untouched.

   Nothing here claims that tension means anything unresolved. The words ask
   what is noticeable, and stopping is always offered. */

import { speak, stopVoice } from "./audio.js?v=20261212T185707";

export const REGIONS = [
  {
    key: "feet",
    label: "Feet",
    text: "Start at the feet. Notice temperature, weight, and the contact underneath them. There is nothing to change.",
    seconds: 40,
  },
  {
    key: "legs",
    label: "Lower legs",
    text: "Move slowly up through the calves and the knees. Notice what is holding you up.",
    seconds: 40,
  },
  {
    key: "hips",
    label: "Hips",
    text: "Notice the hips and the base of the spine. Let the chair or the floor take your weight.",
    seconds: 40,
  },
  {
    key: "belly",
    label: "Belly",
    text: "Bring your attention to the belly. Notice it rise and fall, without changing the breath.",
    seconds: 40,
  },
  {
    key: "chest",
    label: "Chest",
    text: "Notice the chest and the space around it. Warmth, tightness, or nothing in particular. Any of those is fine.",
    seconds: 40,
  },
  {
    key: "hands",
    label: "Hands",
    text: "Notice the hands. Their temperature, the surface under them, the space between the fingers.",
    seconds: 35,
  },
  {
    key: "arms",
    label: "Arms",
    text: "Move along the arms, from the wrists to the shoulders, one side and then the other.",
    seconds: 35,
  },
  {
    key: "shoulders",
    label: "Shoulders",
    text: "Notice the shoulders. Let them drop a little if they will. If they will not, leave them.",
    seconds: 35,
  },
  {
    key: "jaw",
    label: "Jaw",
    text: "Notice the jaw and the tongue. Let the teeth part slightly.",
    seconds: 30,
  },
  {
    key: "forehead",
    label: "Forehead",
    text: "Notice the forehead and around the eyes. Let the face be soft.",
    seconds: 30,
  },
  {
    key: "whole",
    label: "The whole body",
    text: "Now the whole body at once, from the head to the feet. Then open your eyes whenever you are ready.",
    seconds: 45,
  },
];

const TOTAL = REGIONS.reduce((sum, r) => sum + r.seconds, 0);

/* The drawn figure is gone. The card carries the same film as the practice,
   with one soft ring on top. Each area is a place on that film: a share of the
   height from the top and a share of the width, so the ring sits where that
   area glows in the picture. */
const ZONE = {
  feet: [88, 42],
  legs: [78, 36],
  hips: [66, 38],
  belly: [57, 34],
  chest: [46, 38],
  hands: [62, 66],
  arms: [52, 60],
  shoulders: [36, 46],
  jaw: [22, 26],
  forehead: [15, 24],
  whole: [52, 82],
};

function figure() {
  return `<span class="bm-film-wrap" role="img"
      aria-label="A film of a standing figure of light with slow rings. A soft ring marks the area the voice has reached.">
    <video class="bm-film" data-bm-film muted loop playsinline preload="auto"
      poster="/sky/film/rings-figure.jpg" aria-hidden="true">
      <source src="/sky/film/rings-figure.mp4" type="video/mp4" />
    </video>
    <span class="bm-zone" data-bm-zone aria-hidden="true"></span>
  </span>`;
}

export function bodyMapMarkup() {
  return `<div class="bm" data-bm>
    <figure class="bm-figure-wrap">
      ${figure()}
      <figcaption class="bm-cap" data-bm-cap>One area at a time. You can stop, skip, or keep your eyes open.</figcaption>
    </figure>
    <div class="bm-side">
      <p class="bm-stage"><span data-bm-step>Not started</span><span data-bm-clock>${clock(TOTAL)}</span></p>
      <div class="timer-bar"><span data-bm-bar style="width:0%"></span></div>
      <p class="bm-line" data-bm-line>Eleven areas, about seven minutes in all. The voice reads each one, and the drawing follows.</p>
      <div class="bm-chips" data-bm-chips>
        ${REGIONS.map((r, i) => `<button class="chip" type="button" data-bm-jump="${i}">${r.label}</button>`).join("")}
      </div>
      <div class="timer-actions">
        <button class="btn btn--small" type="button" data-bm-start>Start the body map</button>
        <button class="btn btn--small btn--ghost" type="button" data-bm-pause hidden>Pause</button>
        <button class="btn--quiet" type="button" data-bm-next hidden>Skip this area →</button>
        <button class="btn--quiet" type="button" data-bm-stop hidden>Stop</button>
      </div>
      <p class="bm-safe">
        Keep your eyes open if that is more comfortable. If noticing the body is uncomfortable, stop at any time, or try the
        <a href="/studio?ex=sensory-grounding">external 5-4-3-2-1 practice</a> instead.
      </p>
    </div>
  </div>`;
}

function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function mountBodyMap(host, { onFinish, onStart } = {}) {
  if (!host) return null;
  /* The caller can pass the map itself or a wrapper around it. */
  const root = host.matches("[data-bm]") ? host : host.querySelector("[data-bm]");
  if (!root) return null;

  const el = {
    step: root.querySelector("[data-bm-step]"),
    clock: root.querySelector("[data-bm-clock]"),
    bar: root.querySelector("[data-bm-bar]"),
    line: root.querySelector("[data-bm-line]"),
    cap: root.querySelector("[data-bm-cap]"),
    start: root.querySelector("[data-bm-start]"),
    pause: root.querySelector("[data-bm-pause]"),
    next: root.querySelector("[data-bm-next]"),
    stop: root.querySelector("[data-bm-stop]"),
    zone: root.querySelector("[data-bm-zone]"),
    film: root.querySelector("[data-bm-film]"),
  };

  const run = { index: -1, left: 0, done: 0, running: false, paused: false, tick: null };

  const chips = Array.from(root.querySelectorAll("[data-bm-jump]"));

  /* The film is muted, so the phone lets it start without a tap. Reduced
     motion leaves it on its poster. */
  function playFilm() {
    if (!el.film || document.documentElement.dataset.motion === "reduced") return;
    el.film.muted = true;
    const attempt = el.film.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  }

  function paint() {
    const i = run.index;
    chips.forEach((c, k) => {
      c.setAttribute("aria-pressed", String(k === i));
      c.setAttribute("data-state", k < i ? "past" : k === i ? "now" : "next");
    });
    const region = REGIONS[i];
    if (region) {
      el.step.textContent = `${i + 1} of ${REGIONS.length} · ${region.label}`;
      el.clock.textContent = clock(run.left);
      el.line.textContent = region.text;
      el.cap.textContent = region.label;
      const [y, w] = ZONE[region.key] || ZONE.whole;
      el.zone.style.setProperty("--z-y", `${y}%`);
      el.zone.style.setProperty("--z-w", `${w}%`);
      el.zone.setAttribute("data-state", "now");
    } else {
      el.zone.setAttribute("data-state", "next");
    }
    el.bar.style.width = `${Math.min(100, (run.done / TOTAL) * 100)}%`;
  }

  function clearTick() {
    if (run.tick) clearInterval(run.tick);
    run.tick = null;
  }

  function begin() {
    clearTick();
    stopVoice();
    if (onStart) onStart();
    run.index = 0;
    run.left = REGIONS[0].seconds;
    run.done = 0;
    run.running = true;
    run.paused = false;
    el.start.hidden = true;
    el.pause.hidden = false;
    el.next.hidden = false;
    el.stop.hidden = false;
    el.pause.textContent = "Pause";
    paint();
    speak(REGIONS[0].text, { delay: 0, immediate: true });
    run.tick = setInterval(() => {
      if (!run.running || run.paused) return;
      run.left -= 1;
      run.done += 1;
      if (run.left <= 0) {
        next();
        return;
      }
      paint();
    }, 1000);
  }

  function next() {
    if (!run.running) return;
    run.done = REGIONS.slice(0, run.index + 1).reduce((n, r) => n + r.seconds, 0);
    if (run.index >= REGIONS.length - 1) {
      finish();
      return;
    }
    run.index += 1;
    run.left = REGIONS[run.index].seconds;
    run.paused = false;
    el.pause.textContent = "Pause";
    paint();
    speak(REGIONS[run.index].text);
  }

  function jump(i) {
    const at = Number(i);
    if (!Number.isFinite(at) || at < 0 || at >= REGIONS.length) return;
    if (!run.running) {
      /* Tapping an area before starting opens that area and starts from there. */
      clearTick();
      if (onStart) onStart();
      run.running = true;
      run.paused = false;
      run.done = REGIONS.slice(0, at).reduce((n, r) => n + r.seconds, 0);
      el.start.hidden = true;
      el.pause.hidden = false;
      el.next.hidden = false;
      el.stop.hidden = false;
    }
    run.index = at;
    run.left = REGIONS[at].seconds;
    run.done = REGIONS.slice(0, at).reduce((n, r) => n + r.seconds, 0);
    run.paused = false;
    el.pause.textContent = "Pause";
    paint();
    stopVoice();
    speak(REGIONS[at].text, { delay: 0, immediate: true });
    if (!run.tick) {
      run.tick = setInterval(() => {
        if (!run.running || run.paused) return;
        run.left -= 1;
        run.done += 1;
        if (run.left <= 0) {
          next();
          return;
        }
        paint();
      }, 1000);
    }
  }

  function pause() {
    if (!run.running) return;
    run.paused = !run.paused;
    el.pause.textContent = run.paused ? "Resume" : "Pause";
    if (run.paused) {
      stopVoice();
      el.cap.textContent = "Paused. Nothing is lost.";
    } else {
      speak(REGIONS[run.index].text, { delay: 0, immediate: true });
      paint();
    }
  }

  function finish() {
    clearTick();
    run.running = false;
    run.paused = false;
    stopVoice();
    run.done = TOTAL;
    el.step.textContent = "Done";
    el.clock.textContent = clock(0);
    el.bar.style.width = "100%";
    el.line.textContent = "That is the whole body. Stay a moment longer if you want to.";
    el.cap.textContent = "Done";
    el.pause.hidden = true;
    el.next.hidden = true;
    el.stop.hidden = true;
    el.start.hidden = false;
    el.start.textContent = "Start again";
    const whole = ZONE.whole;
    el.zone.style.setProperty("--z-y", `${whole[0]}%`);
    el.zone.style.setProperty("--z-w", `${whole[1]}%`);
    el.zone.setAttribute("data-state", "past");
    chips.forEach((c) => c.setAttribute("data-state", "past"));
    if (onFinish) onFinish();
  }

  function stop({ announce = true } = {}) {
    clearTick();
    run.running = false;
    run.paused = false;
    stopVoice();
    el.start.hidden = false;
    el.start.textContent = "Start the body map";
    el.pause.hidden = true;
    el.next.hidden = true;
    el.stop.hidden = true;
    el.step.textContent = "Not started";
    el.clock.textContent = clock(TOTAL);
    el.bar.style.width = "0%";
    el.line.textContent = "Eleven areas, about seven minutes in all. The voice reads each one, and the drawing follows.";
    el.cap.textContent = announce ? "One area at a time. You can stop, skip, or keep your eyes open." : "";
    el.zone.style.removeProperty("--z-y");
    el.zone.style.removeProperty("--z-w");
    el.zone.setAttribute("data-state", "next");
    chips.forEach((c) => {
      c.setAttribute("aria-pressed", "false");
      c.setAttribute("data-state", "next");
    });
  }

  el.start.addEventListener("click", begin);
  el.next.addEventListener("click", next);
  el.stop.addEventListener("click", () => stop());
  el.pause.addEventListener("click", pause);
  chips.forEach((c) => c.addEventListener("click", () => jump(c.getAttribute("data-bm-jump"))));

  playFilm();
  paint();
  return { stop, get running() { return run.running; } };
}
