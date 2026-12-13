// SENJA TIDE — the loop: charge a cast, read the nibble, hook on the dip,
// then fight by tension: hold to reel, release before the red snaps you.
// Spots, day-phases, weather and bait decide who bites; the shop decides
// whether you can hold them; the log counts what the day was worth.

import {
  SPOTS, PHASES, WEATHERS, BAITS, QUESTS,
  speciesById, gearById, biteTable, rollSpecies, rollWeight, coinValue,
} from "./species-data.js";
import { paintFish } from "./fish-paint.js";
import { VIEW, paintSky, paintSea, paintLighthouse, paintPierAndAngler } from "./scene-paint.js";
import {
  renderAll, renderTop, setPrompt, setTension,
  showBanner, hideBanner, showBiteMark, hideBiteMark, togglePanel, questProgress,
} from "./panels.js";
import { ensureAudio, sfx } from "./audio-synth.js";

const canvas = document.getElementById("sea");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
let seed = Number(params.get("seed") || 7);
function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

const state = {
  mode: "idle", // idle | charging | casting | waiting | bite | fight | landed | message
  coins: 40,
  spotIdx: 0, phaseIdx: 0, weatherIdx: 1,
  baitId: "shrimp", baitsOwned: ["shrimp"],
  gear: { rod: "rod1", line: "line1", net: "net1" },
  log: [], quest: { ...QUESTS[0], done: false }, questIdx: 0,
  casts: 0, charge: 0, chargeDir: 1, holding: false,
  lure: { x: 560, y: VIEW.waterY, vx: 0, vy: 0, depth: 90 },
  waitTimer: 0, nibbleTimer: 0, biteTimer: 0,
  hooked: null, // {species, kg, x, y, dir, stamina, tension, redTime, runTimer, running}
  messageTimer: 0, bannerTimer: 0,
  ambient: [], particles: [], rings: [],
  muted: false, shotFreeze: false, reelClickTimer: 0,
};

const callbacks = {
  onSpot(i) { pickSpot(i); },
  onBuy(next) { buyGear(next); },
  onBait(bait) { pickBait(bait); },
};

function spot() { return SPOTS[state.spotIdx]; }
function phase() { return PHASES[state.phaseIdx]; }
function weather() { return WEATHERS[state.weatherIdx]; }
function rod() { return gearById(state.gear.rod); }
function lineKg() { return gearById(state.gear.line).strength; }

function likelyFish() {
  const rows = biteTable(spot().id, phase().id, state.baitId)
    .sort((a, b) => b.weight - a.weight).slice(0, 2);
  return rows.map((r) => r.species.name).join(" & ");
}

function idlePrompt() {
  setPrompt(spot().name + " at " + phase().name.split(" ")[0].toLowerCase() +
    ": " + likelyFish() + " hunt here — hold SPACE to cast");
}

function refresh() { renderAll(state, callbacks); }

// ---------- ambient life ----------
function stockAmbient() {
  state.ambient = [];
  const rows = biteTable(spot().id, phase().id, state.baitId);
  for (let i = 0; i < 9; i++) {
    const row = rows[Math.floor(rand() * rows.length)];
    state.ambient.push({
      species: row.species,
      x: 430 + rand() * 760,
      y: VIEW.waterY + 55 + rand() * 290,
      dir: rand() < 0.5 ? 1 : -1,
      speed: 14 + rand() * 30,
      len: 44 + rand() * 58,
      phase: rand() * 9,
    });
  }
}

function updateAmbient(dt, t) {
  for (const f of state.ambient) {
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(t * 1.3 + f.phase) * 9 * dt;
    if (f.x > 1240) f.dir = -1;
    if (f.x < 400) f.dir = 1;
    // a curious fish drifts toward a waiting lure
    if ((state.mode === "waiting" || state.mode === "bite") && f === state.ambient[0]) {
      f.x += (state.lure.x - 46 - f.x) * dt * 0.55;
      f.y += (state.lure.y + state.lure.depth - f.y) * dt * 0.55;
      f.dir = state.lure.x >= f.x ? 1 : -1;
    }
  }
}

// ---------- shop / choices ----------
function pickSpot(i) {
  if (state.mode === "fight" || state.mode === "casting") return;
  state.spotIdx = i;
  ensureAudio(); sfx.ui();
  stockAmbient(); refresh(); idlePrompt();
}

