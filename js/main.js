/**
 * Responsibilities: Bootstrap app, wire form/keyboard events, handle exceptions.
 * Imports: GameEngine.js, Renderer.js, WindowController.js, errors.js.
 * Exports: None (module entry point).
 */

import { GameEngine } from './engine/GameEngine.js';
import { Renderer } from './ui/Renderer.js';
import { WindowController } from './bom/WindowController.js';
import { GameError } from './errors.js';

function bootstrap() {
  const renderer = new Renderer();
  let windowController = null;

  const engine = new GameEngine({
    onStateChange: (state) => {
      renderer.render(state);
      windowController?.setTitle(state);
    },
    onBeamFired: (beamData) => {
      renderer.showBeam(beamData);
    },
    onGameOver: (finalScore) => {
      console.info(`Game Over. Final score: ${finalScore}`);
    },
  });

  windowController = new WindowController({
    onPauseChange: (paused) => engine.setPaused(paused),
  });
  windowController.mount();

  // Initial blank board + player ship preview before Start is clicked
  engine.emitState();

  const controlForm = document.getElementById('control-form');
  const speedSelect = document.getElementById('speed-select');

  controlForm.addEventListener('submit', (event) => {
    event.preventDefault(); // Prevent page reload on Start button click
    try {
      engine.start(speedSelect.value);
      document.activeElement?.blur(); // So Space shoots instead of pressing Start again
    } catch (err) {
      handleError(err, renderer);
    }
  });

  window.addEventListener('keydown', (event) => {
    // Outside a game the keys keep their normal job in the form
    if (!engine.isRunning) return;
    try {
      if (event.code === 'ArrowLeft') {
        event.preventDefault();
        engine.movePlayerLeft();
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        engine.movePlayerRight();
      } else if (event.code === 'Space') {
        event.preventDefault();
        if (!event.repeat) engine.fireBeam(); // One press = one shot
      }
    } catch (err) {
      handleError(err, renderer);
    }
  });
}

function handleError(err, renderer) {
  if (err instanceof GameError) {
    renderer.showError(err.message);
    console.error(`[${err.code}] ${err.name}: ${err.message}`);
    return;
  }
  renderer.showError('Unexpected runtime error.');
  console.error(err);
}

try {
  bootstrap();
} catch (err) {
  console.error('Fatal bootstrap error:', err);
}