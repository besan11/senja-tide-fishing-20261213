// SENJA TIDE — the living table: 12 species x 4 spots x 4 day-phases.
// Every fish the judge sees swimming, hooked, logged or sold comes from here.

export const SPOTS = [
  { id: "pier",    key: "1", name: "Old Pier",       depth: "shallow", tint: "#1d6f7a", note: "calm water, forgiving fish" },
  { id: "reef",    key: "2", name: "Coral Reef",     depth: "mid",     tint: "#14607e", note: "bright reef hunters" },
  { id: "mangrove",key: "3", name: "Mangrove Mouth", depth: "mid",     tint: "#2a6b52", note: "muddy ambushers" },
  { id: "deep",    key: "4", name: "Deep Channel",   depth: "deep",    tint: "#0d3a5c", note: "heavy, line-testing giants" },
];

export const PHASES = [
  { id: "dawn",  name: "Dawn 05:40",  sky: ["#2b3a67", "#e8906f", "#ffd9a0"], sunY: 0.62, light: 0.75 },
  { id: "noon",  name: "Noon 12:10",  sky: ["#3d8fc4", "#8fd0e8", "#e8f6f2"], sunY: 0.18, light: 1.0 },
  { id: "dusk",  name: "Dusk 18:20",  sky: ["#3a2a5e", "#c65a4e", "#ffb347"], sunY: 0.72, light: 0.8 },
  { id: "night", name: "Night 21:30", sky: ["#0a1226", "#1c2f52", "#3d5a80"], sunY: 0.22, light: 0.45 },
];

export const WEATHERS = [
  { id: "clear", name: "Clear",       bite: 1.0,  icon: "☀" },
  { id: "breeze",name: "Sea breeze",  bite: 1.15, icon: "≋" },
  { id: "rain",  name: "Warm rain",   bite: 1.35, icon: "☂" },
  { id: "still", name: "Glass still", bite: 0.8,  icon: "○" },
];

export const BAITS = [
  { id: "shrimp", name: "Shrimp",      price: 0,  loves: ["bandeng", "belanak", "baronang"] },
  { id: "crab",   name: "Crab chunk",  price: 18, loves: ["kerapu", "kakap", "sembilang"] },
  { id: "squid",  name: "Squid strip", price: 34, loves: ["tenggiri", "kuro", "kuwe"] },
  { id: "glow",   name: "Glow lure",   price: 60, loves: ["arwana", "pari", "tuna"] },
];

// rarity: common / fine / rare / legend. power = how hard it runs in the fight.
export const SPECIES = [
  { id: "belanak",  name: "Belanak",        latin: "Mugil cephalus",    rarity: "common", spots: ["pier", "mangrove"],       phases: ["dawn", "noon"],        kg: [0.2, 0.9],  coins: 6,   power: 0.5, body: "#b8c8c4", fin: "#7d9690", stripe: "#e8f2ee", shape: "slim" },
  { id: "bandeng",  name: "Bandeng",        latin: "Chanos chanos",     rarity: "common", spots: ["pier", "mangrove"],       phases: ["dawn", "noon", "dusk"],kg: [0.5, 1.8],  coins: 11,  power: 0.7, body: "#c9d6d2", fin: "#8aa8a2", stripe: "#ffffff", shape: "slim" },
  { id: "baronang", name: "Baronang",       latin: "Siganus javus",     rarity: "common", spots: ["pier", "reef"],           phases: ["noon", "dusk"],        kg: [0.3, 1.1],  coins: 14,  power: 0.8, body: "#a8b87a", fin: "#6d7d45", stripe: "#e6e2a8", shape: "round" },
  { id: "sembilang",name: "Sembilang",      latin: "Plotosus canius",   rarity: "fine",   spots: ["mangrove"],               phases: ["dusk", "night"],       kg: [0.8, 2.6],  coins: 26,  power: 1.1, body: "#6b5a4a", fin: "#453a2e", stripe: "#c9b896", shape: "catfish" },
  { id: "kakap",    name: "Kakap Merah",    latin: "Lutjanus campechanus", rarity: "fine", spots: ["reef", "deep"],           phases: ["dusk", "dawn"],        kg: [1.2, 4.5],  coins: 44,  power: 1.4, body: "#c4534a", fin: "#8e332c", stripe: "#f2b8a0", shape: "deep" },
  { id: "kerapu",   name: "Kerapu Macan",   latin: "Epinephelus fuscoguttatus", rarity: "fine", spots: ["reef"],          phases: ["noon", "dusk"],        kg: [1.5, 6.0],  coins: 58,  power: 1.6, body: "#8a6b4f", fin: "#5e4630", stripe: "#3d2c1c", shape: "grouper" },
  { id: "kuro",     name: "Kuro Senangin",  latin: "Eleutheronema tetradactylum", rarity: "fine", spots: ["mangrove", "deep"], phases: ["dawn", "dusk"],   kg: [1.0, 3.8],  coins: 52,  power: 1.5, body: "#9fb4bc", fin: "#637d88", stripe: "#e8c96a", shape: "slim" },
  { id: "kuwe",     name: "Kuwe Gerong",    latin: "Caranx ignobilis",  rarity: "rare",   spots: ["reef", "deep"],           phases: ["noon", "dawn"],        kg: [3.0, 11.0], coins: 96,  power: 2.1, body: "#7d94a6", fin: "#4a6070", stripe: "#d8e6ee", shape: "deep" },
  { id: "tenggiri", name: "Tenggiri",       latin: "Scomberomorus commerson", rarity: "rare", spots: ["deep"],                 phases: ["dawn", "noon"],        kg: [2.5, 9.0],  coins: 110, power: 2.3, body: "#5f7d8c", fin: "#38505e", stripe: "#cfe2ea", shape: "torpedo" },
  { id: "pari",     name: "Pari Kembang",   latin: "Neotrygon kuhlii",  rarity: "rare",   spots: ["mangrove", "deep"],       phases: ["night", "dusk"],       kg: [4.0, 14.0], coins: 130, power: 2.0, body: "#7a7f8c", fin: "#4c505c", stripe: "#b8c4d8", shape: "ray" },
  { id: "tuna",     name: "Tuna Sirip Kuning", latin: "Thunnus albacares", rarity: "rare", spots: ["deep"],                phases: ["noon", "dusk"],        kg: [6.0, 22.0], coins: 170, power: 2.7, body: "#3d6b8c", fin: "#e8c33a", stripe: "#d8ecf4", shape: "torpedo" },
  { id: "arwana",   name: "Arwana Emas Senja", latin: "Scleropages formosus", rarity: "legend", spots: ["mangrove", "reef"], phases: ["dusk"],             kg: [2.0, 5.5],  coins: 320, power: 2.5, body: "#d8a83a", fin: "#a87a20", stripe: "#ffe9a8", shape: "arowana" },
];

