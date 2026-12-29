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


function drawSenses(ctx, stage, fill, time) {
  const points = [[270,104],[420,220],[365,408],[175,408],[120,220]];
  const names = ["SEE","TOUCH","HEAR","SMELL","TASTE"];
  const active = stage < 5 ? stage : 4;
  halo(ctx,270,270,190,"rgba(112,142,255,ALPHA)",0.2);
  points.forEach(([x,y],i)=>{
    const on=i===active;
    if(i===active || i<stage) line(ctx,[[270,270],[x,y]],on?"#ffe0a0":"rgba(170,190,255,.35)",on?3:1.5,.85);
    halo(ctx,x,y,on?52:24,on?"rgba(255,211,135,ALPHA)":"rgba(133,158,255,ALPHA)",on?.82:.35);
    ctx.fillStyle=on?"#fff0c9":"rgba(196,210,255,.72)";
    ctx.beginPath();ctx.arc(x,y,on?7:4,0,TAU);ctx.fill();
  });
  halo(ctx,270,270,64,"rgba(255,213,144,ALPHA)",.48);
  ctx.fillStyle="#fff0cf";ctx.beginPath();ctx.arc(270,270,5,0,TAU);ctx.fill();
  const a=time*.18;
  halo(ctx,270+Math.cos(a)*116,270+Math.sin(a)*116,18,"rgba(255,221,164,ALPHA)",.7);
}
function drawThought(ctx, stage, fill, time) {
  halo(ctx,270,270,205,"rgba(115,145,255,ALPHA)",.18);
  const x=stage<2?mix(115,270,fill):stage===2?mix(270,430,fill):mix(430,270,fill);
  const y=stage<2?mix(290,190,fill):stage===2?mix(190,290,fill):mix(290,360,fill);
  for(let i=0;i<4;i++){
    const r=70+i*34;
    arc(ctx,270,270,r,-1.2+i*.22,1.2+i*.22,"rgba(166,184,255,.28)",2,.7);
  }
  halo(ctx,x,y,70,"rgba(255,210,140,ALPHA)",.58);
  ctx.strokeStyle="rgba(255,225,174,.9)";ctx.lineWidth=2.5;ctx.beginPath();
  ctx.arc(x,y,18+Math.sin(time)*2,0,TAU);ctx.stroke();
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();
  if(stage>=3) line(ctx,[[270,270],[270,350]],"#aabaff",3,.65);
}
function drawAcceptance(ctx, stage, fill, time) {
  halo(ctx,270,275,205,"rgba(139,145,255,ALPHA)",.2);
  ctx.save();ctx.shadowColor="#e9b7ff";ctx.shadowBlur=24;
  ctx.strokeStyle="rgba(224,205,255,.8)";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(120,210);ctx.quadraticCurveTo(130,390,270,410);ctx.quadraticCurveTo(410,390,420,210);ctx.stroke();ctx.restore();
  for(let k=0;k<4;k++){
    const pts=[];
    for(let i=0;i<=36;i++){const p=i/36;pts.push([125+p*290,300+Math.sin(p*TAU*1.5+time*.4+k*.55)*(12+fill*22)+(k-1.5)*17]);}
    line(ctx,pts,k%2?"#b6baff":"#ffd49a",k===1?3.5:2,.25+(stage===3?.45:.2));
  }
  halo(ctx,270,280,54,"rgba(255,209,146,ALPHA)",.3+fill*.2);
  ctx.fillStyle="#fff0d2";ctx.beginPath();ctx.arc(270,280,5,0,TAU);ctx.fill();
}
function drawListening(ctx, stage, fill, time) {
  halo(ctx,270,270,190,"rgba(108,151,255,ALPHA)",.2);
  for(let i=0;i<7;i++){
    const r=34+i*25;
    const start=-Math.PI/2+(i%2)*.2;
    arc(ctx,270,270,r,start,start+Math.PI*(.55+fill*.8),"#aebeff",i===stage?5:2,i===stage?.9:.26);
  }
  const wavePts=[];
  for(let i=0;i<=48;i++){const x=64+i*8.6,p=i/48;wavePts.push([x,270+Math.sin(p*TAU*3+time*.4)*((stage===1?34:18)+fill*10)]);}
  line(ctx,wavePts,"#ffdaa0",stage===1?4:2,.72);
  halo(ctx,270,270,35,"rgba(255,216,151,ALPHA)",.55);
}
function drawCompassion(ctx, stage, fill, time) {
  const left=[170,270],right=[370,270];
  halo(ctx,left[0],left[1],90,"rgba(140,163,255,ALPHA)",.42);
  halo(ctx,right[0],right[1],90,"rgba(255,203,137,ALPHA)",.48);
  arc(ctx,270,270,108,Math.PI*.18,Math.PI*.82,"#b5bfff",3,.55);
  arc(ctx,270,270,108,-Math.PI*.82,-Math.PI*.18,"#ffd99e",3,.55);
  const t=stage<2?fill:stage<4?1-fill*.25:fill;
  const bx=mix(left[0],right[0],t);
  const by=270-Math.sin(t*Math.PI)*58;
  line(ctx,[left,[bx,by],right],"#ffe1a6",stage===3?5:2,.8);
  halo(ctx,bx,by,stage===3?60:34,"rgba(255,220,157,ALPHA)",.72);
  ctx.fillStyle="#fff1d3";ctx.beginPath();ctx.arc(bx,by,6,0,TAU);ctx.fill();
}
function drawRelease(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(124,144,255,ALPHA)",.2);
  const turns=mix(3.8,.35,stage>=4?fill:stage/5);
  const pts=[];
  for(let i=0;i<=220;i++){const p=i/220,a=p*turns*TAU+time*.05,r=12+p*(stage>=4?185:132);pts.push([270+Math.cos(a)*r,270+Math.sin(a)*r]);}
  line(ctx,pts,"#c0c4ff",4,.8);
  const [x,y]=pts[pts.length-1];
  halo(ctx,x,y,48,"rgba(255,211,145,ALPHA)",.8);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();
}


