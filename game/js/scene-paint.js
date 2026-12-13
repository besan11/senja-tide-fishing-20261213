// SENJA TIDE — the place itself: sky by day-phase, lighthouse, pier,
// angler with a bending rod, and a cross-section sea you can read fish in.

export const VIEW = { w: 1280, h: 720, waterY: 318, pierY: 318, anglerX: 300 };

function seeded(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

export function paintSky(ctx, phase, weather, t) {
  const { w, waterY } = VIEW;
  const grad = ctx.createLinearGradient(0, 0, 0, waterY);
  grad.addColorStop(0, phase.sky[0]);
  grad.addColorStop(0.62, phase.sky[1]);
  grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, waterY);

  if (phase.id === "night") {
    ctx.fillStyle = "rgba(255,255,240,.9)";
    for (let i = 0; i < 90; i++) {
      const sx = seeded(i) * w, sy = seeded(i + 200) * waterY * 0.72;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
      ctx.globalAlpha = 0.35 + 0.6 * tw;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // moon with a bite of shadow
    ctx.fillStyle = "#f4ecd2";
    ctx.beginPath(); ctx.arc(1046, 84, 30, 0, 7); ctx.fill();
    ctx.fillStyle = phase.sky[0];
    ctx.beginPath(); ctx.arc(1062, 74, 26, 0, 7); ctx.fill();
  } else {
    const sunX = phase.id === "dawn" ? 980 : phase.id === "noon" ? 700 : 1010;
    const sunY = waterY * phase.sunY;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
    glow.addColorStop(0, "rgba(255,236,180,.95)");
    glow.addColorStop(0.25, "rgba(255,190,110,.45)");
    glow.addColorStop(1, "rgba(255,170,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    ctx.fillStyle = phase.id === "noon" ? "#fff6d8" : "#ffd9a0";
    ctx.beginPath(); ctx.arc(sunX, sunY, phase.id === "noon" ? 30 : 42, 0, 7); ctx.fill();
  }

  // clouds drifting with the weather
  const drift = weather.id === "breeze" ? 14 : 5;
  ctx.fillStyle = phase.id === "night" ? "rgba(30,45,80,.85)" : "rgba(255,244,230,.75)";
  for (let i = 0; i < 7; i++) {
    const cx = ((seeded(i + 40) * 1500 + t * drift * (0.6 + seeded(i))) % 1500) - 120;
    const cy = 34 + seeded(i + 80) * 120;
    const s = 0.7 + seeded(i + 9) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, 7);
    ctx.ellipse(cx + 44 * s, cy + 5, 52 * s, 13 * s, 0, 0, 7);
    ctx.ellipse(cx - 48 * s, cy + 6, 46 * s, 12 * s, 0, 0, 7);
    ctx.fill();
  }

  // far headlands, two ridges deep
  ridge(ctx, waterY, 128, phase.id === "night" ? "#16263f" : "#5e6b8c", 11);
  ridge(ctx, waterY, 76, phase.id === "night" ? "#0e1c30" : "#3d4a68", 29);

  // birds heading home at dusk
  if (phase.id === "dusk" || phase.id === "dawn") {
    ctx.strokeStyle = "rgba(30,25,45,.8)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const bx = 560 + i * 46 + Math.sin(t * 0.7 + i) * 8;
      const by = 92 + (i % 3) * 22 + Math.cos(t * 1.3 + i * 2) * 4;
      const flap = Math.sin(t * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 13, by + flap);
      ctx.stroke();
    }
  }
  if (weather.id === "rain") paintRain(ctx, t, waterY);
}

function ridge(ctx, baseY, height, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= VIEW.w; x += 64) {
    const y = baseY - height * (0.35 + seeded(seed + x / 64) * 0.85);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.w, baseY);
  ctx.closePath();
  ctx.fill();
}

