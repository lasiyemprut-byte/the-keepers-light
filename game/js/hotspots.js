// The Keeper's Light — hotspots.
// Every clickable thing in the room: a shape, a label, and what it does.
// Hotspots glow and name themselves on hover, so the player always knows
// what answers a click. The cursor changes to a pointer over them.
export const HOTSPOTS = [
  {
    id: 'lamp',
    name: 'The Great Lamp',
    hint: 'The great lamp — dark, and cold as the sea.',
    shape: { kind: 'circle', x: 640, y: 235, r: 104 },
    glow: { x: 640, y: 235, r: 104 },
  },
  {
    id: 'drawer',
    name: 'The Locked Drawer',
    hint: 'The desk drawer. Bram keeps the lamp oil in there.',
    shape: { kind: 'rect', x: 150, y: 424, w: 180, h: 76 },
    glow: { x: 240, y: 462, r: 96 },
  },
  {
    id: 'radio',
    name: 'The Old Radio',
    hint: 'The old radio, crackling with the shipping forecast.',
    shape: { kind: 'rect', x: 88, y: 278, w: 132, h: 114 },
    glow: { x: 154, y: 335, r: 78 },
  },
  {
    id: 'bram',
    name: 'Bram, the Keeper',
    hint: 'Bram, keeper of this light for forty years.',
    shape: { kind: 'rect', x: 796, y: 280, w: 112, h: 260 },
    glow: { x: 852, y: 400, r: 110 },
  },
  {
    id: 'window',
    name: 'The Window',
    hint: 'The window — black water, white foam, and no light.',
    shape: { kind: 'rect', x: 880, y: 36, w: 300, h: 350 },
    glow: { x: 1030, y: 211, r: 150 },
  },
];

export class Hotspots {
  constructor() {
    this.hovered = null; // hotspot id under the cursor, or null
  }

  /** Which hotspot (if any) contains canvas point (x, y)? */
  at(x, y, state) {
    // The oil can is its own hotspot while it sits in the open drawer.
    if (state.drawerOpen && !state.oilTaken) {
      if (x >= 224 && x <= 296 && y >= 424 && y <= 500) return 'oilcan';
    }
    // Check in reverse draw order so the front-most wins.
    for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
      const h = HOTSPOTS[i];
      if (h.shape.kind === 'circle') {
        const dx = x - h.shape.x, dy = y - h.shape.y;
        if (dx * dx + dy * dy <= h.shape.r * h.shape.r) return h.id;
      } else {
        const s = h.shape;
        if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return h.id;
      }
    }
    return null;
  }

  def(id) {
    if (id === 'oilcan') {
      return { id: 'oilcan', name: 'Oil Can', hint: 'The oil can! Take it.' };
    }
    return HOTSPOTS.find((h) => h.id === id) ?? null;
  }

  /** Draw hover glows and the floating name tag. */
  draw(ctx, t, state) {
    // A gentle pulse on every hotspot, so they read as usable even
    // before the player hovers: the room invites clicking. Each one
    // also carries a small pulsing sparkle at its heart.
    const pulse = 0.22 + 0.08 * Math.sin(t * 2.2);
    for (const h of HOTSPOTS) {
      const lit = h.id === 'lamp' && state.lampLit;
      ctx.save();
      ctx.strokeStyle = lit
        ? `rgba(255, 220, 120, ${0.35 + 0.15 * Math.sin(t * 3)})`
        : `rgba(255, 220, 130, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(h.glow.x, h.glow.y, h.glow.r, 0, Math.PI * 2);
      ctx.stroke();
      // Sparkle: a four-point star that breathes at the hotspot's heart.
      const s = 5 + 3 * Math.sin(t * 2.2 + h.glow.x);
      const sa = 0.45 + 0.3 * Math.sin(t * 2.2 + h.glow.x);
      ctx.fillStyle = `rgba(255, 235, 170, ${sa})`;
      ctx.beginPath();
      ctx.moveTo(h.glow.x, h.glow.y - s * 2);
      ctx.quadraticCurveTo(h.glow.x, h.glow.y, h.glow.x + s * 2, h.glow.y);
      ctx.quadraticCurveTo(h.glow.x, h.glow.y, h.glow.x, h.glow.y + s * 2);
      ctx.quadraticCurveTo(h.glow.x, h.glow.y, h.glow.x - s * 2, h.glow.y);
      ctx.quadraticCurveTo(h.glow.x, h.glow.y, h.glow.x, h.glow.y - s * 2);
      ctx.fill();
      ctx.restore();
    }

    // Stronger glow on the hovered hotspot.
    if (this.hovered) {
      const h = this.def(this.hovered);
      const gx = this.hovered === 'oilcan' ? 260 : (HOTSPOTS.find((x) => x.id === this.hovered)?.glow.x ?? 0);
      const gy = this.hovered === 'oilcan' ? 462 : (HOTSPOTS.find((x) => x.id === this.hovered)?.glow.y ?? 0);
      const gr = this.hovered === 'oilcan' ? 52 : (HOTSPOTS.find((x) => x.id === this.hovered)?.glow.r ?? 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 230, 150, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 6]);
      ctx.lineDashOffset = -t * 24;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Floating name tag above the hotspot.
      ctx.save();
      ctx.font = 'bold 16px Georgia, serif';
      const w = ctx.measureText(h.name).width + 28;
      let tx = gx - w / 2;
      let ty = gy - gr - 44;
      tx = Math.max(8, Math.min(1280 - w - 8, tx));
      ty = Math.max(8, ty);
      ctx.fillStyle = 'rgba(20, 12, 6, 0.88)';
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(tx, ty, w, 32, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.name, tx + w / 2, ty + 17);
      ctx.restore();
    }
  }
}
