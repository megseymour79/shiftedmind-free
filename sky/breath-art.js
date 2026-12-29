/* Purpose-built breathing illustrations for Calm Studio.
   Each practice has its own celestial composition. The spoken step index and
   the breath clock drive the art; the canvas never owns or advances the timer. */

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number(v) || 0));
const mix = (a, b, t) => a + (b - a) * clamp(t);

function halo(ctx, x, y, radius, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace("ALPHA", String(alpha)));
  g.addColorStop(1, color.replace("ALPHA", "0"));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

function line(ctx, points, color, width = 3, alpha = 1) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
  ctx.restore();
}

function arc(ctx, x, y, radius, start, end, color, width = 4, alpha = 1) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, y, radius, start, end);
  ctx.stroke();
  ctx.restore();
}

function stars(ctx, time, reduced) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 54; i++) {
    const x = 34 + ((i * 83) % 472);
    const y = 28 + ((i * 137) % 484);
    const pulse = reduced ? 0.65 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.7 + i * 1.7));
    const r = i % 9 === 0 ? 2.1 : 1.05;
    ctx.fillStyle = `rgba(210,224,255,${0.16 + pulse * 0.42})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBox(ctx, stage, fill, time) {
  const x = 142, y = 142, size = 256, side = stage % 4;
  const sides = [
    [[x, y], [x + size, y]],
    [[x + size, y], [x + size, y + size]],
    [[x + size, y + size], [x, y + size]],
    [[x, y + size], [x, y]],
  ];
  const [a, b] = sides[side];
  const px = mix(a[0], b[0], fill);
  const py = mix(a[1], b[1], fill);
  halo(ctx, 270, 270, 190, "rgba(111,145,255,ALPHA)", 0.18);
  ctx.save();
  ctx.shadowColor = "#f5cf83";
  ctx.shadowBlur = 24;
  ctx.strokeStyle = "rgba(244,205,129,.26)";
  ctx.lineWidth = 13;
  ctx.strokeRect(x, y, size, size);
  ctx.shadowBlur = 9;
  ctx.strokeStyle = "rgba(239,216,176,.76)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);
  ctx.restore();
  line(ctx, [a, [px, py]], "#ffe6a8", 7, 0.98);
  halo(ctx, px, py, 34, "rgba(255,205,120,ALPHA)", 0.8);
  ctx.fillStyle = "#fff4d7";
  ctx.beginPath();ctx.arc(px, py, 6 + Math.sin(time * 2) * 1.3, 0, TAU);ctx.fill();
  halo(ctx, 270, 270, 82, "rgba(142,137,255,ALPHA)", 0.38);
  arc(ctx, 270, 270, 52, -Math.PI / 2, -Math.PI / 2 + TAU * fill, "#b5baff", 3, 0.62);
}

function drawLungs(ctx, stage, fill, time, sigh = false) {
  const inhale = stage < (sigh ? 2 : 1);
  const left = sigh ? (stage === 0 ? fill : stage === 1 ? 0.62 : 0.2) : fill;
  const right = sigh ? (stage === 1 ? fill : stage === 0 ? 0.34 : 0.2) : fill * 0.92;
  halo(ctx, 270, 260, 190, "rgba(110,152,255,ALPHA)", 0.22);
  const lobe = (cx, scale, flip = 1) => {
    ctx.save();
    ctx.translate(cx, 270);
    ctx.scale(scale, scale);
    ctx.scale(flip, 1);
    const g = ctx.createLinearGradient(-70, -100, 70, 115);
    g.addColorStop(0, "rgba(166,184,255,.2)");
    g.addColorStop(0.55, "rgba(120,161,255,.32)");
    g.addColorStop(1, "rgba(255,204,128,.46)");
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(255,220,164,.9)";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#8c9dff";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.bezierCurveTo(-62, -112, -104, -42, -91, 38);
    ctx.bezierCurveTo(-82, 105, -28, 115, -6, 65);
    ctx.bezierCurveTo(12, 24, 4, -25, 0, -88);
    ctx.closePath();
    ctx.fill();ctx.stroke();ctx.restore();
  };
  lobe(222, 0.74 + left * 0.32, 1);
  lobe(318, 0.74 + right * 0.32, -1);
  line(ctx, [[270, 108], [270, 175], [270, 208]], "#ffe0a0", 5, 0.8);
  arc(ctx, 270, 305, 104, Math.PI * 0.12, Math.PI * 0.88, "#ffd28d", 3, 0.55);
  if (sigh && stage === 2) {
    for (let i = 0; i < 18; i++) {
      const p = (time * 0.18 + i / 18) % 1;
      const x = 270 + Math.sin(i * 2.2 + time * 0.12) * (40 + p * 170);
      const y = 285 + p * 150;
      halo(ctx, x, y, 12, "rgba(255,203,125,ALPHA)", (1 - p) * 0.65);
    }
  } else {
    halo(ctx, 270, 270, 72, "rgba(255,218,155,ALPHA)", (inhale ? 0.2 : 0.1) + fill * 0.18);
  }
}

function drawExhale(ctx, stage, fill, time) {
  halo(ctx, 270, 270, 205, "rgba(104,135,255,ALPHA)", 0.2);
  const expanding = stage === 0;
  for (let k = 0; k < 5; k++) {
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const x = 55 + i * 14;
      const p = i / 32;
      const amp = (18 + 28 * (expanding ? fill : 1 - fill)) * (1 - p * 0.45);
      const y = 270 + Math.sin(p * TAU * 1.7 + time * 0.6 + k * 0.55) * amp + (k - 2) * 16;
      pts.push([x, y]);
    }
    line(ctx, pts, k % 2 ? "#9db6ff" : "#ffd48f", k === 2 ? 4 : 2, 0.2 + (k === 2 ? 0.62 : 0.25));
  }
  const front = 55 + 448 * fill;
  halo(ctx, front, 270, 40, "rgba(255,216,150,ALPHA)", 0.72);
  ctx.fillStyle = "#fff2d3";ctx.beginPath();ctx.arc(front, 270, 5, 0, TAU);ctx.fill();
  if (!expanding) {
    for (let i = 0; i < 14; i++) {
      const p = (time * 0.12 + i / 14) % 1;
      halo(ctx, 480 - p * 390, 270 + Math.sin(i * 1.3) * 70, 10, "rgba(255,211,140,ALPHA)", (1 - p) * 0.55);
    }
  }
}

function draw478(ctx, stage, fill, time) {
  const radii = [112, 154, 198];
  const starts = [-Math.PI / 2, -Math.PI / 2, -Math.PI / 2];
  const colors = ["#ffd68e", "#9faeff", "#c6aaff"];
  halo(ctx, 270, 270, 210, "rgba(112,132,255,ALPHA)", 0.16);
  radii.forEach((r, i) => {
    arc(ctx, 270, 270, r, 0, TAU, "rgba(205,213,255,.17)", 4, 1);
    if (i === stage % 3) {
      arc(ctx, 270, 270, r, starts[i], starts[i] + TAU * fill, colors[i], 7, 0.96);
      const a = starts[i] + TAU * fill;
      halo(ctx, 270 + Math.cos(a) * r, 270 + Math.sin(a) * r, 28, "rgba(255,220,150,ALPHA)", 0.75);
    } else {
      arc(ctx, 270, 270, r, starts[i], starts[i] + TAU * (i === 0 ? 0.5 : 0.18), colors[i], 2, 0.25);
    }
  });
  halo(ctx, 270, 270, 62, "rgba(255,220,160,ALPHA)", 0.22 + 0.15 * Math.sin(time));
}

function drawDiaphragm(ctx, stage, fill, time) {
  drawLungs(ctx, stage, fill, time, false);
  const rise = 22 + fill * 34;
  ctx.save();
  ctx.shadowColor = "#ffce85";ctx.shadowBlur = 24;
  ctx.strokeStyle = "rgba(255,221,162,.95)";ctx.lineWidth = 5;
  ctx.beginPath();ctx.moveTo(125, 370 - rise);ctx.quadraticCurveTo(270, 420 - rise, 415, 370 - rise);ctx.stroke();
  ctx.restore();
  const g = ctx.createRadialGradient(270, 430, 5, 270, 430, 110 + fill * 35);
  g.addColorStop(0, "rgba(255,205,125,.42)");
  g.addColorStop(1, "rgba(255,205,125,0)");
  ctx.fillStyle = g;ctx.beginPath();ctx.ellipse(270, 430, 115 + fill * 20, 52 + fill * 12, 0, 0, TAU);ctx.fill();
}

function drawGround(ctx, stage, fill, time) {
  const r = 58 + fill * 112;
  halo(ctx, 270, 275, 130 + fill * 45, "rgba(128,152,255,ALPHA)", 0.24);
  line(ctx, [[42, 390], [498, 390]], "rgba(255,222,167,.55)", 2, 0.5);
  [r, r * 0.72, r * 0.42].forEach((radius, i) => {
    arc(ctx, 270, 390, radius, Math.PI * 1.08, Math.PI * 1.92, i === 0 ? "#ffd48e" : "#a7baff", 3, 0.72 - i * 0.14);
  });
  const y = 270 + (stage % 2 ? 9 : -9) * (1 - fill);
  halo(ctx, 270, y, 62, "rgba(255,218,155,ALPHA)", 0.55);
  ctx.fillStyle = "#fff4d7";ctx.beginPath();ctx.arc(270, y, 7, 0, TAU);ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + time * 0.06;
    const x = 270 + Math.cos(a) * (r + 20);
    const yy = 390 + Math.sin(a) * (r * 0.42);
    ctx.fillStyle = "rgba(255,224,170,.62)";ctx.beginPath();ctx.arc(x, yy, 1.8, 0, TAU);ctx.fill();
  }
}

function paint(ctx, id, stage, fill, time, reduced) {
  ctx.clearRect(0, 0, 540, 540);
  stars(ctx, time, reduced);
  const art = {
    "box-breath": drawBox,
    "physiological-sigh": drawLungs,
    "extended-exhale": drawExhale,
    "four-seven-eight": draw478,
    diaphragmatic: drawDiaphragm,
    "grounding-breath": drawGround,
  }[id];
  if (!art) return;
  if (id === "physiological-sigh") art(ctx, stage, fill, time, true);
  else art(ctx, stage, fill, time);
}

export function mountBreathArt(orb) {
  const canvas = orb && orb.querySelector("canvas[data-pv-breath-art]");
  if (!canvas) return null;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  let width = 0, height = 0, dpr = 1, raf = 0, last = 0, time = 0, disposed = false;
  const reduced = () =>
    document.documentElement.dataset.motion === "reduced" ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const state = () => ({
    id: canvas.dataset.pvBreathArt,
    stage: Math.max(0, Number(orb.dataset.stage) || 0),
    fill: clamp(canvas.style.getPropertyValue("--pv-fill") || orb.style.getPropertyValue("--pv-fill")),
  });

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    render();
  };

  const render = () => {
    if (disposed || !width || !height) return;
    const scale = Math.min(width, height) / 540;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, (width * dpr - 540 * dpr * scale) / 2, (height * dpr - 540 * dpr * scale) / 2);
    const s = state();
    paint(ctx, s.id, s.stage, s.fill, reduced() ? 0 : time, reduced());
  };

  const tick = (now) => {
    raf = 0;
    if (disposed) return;
    if (last) time += Math.min(0.05, (now - last) / 1000);
    last = now;
    render();
    if (!document.hidden && !reduced()) raf = requestAnimationFrame(tick);
  };

  const update = () => {
    render();
    if (!disposed && !document.hidden && !reduced() && !raf) raf = requestAnimationFrame(tick);
  };

  const onVisibility = () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;last = 0;
    } else update();
  };

  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  observer?.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  update();

  return {
    update,
    destroy() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