function buyGear(next) {
  ensureAudio();
  if (state.coins < next.price) {
    setPrompt(next.name + " costs " + next.price + "c — land a few more first", "danger");
    return;
  }
  state.coins -= next.price;
  state.gear[next.slot] = next.id;
  sfx.coin();
  setPrompt(next.name + " fitted — " + next.blurb, "hot");
  refresh();
}

function pickBait(bait) {
  ensureAudio();
  if (!state.baitsOwned.includes(bait.id)) {
    if (state.coins < bait.price) {
      setPrompt(bait.name + " unlocks for " + bait.price + "c", "danger");
      return;
    }
    state.coins -= bait.price;
    state.baitsOwned.push(bait.id);
    sfx.coin();
  } else sfx.ui();
  state.baitId = bait.id;
  stockAmbient(); refresh(); idlePrompt();
}

function cycleBait(step) {
  const owned = BAITS.filter((b) => state.baitsOwned.includes(b.id));
  const i = owned.findIndex((b) => b.id === state.baitId);
  pickBait(owned[(i + step + owned.length) % owned.length]);
}

// ---------- the cast ----------
function pressDown() {
  ensureAudio();
  if (state.holding) return;
  state.holding = true;
  if (state.mode === "idle" || state.mode === "message") {
    state.mode = "charging";
    state.charge = 0; state.chargeDir = 1;
    hideBanner();
  } else if (state.mode === "bite") {
    hookFish();
  } else if (state.mode === "waiting") {
    // struck at a nibble: the fish spooks, the wait starts over, longer
    sfx.plip();
    splash(state.lure.x, VIEW.waterY, 8, 0.5);
    state.waitTimer = 3.2 + rand() * 3;
    setPrompt("Too soon — that was a nibble. Wait for the bobber to dive…", "danger");
  }
}

function pressUp() {
  if (!state.holding) return;
  state.holding = false;
  if (state.mode === "charging") launchCast();
}

function launchCast() {
  const power = 0.25 + state.charge * 0.75;
  const reach = (430 + power * 540) * rod().cast;
  state.lure.x = 470;
  state.lure.y = VIEW.waterY - 190;
  state.lure.vx = reach / 1.05;
  state.lure.vy = -330 - power * 130;
  state.lure.depth = spot().depth === "deep" ? 210 : spot().depth === "mid" ? 140 : 85;
  state.mode = "casting";
  state.casts++;
  sfx.cast();
  setPrompt("Cast away — " + Math.round(reach / 28) + " m to the " + spot().name.toLowerCase() + "…");
}

function landLure() {
  state.lure.y = VIEW.waterY;
  state.mode = "waiting";
  state.waitTimer = (2.4 + rand() * 3.6) / weather().bite;
  state.nibbleTimer = 0.9 + rand();
  splash(state.lure.x, VIEW.waterY, 16, 1);
  ring(state.lure.x);
  sfx.plip();
  setPrompt("Bobber down. Watch it — nibbles tease, a dive means strike!");
}

function startBite() {
  state.mode = "bite";
  state.biteTimer = 0.95;
  const species = rollSpecies(spot().id, phase().id, state.baitId, rand);
  state.hooked = { species, kg: rollWeight(species, rand) };
  showBiteMark(state.lure.x / VIEW.w, (VIEW.waterY - 26) / VIEW.h);
  splash(state.lure.x, VIEW.waterY, 12, 0.8);
  ring(state.lure.x);
  sfx.bite();
  setPrompt("IT DIVES — SPACE / CLICK TO HOOK!", "hot");
}

function hookFish() {
  hideBiteMark();
  const h = state.hooked;
  h.x = state.lure.x;
  h.y = VIEW.waterY + state.lure.depth;
  h.dir = 1;
  h.stamina = 0.55 + h.species.power * 0.3 + h.kg * 0.05;
  h.tension = 0.34;
  h.redTime = 0;
  h.runTimer = 1.1 + rand();
  h.running = 0;
  state.mode = "fight";
  splash(h.x, VIEW.waterY, 22, 1.3);
  sfx.hook();
  setPrompt("HOOKED! Hold to reel — release in the red or the line snaps", "hot");
}

function loseFish(reason) {
  const name = state.hooked ? state.hooked.species.name : "fish";
  state.hooked = null;
  state.mode = "message";
  state.messageTimer = 2.4;
  hideBiteMark();
  if (reason === "snap") { sfx.snap(); setPrompt("SNAP! The " + name + " took your line — ease off in the red", "danger"); }
  else if (reason === "slack") setPrompt("Slack line… the " + name + " shook the hook. Keep gentle tension", "danger");
  else setPrompt("It slipped away at the pier — a wider net lands those", "danger");
  advanceClock();
}