function drawBodyScan(ctx, stage, fill, time) {
  halo(ctx,270,270,190,"rgba(111,150,255,ALPHA)",.18);
  const ys=[92,145,198,250,302,354,407,460], labels=["head","jaw","shoulders","chest","belly","hips","legs","feet"];
  line(ctx,ys.map(y=>[270,y]),"rgba(172,190,255,.34)",3,.8);
  ys.forEach((y,i)=>{
    const on=i===Math.min(stage,7);
    if(on){halo(ctx,270,y,56,"rgba(255,211,143,ALPHA)",.82);arc(ctx,270,y,24,0,TAU,"#ffe2a9",3,.9);}
    else halo(ctx,270,y,12,"rgba(139,163,255,ALPHA)",.28);
    ctx.fillStyle=on?"#fff0d1":"rgba(195,208,255,.58)";
    ctx.beginPath();ctx.arc(270,y,on?6:3,0,TAU);ctx.fill();
    if(on) line(ctx,[[310,y],[350,y]],"#ffd99e",2,.8);
  });
  const sweep=ys[Math.min(stage,7)];
  halo(ctx,270,sweep,82,"rgba(255,218,160,ALPHA)",.2+fill*.25);
}
function drawSensoryGround(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(116,145,255,ALPHA)",.2);
  const n=5-stage%5;
  for(let i=0;i<5;i++){
    const x=105+i*82,y=270+(i%2?40:-40),on=i<Math.max(1,n);
    const r=on?17+fill*8:7;
    halo(ctx,x,y,r*3,on?"rgba(255,210,140,ALPHA)":"rgba(135,160,255,ALPHA)",on?.72:.22);
    arc(ctx,x,y,r,0,TAU,on?"#ffe0a0":"rgba(168,187,255,.4)",2.5,.8);
    if(on) ctx.fillStyle="#fff0d0",ctx.beginPath(),ctx.arc(x,y,4,0,TAU),ctx.fill();
  }
  line(ctx,[[105,370],[187,340],[269,370],[351,340],[433,370]],"#aebdff",2,.45);
  halo(ctx,270,270,36,"rgba(255,222,164,ALPHA)",.25);
}
function drawThoughtFact(ctx, stage, fill, time) {
  halo(ctx,270,270,190,"rgba(120,145,255,ALPHA)",.18);
  const left=[160,250],right=[380,250];
  [left,right].forEach(([x,y],i)=>{
    arc(ctx,x,y,76,0,TAU,i===0?"#c0baff":"#ffd69a",3,.75);
    arc(ctx,x,y,54,0,TAU,"rgba(190,204,255,.3)",1.5,.8);
    halo(ctx,x,y,stage===i+1?62:36,i===0?"rgba(159,152,255,ALPHA)":"rgba(255,211,143,ALPHA)",stage===i+1?.7:.35);
  });
  if(stage===0||stage===1) line(ctx,[[160,250],[380,250]],"#ffe0a2",2,.6);
  const split=stage>=2;
  for(let i=0;i<5;i++){
    const y=194+i*28;
    line(ctx,[[115,y],[stage===1?315:215,y]],split?"rgba(163,185,255,.22)":"rgba(255,220,164,.36)",2,.6);
    line(ctx,[[325,y],[425,y]],split?"#ffd99e":"rgba(163,185,255,.22)",2,split?.8:.3);
  }
  halo(ctx,270,250,24,"rgba(255,221,163,ALPHA)",.55);
}
function drawRumination(ctx, stage, fill, time) {
  halo(ctx,270,270,205,"rgba(111,144,255,ALPHA)",.18);
  const turns=stage<4?3.4:1.2, pts=[];
  for(let i=0;i<=240;i++){const p=i/240,a=p*turns*TAU-Math.PI/2,r=stage<4?18+p*115:18+p*185;pts.push([270+Math.cos(a)*r,270+Math.sin(a)*r]);}
  line(ctx,pts,stage<4?"#b7baff":"#ffd69a",4,.82);
  const [x,y]=pts[pts.length-1];halo(ctx,x,y,42,"rgba(255,211,143,ALPHA)",.8);
  ctx.fillStyle="#fff0d1";ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();
  if(stage>=3){line(ctx,[[270,270],[430,95]],"#ffe0a2",3,.72);arc(ctx,430,95,20,0,TAU,"#ffe0a2",2,.8);}
}
function drawWeather(ctx, stage, fill, time) {
  halo(ctx,270,270,205,"rgba(111,142,255,ALPHA)",.18);
  for(let k=0;k<6;k++){
    const pts=[];
    for(let i=0;i<=50;i++){const p=i/50,x=45+p*450,y=185+k*34+Math.sin(p*TAU*1.4+time*.22+k*.55)*(14+fill*12);pts.push([x,y]);}
    line(ctx,pts,k%2?"#aebaff":"#ffd49a",k===stage%6?4:2,k===stage%6?.85:.28);
  }
  const r=stage===0?68:stage===1?46:stage===2?28:stage===3?80:110;
  arc(ctx,270,270,r,-Math.PI*.8,Math.PI*.8,"#ffe0a0",3,.7);
  halo(ctx,270,270,24,"rgba(255,219,159,ALPHA)",.65);
}
function drawPerspective(ctx, stage, fill, time) {
  halo(ctx,270,270,205,"rgba(115,143,255,ALPHA)",.2);
  const sizes=stage<2?[270,200,120]:stage===2?[320,230,130]:[360,280,190];
  sizes.forEach((s,i)=>{
    const x=270-s/2,y=270-s/2;
    ctx.save();ctx.translate(270,270);ctx.rotate((i-1)*.035);
    ctx.strokeStyle=i===2?"rgba(255,216,151,.82)":"rgba(169,188,255,.42)";
    ctx.lineWidth=i===2?3:2;ctx.strokeRect(-s/2,-s/2,s,s);ctx.restore();
  });
  const points=[[130,145],[410,145],[130,395],[410,395]];
  points.forEach(([x,y],i)=>{halo(ctx,x,y,stage===3?36:18,"rgba(255,212,145,ALPHA)",stage===3?.6:.22);ctx.fillStyle="#ffe4b0";ctx.beginPath();ctx.arc(x,y,stage===3?4:2.5,0,TAU);ctx.fill();});
  halo(ctx,270,270,stage>=3?64:32,"rgba(255,220,157,ALPHA)",.45);
}


