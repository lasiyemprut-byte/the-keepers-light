// The Keeper's Light — the painted room.
// Everything is drawn with canvas strokes: stone walls, a stormy sea
// through the arched window, the great brass lamp, the desk with its
// drawer and radio. No image files: the whole scene is procedural paint.
export const SCENE = { w: 1280, h: 540 };

// Deterministic pseudo-random, so the paint looks the same every load.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);

// Pre-rolled texture dabs for the stone wall.
const WALL_DABS = Array.from({ length: 260 }, () => ({
  x: rand() * 1280,
  y: rand() * 540,
  r: 3 + rand() * 14,
  a: 0.03 + rand() * 0.06,
  warm: rand() > 0.5,
}));
const BRICKS = [];
for (let row = 0; row < 9; row++) {
  for (let col = -1; col < 12; col++) {
    BRICKS.push({
      x: col * 118 + (row % 2 ? 59 : 0),
      y: row * 62,
      w: 114,
      h: 58,
      shade: 0.85 + rand() * 0.3,
    });
  }
}
const RAIN = Array.from({ length: 90 }, () => ({
  x: rand() * 340,
  y: rand() * 340,
  len: 14 + rand() * 22,
  speed: 260 + rand() * 220,
}));

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawWall(ctx) {
  // Plastered stone, warm and dark.
  const grad = ctx.createLinearGradient(0, 0, 0, 540);
  grad.addColorStop(0, '#3d2f22');
  grad.addColorStop(0.6, '#332619');
  grad.addColorStop(1, '#241a10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 540);

  // Brick courses, faintly showing through the plaster.
  for (const b of BRICKS) {
    ctx.fillStyle = `rgba(20, 12, 6, ${0.10 * b.shade})`;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.045)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
  }
  // Brush dabs for a hand-painted feel.
  for (const d of WALL_DABS) {
    ctx.fillStyle = d.warm ? `rgba(255, 200, 130, ${d.a})` : `rgba(0, 0, 0, ${d.a})`;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, d.r, d.r * 0.55, d.x * 0.01, 0, Math.PI * 2);
    ctx.fill();
  }
  // Vignette: the room is darker at the edges.
  const vig = ctx.createRadialGradient(640, 260, 200, 640, 270, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 540);
}