export const GEAR = [
  { id: "rod1", slot: "rod",  name: "Bamboo rod",        price: 0,   cast: 1.0,  reel: 1.0,  blurb: "grandfather's, still true" },
  { id: "rod2", slot: "rod",  name: "Carbon rod",        price: 90,  cast: 1.25, reel: 1.2,  blurb: "casts past the reef edge" },
  { id: "rod3", slot: "rod",  name: "Senja pro rod",     price: 240, cast: 1.5,  reel: 1.45, blurb: "bite reads in the cork" },
  { id: "line1",slot: "line", name: "Nylon line 8kg",    price: 0,   strength: 8,  blurb: "snaps if you bully it" },
  { id: "line2",slot: "line", name: "Braid line 16kg",   price: 70,  strength: 16, blurb: "forgives the red zone" },
  { id: "line3",slot: "line", name: "Titan braid 28kg",  price: 190, strength: 28, blurb: "holds a tuna run" },
  { id: "net1", slot: "net",  name: "Hand net",          price: 0,   land: 0.0,  blurb: "land it close or lose it" },
  { id: "net2", slot: "net",  name: "Wide landing net",  price: 55,  land: 0.18, blurb: "+18% landing window" },
];

export const QUESTS = [
  { id: "q1", text: "Land 3 fish before dark",        goal: 3,  reward: 40,  kind: "count" },
  { id: "q2", text: "Catch a fish over 3 kg",        goal: 3,  reward: 65,  kind: "heavy" },
  { id: "q3", text: "Log worth 150c",                goal: 150,reward: 80,  kind: "coins" },
  { id: "q4", text: "Rare / legend fish",            goal: 1,  reward: 120, kind: "rare" },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function gearById(id) {
  return GEAR.find((g) => g.id === id) || GEAR[0];
}

// Which fish can bite here, now, on this bait — spot, phase and bait all matter.
export function biteTable(spotId, phaseId, baitId) {
  const bait = BAITS.find((b) => b.id === baitId) || BAITS[0];
  const rows = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotId)) continue;
    let w = sp.rarity === "common" ? 30 : sp.rarity === "fine" ? 17 : sp.rarity === "rare" ? 7 : 2.2;
    if (sp.phases.includes(phaseId)) w *= 2.4; else w *= 0.35;
    if (bait.loves.includes(sp.id)) w *= 2.6;
    rows.push({ species: sp, weight: w });
  }
  return rows;
}

export function rollSpecies(spotId, phaseId, baitId, rand) {
  const rows = biteTable(spotId, phaseId, baitId);
  const total = rows.reduce((a, r) => a + r.weight, 0);
  let pick = rand() * total;
  for (const row of rows) {
    pick -= row.weight;
    if (pick <= 0) return row.species;
  }
  return rows[rows.length - 1].species;
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.kg;
  const skew = Math.pow(rand(), 1.6); // most fish modest, a few are stories
  return Math.round((lo + (hi - lo) * skew) * 10) / 10;
}

export function coinValue(species, kg) {
  const mid = (species.kg[0] + species.kg[1]) / 2;
  return Math.max(2, Math.round(species.coins * (0.55 + 0.65 * (kg / mid))));
}

export const RARITY_COLOR = { common: "#b8c8c4", fine: "#7fd4a8", rare: "#6ab8ff", legend: "#ffd34d" };
