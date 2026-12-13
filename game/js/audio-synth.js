// SENJA TIDE — all sound synthesized live: waves, cast whoosh, bite plip,
// reel clicks that speed up with tension, and the landing splash chord.

let ctx = null;
let master = null;
let waveGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startWaves();
  return ctx;
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startWaves() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  waveGain = ctx.createGain();
  waveGain.gain.value = 0.05;
  src.connect(filter).connect(waveGain).connect(master);
  src.start();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain).connect(waveGain.gain);
  lfo.start();
}

function tone(freq, dur, type = "sine", vol = 0.18, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function splashNoise(dur, vol, freq) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start();
}

export const sfx = {
  cast() { splashNoise(0.35, 0.10, 1400); tone(620, 0.28, "sine", 0.05, 240); },
  plip() { tone(880, 0.12, "sine", 0.16, 420); splashNoise(0.14, 0.08, 2200); },
  bite() { tone(1180, 0.10, "triangle", 0.22, 760); tone(1180, 0.12, "triangle", 0.2, 700, 0.11); },
  hook() { tone(520, 0.16, "square", 0.10, 980); splashNoise(0.3, 0.16, 900); },
  reelClick(tension) { tone(1500 + tension * 900, 0.03, "square", 0.035); },
  strain() { tone(190, 0.22, "sawtooth", 0.05, 150); },
  snap() { tone(1400, 0.2, "square", 0.16, 180); splashNoise(0.25, 0.12, 600); },
  land(legend) {
    splashNoise(0.55, 0.22, 750);
    const notes = legend ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.42, "triangle", 0.16, null, i * 0.09));
  },
  coin() { tone(1568, 0.09, "square", 0.07); tone(2093, 0.16, "square", 0.07, null, 0.07); },
  quest() { [659, 784, 988, 1319].forEach((n, i) => tone(n, 0.3, "triangle", 0.14, null, i * 0.08)); },
  ui() { tone(740, 0.06, "triangle", 0.08); },
};