function drawIntention(ctx, stage, fill, time) {
  halo(ctx,270,270,205,"rgba(112,145,255,ALPHA)",.2);
  const a=-Math.PI/2+stage*.72, r=125+fill*28, x=270+Math.cos(a)*r,y=270+Math.sin(a)*r;
  for(let i=0;i<8;i++){const q=i*Math.PI/4;arc(ctx,270,270,80+i*16,q,q+.42,"rgba(170,188,255,.35)",2,.8);}
  line(ctx,[[270,270],[x,y]],"#ffdda0",3,.75);
  halo(ctx,x,y,52,"rgba(255,211,143,ALPHA)",.8);
  ctx.fillStyle="#fff1d1";ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fill();
}
function drawPauseGap(ctx, stage, fill, time) {
  halo(ctx,270,270,180,"rgba(116,143,255,ALPHA)",.2);
  const gap=stage===0?24:stage===1?60:stage===2?120:stage===3?170:210;
  const left=270-gap/2,right=270+gap/2;
  arc(ctx,left,270,34,0,TAU,"#b4bcff",3,.7);
  arc(ctx,right,270,34,0,TAU,"#ffd99f",3,.7);
  halo(ctx,left,270,42,"rgba(150,165,255,ALPHA)",.48);
  halo(ctx,right,270,42,"rgba(255,211,145,ALPHA)",.5);
  line(ctx,[[left+34,270],[right-34,270]],"#ffe0a2",3,.65);
  if(stage>=3){halo(ctx,270,270,54,"rgba(255,221,163,ALPHA)",.35);ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(270,270,5,0,TAU);ctx.fill();}
}
function drawTrigger(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(111,140,255,ALPHA)",.2);
  const count=7;
  for(let i=0;i<count;i++){
    const a=i/count*TAU-Math.PI/2,x=270+Math.cos(a)*150,y=270+Math.sin(a)*150,on=i===stage%count;
    if(on){for(let k=0;k<3;k++)arc(ctx,x,y,22+k*20,0,TAU,"#ffd69a",2,.6-k*.12);halo(ctx,x,y,55,"rgba(255,205,130,ALPHA)",.75);}
    else halo(ctx,x,y,22,"rgba(140,163,255,ALPHA)",.25);
    ctx.fillStyle=on?"#fff0d0":"rgba(185,202,255,.7)";ctx.beginPath();ctx.arc(x,y,on?6:3,0,TAU);ctx.fill();
  }
  line(ctx,[[270,270],[270+Math.cos(stage/count*TAU)*150,270+Math.sin(stage/count*TAU)*150]],"#ffe1a4",2,.7);
}
function drawActivation(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(122,135,255,ALPHA)",.2);
  const levels=[.18,.32,.5,.72,.9,.62], energy=levels[Math.min(stage,5)]*(.65+fill*.35);
  for(let i=0;i<8;i++){
    const a=i/8*TAU+time*.08,r=45+energy*145;
    const x=270+Math.cos(a)*r,y=270+Math.sin(a)*r;
    line(ctx,[[270,270],[x,y]],i%2?"#b8bdff":"#ffd59a",2+i%3,.25+energy*.55);
    halo(ctx,x,y,16+energy*18,"rgba(255,207,133,ALPHA)",.4+energy*.3);
  }
  halo(ctx,270,270,75+energy*65,"rgba(255,208,133,ALPHA)",.3+energy*.25);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(270,270,7+energy*5,0,TAU);ctx.fill();
}
function drawRewrite(ctx, stage, fill, time) {
  halo(ctx,270,270,190,"rgba(116,143,255,ALPHA)",.2);
  const y1=stage<2?210:180,y2=stage<2?330:360;
  const width1=stage<2?260:mix(260,145,fill),width2=stage<2?150:mix(150,270,fill);
  line(ctx,[[270-width1/2,y1],[270+width1/2,y1]],"#aebaff",4,.6);
  line(ctx,[[270-width2/2,y2],[270+width2/2,y2]],"#ffdda1",5,.82);
  for(let i=0;i<12;i++){const x=90+i*30;halo(ctx,x,y1,7,"rgba(150,170,255,ALPHA)",.45);halo(ctx,x,y2,8,"rgba(255,211,143,ALPHA)",.5);}
  if(stage>=3){line(ctx,[[270,245],[270,295]],"#ffe0a0",3,.8);halo(ctx,270,270,35,"rgba(255,220,155,ALPHA)",.5);}
}
function drawTransition(ctx, stage, fill, time) {
  halo(ctx,270,270,205,"rgba(111,145,255,ALPHA)",.2);
  const w=stage<2?150:mix(150,310,fill),h=stage<2?230:mix(230,310,fill);
  ctx.save();ctx.strokeStyle="rgba(183,196,255,.65)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(270-w/2,400);ctx.lineTo(270-w/2,160);ctx.quadraticCurveTo(270,95,270+w/2,160);ctx.lineTo(270+w/2,400);ctx.stroke();ctx.restore();
  const x=270+(stage===3?Math.sin(time*.3)*24:0);
  halo(ctx,x,275,stage===4?110:55,"rgba(255,211,143,ALPHA)",.65);
  line(ctx,[[270,390],[270,310],[x,275]],"#ffe0a0",3,.75);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(x,275,6,0,TAU);ctx.fill();
}