export function drawFloor(ctx) {
  const grad = ctx.createLinearGradient(0, 470, 0, 540);
  grad.addColorStop(0, '#4a341d');
  grad.addColorStop(1, '#2a1c0e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 470, 1280, 70);
  // Floorboards.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 18, 540);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,160,0.05)';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(1280, 470);
  ctx.stroke();
  // A worn rug under the lamp.
  ctx.fillStyle = '#6e2f26';
  ctx.beginPath();
  ctx.ellipse(640, 522, 260, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 522, 232, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,106,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(640, 522, 150, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawChart(ctx) {
  // A framed sea chart, pinned left of the window.
  ctx.save();
  ctx.translate(70, 60);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#5a3d1e';
  ctx.fillRect(-6, -6, 148, 118);
  ctx.fillStyle = '#d9c69a';
  ctx.fillRect(0, 0, 136, 106);
  // Coastline squiggle.
  ctx.strokeStyle = '#4a6b8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, 90);
  ctx.bezierCurveTo(30, 60, 44, 78, 62, 52);
  ctx.bezierCurveTo(80, 30, 104, 44, 128, 18);
  ctx.stroke();
  // Compass rose.
  ctx.strokeStyle = '#8a5f14';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(104, 78, 16, 0, Math.PI * 2);
  ctx.moveTo(104, 60); ctx.lineTo(104, 96);
  ctx.moveTo(88, 78); ctx.lineTo(120, 78);
  ctx.stroke();
  ctx.fillStyle = '#8a5f14';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('GULL ROCK', 10, 20);
  ctx.restore();
}

export function drawWindow(ctx, t, lampLit) {
  // Arched window, centre-right: the storm outside.
  const x = 880, y = 36, w = 300, h = 350;
  ctx.save();
  // Stone arch surround.
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h);
  ctx.lineTo(x - 14, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w + 14, y + 90);
  ctx.lineTo(x + w + 14, y + h);
  ctx.closePath();
  ctx.fill();

  // Lightning: a rare, brief flash behind the glass.
  const flashCycle = (t % 7);
  const flash = flashCycle > 6.55 && flashCycle < 6.75 ? 0.55 : 0;

  // The sea and sky inside the arch.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 32, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1c2733');
  sky.addColorStop(0.55, '#2c3a48');
  sky.addColorStop(0.56, '#16222e');
  sky.addColorStop(1, '#0d1824');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  if (flash > 0) {
    ctx.fillStyle = `rgba(220, 235, 255, ${flash})`;
    ctx.fillRect(x, y, w, h * 0.6);
  }
  // Moon, half-hidden by cloud.
  ctx.fillStyle = '#e8e2c8';
  ctx.beginPath();
  ctx.arc(x + 216, y + 62, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(28,39,51,0.85)';
  ctx.beginPath();
  ctx.arc(x + 226, y + 56, 20, 0, Math.PI * 2);
  ctx.fill();
  // Rolling waves.
  for (let i = 0; i < 5; i++) {
    const wy = y + 210 + i * 30;
    const phase = t * (0.7 + i * 0.12) + i * 1.7;
    ctx.strokeStyle = `rgba(180, 205, 225, ${0.28 - i * 0.03})`;
    ctx.lineWidth = 5 - i * 0.6;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const py = wy + Math.sin(px * 0.03 + phase) * 7;
      if (px === 0) ctx.moveTo(x + px, py);
      else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.35)';
  ctx.lineWidth = 1.5;
  for (const drop of RAIN) {
    const dy = (drop.y + t * drop.speed) % 340;
    ctx.beginPath();
    ctx.moveTo(x + drop.x, y + dy);
    ctx.lineTo(x + drop.x - 6, y + dy + drop.len);
    ctx.stroke();
  }
  // When the lamp burns, its beam sweeps the strait outside.
  if (lampLit) {
    const angle = -0.5 + 0.5 * Math.sin(t * 0.5);
    ctx.save();
    ctx.translate(x + w / 2, y + h - 40);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 0, -420);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(120, -420);
    ctx.lineTo(-120, -420);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Mullion bars.
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 190);
  ctx.lineTo(x + w, y + 190);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,150,0.15)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 5, y);
  ctx.lineTo(x + w / 2 + 5, y + h);
  ctx.stroke();
}

export function drawLamp(ctx, t, state) {
  const cx = 640, cy = 235;
  // Pedestal.
  ctx.fillStyle = '#2e2114';
  ctx.fillRect(cx - 58, 330, 116, 140);
  ctx.fillStyle = '#3d2c1a';
  ctx.fillRect(cx - 70, 318, 140, 16);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(cx - 70, 452, 140, 18);
  // Brass column.
  const brass = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
  brass.addColorStop(0, '#6b4a14');
  brass.addColorStop(0.5, '#e8b64a');
  brass.addColorStop(1, '#6b4a14');
  ctx.fillStyle = brass;
  ctx.fillRect(cx - 16, 300, 32, 40);

  // The Fresnel lens: concentric rings of glass.
  const lit = state.lampLit;
  const flicker = lit ? 0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 3.7) : 1;
  const glowR = lit ? 190 : 120;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, glowR * flicker);
    glow.addColorStop(0, 'rgba(255, 225, 140, 0.85)');
    glow.addColorStop(0.5, 'rgba(255, 190, 80, 0.28)');
    glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lens glass.
  const glass = ctx.createRadialGradient(cx - 30, cy - 36, 10, cx, cy, 96);
  if (lit) {
    glass.addColorStop(0, '#fff6c8');
    glass.addColorStop(0.5, '#ffd76a');
    glass.addColorStop(1, '#c98f1e');
  } else {
    glass.addColorStop(0, '#5a6b7a');
    glass.addColorStop(0.5, '#3a4a58');
    glass.addColorStop(1, '#1e2a34');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = lit ? 'rgba(120, 70, 0, 0.45)' : 'rgba(220, 235, 245, 0.28)';
  ctx.lineWidth = 3;
  for (const r of [28, 50, 70, 88]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass cage.
  ctx.strokeStyle = '#8a5f14';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 96, cy);
  ctx.lineTo(cx + 96, cy);
  ctx.moveTo(cx, cy - 96);
  ctx.lineTo(cx, cy + 96);
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 96);
  ctx.quadraticCurveTo(cx, cy - 150, cx + 58, cy - 96);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - 148, 8, 0, Math.PI * 2);
  ctx.fill();
  // A small flame glint when lit.
  if (lit) {
    ctx.fillStyle = 'rgba(255, 255, 230, 0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 12, 26 + 4 * Math.sin(t * 6), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm wash over the whole room when the lamp burns.
  if (lit) {
    const wash = ctx.createRadialGradient(cx, cy, 60, cx, cy, 620);
    wash.addColorStop(0, `rgba(255, 200, 90, ${0.10 * flicker})`);
    wash.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1280, 540);
  }
}

