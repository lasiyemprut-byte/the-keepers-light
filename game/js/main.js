// The Keeper's Light — bootstrap.
// Creates the game on the canvas and runs the frame loop. Nothing here
// loads from the network: the whole game is the files beside this one.
import { Game } from './game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

function loop(now) {
  game.frame(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