function landFish() {
  const h = state.hooked;
  const value = coinValue(h.species, h.kg);
  state.log.push({ name: h.species.name, kg: h.kg, value, rarity: h.species.rarity });
  state.coins += value;
  state.mode = "landed";
  state.bannerTimer = 3.0;
  splash(486, VIEW.waterY, 42, 1.9);
  ring(486);
  sfx.land(h.species.rarity === "legend");
  showBanner(
    h.species.rarity === "legend" ? "★ LEGEND LANDED ★" : "LANDED!",
    h.species.name,
    h.kg.toFixed(1) + " kg · +" + value + " coins · catch #" + state.log.length +
      " counted · day worth " + state.log.reduce((a, c) => a + c.value, 0) + "c"
  );
  setPrompt(h.species.name + " in the log — worth " + value + "c. Cast again when ready", "hot");
  checkQuest();
  refresh();
  advanceClock();
}

function checkQuest() {
  const q = state.quest;
  if (!q.done && questProgress(state) >= q.goal) {
    q.done = true;
    state.coins += q.reward;
    sfx.quest();
    setTimeout(() => {
      state.questIdx = (state.questIdx + 1) % QUESTS.length;
      state.quest = { ...QUESTS[state.questIdx], done: false };
      refresh();
    }, 2600);
  }
}

// every landed or lost fish moves the day on: phase, then weather
function advanceClock() {
  if (state.casts % 3 !== 0) return;
  state.phaseIdx = (state.phaseIdx + 1) % PHASES.length;
  state.weatherIdx = Math.floor(rand() * WEATHERS.length);
  stockAmbient();
  renderTop(state);
}

// ---------- fight physics: tension you read, not a button you mash ----------
function updateFight(dt, t) {
  const h = state.hooked;
  h.runTimer -= dt;
  if (h.runTimer <= 0) {
    h.running = rand() < 0.62 ? 1 : -0.4; // surges away, sometimes charges the pier
    h.runTimer = 0.9 + rand() * 1.3;
    if (h.running > 0 && h.y < VIEW.waterY + 90) splash(h.x, VIEW.waterY, 14, 1);
  }
  const pull = h.species.power * (0.55 + h.kg * 0.09) * (0.35 + h.stamina);
  const reel = state.holding ? rod().reel : 0;
  const target = 0.16 + pull * 0.20 + (state.holding ? 0.30 : -0.10) + h.running * pull * 0.16;
  h.tension += (Math.max(0.02, Math.min(1.25, target)) - h.tension) * Math.min(1, dt * 5.5);

  // distance: reeling wins metres only while tension stays honest
  const gain = reel * 74 * (h.tension > 0.82 ? 0.35 : 1);
  const loss = h.running > 0 ? pull * 30 * (state.holding ? 0.35 : 1) : -14;
  h.x += (loss - gain) * dt;
  h.x = Math.max(452, Math.min(1210, h.x));
  const depthTarget = VIEW.waterY + 46 + (h.x - 452) * 0.30 + Math.sin(t * 2.2) * 16;
  h.y += (depthTarget - h.y) * dt * 2.2;
  h.dir = h.running > 0 ? 1 : -1;

  // stamina drains fastest in the sweet zone — reading beats mashing
  if (h.tension > 0.34 && h.tension < 0.78) h.stamina -= dt * 0.16;
  else if (h.tension >= 0.78) h.stamina -= dt * 0.07;
  h.stamina = Math.max(0.12, h.stamina);

  if (h.tension > 0.96) {
    h.redTime += dt;
    if (h.redTime > 0.65) return loseFish("snap");
    setPrompt("RED ZONE — RELEASE! The " + lineKg() + "kg line is singing!", "danger");
    if (Math.random() < dt * 6) sfx.strain();
  } else if (h.tension < 0.07) {
    h.redTime += dt * 0.8;
    if (h.redTime > 1.5) return loseFish("slack");
    setPrompt("Too slack — gentle hold, keep the line alive…", "danger");
  } else {
    h.redTime = Math.max(0, h.redTime - dt * 2);
    setPrompt(state.holding
      ? "Reeling — tension honest, " + h.species.name + " tiring…"
      : "It runs — let it spend itself, then reel", h.tension > 0.78 ? "danger" : "");
  }

  state.reelClickTimer -= dt;
  if (state.holding && state.reelClickTimer <= 0) {
    sfx.reelClick(h.tension);
    state.reelClickTimer = 0.16 - h.tension * 0.09;
  }
  if (h.y < VIEW.waterY + 34 && Math.random() < dt * 9) splash(h.x, VIEW.waterY, 7, 0.8);

  const landReach = 486 + gearById(state.gear.net).land * 130;
  if (h.x <= landReach && h.stamina < 0.62) landFish();
  else if (h.x <= 458 && h.stamina >= 0.62 && rand() < dt * 0.5) loseFish("pier");
}