function drawInnerSafety(ctx, stage, fill, time) {
  halo(ctx,270,270,210,"rgba(105,143,255,ALPHA)",.2);
  const r=stage<2?130:stage<4?95:155;
  for(let i=0;i<3;i++){arc(ctx,270,280,r+i*25,Math.PI*1.08,Math.PI*1.92,i===stage%3?"#ffdda0":"rgba(171,190,255,.38)",i===stage%3?4:2,.8);}
  const g=ctx.createLinearGradient(270,125,270,420);g.addColorStop(0,"rgba(255,215,150,.08)");g.addColorStop(1,"rgba(255,215,150,.38)");
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(115,390);ctx.quadraticCurveTo(270,70,425,390);ctx.fill();
  halo(ctx,270,300,stage===5?82:48,"rgba(255,215,151,ALPHA)",.55);
}
function drawUnload(ctx, stage, fill, time) {
  halo(ctx,270,270,195,"rgba(115,146,255,ALPHA)",.2);
  const count=stage===0?3:stage===1?3:stage===2?2:1;
  for(let i=0;i<3;i++){
    const x=170+i*100,y=180+(i%2)*95,active=i<count;
    const yy=active&&stage>=2?mix(y,390,fill):y;
    arc(ctx,x,yy,active?28:18,0,TAU,active?"#ffd69a":"rgba(170,190,255,.3)",3,.7);
    halo(ctx,x,yy,active?54:26,active?"rgba(255,210,140,ALPHA)":"rgba(135,160,255,ALPHA)",active?.65:.2);
    if(active){ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(x,yy,5,0,TAU);ctx.fill();}
  }
  line(ctx,[[105,420],[435,420]],"rgba(175,193,255,.38)",2,.8);
}
function drawTension(ctx, stage, fill, time) {
  halo(ctx,270,270,195,"rgba(116,145,255,ALPHA)",.2);
  const gap=stage<2?42:mix(42,190,fill);
  for(let i=0;i<5;i++){
    const y=150+i*60;
    line(ctx,[[270-gap/2,y],[270-gap/2-65,y]],"#aebaff",3,.65);
    line(ctx,[[270+gap/2,y],[270+gap/2+65,y]],"#ffd79d",3,.65);
  }
  arc(ctx,270,270,Math.max(25,gap*.48),0,TAU,"#ffe0a5",3,.7);
  halo(ctx,270,270,50+fill*40,"rgba(255,215,151,ALPHA)",.5);
}
function drawUnhook(ctx, stage, fill, time) {
  halo(ctx,270,270,190,"rgba(115,146,255,ALPHA)",.2);
  const x=stage<2?mix(210,310,fill):mix(310,430,fill),y=250+Math.sin(time*.3)*12;
  for(let i=0;i<4;i++)arc(ctx,210,250,28+i*22,-1.1,1.1,"rgba(166,185,255,.3)",2,.8);
  line(ctx,[[110,250],[x-28,y]],"#aebaff",2,.5);
  halo(ctx,x,y,stage>=2?66:42,"rgba(255,212,145,ALPHA)",.7);
  arc(ctx,x,y,stage>=3?40:24,0,TAU,"#ffe0a5",3,.8);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();
}
function drawReturn(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(112,146,255,ALPHA)",.2);
  const radii=[160,120,80,42];
  radii.forEach((r,i)=>arc(ctx,270,270,r,0,TAU,i===Math.min(stage,3)?"#ffdda0":"rgba(169,189,255,.3)",i===Math.min(stage,3)?4:2,.8));
  const a=-Math.PI/2+stage*.7,r=stage>=4?30:120,x=270+Math.cos(a)*r,y=270+Math.sin(a)*r;
  halo(ctx,x,y,42,"rgba(255,215,151,ALPHA)",.75);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fill();
}
function drawRepair(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(110,144,255,ALPHA)",.2);
  const left=[135,270],right=[405,270],mid=[270,270];
  arc(ctx,left[0],left[1],46,0,TAU,"#aebaff",3,.8);
  arc(ctx,right[0],right[1],46,0,TAU,"#ffd89e",3,.8);
  const bridge=stage<4?fill:1-fill;
  const bx=mix(left[0],right[0],bridge),by=270-Math.sin(bridge*Math.PI)*82;
  line(ctx,[left,mid,[bx,by],right],"#ffe0a4",stage>=5?5:3,.8);
  halo(ctx,bx,by,stage>=5?56:34,"rgba(255,216,150,ALPHA)",.75);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(bx,by,5,0,TAU);ctx.fill();
}