export function drawDesk(ctx, state) {
  // The old desk, bottom-left.
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(56, 392, 372, 18);
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(56, 410, 372, 130);
  // Desk legs.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(66, 410, 16, 130);
  ctx.fillRect(402, 410, 16, 130);
  // The drawer front.
  const dx = 150, dy = 424, dw = 180, dh = 76;
  ctx.fillStyle = '#4a341d';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.strokeRect(dx, dy, dw, dh);
  ctx.strokeStyle = 'rgba(255,220,160,0.12)';
  ctx.strokeRect(dx + 4, dy + 4, dw - 8, dh - 8);
  if (state.drawerOpen) {
    // Drawer pulled out, dark inside.
    ctx.fillStyle = '#120c06';
    ctx.fillRect(dx, dy + 8, dw, 60);
    ctx.fillStyle = '#2a1c0e';
    ctx.fillRect(dx, dy + 62, dw, 14);
    // What is left in the drawer once the oil is gone: a pencil, a
    // folded tide table, and a coil of spare wick.
    if (state.oilTaken) {
      ctx.strokeStyle = '#c9a83c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dx + 18, dy + 44);
      ctx.lineTo(dx + 62, dy + 38);
      ctx.stroke();
      ctx.fillStyle = '#d9c69a';
      ctx.save();
      ctx.translate(dx + 96, dy + 40);
      ctx.rotate(-0.08);
      ctx.fillRect(0, 0, 44, 26);
      ctx.strokeStyle = '#4a6b8a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, 18);
      ctx.bezierCurveTo(14, 8, 28, 20, 40, 8);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(dx + 152, dy + 44, 10, 0, Math.PI * 2);
      ctx.arc(dx + 152, dy + 44, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The oil can, sitting in the open drawer until taken.
    if (!state.oilTaken) {
      ctx.save();
      ctx.translate(dx + 92, dy + 40);
      ctx.fillStyle = '#5a6b7a';
      ctx.beginPath();
      ctx.roundRect(-18, -8, 36, 26, 5);
      ctx.fill();
      ctx.fillStyle = '#7d93a8';
      ctx.beginPath();
      ctx.roundRect(-18, -8, 36, 8, 5);
      ctx.fill();
      ctx.strokeStyle = '#7d93a8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.lineTo(28, -16);
      ctx.stroke();
      ctx.fillStyle = '#d9a83c';
      ctx.beginPath();
      ctx.arc(28, -16, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Keyhole and handle on the closed drawer.
    ctx.fillStyle = '#d9a83c';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2 - 6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c120a';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2 - 8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dx + dw / 2 - 1.5, dy + dh / 2 - 6, 3, 9);
    ctx.strokeStyle = '#8a5f14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx + 30, dy + dh - 12);
    ctx.lineTo(dx + dw - 30, dy + dh - 12);
    ctx.stroke();
  }
  // The old radio, on top of the desk.
  const rx = 88, ry = 330;
  ctx.fillStyle = '#4a2f1a';
  ctx.beginPath();
  ctx.roundRect(rx, ry, 128, 62, 8);
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Speaker grille.
  ctx.fillStyle = '#2a1c0e';
  ctx.beginPath();
  ctx.arc(rx + 32, ry + 31, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(rx + 32, ry + 31, 6 + Math.abs(i) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Tuning dial, glowing faintly when tuned.
  ctx.fillStyle = state.radioTuned ? '#ffe9b0' : '#c9b48a';
  ctx.beginPath();
  ctx.roundRect(rx + 66, ry + 14, 48, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#1c120a';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.radioTuned ? 'ON AIR' : '— —', rx + 90, ry + 26);
  // Knobs and antenna.
  ctx.fillStyle = '#8a5f14';
  ctx.beginPath();
  ctx.arc(rx + 76, ry + 46, 6, 0, Math.PI * 2);
  ctx.arc(rx + 102, ry + 46, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a8a7a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 110, ry + 4);
  ctx.lineTo(rx + 150, ry - 52);
  ctx.stroke();
  // A stack of tide tables beside the radio.
  ctx.fillStyle = '#c9b48a';
  ctx.save();
  ctx.translate(250, 372);
  ctx.rotate(0.06);
  ctx.fillRect(0, 0, 70, 12);
  ctx.fillStyle = '#b39b6d';
  ctx.fillRect(2, 12, 70, 12);
  ctx.restore();
}

export function drawLantern(ctx, t) {
  // A hanging lantern, swaying gently near the window.
  const sway = Math.sin(t * 0.6) * 0.06;
  ctx.save();
  ctx.translate(1020, 0);
  ctx.rotate(sway);
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 96);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 200, 90, 0.12)';
  ctx.beginPath();
  ctx.arc(0, 132, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2c1a';
  ctx.beginPath();
  ctx.roundRect(-22, 100, 44, 64, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.roundRect(-14, 110, 28, 44, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(-4, 126, 5, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRope(ctx) {
  // A coil of rope by the window.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 7;
  for (const r of [34, 25, 16]) {
    ctx.beginPath();
    ctx.ellipse(1120, 505, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Paint the whole room, in order. `t` is seconds since the game loaded. */
export function drawScene(ctx, t, state) {
  drawWall(ctx);
  drawChart(ctx);
  drawWindow(ctx, t, state.lampLit);
  drawFloor(ctx);
  drawRope(ctx);
  drawDesk(ctx, state);
  drawLamp(ctx, t, state);
  drawLantern(ctx, t);
}
