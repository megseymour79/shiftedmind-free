/* Five small workouts for the space between stimulus and response.
   Each one mounts itself into a host element and stays local: no network,
   no account, no scoreboard beyond a personal best kept on this device. */

import { mountScene } from "./motionlib.js?v=20261212T185707";

const BEST_KEY = "sm-gym-best";

const IMPULSES = [
  "Snap back", "Check the phone", "Defend myself", "Say it NOW",
  "Buy it", "Refresh", "Win this", "Interrupt",
];

const THOUGHTS = [
  "I always mess this up",
  "They think I'm boring",
  "I'm behind in life",
  "This will go wrong",
  "I shouldn't feel this way",
  "I can't handle this",
];

const SENSES = [
  { n: 5, sense: "things you can see", emoji: "👀" },
  { n: 4, sense: "things you can touch", emoji: "✋" },
  { n: 3, sense: "things you can hear", emoji: "👂" },
  { n: 2, sense: "things you can smell", emoji: "👃" },
  { n: 1, sense: "thing you can taste", emoji: "👄" },
];

const SITUATIONS = [
  {
    situation: "I have to give the presentation",
    lenses: [
      "…I get to share something I know.",
      "…I'm nervous, which means it matters to me.",
      "…the room wants me to do well, actually.",
    ],
  },
  {
    situation: "They haven't replied to my message",
    lenses: [
      "…their day is probably just full.",
      "…my worth isn't a read receipt.",
      "…I can use the wait to do something for me.",
    ],
  },
  {
    situation: "I made a mistake at work",
    lenses: [
      "…that's data, not identity.",
      "…I'm the kind of person who notices and repairs.",
      "…in a year, this won't even be a story.",
    ],
  },
  {
    situation: "Tomorrow is going to be hard",
    lenses: [
      "…and I've done hard before, on purpose.",
      "…I can pick one intention to carry into it.",
      "…hard days are where the good stories come from.",
    ],
  },
];

const PAIRS = [
  { a: "Be interesting", b: "Be interested" },
  { a: "Win the argument", b: "Keep the person" },
  { a: "Get it done fast", b: "Get it done true" },
  { a: "Protect the plan", b: "Protect the mood" },
  { a: "Be impressive", b: "Be honest" },
  { a: "Say the clever thing", b: "Say the kind thing" },
  { a: "Take up space", b: "Make space" },
  { a: "Be right", b: "Be at peace" },
];

function pick(list, notThis) {
  let item = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1 && item === notThis) item = list[(list.indexOf(item) + 1) % list.length];
  return item;
}

/* ---------------- the impulse catcher ---------------- */

export function mountImpulse(host) {
  host.innerHTML = `
    <div class="stage" data-stage>
      <div class="stage-idle">
        <p class="stage-title">20 seconds</p>
        <p class="stage-note">Urges pop up fast and slip away faster. Tap each one before it slips past — that's the whole skill of the gap.</p>
        <button class="btn btn--small" type="button" data-start>Start the 20s</button>
        <p class="small" data-best hidden></p>
      </div>
    </div>`;

  const stage = host.querySelector("[data-stage]");
  const idle = host.querySelector(".stage-idle");
  const title = host.querySelector(".stage-title");
  const note = host.querySelector(".stage-note");
  const start = host.querySelector("[data-start]");
  const bestLabel = host.querySelector("[data-best]");

  let best = 0;
  try {
    best = Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    best = 0;
  }
  if (best > 0) {
    bestLabel.textContent = `personal best · ${best}`;
    bestLabel.hidden = false;
  }

  let caught = 0;
  let missed = 0;
  let running = false;
  let spawnTimer = null;
  let slipTimer = null;
  let stopTimer = null;

  function spawn() {
    const urge = document.createElement("button");
    urge.type = "button";
    urge.className = "urge";
    urge.textContent = pick(IMPULSES);
    urge.style.left = `${10 + Math.random() * 68}%`;
    urge.style.top = `${10 + Math.random() * 60}%`;
    urge.addEventListener("click", () => {
      caught += 1;
      urge.remove();
    });
    stage.appendChild(urge);
  }

  function finish() {
    running = false;
    window.clearInterval(spawnTimer);
    window.clearInterval(slipTimer);
    stage.querySelectorAll(".urge").forEach((n) => n.remove());
    idle.hidden = false;
    title.textContent = `${caught} caught · ${missed} slipped past`;
    note.textContent =
      caught > missed
        ? "You caught more than slipped. That's the muscle."
        : "They move fast, don't they? In real life you get more than a second — you get a breath.";
    start.textContent = "Go again";
    if (caught > best) {
      best = caught;
      try {
        localStorage.setItem(BEST_KEY, String(best));
      } catch {
        /* a full disk just means no new record */
      }
      bestLabel.textContent = `personal best · ${best}`;
      bestLabel.hidden = false;
    }
  }

  start.addEventListener("click", () => {
    if (running) return;
    running = true;
    caught = 0;
    missed = 0;
    idle.hidden = true;
    stage.querySelectorAll(".urge").forEach((n) => n.remove());
    spawnTimer = window.setInterval(spawn, 900);
    slipTimer = window.setInterval(() => {
      const oldest = stage.querySelector(".urge");
      if (oldest) {
        oldest.remove();
        missed += 1;
      }
    }, 1150);
    stopTimer = window.setTimeout(finish, 20000);
  });

  window.addEventListener("pagehide", () => {
    window.clearInterval(spawnTimer);
    window.clearInterval(slipTimer);
    window.clearTimeout(stopTimer);
  });
}