function drawSignals(ctx, stage, fill, time) {
  halo(ctx,270,270,190,"rgba(111,145,255,ALPHA)",.2);
  const values=[0.35,0.7,0.48,0.8,0.3,0.55],v=values[Math.min(stage,5)];
  for(let i=0;i<5;i++){const a=i/5*TAU-Math.PI/2,x=270+Math.cos(a)*145,y=270+Math.sin(a)*145;arc(ctx,x,y,22,0,TAU,i===stage%5?"#ffd99e":"rgba(168,188,255,.35)",3,.75);halo(ctx,x,y,28,"rgba(255,211,143,ALPHA)",i===stage%5?.55:.18);}
  const pts=[];for(let i=0;i<=64;i++){const x=55+i*6.7,p=i/64;pts.push([x,270+Math.sin(p*TAU*3+time*.3)*v*85]);}
  line(ctx,pts,"#ffdda0",4,.82);halo(ctx,270,270,35+v*45,"rgba(255,211,143,ALPHA)",.35);
}
function drawReset(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(111,145,255,ALPHA)",.2);
  const progress=stage<3?stage/3:1-fill*.25;
  for(let i=0;i<5;i++){const r=40+i*32;arc(ctx,270,270,r,-Math.PI/2,-Math.PI/2+TAU*progress,"#aebaff",i===stage?5:2,i===stage?.88:.32);}
  const r=160-progress*80;halo(ctx,270,270,r,"rgba(255,211,143,ALPHA)",.2+progress*.2);
  ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(270,270,6,0,TAU);ctx.fill();
}
function drawOverthinking(ctx, stage, fill, time) {
  halo(ctx,270,270,200,"rgba(111,145,255,ALPHA)",.2);
  for(let i=0;i<6;i++){const a=i/6*TAU-Math.PI/2,r=stage<2?130:stage===2?95:stage===3?155:190,x=270+Math.cos(a)*r,y=270+Math.sin(a)*r;arc(ctx,x,y,24,0,TAU,i===stage%6?"#ffdda0":"rgba(170,188,255,.35)",3,.75);halo(ctx,x,y,32,"rgba(255,210,140,ALPHA)",i===stage%6?.7:.18);}
  const r=stage<4?mix(32,110,fill):mix(110,22,fill);
  arc(ctx,270,270,r,-Math.PI*.8,Math.PI*.8,"#ffe0a0",4,.8);
  halo(ctx,270,270,36,"rgba(255,220,158,ALPHA)",.45);
}
function drawSighTone(ctx, stage, fill, time) {
  halo(ctx,270,270,195,"rgba(115,145,255,ALPHA)",.2);
  const levels=stage===0?[.35,.75]:stage===1?[.95,.2]:stage===2?[.55,.55]:stage===3?[.25,.7]:[.5,.8];
  for(let k=0;k<2;k++){
    const pts=[];for(let i=0;i<=60;i++){const p=i/60,x=45+p*450,y=270+(k?55:-55)+Math.sin(p*TAU*2+time*.2+k)*levels[k]*55;pts.push([x,y]);}
    line(ctx,pts,k?"#ffd89d":"#aebaff",k===stage%2?4:2,k===stage%2?.8:.32);
  }
  const r=stage===3?90:40+fill*60;arc(ctx,270,270,r,0,TAU,"#ffe0a0",3,.7);halo(ctx,270,270,r,"rgba(255,213,145,ALPHA)",.25);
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
    "five-senses": drawSenses,
    "thought-observation": drawThought,
    "emotional-acceptance": drawAcceptance,
    "mindful-listening": drawListening,
    "self-compassion": drawCompassion,
    "release-the-loop": drawRelease,
    "body-scan": drawBodyScan,
    "sensory-grounding": drawSensoryGround,
    "thought-vs-fact": drawThoughtFact,
    rumination: drawRumination,
    "weather-report": drawWeather,
    "moment-of-perspective": drawPerspective,
    "pre-conversation": drawIntention,
    "stimulus-response": drawPauseGap,
    triggers: drawTrigger,
    activation: drawActivation,
    "before-you-respond": drawRewrite,
    transitions: drawTransition,
    "inner-safety": drawInnerSafety,
    "bandwidth-unload": drawUnload,
    "tension-space": drawTension,
    "ego-unhook": drawUnhook,
    "return-to-yourself": drawReturn,
    "after-difficult": drawRepair,
    "body-signals": drawSignals,
    "ninety-second-reset": drawReset,
    "overthinking-pause": drawOverthinking,
    "sigh-tone": drawSighTone,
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
