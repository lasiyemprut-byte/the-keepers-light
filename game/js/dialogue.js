// The Keeper's Light — dialogue.
// One line at a time, in a bar under the scene. Bram the keeper speaks,
// and what he says depends on what the player has already done: he
// remembers the radio, the drawer and the lamp.
export class Dialogue {
  constructor() {
    this.speaker = 'Bram';
    this.line = "The storm's coming in fast — and the great lamp is dark.";
    this.sub = 'Click things in the room to look closer. Hover to see what they are.';
    this.shownAt = 0;
  }

  /** Say a line. `sub` is an optional smaller hint underneath. */
  say(speaker, line, sub = '') {
    this.speaker = speaker;
    this.line = line;
    this.sub = sub;
    this.shownAt = performance.now();
  }

  /** Bram's idle lines: what he says when talked to, by game state. */
  bramLine(state) {
    if (state.lampLit) {
      return ['Bram', 'There she burns! The ships will see us now. You did that, friend.', ''];
    }
    if (state.oilInLamp) {
      return ['Bram', 'Oil’s in. Now give the lamp a spark — click her and light her up.', ''];
    }
    if (state.hasOil) {
      return ['Bram', 'You found the oil! Pour it in the lamp, quick — the storm won’t wait.', ''];
    }
    if (state.drawerOpen) {
      return ['Bram', 'The oil can’s right there in the drawer. Take it — the lamp’s thirsty.', ''];
    }
    if (state.radioHeard) {
      return ['Bram', 'Did you hear that forecast? Gale by midnight. We need that lamp, friend.', ''];
    }
    return ['Bram', 'Forty years I’ve kept this light. Tonight the storm wants it dark.', 'Try the drawer — I keep the oil there.'];
  }

  /** What the room itself says when the player looks at the window. */
  windowLine(state) {
    if (state.lampLit) {
      return ['The window', 'Rain hammers the glass — but out there, the beam sweeps the strait.', ''];
    }
    return ['The window', 'Black water, white foam. Somewhere out there a ship is looking for our light.', ''];
  }

  /** Draw the dialogue bar: y 540..640 of the 1280x800 canvas. */
  draw(ctx) {
    // Wooden panel.
    const grad = ctx.createLinearGradient(0, 540, 0, 640);
    grad.addColorStop(0, '#2b1d12');
    grad.addColorStop(1, '#1c120a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 540, 1280, 100);
    ctx.fillStyle = '#4a341d';
    ctx.fillRect(0, 540, 1280, 3);
    ctx.fillStyle = 'rgba(255, 220, 150, 0.08)';
    ctx.fillRect(0, 543, 1280, 2);

    // Speaker name, in a small brass tag.
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath();
    ctx.roundRect(28, 556, 150, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.speaker.toUpperCase(), 103, 572);

    // The line itself.
    ctx.fillStyle = '#f2e6c8';
    ctx.font = 'italic 23px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.line, 200, 572, 1050);

    // Optional hint line underneath.
    if (this.sub) {
      ctx.fillStyle = '#b39b6d';
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText(this.sub, 200, 606, 1050);
    }
  }
}