/* ---------------- thought unhook ---------------- */

export function mountUnhook(host) {
  host.innerHTML = `
    <div class="stage">
      <div class="bubble-row">
        <p class="bubble-thought" data-thought>“I always mess this up”</p>
      </div>
      <p class="stage-caption" data-caption>the thought, right in front of you</p>
      <div class="stage-actions" data-actions></div>
    </div>`;

  const bubble = host.querySelector(".bubble-thought");
  const caption = host.querySelector("[data-caption]");
  const actions = host.querySelector("[data-actions]");
  let thought = pick(THOUGHTS);
  let step = "hooked";

  function render() {
    bubble.textContent = `“${thought}”`;
    bubble.dataset.state = step;
    caption.textContent =
      step === "hooked"
        ? "the thought, right in front of you"
        : step === "watching"
        ? "notice it — don't argue with it"
        : "you are the sky, not the weather";
    actions.innerHTML =
      step === "hooked"
        ? `<button class="chip" type="button" data-next>Just watch it</button>`
        : step === "watching"
        ? `<button class="chip" type="button" data-next>Let it drift</button>`
        : `<button class="quiet" type="button" data-next>Another thought</button>`;
    actions.querySelector("[data-next]").addEventListener("click", next);
  }

  function next() {
    if (step === "hooked") step = "watching";
    else if (step === "watching") step = "free";
    else {
      thought = pick(THOUGHTS, thought);
      step = "hooked";
    }
    render();
  }

  render();
}

/* ---------------- grounding 5-4-3-2-1 ---------------- */

export function mountGrounding(host) {
  host.innerHTML = `
    <div class="motion-frame motion-frame--thin" data-ground-motion></div>
    <div class="stage" data-stage>
      <p class="stage-emoji" data-emoji></p>
      <p class="stage-title" data-title></p>
      <button class="chip" type="button" data-found></button>
      <div class="pips" data-pips></div>
      <p class="stage-caption" data-step></p>
    </div>`;

  /* The rings are the count made visible: one ring for each sense, and the
     active one lit. It carries no information the words do not, so it can be
     paused without losing the exercise. */
  const rings = mountScene(host.querySelector("[data-ground-motion]"), "rings", {
    caption: "Rings mark how far the five-sense count has come.",
  });

  const stage = host.querySelector("[data-stage]");
  const emoji = host.querySelector("[data-emoji]");
  const title = host.querySelector("[data-title]");
  const found = host.querySelector("[data-found]");
  const pips = host.querySelector("[data-pips]");
  const stepLabel = host.querySelector("[data-step]");

  let stepIndex = 0;
  let count = 0;
  let done = false;

  function render() {
    if (done) {
      stage.innerHTML = `
        <p class="stage-emoji">🌿</p>
        <p class="stage-title">Back in the room.</p>
        <p class="stage-note">Five senses walked, one at a time. Anxiety lives in the future — senses only live here.</p>
        <button class="quiet" type="button" data-again>Walk it again</button>`;
      rings?.setProgress(1);
      rings?.setLevel(1);
      stage.querySelector("[data-again]").addEventListener("click", () => {
        stepIndex = 0;
        count = 0;
        done = false;
        rings?.destroy();
        host.innerHTML = "";
        mountGrounding(host);
      });
      return;
    }

    const sense = SENSES[stepIndex];
    emoji.textContent = sense.emoji;
    title.innerHTML = `Notice <b>${sense.n} ${sense.sense}</b>`;
    found.textContent = `Found one — ${Math.max(0, sense.n - count)} to go`;
    pips.innerHTML = Array.from({ length: sense.n }, (_, i) => `<span data-filled="${i < count}"></span>`).join("");
    stepLabel.textContent = `step ${stepIndex + 1} of 5`;
    const behind = SENSES.slice(0, stepIndex).reduce((sum, s) => sum + s.n, 0);
    rings?.setProgress((behind + count) / 15);
    rings?.setLevel(stepIndex / 4);
  }

  function advance() {
    const sense = SENSES[stepIndex];
    if (count + 1 >= sense.n) {
      if (stepIndex + 1 >= SENSES.length) {
        done = true;
      } else {
        stepIndex += 1;
        count = 0;
      }
    } else {
      count += 1;
    }
    render();
  }

  found.addEventListener("click", advance);
  render();
}