function paintRain(ctx, t, untilY) {
  ctx.strokeStyle = "rgba(200,225,245,.45)"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const rx = (seeded(i + 500) * 1400 + t * 130) % 1400 - 60;
    const ry = (seeded(i + 700) * untilY + t * 520) % untilY;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
  }
  ctx.stroke();
}

export function paintLighthouse(ctx, phase, t) {
  const x = 1128, base = VIEW.waterY;
  // rocky point
  ctx.fillStyle = "#2c3444";
  ctx.beginPath();
  ctx.moveTo(x - 92, base + 6); ctx.lineTo(x - 30, base - 44);
  ctx.lineTo(x + 44, base - 40); ctx.lineTo(x + 104, base + 6);
  ctx.closePath(); ctx.fill();
  // striped tower
  const top = base - 196;
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#e8e2d4" : "#c64b3f";
    const y0 = top + 26 + i * 30;
    const wTop = 17 + i * 2.2, wBot = 19 + i * 2.2;
    ctx.beginPath();
    ctx.moveTo(x - wTop, y0); ctx.lineTo(x + wTop, y0);
    ctx.lineTo(x + wBot, y0 + 30); ctx.lineTo(x - wBot, y0 + 30);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#22303f";
  ctx.fillRect(x - 21, top + 8, 42, 20);
  ctx.beginPath(); ctx.moveTo(x - 26, top + 10); ctx.lineTo(x, top - 16); ctx.lineTo(x + 26, top + 10);
  ctx.closePath(); ctx.fill();
  // lamp + sweeping beam after dark
  const lampOn = phase.id === "night" || phase.id === "dusk";
  ctx.fillStyle = lampOn ? "#ffe9a8" : "#9db8c4";
  ctx.fillRect(x - 12, top + 12, 24, 13);
  if (lampOn) {
    const ang = Math.sin(t * 0.45) * 0.5 + Math.PI * 0.94;
    const grad = ctx.createLinearGradient(x, top + 18, x + Math.cos(ang) * 560, top + 18 + Math.sin(ang) * 560);
    grad.addColorStop(0, "rgba(255,233,168,.34)");
    grad.addColorStop(1, "rgba(255,233,168,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, top + 18);
    ctx.lineTo(x + Math.cos(ang - 0.07) * 560, top + 18 + Math.sin(ang - 0.07) * 560);
    ctx.lineTo(x + Math.cos(ang + 0.07) * 560, top + 18 + Math.sin(ang + 0.07) * 560);
    ctx.closePath(); ctx.fill();
  }
  // keeper's hut, one warm window
  ctx.fillStyle = "#e8e2d4"; ctx.fillRect(x + 38, base - 66, 52, 34);
  ctx.fillStyle = "#8e332c";
  ctx.beginPath(); ctx.moveTo(x + 32, base - 66); ctx.lineTo(x + 64, base - 86); ctx.lineTo(x + 96, base - 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = lampOn ? "#ffd34d" : "#5e7d8c";
  ctx.fillRect(x + 56, base - 56, 13, 13);
}

export function paintSea(ctx, spot, phase, weather, t) {
  const { w, h, waterY } = VIEW;
  const grad = ctx.createLinearGradient(0, waterY, 0, h);
  const deep = phase.id === "night" ? "#06203a" : "#0a3d5c";
  grad.addColorStop(0, spot.tint);
  grad.addColorStop(0.45, phase.id === "night" ? "#0a3050" : "#11607e");
  grad.addColorStop(1, deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, waterY, w, h - waterY);

  // sun glitter path on the surface
  if (phase.id !== "night") {
    ctx.fillStyle = phase.id === "noon" ? "rgba(255,255,235,.5)" : "rgba(255,190,110,.55)";
    for (let i = 0; i < 46; i++) {
      const gx = 880 + (seeded(i + 900) - 0.5) * (120 + i * 5);
      const gy = waterY + 4 + seeded(i + 950) * 90;
      const len = 14 + seeded(i) * 44 * (1 - (gy - waterY) / 130);
      ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 2.2 + i * 1.3));
      ctx.fillRect(gx - len / 2, gy, len, 2.6);
    }
    ctx.globalAlpha = 1;
  }

  // light rays slanting down
  ctx.fillStyle = phase.id === "night" ? "rgba(140,190,230,.05)" : "rgba(255,240,200,.07)";
  for (let i = 0; i < 6; i++) {
    const rx = 380 + i * 150 + Math.sin(t * 0.4 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(rx, waterY); ctx.lineTo(rx + 54, waterY);
    ctx.lineTo(rx + 150, h); ctx.lineTo(rx + 40, h);
    ctx.closePath(); ctx.fill();
  }

  paintSeabed(ctx, spot, t);

  // surface wave line, choppier in a breeze
  const amp = weather.id === "breeze" ? 4.4 : weather.id === "still" ? 1.2 : 2.6;
  ctx.strokeStyle = "rgba(235,250,252,.85)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 14) {
    const y = waterY + Math.sin(x * 0.028 + t * 2.6) * amp + Math.sin(x * 0.011 - t * 1.7) * amp * 0.7;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(190,230,240,.35)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 18) {
    const y = waterY + 13 + Math.sin(x * 0.02 - t * 2.1) * amp;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // drifting bubbles + plankton sparkle
  ctx.fillStyle = "rgba(220,245,250,.5)";
  for (let i = 0; i < 34; i++) {
    const bx = seeded(i + 300) * w;
    const by = h - ((seeded(i + 340) * 380 + t * (9 + seeded(i) * 14)) % 380);
    ctx.globalAlpha = 0.14 + seeded(i + 380) * 0.4;
    ctx.beginPath(); ctx.arc(bx, by, 1.4 + seeded(i + 320) * 2.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintSeabed(ctx, spot, t) {
  const { w, h } = VIEW;
  // sand shelf
  ctx.fillStyle = spot.id === "mangrove" ? "#4a4232" : "#8a7a56";
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 80) ctx.lineTo(x, h - 26 - seeded(x / 80 + 60) * 30);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,200,.18)";
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.ellipse(seeded(i + 1100) * w, h - 12 - seeded(i + 1150) * 34, 16 + seeded(i) * 26, 4, 0, 0, 7);
    ctx.fill();
  }

  if (spot.id === "reef") {
    coral(ctx, 520, h - 44, "#e87a8c", 1.15, t);
    coral(ctx, 760, h - 38, "#f2a65a", 0.9, t);
    coral(ctx, 1010, h - 48, "#c65a8c", 1.3, t);
    coral(ctx, 640, h - 30, "#7fd4c4", 0.7, t);
    kelp(ctx, 430, h - 30, 120, "#2e8c6b", t);
    kelp(ctx, 900, h - 34, 150, "#257a5c", t + 2);
  } else if (spot.id === "mangrove") {
    for (const rx of [470, 690, 930]) mangroveRoots(ctx, rx, h, t);
    kelp(ctx, 560, h - 26, 90, "#3d7a4a", t);
    kelp(ctx, 820, h - 28, 110, "#2e6b3e", t + 1);
  } else if (spot.id === "deep") {
    rock(ctx, 560, h - 30, 120, 64);
    rock(ctx, 880, h - 26, 160, 84);
    rock(ctx, 1090, h - 22, 96, 48);
    kelp(ctx, 700, h - 30, 170, "#1e6b5c", t);
    kelp(ctx, 990, h - 28, 140, "#17594c", t + 3);
  } else {
    kelp(ctx, 520, h - 28, 130, "#2e8c6b", t);
    kelp(ctx, 820, h - 30, 100, "#257a5c", t + 1.4);
    coral(ctx, 1010, h - 36, "#e87a8c", 0.8, t);
    rock(ctx, 660, h - 24, 90, 40);
  }
}

function coral(ctx, x, y, color, s, t) {
  ctx.strokeStyle = color; ctx.lineCap = "round";
  const branch = (bx, by, ang, len, wid, depth) => {
    if (depth === 0 || len < 6) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(bx, by, wid * 1.15, 0, 7); ctx.fill();
      return;
    }
    const sway = Math.sin(t * 1.4 + bx * 0.05) * 0.03;
    const ex = bx + Math.cos(ang + sway) * len;
    const ey = by + Math.sin(ang + sway) * len;
    ctx.lineWidth = wid;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    branch(ex, ey, ang - 0.42, len * 0.74, wid * 0.72, depth - 1);
    branch(ex, ey, ang + 0.38, len * 0.78, wid * 0.72, depth - 1);
  };
  branch(x, y, -Math.PI / 2, 40 * s, 9 * s, 4);
}

