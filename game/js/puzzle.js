// The Keeper's Light — puzzle state machine.
// One small story, in order: the drawer is locked, the key opens it,
// the oil inside feeds the lamp, the radio warns of the storm, and
// lighting the lamp wins the night. Bram remembers everything the
// player has done, and his lines change because of it.
export class Puzzle {
  constructor() {
    this.reset();
  }

  reset() {
    this.drawerOpen = false;
    this.oilTaken = false;
    this.hasOil = false; // the oil can is in the inventory
    this.oilInLamp = false;
    this.radioHeard = false;
    this.radioTuned = false;
    this.lampLit = false;
    this.won = false;
    this.moves = 0;
    this.startedAt = Date.now();
    this.wonAt = null;
  }

  get hasKey() {
    return true; // Bram starts with the key and never loses it.
  }

  /** Seconds since the game started (or until the win). */
  elapsedSeconds() {
    const end = this.wonAt ?? Date.now();
    return Math.max(0, Math.round((end - this.startedAt) / 1000));
  }

  /**
   * Act on a hotspot. Returns { line, sub, sound } for the dialogue bar
   * and the sound bank, or null when the hotspot does nothing.
   */
  act(hotspotId, inventory, dialogue, sounds) {
    this.moves++;
    switch (hotspotId) {
      case 'drawer': {
        if (!this.drawerOpen) {
          this.drawerOpen = true;
          sounds.unlock();
          return {
            speaker: 'Bram',
            line: 'There — the drawer swings open. And look, the oil can, right where I left it.',
            sub: 'Click the oil can to take it.',
            sound: null,
          };
        }
        if (!this.oilTaken) {
          return {
            speaker: 'Bram',
            line: 'The oil can is still in there. Take it — the lamp is thirsty.',
            sub: '',
            sound: null,
          };
        }
        return {
          speaker: 'Bram',
          line: 'Just an old drawer now. Spare wicks, a pencil, and forty years of tide tables.',
          sub: '',
          sound: null,
        };
      }
      case 'oilcan': {
        if (this.oilTaken) return null;
        this.oilTaken = true;
        this.hasOil = true;
        inventory.add('oil');
        sounds.pickup();
        return {
          speaker: 'Bram',
          line: 'Oil for the lamp. Good — now pour it in and light her up.',
          sub: 'Click the great lamp to pour the oil.',
          sound: null,
        };
      }
      case 'radio': {
        if (!this.radioTuned) {
          this.radioTuned = true;
          this.radioHeard = true;
          sounds.radio();
          return {
            speaker: 'Radio',
            line: '“…gale force winds by midnight… all ships in the strait, look for the light…”',
            sub: 'Bram heard it too. The lamp has to burn tonight.',
            sound: null,
          };
        }
        sounds.radio();
        return {
          speaker: 'Radio',
          line: '“…repeat… the light at Gull Rock is the only mark for twenty miles…”',
          sub: 'No other light for twenty miles. It has to be ours.',
          sound: null,
        };
      }
      case 'lamp': {
        if (this.lampLit) {
          return {
            speaker: 'Bram',
            line: 'She burns steady and bright. Best light on this coast — I’ve always said so.',
            sub: '',
            sound: null,
          };
        }
        if (!this.oilInLamp) {
          if (this.hasOil) {
            this.oilInLamp = true;
            inventory.remove('oil');
            sounds.pour();
            return {
              speaker: 'Bram',
              line: 'Oil’s in the lamp. Now — click her again and give her a spark.',
              sub: 'The lamp is full. Click it once more to light it.',
              sound: null,
            };
          }
          return {
            speaker: 'Bram',
            line: 'Dry as a bone. She won’t burn without oil — check the drawer.',
            sub: 'The lamp needs oil first.',
            sound: null,
          };
        }
        // Oil is in: light it.
        this.lampLit = true;
        this.won = true;
        this.wonAt = Date.now();
        sounds.lampIgnite();
        sounds.win();
        sounds.startLampHum();
        return {
          speaker: 'Bram',
          line: 'THE LIGHT IS BACK! Look at her burn — the ships can see us now!',
          sub: `Lit in ${this.elapsedSeconds()} seconds, after ${this.moves} moves. Click anywhere to play again.`,
          sound: null,
        };
      }
      case 'bram': {
        const [speaker, line, sub] = dialogue.bramLine(this);
        return { speaker, line, sub, sound: null };
      }
      case 'window': {
        const [speaker, line, sub] = dialogue.windowLine(this);
        return { speaker, line, sub, sound: null };
      }
      default:
        return null;
    }
  }
}
