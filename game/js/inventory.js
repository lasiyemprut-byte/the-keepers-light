// The Keeper's Light — inventory.
// A strip at the bottom of the screen (y 640..800) holding what Bram
// carries. Items are drawn, not images: a brass key and an oil can,
// painted with the same canvas strokes as the rest of the room.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Heavy, warm from Bram’s pocket. It fits the desk drawer.',
  },
  oil: {
    id: 'oil',
    name: 'Oil Can',
    blurb: 'Lamp oil, smelling faintly of kerosene. Enough for one long night.',
  },
};

export class Inventory {
  constructor() {
    // Bram starts with the key in his pocket.
    this.items = ['key'];
    this.selected = null; // id of the selected item, or null
  }

  has(id) {
    return this.items.includes(id);
  }

  add(id) {
    if (!this.has(id)) this.items.push(id);
  }

  remove(id) {
    this.items = this.items.filter((x) => x !== id);
    if (this.selected === id) this.selected = null;
  }

  toggleSelect(id) {
    this.selected = this.selected === id ? null : id;
  }

  /** Slot rectangles, laid out from the left of the strip. */
  slotRects() {
    return this.items.map((id, i) => ({
      id,
      x: 200 + i * 150,
      y: 668,
      w: 132,
      h: 112,
    }));
  }

  /** Hit-test a canvas point against the slots. Returns the item id or null. */
  hitTest(x, y) {
    for (const s of this.slotRects()) {
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.id;
    }
    return null;
  }

  drawKey(ctx, cx, cy, s) {
    // A brass key: ring, shaft, teeth.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#d9a83c';
    ctx.fillStyle = '#e8b64a';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(-14 * s, 0, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5f14';
    ctx.stroke();
    ctx.fillStyle = '#e8b64a';
    ctx.fillRect(-4 * s, -3.5 * s, 34 * s, 7 * s);
    ctx.fillRect(22 * s, 3.5 * s, 5 * s, 10 * s);
    ctx.fillRect(30 * s, 3.5 * s, 5 * s, 7 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-4 * s, -3.5 * s, 34 * s, 2 * s);
    ctx.restore();
  }

  drawOilCan(ctx, cx, cy, s) {
    // A squat oil can with a spout and handle.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#5a6b7a';
    ctx.beginPath();
    ctx.roundRect(-18 * s, -6 * s, 36 * s, 26 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = '#7d93a8';
    ctx.beginPath();
    ctx.roundRect(-18 * s, -6 * s, 36 * s, 8 * s, 5 * s);
    ctx.fill();
    // Spout.
    ctx.strokeStyle = '#7d93a8';
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(14 * s, -2 * s);
    ctx.lineTo(30 * s, -16 * s);
    ctx.stroke();
    // Handle.
    ctx.strokeStyle = '#46545f';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.arc(-2 * s, -12 * s, 9 * s, Math.PI, 0);
    ctx.stroke();
    // A brass cap and a glint.
    ctx.fillStyle = '#d9a83c';
    ctx.beginPath();
    ctx.arc(30 * s, -16 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-14 * s, -2 * s, 4 * s, 18 * s);
    ctx.restore();
  }

  drawItemIcon(ctx, id, cx, cy, s) {
    if (id === 'key') this.drawKey(ctx, cx, cy, s);
    else if (id === 'oil') this.drawOilCan(ctx, cx, cy, s);
  }

  /** Draw the strip: y 640..800. */
  draw(ctx) {
    const grad = ctx.createLinearGradient(0, 640, 0, 800);
    grad.addColorStop(0, '#241a10');
    grad.addColorStop(1, '#120c06');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 640, 1280, 160);
    ctx.fillStyle = '#4a341d';
    ctx.fillRect(0, 640, 1280, 3);

    ctx.fillStyle = '#c9a86a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('POCKETS', 28, 668);
    ctx.fillStyle = '#8a7a5c';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('click an item to hold it', 28, 692);

    for (const slot of this.slotRects()) {
      const selected = this.selected === slot.id;
      ctx.fillStyle = selected ? '#4a341d' : '#1d150c';
      ctx.strokeStyle = selected ? '#e8b64a' : '#5a4526';
      ctx.lineWidth = selected ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 10);
      ctx.fill();
      ctx.stroke();
      this.drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + 46, 1.15);
      ctx.fillStyle = selected ? '#ffe9b0' : '#d9c9a3';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[slot.id].name, slot.x + slot.w / 2, slot.y + 96);
    }

    // Empty slots, ghosted, so the strip reads as a strip even at the start.
    for (let i = this.items.length; i < 2; i++) {
      const x = 200 + i * 150;
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, 668, 132, 112, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', x + 66, 728);
    }

    // Objective reminder, right side of the strip.
    ctx.fillStyle = '#b39b6d';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Goal: light the great lamp before the storm.', 1252, 668);
    ctx.fillStyle = '#8a7a5c';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('The ships out there are counting on it.', 1252, 692);
  }
}