function kelp(ctx, x, y, height, color, t) {
  ctx.strokeStyle = color; ctx.lineCap = "round";
  for (let blade = -1; blade <= 1; blade++) {
    ctx.lineWidth = 7 - Math.abs(blade) * 2;
    ctx.beginPath();
    ctx.moveTo(x + blade * 13, y);
    for (let seg = 1; seg <= 5; seg++) {
      const sy = y - (height / 5) * seg;
      const sx = x + blade * 13 + Math.sin(t * 1.6 + seg * 0.9 + blade) * seg * 4.4;
      ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
}

function mangroveRoots(ctx, x, h, t) {
  ctx.strokeStyle = "#4a3826"; ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    ctx.lineWidth = 8 - Math.abs(i);
    ctx.beginPath();
    ctx.moveTo(x + i * 8, VIEW.waterY - 6);
    ctx.quadraticCurveTo(x + i * 34, h - 130, x + i * 52, h - 24);
    ctx.stroke();
  }
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x, VIEW.waterY - 4); ctx.lineTo(x - 6, VIEW.waterY - 92); ctx.stroke();
  ctx.fillStyle = "rgba(46,107,62,.92)";
  ctx.beginPath(); ctx.ellipse(x - 8, VIEW.waterY - 112, 88, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(61,140,80,.92)";
  ctx.beginPath(); ctx.ellipse(x - 42, VIEW.waterY - 134, 56, 24, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 34, VIEW.waterY - 128, 48, 21, 0, 0, 7); ctx.fill();
}

function rock(ctx, x, y, wdt, hgt) {
  ctx.fillStyle = "#3d4a56";
  ctx.beginPath();
  ctx.moveTo(x - wdt / 2, y);
  ctx.lineTo(x - wdt * 0.28, y - hgt);
  ctx.lineTo(x + wdt * 0.12, y - hgt * 1.12);
  ctx.lineTo(x + wdt / 2, y - hgt * 0.4);
  ctx.lineTo(x + wdt / 2, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(160,200,190,.28)";
  ctx.beginPath();
  ctx.moveTo(x - wdt * 0.28, y - hgt);
  ctx.lineTo(x + wdt * 0.12, y - hgt * 1.12);
  ctx.lineTo(x + wdt * 0.2, y - hgt * 0.55);
  ctx.lineTo(x - wdt * 0.1, y - hgt * 0.5);
  ctx.closePath(); ctx.fill();
}

// Pier + angler. rodBend 0..1 pulls the tip toward the fish; returns tip point.
export function paintPierAndAngler(ctx, t, rodBend, casting) {
  const { pierY, anglerX } = VIEW;
  // posts down into the water
  ctx.fillStyle = "#4a3826";
  for (const px of [70, 190, 310, 424]) {
    ctx.fillRect(px, pierY - 4, 15, 210);
    ctx.fillStyle = "rgba(120,90,60,.8)";
    ctx.fillRect(px, pierY - 4, 4, 210);
    ctx.fillStyle = "#4a3826";
  }
  // planks
  for (let x = 18; x < 472; x += 38) {
    ctx.fillStyle = (x / 38) % 2 ? "#7a5a3a" : "#86643f";
    ctx.fillRect(x, pierY - 14, 35, 13);
  }
  ctx.fillStyle = "#5e4630";
  ctx.fillRect(14, pierY - 3, 464, 7);
  // lantern post + crate + bucket of bait
  ctx.fillStyle = "#3d2c1c"; ctx.fillRect(96, pierY - 118, 7, 104);
  ctx.fillStyle = "#ffd34d";
  ctx.beginPath(); ctx.arc(99, pierY - 126, 11, 0, 7); ctx.fill();
  ctx.strokeStyle = "#3d2c1c"; ctx.lineWidth = 3;
  ctx.strokeRect(87, pierY - 140, 24, 28);
  ctx.fillStyle = "#8a6b45"; ctx.fillRect(150, pierY - 52, 46, 38);
  ctx.strokeStyle = "#5e4630"; ctx.lineWidth = 3; ctx.strokeRect(150, pierY - 52, 46, 38);
  ctx.beginPath(); ctx.moveTo(150, pierY - 33); ctx.lineTo(196, pierY - 33); ctx.stroke();
  ctx.fillStyle = "#b03a30";
  ctx.beginPath();
  ctx.moveTo(404, pierY - 42); ctx.lineTo(438, pierY - 42);
  ctx.lineTo(433, pierY - 13); ctx.lineTo(409, pierY - 13);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8dcc4";
  ctx.beginPath(); ctx.ellipse(421, pierY - 42, 17, 5, 0, 0, 7); ctx.fill();

  // the angler — hat, shirt, leaning into the fight
  const lean = rodBend * 0.22 + (casting ? Math.sin(t * 9) * 0.05 : 0);
  const hipX = anglerX, hipY = pierY - 62;
  const shX = hipX + Math.sin(lean) * 52 + 6, shY = hipY - 50;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2e3d4d"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX - 17, pierY - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 24, pierY - 14); ctx.stroke();
  ctx.strokeStyle = "#c65a3a"; ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(shX, shY); ctx.stroke();
  // head + straw hat
  ctx.fillStyle = "#c98a5e";
  ctx.beginPath(); ctx.arc(shX + 4, shY - 17, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#e3c078";
  ctx.beginPath(); ctx.ellipse(shX + 4, shY - 26, 27, 7, lean * 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(shX + 4, shY - 31, 15, 9, lean * 0.4, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#a83a30"; ctx.fillRect(shX - 11, shY - 29, 30, 5);

  // rod: butt in both hands, tip bending toward the water under load
  const handX = shX + 34, handY = shY + 16;
  const rodLen = 252;
  const baseAng = -0.72 + rodBend * 0.55 - (casting ? 0.5 : 0);
  const tipX = handX + Math.cos(baseAng) * rodLen - rodBend * 46;
  const tipY = handY + Math.sin(baseAng) * rodLen + rodBend * 88;
  const midX = handX + Math.cos(baseAng) * rodLen * 0.55;
  const midY = handY + Math.sin(baseAng) * rodLen * 0.55 + rodBend * 20;
  ctx.strokeStyle = "#8a6b45"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(handX - 26, handY + 20); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.strokeStyle = "#3d4a56"; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // reel
  ctx.fillStyle = "#22303f";
  ctx.beginPath(); ctx.arc(handX + 8, handY + 13, 11, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9d6d2"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(handX + 8, handY + 13, 7, t * (2 + rodBend * 9), t * (2 + rodBend * 9) + 4.2); ctx.stroke();
  // arms to the rod
  ctx.strokeStyle = "#c98a5e"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(shX, shY + 6); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(shX, shY + 10); ctx.lineTo(handX - 14, handY + 12); ctx.stroke();
  return { tipX, tipY, handX, handY };
}
