/* Moving pictures for the studio circle.

   These five practices show a film in the round window, like the rest of the
   library: the 90-second reset, watching thoughts pass, letting a feeling be
   there, breaking the loop, and before you walk in. The film is the picture and
   it runs on its own, so the image itself moves and nothing is drawn over it.

   A finger still answers: a press lights a soft glow and a ring under it, and
   the picture brightens for the moment of the touch. That light fades, so the
   image is never covered for longer than a breath.

   Nothing here talks to a server, stores anything, or adds a dependency. */

export const INTERACTIVE = {
  "ninety-second-reset": {
    mode: "reset",
    hint: "Optional: touch the image to make a light ripple. Keep following the step below; touch does not change your step or timer.",
  },
  "thought-observation": {
    mode: "observatory",
    hint: "Optional: touch a passing light to notice it, then let it move on. Touch does not change your step or timer.",
  },
  "emotional-acceptance": {
    mode: "atmosphere",
    hint: "Optional: glide a finger across the image and watch the light soften. You can also simply follow the words; touch does not change your step or timer.",
  },
  rumination: {
    mode: "pattern",
    hint: "Optional: tap the image to see the loop open into a path. Follow the exercise steps; touch does not change your step or timer.",
  },
  "pre-conversation": {
    mode: "conversation",
    hint: "Optional: trace between the two lights. The image is a visual aid; touch does not change your step or timer.",
  },
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function isInteractive(id) {
  return Boolean(INTERACTIVE[id]);
}

/* Each circle carries the same kind of film the other cards use, cropped into
   the round frame and left to run. The choice of film follows the practice:
   blue ribbons for the reset, the golden mandala for watching thoughts, the
   floating figure for a feeling or a conversation, and the loop of four for
   the pattern. */
const FILM = {
  reset: "blue-ribbons",
  observatory: "golden-mandala",
  atmosphere: "floating-figure",
  pattern: "four-seven-eight",
  conversation: "floating-figure",
};

/* The canvas holds only the touch light. It is a clear layer over the film, and
   the round frame does the clipping. */
export function interactiveMarkup(id) {
  const spec = INTERACTIVE[id];
  if (!spec) return "";
  const film = FILM[spec.mode] || "floating-figure";
  return `<span class="gv-stage"><video class="pv-film gv-film" data-film="${film}" muted autoplay loop playsinline webkit-playsinline preload="auto" poster="/sky/film/${film}.jpg" aria-hidden="true"><source src="/sky/film/${film}.mp4" type="video/mp4" /></video><canvas class="gv-canvas" data-gv="${esc(spec.mode)}" width="540" height="540" aria-hidden="true"></canvas></span>`;
}

export function interactiveHint(id) {
  const spec = INTERACTIVE[id];
  if (!spec) return "";
  return `<span class="gv-hint">${esc(spec.hint)}</span>`;
}

/* ---------------- the touch light ---------------- */

function glowOrb(ctx, x, y, rad, core, mid) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, rad));
  g.addColorStop(0, core);
  g.addColorStop(0.35, mid);
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1, rad), 0, Math.PI * 2);
  ctx.fill();
}

/* A press shows itself at once: a warm glow under the finger and two rings that
   travel out and fade. Nothing else is painted, so the film stays uncovered. */
