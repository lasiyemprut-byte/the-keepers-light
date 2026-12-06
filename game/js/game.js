// The Keeper's Light — orchestration.
// Owns the canvas, the render loop, mouse input, and the wiring between
// the room, Bram, the puzzle, the dialogue and the inventory.
import { drawScene } from './scene.js';
import { drawKeeper } from './character.js';
import { Hotspots } from './hotspots.js';
import { Dialogue } from './dialogue.js';
import { Inventory } from './inventory.js';
import { Puzzle } from './puzzle.js';
import { SoundBank } from './audio.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = 1280;
    this.H = 800;
    this.startedAt = performance.now();

    this.puzzle = new Puzzle();
    this.dialogue = new Dialogue();
    this.inventory = new Inventory();
    this.hotspots = new Hotspots();
    this.sounds = new SoundBank();

    this.mouse = { x: -1, y: -1 };
    this.hoveredItem = null;
    this.thunderTimer = 6 + Math.random() * 6;

    canvas.addEventListener('mousemove', (e) => this.onMove(e));
    canvas.addEventListener('click', (e) => this.onClick(e));
    canvas.addEventListener('mouseleave', () => {
      this.mouse = { x: -1, y: -1 };
      this.hotspots.hovered = null;
      this.hoveredItem = null;
      canvas.style.cursor = 'default';
    });

    // A tiny hook for the screenshot driver: real clicks are still
    // dispatched through the canvas, this only exposes hotspot geometry.
    window.__keeper = {
      hotspots: () => ({
        lamp: [640, 235],
        drawer: [240, 462],
        oilcan: [260, 456],
        radio: [154, 350],
        bram: [852, 400],
        window: [1030, 211],
      }),
      state: () => ({
        lampLit: this.puzzle.lampLit,
        drawerOpen: this.puzzle.drawerOpen,
        hasOil: this.puzzle.hasOil,
        moves: this.puzzle.moves,
        dialogue: this.dialogue.line,
        inventory: [...this.inventory.items],
      }),
    };
  }

  /** Canvas coordinates from a mouse event (the canvas is scaled by CSS). */
  toCanvas(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.W,
      y: ((e.clientY - rect.top) / rect.height) * this.H,
    };
  }

  onMove(e) {
    this.mouse = this.toCanvas(e);
    this.hotspots.hovered = this.hotspots.at(this.mouse.x, this.mouse.y, this.puzzle);
    this.hoveredItem = this.mouse.y > 640
      ? this.inventory.hitTest(this.mouse.x, this.mouse.y)
      : null;
    this.canvas.style.cursor = (this.hotspots.hovered || this.hoveredItem) ? 'pointer' : 'default';
  }

  onClick(e) {
    this.sounds.ensure();
    const p = this.toCanvas(e);

    // Clicking anywhere after the win restarts the night.
    if (this.puzzle.won) {
      this.restart();
      return;
    }

    // Inventory items: select / deselect.
    if (p.y > 640) {
      const item = this.inventory.hitTest(p.x, p.y);
      if (item) {
        this.inventory.toggleSelect(item);
        this.sounds.click();
        const names = { key: 'Brass Key', oil: 'Oil Can' };
        const blurbs = {
          key: 'Heavy, warm from Bram’s pocket. It fits the desk drawer.',
          oil: 'Lamp oil, smelling faintly of kerosene. Enough for one long night.',
        };
        this.dialogue.say(item === this.inventory.selected ? names[item] : 'Bram',
          item === this.inventory.selected ? blurbs[item] : 'Put away. What now?',
          item === this.inventory.selected ? 'Click the drawer to use it — or click the item again to put it away.' : '');
      }
      return;
    }

    // Hotspots in the room.
    const id = this.hotspots.at(p.x, p.y, this.puzzle);
    if (!id) {
      this.sounds.click();
      return;
    }
    this.sounds.click();
    const result = this.puzzle.act(id, this.inventory, this.dialogue, this.sounds);
    if (result) {
      this.dialogue.say(result.speaker, result.line, result.sub);
    }
  }

  restart() {
    this.puzzle = new Puzzle();
    this.inventory = new Inventory();
    this.dialogue = new Dialogue();
    this.hotspots = new Hotspots();
    this.sounds.stopLampHum();
    this.dialogue.say('Bram', "Another night, another storm. The lamp's dark again — let's fix that.",
      'Click things in the room to look closer. Hover to see what they are.');
  }

  update(dt) {
    // Occasional thunder, with a lightning flash handled in the scene.
    this.thunderTimer -= dt;
    if (this.thunderTimer <= 0) {
      this.thunderTimer = 9 + Math.random() * 12;
      if (this.sounds.ctx) this.sounds.thunder();
    }
  }

  draw(t) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    drawScene(ctx, t, this.puzzle);
    drawKeeper(ctx, t, this.puzzle);
    this.hotspots.draw(ctx, t, this.puzzle);
    this.dialogue.draw(ctx);
    this.inventory.draw(ctx);

    // Win banner across the scene.
    if (this.puzzle.won) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 6, 2, 0.55)';
      ctx.fillRect(0, 180, 1280, 130);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 52px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE LIGHT IS BACK', 640, 240);
      ctx.fillStyle = '#f2e6c8';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText(`The ships can see Gull Rock again — lit in ${this.puzzle.elapsedSeconds()} seconds.`, 640, 282);
      ctx.restore();
    }

    // Tooltip for a hovered inventory item.
    if (this.hoveredItem) {
      const names = { key: 'Brass Key — fits the desk drawer', oil: 'Oil Can — feed it to the lamp' };
      ctx.save();
      ctx.font = 'italic 15px Georgia, serif';
      const w = ctx.measureText(names[this.hoveredItem]).width + 24;
      const tx = Math.max(8, Math.min(1280 - w - 8, this.mouse.x - w / 2));
      const ty = Math.max(648, this.mouse.y - 34);
      ctx.fillStyle = 'rgba(20, 12, 6, 0.9)';
      ctx.strokeStyle = '#c9a86a';
      ctx.beginPath();
      ctx.roundRect(tx, ty, w, 28, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(names[this.hoveredItem], tx + w / 2, ty + 15);
      ctx.restore();
    }
  }

  /** One frame: advance time, then paint. */
  frame(now) {
    const t = (now - this.startedAt) / 1000;
    this.update(1 / 60);
    this.draw(t);
  }
}