// ---------- particles ----------
function splash(x, y, count, power) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + (rand() - 0.5) * 30, y,
      vx: (rand() - 0.5) * 190 * power,
      vy: -(90 + rand() * 230) * power,
      life: 0.55 + rand() * 0.5, r: 1.6 + rand() * 3.2,
    });
  }
}
function ring(x) { state.rings.push({ x, r: 8, life: 1 }); }

function updateParticles(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0 && p.y < VIEW.waterY + 26);
  for (const r of state.rings) { r.r += 95 * dt; r.life -= dt * 0.8; }
  state.rings = state.rings.filter((r) => r.life > 0);
}

// ---------- update ----------
function update(dt, t) {
  updateAmbient(dt, t);
  updateParticles(dt);
  if (state.shotFreeze) return;

  if (state.mode === "charging") {
    state.charge += state.chargeDir * dt * 1.15;
    if (state.charge > 1) { state.charge = 1; state.chargeDir = -1; }
    if (state.charge < 0) { state.charge = 0; state.chargeDir = 1; }
    setPrompt("Cast power " + Math.round(state.charge * 100) + "% — release to throw");
  } else if (state.mode === "casting") {
    state.lure.x += state.lure.vx * dt;
    state.lure.y += state.lure.vy * dt;
    state.lure.vy += 560 * dt;
    if (state.lure.y >= VIEW.waterY && state.lure.vy > 0) landLure();
  } else if (state.mode === "waiting") {
    state.waitTimer -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.waitTimer > 0.7) {
      state.nibbleTimer = 0.8 + rand() * 1.4;
      ring(state.lure.x);
      sfx.plip();
      setPrompt("Nibble… not yet. " + likelyFish() + " are tasting the " +
        BAITS.find((b) => b.id === state.baitId).name.toLowerCase() + "…");
    }
    if (state.waitTimer <= 0) startBite();
  } else if (state.mode === "bite") {
    state.biteTimer -= dt;
    if (state.biteTimer <= 0) {
      hideBiteMark();
      state.hooked = null;
      state.mode = "waiting";
      state.waitTimer = 2.6 + rand() * 2.6;
      setPrompt("Missed the dive — it spat the bait. Stay ready…", "danger");
    }
  } else if (state.mode === "fight") {
    updateFight(dt, t);
  } else if (state.mode === "landed") {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) { hideBanner(); state.mode = "idle"; idlePrompt(); }
  } else if (state.mode === "message") {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) { state.mode = "idle"; idlePrompt(); }
  }
}

// ---------- draw ----------
function drawLine(tip, tx, ty, tension) {
  const sag = (1 - Math.min(1, tension)) * 74;
  ctx.strokeStyle = tension > 0.82 ? "rgba(255,150,130,.95)" : "rgba(240,248,250,.88)";
  ctx.lineWidth = tension > 0.82 ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + tx) / 2, (tip.tipY + ty) / 2 + sag, tx, ty);
  ctx.stroke();
}