function paintTouch(ctx, w, h, ripples, ptr, dt, clock, animate, mode) {
  ctx.clearRect(0, 0, w, h);
  const R = Math.min(w, h) / 2;
  paintPurpose(ctx, w, h, mode, clock, animate);
  ctx.globalCompositeOperation = "lighter";

  if (ptr.down) {
    glowOrb(ctx, ptr.x, ptr.y, R * 0.42, "rgba(255,255,255,0.5)", "rgba(255,215,140,0.3)");
    if (animate) {
      const pulse = clock % 1;
      ctx.strokeStyle = `rgba(255, 238, 190, ${0.5 * (1 - pulse)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ptr.x, ptr.y, 10 + pulse * R * 0.34, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.life -= dt * 1.15;
    rp.r += dt * R * 0.9;
    if (rp.life <= 0) {
      ripples.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = `rgba(255, 236, 190, ${0.6 * rp.life})`;
    ctx.lineWidth = 1.2 + rp.life * 2.2;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(0, 240, 255, ${0.4 * rp.life})`;
    ctx.lineWidth = 1 + rp.life * 1.4;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
}

/* A self-contained animated illustration is always painted over the film.
   This is the reliable visual layer on iPhone: even when Safari declines to
   autoplay an MP4, the exercise still has motion that explains its purpose. */
function paintPurpose(ctx, w, h, mode, time, animate) {
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.34;
  const t = animate ? time : 0;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const stroke = (color, width, draw) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    draw();
    ctx.stroke();
  };
  const glow = (x, y, radius, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(20,35,100,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  if (mode === "pattern") {
    // A tight, repetitive loop gradually opens into a clear outward path.
    const phase = (t * 0.22) % 1;
    const open = animate ? 0.22 + 0.78 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : 0.22;
    stroke("rgba(255,195,116,.72)", 3, () => {
      for (let i = 0; i <= 220; i++) {
        const p = i / 220, a = p * Math.PI * 5.5 + t * 0.25;
        const rr = r * (0.18 + p * (0.38 + open * 0.72));
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * 0.82;
        if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    });
    const x = cx + Math.cos(t * 0.7) * r * 0.72;
    const y = cy + Math.sin(t * 0.7) * r * 0.58;
    glow(x, y, r * 0.24, "rgba(255,226,166,.34)");
  } else if (mode === "reset") {
    // A steady expanding ripple: pause, orient, settle.
    for (let i = 0; i < 4; i++) {
      const p = animate ? (t * 0.16 + i / 4) % 1 : 0.45 + i * 0.08;
      stroke(`rgba(126,220,255,${0.46 * (1-p)})`, 2.2, () => {
        ctx.arc(cx, cy, r * (0.28 + p * 0.9), 0, Math.PI * 2);
      });
    }
    glow(cx, cy, r * 0.6, "rgba(80,160,255,.18)");
  } else if (mode === "observatory") {
    // Thoughts are separate lights passing through a wide, calm orbit.
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9 + t * 0.18;
      const x = cx + Math.cos(a) * r * (0.55 + 0.08 * Math.sin(t + i));
      const y = cy + Math.sin(a) * r * 0.55;
      glow(x, y, r * 0.14, "rgba(255,207,132,.24)");
      ctx.fillStyle = "rgba(255,231,184,.85)";
      ctx.beginPath(); ctx.arc(x, y, 2.5 + (animate ? 1.2 * Math.sin(t*1.7+i) : 0), 0, Math.PI*2); ctx.fill();
    }
    stroke("rgba(138,202,255,.42)", 1.6, () => ctx.ellipse(cx, cy, r*0.9, r*0.58, -0.35, 0, Math.PI*2));
    glow(cx, cy, r*0.28, "rgba(110,160,255,.2)");
  } else if (mode === "atmosphere") {
    // A feeling is allowed to swell and soften without being pushed away.
    for (let i = 0; i < 5; i++) {
      const p = t * 0.24 + i * 1.25;
      const rr = r * (0.48 + (animate ? 0.13 * Math.sin(p) : 0));
      const x = cx + Math.cos(p * 0.7) * r * 0.24;
      const y = cy + Math.sin(p * 0.9) * r * 0.2;
      glow(x, y, rr, "rgba(236,139,190,.11)");
      stroke("rgba(255,190,160,.3)", 1.5, () => ctx.ellipse(x, y, rr, rr*0.64, p*0.12, 0, Math.PI*2));
    }
  } else if (mode === "conversation") {
    // Two distinct signals move toward a shared point, then hold space.
    const pulse = animate ? 0.5 + 0.5 * Math.sin(t * 1.2) : 0.5;
    const left = cx - r * (0.42 + pulse * 0.08), right = cx + r * (0.42 + pulse * 0.08);
    stroke("rgba(118,220,255,.78)", 3, () => { ctx.moveTo(left, cy-r*.24); ctx.quadraticCurveTo(cx-r*.2,cy-r*.55,cx,cy); });
    stroke("rgba(255,202,128,.78)", 3, () => { ctx.moveTo(right, cy+r*.24); ctx.quadraticCurveTo(cx+r*.2,cy+r*.55,cx,cy); });
    glow(left,cy-r*.24,r*.22,"rgba(100,210,255,.3)");
    glow(right,cy+r*.24,r*.22,"rgba(255,190,110,.3)");
    glow(cx,cy,r*(0.2+pulse*.08),"rgba(255,237,190,.22)");
  }
  ctx.restore();
}

/* ---------------- mounting and touch ---------------- */

let live = null;

function stopLive() {
  if (!live) return;
  live.stop();
  live = null;
}

/* The studio calls this when the card closes or is redrawn: a canvas nobody
   can see should not keep a phone awake. */
export function stopInteractive() {
  stopLive();
}

export function mountInteractive(orb) {
  stopLive();
  const canvas = orb && orb.querySelector("canvas[data-gv]");
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  let w = 320;
  let h = 320;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const ptr = { x: 0, y: 0, nx: 0, ny: 0, down: false, active: false, tapped: false };
  const ripples = [];
  const setPtr = (event) => {
    const r = canvas.getBoundingClientRect();
    const x = event.clientX - r.left;
    const y = event.clientY - r.top;
    const radius = Math.min(r.width, r.height) / 2 || 1;
    ptr.x = x;
    ptr.y = y;
    ptr.nx = (x - r.width / 2) / radius;
    ptr.ny = (y - r.height / 2) / radius;
    ptr.active = true;
  };

  /* A finger on the picture is also the sure moment a phone allows its film to
     start, so the film is asked again here. */
  const film = orb.querySelector("video[data-film]");
  const startFilm = () => {
    if (!film) return;
    if (document.documentElement.dataset.motion === "reduced") return;
    if (!film.paused) return;
    film.muted = true;
    const attempt = film.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  };

  const onDown = (event) => {
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* not fatal */
    }
    startFilm();
    ptr.down = true;
    ptr.tapped = true;
    setPtr(event);
    ripples.push({ x: ptr.x, y: ptr.y, r: 6, life: 1 });
    if (ripples.length > 8) ripples.shift();
  };
  const onMove = (event) => {
    if (ptr.down) setPtr(event);
  };
  const onUp = () => {
    ptr.down = false;
  };
  const onCancel = () => {
    ptr.down = false;
    ptr.active = false;
  };
  const onLeave = () => {
    ptr.down = false;
    ptr.active = false;
  };
  /* A tap inside the circle is a way to touch the picture, not a request to
     start or skip the practice: the click stops here, and the buttons under the
     card still do the starting. */
  const onClick = (event) => {
    event.stopPropagation();
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);

  let raf = 0;
  let last = performance.now();
  const motionRoot = document.documentElement;
  const reducedMotion = () => {
    /* An explicit app choice wins over the operating-system preference. */
    const preference = motionRoot.dataset.motion;
    if (preference === "reduced") return true;
    if (preference === "full") return false;
    return Boolean(motionQuery && motionQuery.matches);
  };

  const paintStill = () => paintTouch(ctx, w, h, ripples, ptr, 0, 0, false, orb.querySelector('canvas[data-gv]')?.dataset.gv || 'pattern');
  const tick = (now) => {
    raf = 0;
    if (document.hidden || reducedMotion()) {
      paintStill();
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    paintTouch(ctx, w, h, ripples, ptr, dt, now / 1000, true, canvas.dataset.gv || 'pattern');
    raf = requestAnimationFrame(tick);
  };
  const stopFrame = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  const syncFrame = () => {
    if (document.hidden || reducedMotion()) {
      stopFrame();
      paintStill();
      return;
    }
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const onVisibility = () => syncFrame();
  const onMotionChange = () => syncFrame();
  const motionObserver = new MutationObserver(onMotionChange);
  motionObserver.observe(motionRoot, { attributes: true, attributeFilter: ["data-motion"] });
  document.addEventListener("visibilitychange", onVisibility);
  if (motionQuery) {
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  }
  paintStill();
  syncFrame();

  live = {
    stop() {
      stopFrame();
      motionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (motionQuery) {
        if (motionQuery.removeEventListener) motionQuery.removeEventListener("change", onMotionChange);
        else if (motionQuery.removeListener) motionQuery.removeListener(onMotionChange);
      }
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
    },
  };
  return live;
}
