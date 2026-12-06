// The Keeper's Light — Bram, the old lighthouse keeper.
// Painted as one clear silhouette: navy oilskin coat, white beard,
// flat cap, standing by the lamp. He breathes, blinks, and turns
// toward the lamp when it burns.
export function drawKeeper(ctx, t, state) {
  const x = 850; // feet centre
  const groundY = 540;
  const breathe = Math.sin(t * 1.4) * 2.5;
  const blink = (t % 4.2) < 0.14 ? 0.15 : 1; // a blink every ~4 seconds

  ctx.save();
  ctx.translate(x, groundY);

  // Soft shadow on the floor.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots.
  ctx.fillStyle = '#1c120a';
  ctx.beginPath();
  ctx.roundRect(-34, -22, 30, 22, 6);
  ctx.roundRect(6, -22, 30, 22, 6);
  ctx.fill();

  // Oilskin coat: a long navy shape, wider at the hem.
  const coat = ctx.createLinearGradient(-44, 0, 44, 0);
  coat.addColorStop(0, '#1d2c44');
  coat.addColorStop(0.5, '#2c4066');
  coat.addColorStop(1, '#16202f');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -196 + breathe);
  ctx.quadraticCurveTo(-46, -120, -44, -26);
  ctx.lineTo(44, -26);
  ctx.quadraticCurveTo(46, -120, 30, -196 + breathe);
  ctx.closePath();
  ctx.fill();
  // Coat folds.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -180);
  ctx.lineTo(-22, -40);
  ctx.moveTo(18, -180);
  ctx.lineTo(22, -40);
  ctx.stroke();
  // Brass buttons.
  ctx.fillStyle = '#d9a83c';
  for (const by of [-160, -130, -100, -70]) {
    ctx.beginPath();
    ctx.arc(0, by + breathe * 0.4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Belt.
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(-44, -96, 88, 12);
  ctx.fillStyle = '#d9a83c';
  ctx.fillRect(-8, -96, 16, 12);

  // Arms: one resting, one gesturing toward the lamp when it is dark.
  ctx.strokeStyle = '#24344e';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  // Left arm, hanging.
  ctx.beginPath();
  ctx.moveTo(-28, -180 + breathe);
  ctx.quadraticCurveTo(-52, -130, -46, -72);
  ctx.stroke();
  // Right arm: toward the lamp while it is dark, raised in cheer when lit.
  ctx.beginPath();
  ctx.moveTo(28, -180 + breathe);
  if (state.lampLit) {
    ctx.quadraticCurveTo(66, -220, 78, -252);
  } else {
    ctx.quadraticCurveTo(10, -140, -14, -118);
  }
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(-46, -68, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  if (state.lampLit) ctx.arc(78, -254, 9, 0, Math.PI * 2);
  else ctx.arc(-14, -116, 9, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(0, -224 + breathe, 26, 0, Math.PI * 2);
  ctx.fill();
  // White beard, full and bushy.
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(-24, -222 + breathe);
  ctx.quadraticCurveTo(-26, -186, -14, -172 + breathe);
  ctx.quadraticCurveTo(0, -160 + breathe, 14, -172 + breathe);
  ctx.quadraticCurveTo(26, -186, 24, -222 + breathe);
  ctx.quadraticCurveTo(12, -208 + breathe, 0, -208 + breathe);
  ctx.quadraticCurveTo(-12, -208 + breathe, -24, -222 + breathe);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#f2ecdc';
  ctx.beginPath();
  ctx.ellipse(-7, -214 + breathe, 9, 4, -0.3, 0, Math.PI * 2);
  ctx.ellipse(7, -214 + breathe, 9, 4, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eyes (blink by squashing vertically) and bushy brows.
  ctx.fillStyle = '#1c120a';
  ctx.save();
  ctx.translate(-10, -232 + breathe);
  ctx.scale(1, blink);
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(10, -232 + breathe);
  ctx.scale(1, blink);
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -240 + breathe);
  ctx.lineTo(-4, -238 + breathe);
  ctx.moveTo(4, -238 + breathe);
  ctx.lineTo(16, -240 + breathe);
  ctx.stroke();
  // Nose.
  ctx.fillStyle = '#c98f6a';
  ctx.beginPath();
  ctx.moveTo(0, -230 + breathe);
  ctx.lineTo(-4, -220 + breathe);
  ctx.lineTo(4, -220 + breathe);
  ctx.closePath();
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#24344e';
  ctx.beginPath();
  ctx.ellipse(0, -246 + breathe, 30, 11, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -246 + breathe, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a2636';
  ctx.fillRect(-30, -252 + breathe, 60, 7);
  // Cap brim.
  ctx.fillStyle = '#1a2636';
  ctx.beginPath();
  ctx.ellipse(0, -244 + breathe, 34, 5, 0, 0, Math.PI);
  ctx.fill();

  ctx.restore();
}