function drawBobber(t, dip) {
  const x = state.lure.x;
  const y = VIEW.waterY + Math.sin(t * 2.8 + x * 0.02) * 3 + dip;
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath(); ctx.arc(x, y, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  ctx.fillStyle = "#c63a30";
  ctx.beginPath(); ctx.arc(x, y, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.fill();
  ctx.strokeStyle = "#22303f"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y - 24); ctx.stroke();
  ctx.fillStyle = "#ffd34d";
  ctx.beginPath(); ctx.arc(x, y - 27, 4.4, 0, 7); ctx.fill();
  return { x, y: y - 20 };
}

function draw(t) {
  paintSky(ctx, phase(), weather(), t);
  paintLighthouse(ctx, phase(), t);
  paintSea(ctx, spot(), phase(), weather(), t);

  // ambient fish, dimmer with depth
  for (const f of state.ambient) {
    ctx.globalAlpha = 0.55 + 0.4 * (1 - (f.y - VIEW.waterY) / 380);
    paintFish(ctx, f.species, f.x, f.y, f.len, f.dir, t * 6 + f.phase, 0);
  }
  ctx.globalAlpha = 1;

  const bend = state.mode === "fight" && state.hooked ? Math.min(1, state.hooked.tension)
    : state.mode === "charging" ? 0.25 + state.charge * 0.3 : 0.08;
  const tip = paintPierAndAngler(ctx, t, bend, state.mode === "charging");

  if (state.mode === "casting") {
    drawLine(tip, state.lure.x, state.lure.y, 0.15);
    ctx.fillStyle = state.baitId === "glow" ? "#aef2c8" : "#e8c96a";
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y, 6, 0, 7); ctx.fill();
  } else if (state.mode === "waiting" || state.mode === "bite") {
    const dip = state.mode === "bite" ? 15 : Math.max(0, Math.sin(t * 3.1)) * 3.5;
    const top = drawBobber(t, dip);
    drawLine(tip, top.x, top.y, state.mode === "bite" ? 0.55 : 0.12);
    // sunk bait below the bobber, glowing if it is the glow lure
    const baitY = VIEW.waterY + state.lure.depth;
    ctx.strokeStyle = "rgba(240,248,250,.5)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(state.lure.x, VIEW.waterY + dip);
    ctx.lineTo(state.lure.x + Math.sin(t * 1.8) * 7, baitY); ctx.stroke();
    if (state.baitId === "glow") {
      const glow = ctx.createRadialGradient(state.lure.x, baitY, 2, state.lure.x, baitY, 44);
      glow.addColorStop(0, "rgba(160,255,200,.8)");
      glow.addColorStop(1, "rgba(160,255,200,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(state.lure.x - 46, baitY - 46, 92, 92);
    }
    ctx.fillStyle = "#e8c96a";
    ctx.beginPath(); ctx.arc(state.lure.x + Math.sin(t * 1.8) * 7, baitY, 5.5, 0, 7); ctx.fill();
  } else if (state.mode === "fight" && state.hooked) {
    const h = state.hooked;
    const len = Math.min(196, 92 + h.kg * 11);
    // shadow first, then the fish on the end of the line
    ctx.fillStyle = "rgba(4,26,40,.35)";
    ctx.beginPath();
    ctx.ellipse(h.x, Math.min(VIEW.h - 34, h.y + 74), len * 0.55, 11, 0, 0, 7);
    ctx.fill();
    paintFish(ctx, h.species, h.x, h.y, len, h.dir, t * 11, Math.min(1, h.tension));
    drawLine(tip, h.x + h.dir * len * 0.5, h.y, h.tension);
    // hook glint at the mouth
    ctx.strokeStyle = "#eef6f2"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(h.x + h.dir * len * 0.52, h.y + 5, 7, 0.4, 4.6); ctx.stroke();
  } else if (state.mode === "landed" && state.hooked) {
    const h = state.hooked;
    const leap = Math.abs(Math.sin(t * 3.4)) * 46;
    paintFish(ctx, h.species, 424, VIEW.waterY - 66 - leap, 104 + h.kg * 12, -1, t * 12, 0.85);
    drawLine(tip, 424 - 56, VIEW.waterY - 66 - leap, 0.5);
  }

  // splash particles + rings
  ctx.fillStyle = "rgba(235,250,252,.92)";
  for (const p of state.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.8);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const r of state.rings) {
    ctx.strokeStyle = "rgba(235,250,252," + (r.life * 0.55) + ")";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, VIEW.waterY + 3, r.r, r.r * 0.24, 0, 0, 7); ctx.stroke();
  }

  // tension bar mirrors the fight (or the cast charge)
  if (state.mode === "fight" && state.hooked) {
    setTension(state.hooked.tension, state.hooked.tension * lineKg(), lineKg());
  } else if (state.mode === "charging") {
    setTension(state.charge, state.charge * lineKg(), lineKg());
  } else if (state.mode === "bite") {
    setTension(0.55, 0.55 * lineKg(), lineKg());
  }
}

// ---------- input: keyboard + mouse, same hold/release verb ----------
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Space") { e.preventDefault(); pressDown(); }
  else if (e.key >= "1" && e.key <= "4") pickSpot(Number(e.key) - 1);
  else if (e.key === "q" || e.key === "Q") cycleBait(-1);
  else if (e.key === "e" || e.key === "E") cycleBait(1);
  else if (e.key === "b" || e.key === "B") togglePanel("shop-panel");
  else if (e.key === "l" || e.key === "L") togglePanel("log-panel");
  else if (e.key === "m" || e.key === "M") state.muted = !state.muted;
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") { e.preventDefault(); pressUp(); }
});
document.getElementById("stage").addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;
  pressDown();
});
window.addEventListener("pointerup", () => pressUp());

