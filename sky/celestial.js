/* ShiftedMind — the living sky behind every page.

   One canvas, fixed behind the interface. It draws small stars that twinkle on
   their own clocks, a rare shooting star and a rarer comet. Nothing here is a
   picture: every point is drawn, so the sky stays sharp at any size and costs
   one animation frame loop.

   Rules it keeps:
   - the app's own motion switch (html[data-motion="reduced"]) and the phone's
     reduce-motion setting both leave a still sky;
   - the loop stops when the tab is hidden, so a background tab costs nothing;
   - it never takes a tap: the canvas is pointer-events: none and sits at z 0. */

const PALETTE = [
  [255, 255, 255],
  [255, 246, 226],
  [214, 226, 255],
  [255, 226, 178],
  [226, 214, 255],
];

function calm() {
  /* An explicit in-app choice always wins over the operating-system setting.
     Without an app choice, the UI writes the system preference to data-motion. */
  const preference = document.documentElement.dataset.motion;
  if (preference === "reduced") return true;
  if (preference === "full") return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/* Surfaces that sit over the sky with a see-through fill: cards, pills, tiles.
   A shooting star or a comet must pass behind them, so its path is clipped to
   the sky around these boxes rather than drawn across the words. */
const BOXES = [
  ".card",
  ".state",
  ".rec",
  ".start-here",
  ".feature",
  ".door",
  ".room-card",
  ".hub-item",
  ".chapter",
  ".week-row",
  ".frame",
  ".panel",
  ".bubble",
  ".sheet",
  ".tile",
  ".practice-tile",
  ".chip",
  /* Surfaces that carry their own fill on the other screens: the Connect
     script rows, the zodiac tiles, the Explore tool rows, the studio stage
     and the small notes inside cards. */
  ".topic",
  ".sign-tile",
  ".ui-tool",
  ".avoid",
  ".better",
  ".jfilm",
  ".stage",
  ".tone-option",
  ".panel-note",
  ".reflect-item",
  ".first-read",
  ".lens",
  ".bubble-thought",
  ".after-line",
  ".record-strip",
  ".week-card",
  ".week-focus",
  ".assess-card",
  ".ex",
  ".journal-entry",
  ".post",
  ".workout",
  ".thread-pane",
  ".signature-card",
  ".motion-frame",
  ".mode",
  ".pair-btn",
  ".who",
  ".feedback-btn",
  ".sign-chip",
  ".tone-badge",
  ".input",
  ".instrument",
  ".drawer-search",
].join(", ");

/* The cut must follow the real shape of each box. A pill is a capsule, a card
   has a small radius, a tile is square. The radius is read once per element
   and clamped to half the shortest side, so a 999px capsule cuts clean. */
let radiusCache = new WeakMap();

function rawRadii(el) {
  let out = radiusCache.get(el);
  if (out) return out;
  out = [14, 14, 14, 14];
  try {
    const css = getComputedStyle(el).borderRadius || "";
    const parts = css
      .split("/")[0]
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((v) => parseFloat(v) || 0);
    if (parts.length === 1) out = [parts[0], parts[0], parts[0], parts[0]];
    else if (parts.length === 2) out = [parts[0], parts[1], parts[0], parts[1]];
    else if (parts.length === 3) out = [parts[0], parts[1], parts[2], parts[1]];
    else if (parts.length >= 4) out = parts.slice(0, 4);
  } catch (e) {
    /* keep the default */
  }
  radiusCache.set(el, out);
  return out;
}

function cornerRadii(el, r) {
  const half = Math.min(r.width, r.height) / 2;
  return rawRadii(el).map((v) => Math.max(0, Math.min(v, half)));
}

export function cometVelocity(width, direction = 1) {
  const screenWidth = Math.max(1, Number(width) || 1);
  return (direction < 0 ? -1 : 1) * (screenWidth * 0.72 + 220);
}

export function starTwinkle(time, star) {
  const wave = Math.sin(time * star.speed + star.phase);
  return 0.22 + 0.78 * (0.5 + 0.5 * wave);
}

function makeStar(w, h) {
  const colour = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.65 + Math.random() * 0.95,
    base: 0.5 + Math.random() * 0.4,
    speed: 0.65 + Math.random() * 1.25,
    phase: Math.random() * Math.PI * 2,
    colour,
    bright: Math.random() < 0.16,
    sparkle: Math.random() < 0.4,
  };
}

