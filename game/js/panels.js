// SENJA TIDE — the ledger side: top stats, spot chips, catch log,
// tackle shop and the tension bar. The canvas paints the sea; this file
// keeps the numbers honest and readable at a glance.

import { SPOTS, BAITS, GEAR, PHASES, WEATHERS, RARITY_COLOR } from "./species-data.js";

const el = (id) => document.getElementById(id);

export function renderTop(state) {
  el("coins").textContent = state.coins;
  el("catch-count").textContent = state.log.length;
  el("day-worth").textContent = state.log.reduce((a, c) => a + c.value, 0) + " c";
  el("phase-name").textContent = PHASES[state.phaseIdx].name.toUpperCase();
  el("weather-name").textContent = WEATHERS[state.weatherIdx].icon + " " + WEATHERS[state.weatherIdx].name;
  const q = state.quest;
  el("quest-text").textContent = q.done
    ? "Quest done +" + q.reward + "c ✓"
    : q.text + "  (" + questProgress(state) + "/" + q.goal + ", +" + q.reward + "c)";
}

export function questProgress(state) {
  const q = state.quest;
  if (q.kind === "count") return Math.min(q.goal, state.log.length);
  if (q.kind === "heavy") return state.log.some((c) => c.kg > q.goal) ? q.goal : 0;
  if (q.kind === "coins") return Math.min(q.goal, state.log.reduce((a, c) => a + c.value, 0));
  if (q.kind === "rare") return state.log.some((c) => c.rarity === "rare" || c.rarity === "legend") ? 1 : 0;
  return 0;
}

export function renderSpots(state, onPick) {
  const nav = el("spots");
  nav.innerHTML = "";
  SPOTS.forEach((spot, i) => {
    const btn = document.createElement("button");
    btn.className = "spot-chip" + (i === state.spotIdx ? " active" : "");
    btn.innerHTML = spot.key + " " + spot.name + " <small>" + spot.depth + "</small>";
    btn.title = spot.note;
    btn.addEventListener("click", () => onPick(i));
    nav.appendChild(btn);
  });
}

export function renderLog(state) {
  const rows = el("log-rows");
  rows.innerHTML = "";
  const shown = state.log.slice(-5);
  if (!shown.length) {
    rows.innerHTML = "<li><span class='nm' style='color:#9fc4b8'>— empty water, empty page —</span></li>";
  }
  shown.forEach((c, i) => {
    const no = state.log.length - shown.length + i + 1;
    const li = document.createElement("li");
    li.innerHTML =
      "<span class='no'>#" + no + "</span>" +
      "<span class='nm' style='color:" + RARITY_COLOR[c.rarity] + "'>" + c.name + "</span>" +
      "<span class='kg'>" + c.kg.toFixed(1) + " kg</span>" +
      "<span class='val'>+" + c.value + "c</span>";
    rows.appendChild(li);
  });
  const worth = state.log.reduce((a, c) => a + c.value, 0);
  const best = state.log.reduce((a, c) => (c.kg > (a ? a.kg : 0) ? c : a), null);
  el("log-total").textContent = state.log.length ? worth + " coins today" : "";
  el("log-foot").innerHTML = best
    ? "Best so far: <b>" + best.name + " " + best.kg.toFixed(1) + " kg</b> · " +
      state.log.length + " counted · day worth <b>" + worth + "c</b>"
    : "Nothing landed yet — the ledger is hungry.";
}

export function renderShop(state, onBuy, onBait) {
  const wrap = el("shop-rows");
  wrap.innerHTML = "";
  // one row per slot: what you own now, and the next upgrade it can become
  for (const slot of ["rod", "line", "net"]) {
    const tiers = GEAR.filter((g) => g.slot === slot);
    const ownedIdx = tiers.findIndex((g) => g.id === state.gear[slot]);
    const current = tiers[ownedIdx];
    const next = tiers[ownedIdx + 1];
    const btn = document.createElement("button");
    if (next) {
      btn.className = "shop-row" + (state.coins >= next.price ? "" : " cant");
      btn.innerHTML =
        "<span class='nm'><b>" + next.name + "</b><small>" + current.name + " → " + next.blurb + "</small></span>" +
        "<span class='price'>" + next.price + "c</span>";
      btn.addEventListener("click", () => onBuy(next));
    } else {
      btn.className = "shop-row owned";
      btn.innerHTML =
        "<span class='nm'><b>" + current.name + " ✓</b><small>" + current.blurb + " — best in the shop</small></span>" +
        "<span class='price'>OWNED</span>";
    }
    wrap.appendChild(btn);
  }
  const baits = el("bait-rows");
  baits.innerHTML = "";
  BAITS.forEach((bait) => {
    const owned = state.baitsOwned.includes(bait.id);
    const btn = document.createElement("button");
    btn.className = "bait-row" + (state.baitId === bait.id ? " active" : "");
    btn.innerHTML =
      "<span class='nm'><b>" + bait.name + "</b><small>" +
      (owned ? (state.baitId === bait.id ? "on the hook now" : "in the bucket") : bait.price + "c to unlock") +
      "</small></span>";
    btn.addEventListener("click", () => onBait(bait));
    baits.appendChild(btn);
  });
}

export function setPrompt(text, mood = "") {
  const p = el("prompt");
  p.textContent = text;
  p.className = mood;
}

export function setTension(frac, kg, lineKg) {
  el("tension-needle").style.left = Math.min(100, frac * 100) + "%";
  el("tension-fill").style.width = Math.min(100, frac * 100) + "%";
  el("tension-read").textContent = kg.toFixed(1) + " / " + lineKg + " kg";
  el("tension-read").style.color = frac > 0.78 ? "#ff8a76" : frac > 0.55 ? "#ffd34d" : "#7fd4a8";
}

export function showBanner(kicker, name, detail) {
  el("banner-kicker").textContent = kicker;
  el("banner-name").textContent = name;
  el("banner-detail").textContent = detail;
  el("catch-banner").hidden = false;
}

export function hideBanner() {
  el("catch-banner").hidden = true;
}

export function showBiteMark(xFrac, yFrac) {
  const mark = el("bite-mark");
  mark.hidden = false;
  mark.style.left = xFrac * 100 + "%";
  mark.style.top = yFrac * 100 + "%";
}

export function hideBiteMark() {
  el("bite-mark").hidden = true;
}

export function togglePanel(id) {
  el(id).classList.toggle("hidden");
}

export function renderAll(state, callbacks) {
  renderTop(state);
  renderSpots(state, callbacks.onSpot);
  renderLog(state);
  renderShop(state, callbacks.onBuy, callbacks.onBait);
}