/* ---------------- the reframe lens ---------------- */

export function mountReframe(host) {
  host.innerHTML = `
    <div class="motion-frame motion-frame--thin" data-reframe-motion></div>
    <div class="stage">
      <p class="stage-caption">the situation</p>
      <p class="stage-title" data-situation></p>
      <p class="lens" data-lens></p>
      <div class="stage-actions">
        <button class="chip" type="button" data-turn>Turn the lens 🔭</button>
        <button class="quiet" type="button" data-new>New situation</button>
      </div>
    </div>`;

  /* Each lens illuminates one more branch of the same constellation: the
     situation does not change, the path through it does. */
  const constellation = mountScene(host.querySelector("[data-reframe-motion]"), "constellation", {
    caption: "A constellation lights up one branch for each lens you try.",
  });

  const situationEl = host.querySelector("[data-situation]");
  const lensEl = host.querySelector("[data-lens]");
  const turn = host.querySelector("[data-turn]");
  const next = host.querySelector("[data-new]");

  let index = Math.floor(Math.random() * SITUATIONS.length);
  let lens = 0;

  function render() {
    situationEl.textContent = `“${SITUATIONS[index].situation}”`;
    lensEl.textContent = SITUATIONS[index].lenses[lens];
    lensEl.dataset.flip = String(lens);
    constellation?.setProgress((lens + 1) / SITUATIONS[index].lenses.length);
  }

  turn.addEventListener("click", () => {
    lens = (lens + 1) % SITUATIONS[index].lenses.length;
    render();
  });
  next.addEventListener("click", () => {
    index = (index + 1) % SITUATIONS.length;
    lens = 0;
    render();
  });

  render();
}

/* ---------------- the moment compass ---------------- */

export function mountCompass(host) {
  host.innerHTML = `<div class="stage" data-stage></div>`;
  const stage = host.querySelector("[data-stage]");
  const picks = [];
  let index = 0;

  function render() {
    if (index >= PAIRS.length) {
      const bold = picks.filter((p) => p === "a").length;
      const steady = picks.length - bold;
      stage.innerHTML = `
        <p class="stage-emoji">🧭</p>
        <p class="stage-title">${
          bold >= steady
            ? `You lean toward the bold, self-forward pull — ${bold} of ${picks.length}.`
            : `You lean toward the steady, connective pull — ${steady} of ${picks.length}.`
        }</p>
        <p class="stage-note">Neither side is wrong — but your honest pull is worth naming. Hang it as a star and it stops being a coin-flip.</p>
        <button class="quiet" type="button" data-again>Spin again</button>`;
      stage.querySelector("[data-again]").addEventListener("click", () => {
        picks.length = 0;
        index = 0;
        render();
      });
      return;
    }

    const pair = PAIRS[index];
    stage.innerHTML = `
      <p class="stage-caption">when the moment squeezes · ${index + 1}/${PAIRS.length}</p>
      <div class="pair">
        <button class="pair-btn" type="button" data-pick="a">${pair.a}</button>
        <button class="pair-btn" type="button" data-pick="b">${pair.b}</button>
      </div>
      <p class="stage-caption">pick the one you'd want to have chosen</p>`;

    stage.querySelectorAll("[data-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        picks.push(btn.dataset.pick);
        index += 1;
        render();
      });
    });
  }

  render();
}