// ---------- staged screenshots: real game states, seeded, for the dossier ----------
function stageShot(name) {
  state.shotFreeze = true;
  const logSeed = [
    { name: "Baronang", kg: 0.8, value: 13, rarity: "common" },
    { name: "Kakap Merah", kg: 2.9, value: 51, rarity: "fine" },
    { name: "Kerapu Macan", kg: 3.6, value: 66, rarity: "fine" },
    { name: "Kuro Senangin", kg: 3.4, value: 61, rarity: "fine" },
  ];
  if (name === "cover") {
    state.spotIdx = 1; state.phaseIdx = 2; state.weatherIdx = 1;
    state.coins = 186; state.log = logSeed;
    state.gear = { rod: "rod2", line: "line2", net: "net1" };
    state.baitsOwned = ["shrimp", "crab", "squid"]; state.baitId = "squid";
    state.quest = { ...QUESTS[3], done: false };
    state.mode = "fight";
    state.hooked = { species: speciesById("arwana"), kg: 3.8, x: 872, y: VIEW.waterY + 74,
      dir: -1, stamina: 0.58, tension: 0.64, redTime: 0, runTimer: 9, running: 1 };
    splash(872, VIEW.waterY, 30, 1.5); ring(872);
    setPrompt("LEGEND ON! Hold to reel, release in the red!", "hot");
  } else if (name === "bite") {
    state.spotIdx = 2; state.phaseIdx = 0; state.weatherIdx = 2;
    state.coins = 74; state.log = logSeed.slice(0, 2);
    state.baitsOwned = ["shrimp", "crab"]; state.baitId = "crab";
    state.mode = "bite";
    state.lure.x = 806; state.lure.depth = 140;
    state.hooked = { species: speciesById("sembilang"), kg: 1.9 };
    showBiteMark(806 / VIEW.w, (VIEW.waterY - 26) / VIEW.h);
    splash(806, VIEW.waterY, 18, 1.1); ring(806);
    setPrompt("IT DIVES — SPACE / CLICK TO HOOK!", "hot");
  } else if (name === "landed") {
    state.spotIdx = 1; state.phaseIdx = 2; state.weatherIdx = 1;
    state.coins = 210; state.log = [...logSeed,
      { name: "Arwana Emas Senja", kg: 3.8, value: 351, rarity: "legend" }];
    state.gear = { rod: "rod2", line: "line2", net: "net2" };
    state.baitsOwned = ["shrimp", "crab", "squid"]; state.baitId = "squid";
    state.quest = { ...QUESTS[3], done: true };
    state.mode = "landed";
    state.hooked = { species: speciesById("arwana"), kg: 3.8 };
    splash(492, VIEW.waterY, 44, 1.9); ring(492);
    showBanner("★ LEGEND LANDED ★", "Arwana Emas Senja",
      "3.8 kg · +351 coins · catch #5 counted · day worth 542c");
    setPrompt("Arwana Emas Senja in the log — the dusk ledger glows", "hot");
  } else if (name === "night") {
    state.spotIdx = 3; state.phaseIdx = 3; state.weatherIdx = 3;
    state.coins = 312; state.log = logSeed;
    state.gear = { rod: "rod3", line: "line3", net: "net2" };
    state.baitsOwned = ["shrimp", "crab", "squid", "glow"]; state.baitId = "glow";
    state.quest = { ...QUESTS[3], done: false };
    state.mode = "fight";
    state.hooked = { species: speciesById("tuna"), kg: 12.4, x: 830, y: VIEW.waterY + 128,
      dir: -1, stamina: 0.71, tension: 0.47, redTime: 0, runTimer: 9, running: 1 };
    splash(830, VIEW.waterY, 16, 1); ring(830);
    setPrompt("Night channel, glow lure down — Tuna Sirip Kuning runs deep", "hot");
  }
  stockAmbient();
  refresh();
}

// ---------- boot ----------
const shot = params.get("shot");
if (shot) stageShot(shot);
else { stockAmbient(); refresh(); idlePrompt(); }
setTension(0, 0, lineKg());
if (state.mode === "fight" && state.hooked) {
  setTension(state.hooked.tension, state.hooked.tension * lineKg(), lineKg());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  update(dt, t);
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
