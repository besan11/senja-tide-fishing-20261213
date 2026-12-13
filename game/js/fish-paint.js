// SENJA TIDE — every fish drawn from its species row: body shape, fin,
// stripe, eye and tail-beat. No images anywhere; the canvas is the aquarium.

// Draw one fish centred at (x,y), facing dir (+1 right, -1 left), len px long.
// wiggle is the tail-beat phase; struggle bends the whole body harder.
export function paintFish(ctx, sp, x, y, len, dir, wiggle, struggle = 0) {
  const bend = Math.sin(wiggle) * (0.10 + struggle * 0.22);
  const h = len * (sp.shape === "round" || sp.shape === "grouper" ? 0.52
    : sp.shape === "deep" ? 0.46
    : sp.shape === "ray" ? 0.30
    : sp.shape === "arowana" ? 0.34
    : 0.36);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(bend * 0.35);

  // tail fin, forked for torpedoes, round for reef fish
  const tailX = -len * 0.48;
  const tailSwing = Math.sin(wiggle - 0.9) * len * (0.10 + struggle * 0.16);
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(tailX, 0);
  if (sp.shape === "torpedo" || sp.shape === "slim") {
    ctx.lineTo(tailX - len * 0.24, -h * 0.62 + tailSwing);
    ctx.lineTo(tailX - len * 0.15, tailSwing * 0.6);
    ctx.lineTo(tailX - len * 0.24, h * 0.62 + tailSwing);
  } else {
    ctx.quadraticCurveTo(tailX - len * 0.26, -h * 0.55 + tailSwing, tailX - len * 0.22, tailSwing);
    ctx.quadraticCurveTo(tailX - len * 0.26, h * 0.55 + tailSwing, tailX, 0);
  }
  ctx.closePath();
  ctx.fill();

  // body: a tapered lens, taller at the shoulder
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.fin);
  grad.addColorStop(0.42, sp.body);
  grad.addColorStop(1, sp.stripe);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === "ray") {
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.1, -h * 1.15, -len * 0.5, -h * 0.25);
    ctx.quadraticCurveTo(-len * 0.2, h * 0.35, len * 0.5, 0);
  } else {
    ctx.moveTo(len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.28, -h * 0.58, -len * 0.08, -h * 0.5);
    ctx.quadraticCurveTo(-len * 0.42, -h * 0.34, tailX, 0);
    ctx.quadraticCurveTo(-len * 0.42, h * 0.34, -len * 0.08, h * 0.5);
    ctx.quadraticCurveTo(len * 0.28, h * 0.58, len * 0.52, 0);
  }
  ctx.closePath();
  ctx.fill();

  // species markings — the part that makes a kakap not a kerapu
  ctx.save();
  ctx.clip();
  if (sp.id === "kerapu") {
    ctx.fillStyle = sp.stripe;
    for (let i = 0; i < 16; i++) {
      const px = -len * 0.42 + ((i * 37) % 90) / 100 * len * 0.9;
      const py = -h * 0.36 + ((i * 53) % 72) / 100 * h;
      ctx.beginPath(); ctx.arc(px, py, len * 0.045, 0, 7); ctx.fill();
    }
  } else if (sp.id === "tenggiri" || sp.id === "baronang") {
    ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(2, len * 0.03);
    for (let i = 0; i < 6; i++) {
      const px = len * 0.34 - i * len * 0.14;
      ctx.beginPath(); ctx.moveTo(px, -h * 0.5);
      ctx.quadraticCurveTo(px - len * 0.05, 0, px, h * 0.5); ctx.stroke();
    }
  } else if (sp.id === "arwana") {
    ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(1.5, len * 0.022);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(len * 0.36 - i * len * 0.12, -h * 0.26 + r * h * 0.26, len * 0.075, 0.4, 2.7);
      ctx.stroke();
    }
  } else if (sp.shape === "catfish") {
    ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(2, len * 0.028);
    ctx.beginPath(); ctx.moveTo(len * 0.3, -h * 0.3);
    ctx.quadraticCurveTo(-len * 0.1, -h * 0.44, tailX, -h * 0.1); ctx.stroke();
  } else {
    ctx.fillStyle = sp.stripe; ctx.globalAlpha = 0.75;
    ctx.fillRect(-len * 0.5, -h * 0.10, len, h * 0.16);
    ctx.globalAlpha = 1;
  }
  // gill curve
  ctx.strokeStyle = "rgba(10,30,40,.35)"; ctx.lineWidth = Math.max(1.5, len * 0.02);
  ctx.beginPath(); ctx.arc(len * 0.30, 0, h * 0.42, -1.15, 1.15); ctx.stroke();
  ctx.restore();

  // dorsal + pectoral fins, flapping with the beat
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -h * 0.46);
  ctx.quadraticCurveTo(-len * 0.05, -h * (sp.shape === "arowana" ? 0.95 : 0.78), -len * 0.30, -h * 0.40);
  ctx.closePath(); ctx.fill();
  const flap = Math.sin(wiggle * 1.4) * 0.5;
  ctx.save();
  ctx.translate(len * 0.20, h * 0.22); ctx.rotate(0.7 + flap * 0.5);
  ctx.beginPath(); ctx.ellipse(0, len * 0.09, len * 0.05, len * 0.13, 0, 0, 7); ctx.fill();
  ctx.restore();

  // catfish whiskers / arowana barbels
  if (sp.shape === "catfish" || sp.shape === "arowana") {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(1.5, len * 0.018);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(len * 0.50, s * h * 0.10);
      ctx.quadraticCurveTo(len * 0.66, s * h * 0.30, len * 0.60, s * h * 0.52); ctx.stroke();
    }
  }
  if (sp.shape === "ray") { // long whip tail
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(2, len * 0.025);
    ctx.beginPath(); ctx.moveTo(tailX, 0);
    ctx.quadraticCurveTo(tailX - len * 0.4, tailSwing, tailX - len * 0.75, tailSwing * 1.6);
    ctx.stroke();
  }

  // eye — wide when hooked
  const eyeR = Math.max(2.2, len * (struggle > 0.4 ? 0.052 : 0.04));
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.14, eyeR * 1.5, 0, 7); ctx.fill();
  ctx.fillStyle = "#10222c";
  ctx.beginPath(); ctx.arc(len * 0.40, -h * 0.14, eyeR, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.42, -h * 0.19, eyeR * 0.38, 0, 7); ctx.fill();

  // mouth, open around the hook when fighting
  ctx.strokeStyle = "rgba(10,30,40,.55)"; ctx.lineWidth = Math.max(1.5, len * 0.02);
  ctx.beginPath();
  if (struggle > 0.15) ctx.arc(len * 0.50, h * 0.06, len * 0.055, 0, 7);
  else { ctx.moveTo(len * 0.52, h * 0.04); ctx.lineTo(len * 0.42, h * 0.10); }
  ctx.stroke();
  ctx.restore();
}

// A small silhouette for the log/guide rows — same painter, calmer beat.
export function paintFishIcon(ctx, sp, x, y, len) {
  paintFish(ctx, sp, x, y, len, 1, 1.2, 0);
}