export function mountCelestial() {
  if (document.querySelector("[data-celestial]")) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("data-celestial", "");
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }
  /* Shots are painted on their own layer, then the boxes are punched out of
     it, then the layer is laid over the stars. A trail therefore stops at a
     card or pill edge and starts again on the far side: it goes behind. */
  const shotLayer = document.createElement("canvas");
  const shotCtx = shotLayer.getContext("2d");

  let w = 0;
  let h = 0;
  let stars = [];
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let nextShot = 0;
  let nextComet = 0;
  const shots = [];

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shotLayer.width = canvas.width;
    shotLayer.height = canvas.height;
    const count = Math.round(Math.min(300, Math.max(150, (w * h) / 4600)));
    stars = Array.from({ length: count }, () => makeStar(w, h));
  }

  function drawStar(s, t) {
    const twinkle = starTwinkle(t, s);
    const alpha = Math.min(1, s.base * twinkle + (s.bright ? 0.18 : 0));
    const [r, g, b] = s.colour;
    ctx.beginPath();
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.bright) {
      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 7);
      glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha * 0.45})`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 7, 0, Math.PI * 2);
      ctx.fill();
    }
    /* A few stars carry a small four-point glint that swells and fades, so the
       sky sparkles rather than only blinking. */
    if (s.sparkle) {
      const flare = Math.sin(t * s.speed * 0.85 + s.phase);
      if (flare > 0.25) {
        const a = (flare - 0.25) / 0.75;
        const len = s.r * (6 + 8 * a);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.55 * a})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(s.x - len, s.y);
        ctx.lineTo(s.x + len, s.y);
        ctx.moveTo(s.x, s.y - len);
        ctx.lineTo(s.x, s.y + len);
        ctx.stroke();
      }
    }
  }

  function spawnShot(now) {
    const fromLeft = Math.random() < 0.5;
    const y = h * (0.08 + Math.random() * 0.5);
    shots.push({
      x: fromLeft ? -60 : w + 60,
      y,
      vx: (fromLeft ? 1 : -1) * (w * 0.5 + Math.random() * 220),
      vy: h * (0.18 + Math.random() * 0.22),
      born: now,
      life: 1300 + Math.random() * 600,
      comet: false,
      len: 130 + Math.random() * 90,
    });
    nextShot = now + 3000 + Math.random() * 5000;
  }

  function spawnComet(now) {
    const fromLeft = Math.random() < 0.5;
    shots.push({
      x: fromLeft ? -80 : w + 80,
      y: h * (0.06 + Math.random() * 0.3),
      vx: cometVelocity(w, fromLeft ? 1 : -1),
      vy: h * 0.12,
      born: now,
      life: 2600 + Math.random() * 400,
      comet: true,
      len: 220 + Math.random() * 100,
    });
    nextComet = now + 9000 + Math.random() * 5000;
  }

  function drawShot(s, now, g) {
    const age = now - s.born;
    if (age > s.life) return false;
    const p = age / s.life;
    const fade = Math.sin(Math.PI * Math.min(1, p));
    const x = s.x + s.vx * (age / 1000);
    const y = s.y + s.vy * (age / 1000);
    const tail = s.len * (s.comet ? 1.2 : 1);
    const angle = Math.atan2(s.vy, s.vx);
    const tx = x - Math.cos(angle) * tail;
    const ty = y - Math.sin(angle) * tail;
    const grad = g.createLinearGradient(x, y, tx, ty);
    grad.addColorStop(0, `rgba(255, 252, 240, ${fade})`);
    grad.addColorStop(0.4, `rgba(255, 228, 182, ${0.55 * fade})`);
    grad.addColorStop(1, "rgba(255, 226, 178, 0)");
    g.strokeStyle = grad;
    g.lineWidth = s.comet ? 3.4 : 2.2;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(tx, ty);
    g.stroke();
    const headR = s.comet ? 3.4 : 2.4;
    const halo = g.createRadialGradient(x, y, 0, x, y, headR * 5);
    halo.addColorStop(0, `rgba(255, 248, 228, ${0.6 * fade})`);
    halo.addColorStop(1, "rgba(255, 226, 178, 0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(x, y, headR * 5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.fillStyle = `rgba(255, 254, 250, ${fade})`;
    g.arc(x, y, headR, 0, Math.PI * 2);
    g.fill();
    return true;
  }

  function paint(now) {
    ctx.clearRect(0, 0, w, h);
    const t = now / 1000;
    stars.forEach((s) => drawStar(s, t));
    /* Keep the stars alive if the browser cannot allocate the secondary
       trail canvas. Comets are optional; a failed layer must not break RAF. */
    if (!shotCtx) return;
    if (now > nextShot) spawnShot(now);
    if (now > nextComet) spawnComet(now);
    if (!shots.length) return;
    shotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shotCtx.clearRect(0, 0, w, h);
    for (let i = shots.length - 1; i >= 0; i -= 1) {
      if (!drawShot(shots[i], now, shotCtx)) shots.splice(i, 1);
    }
    /* Take the boxes out of the trail layer. */
    shotCtx.globalCompositeOperation = "destination-out";
    shotCtx.fillStyle = "#000";
    document.querySelectorAll(BOXES).forEach((el) => {
      /* A closed drawer or hidden panel is full-size but not on screen. Its
         box must not cut the sky, so only boxes that are really painted count. */
      if (el.checkVisibility && !el.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) return;
      if (!el.checkVisibility && el.offsetParent === null) return;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > h) return;
      shotCtx.beginPath();
      if (typeof shotCtx.roundRect === "function")
        shotCtx.roundRect(r.left, r.top, r.width, r.height, cornerRadii(el, r));
      else shotCtx.rect(r.left, r.top, r.width, r.height);
      shotCtx.fill();
    });
    shotCtx.globalCompositeOperation = "source-over";
    ctx.drawImage(shotLayer, 0, 0, w, h);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return;
    last = now;
    paint(now);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (calm()) {
      paint(performance.now());
      return;
    }
    nextShot = performance.now() + 1600 + Math.random() * 2400;
    nextComet = performance.now() + 5000 + Math.random() * 3000;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  size();
  start();

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      size();
      if (calm()) paint(performance.now());
    }, 180);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  /* The settings switch writes data-motion on <html>; follow it live. */
  new MutationObserver(() => start()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });
}
