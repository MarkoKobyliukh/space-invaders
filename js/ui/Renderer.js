/**
 * Responsibilities: Render the 8*11 grid, ships, laser beam effect, and HUD values
 * Imports: config.js, errors.js
 * Exports: Renderer
 */

import { GRID, GAMEPLAY, SPEED_OPTIONS} from "../config.js";
import {DomMountError} from "../errors.js";

export class Renderer{
    constructor() {
        this.boardEl = this.requireElement('game-board');
        this.beamLayerEl = this.requireElement('beam-layer');
        this.scoreEl = this.requireElement('hud-score');
        this.speedEl = this.requireElement('hud-speed');
        this.statusEl = this.requireElement('hud-status');
        this.speedSelectEl = this.requireElement('speed-select');
        this.startBtnEl = this.requireElement('start-btn');

        this.cells = [];                // Flat cache of 88 cell <div> elements for fast lookup
        this.beamTimerId = null;

        this.applyGridCssVariables();
        this.buildBoard();
        this.populateSpeedOptions();
    }

/**
   * Fails loudly with DomMountError if index.html is missing a required id.
   */
  requireElement(id) {
    const el = document.getElementById(id);
    if (!el) {
      throw new DomMountError(`Required DOM element "#${id}" was not found.`);
    }
    return el;
  }

  /**
   * Syncs JS constants into CSS variables so grid and beam share one source of truth.
   */
  applyGridCssVariables() {
    const root = document.documentElement;
    root.style.setProperty('--grid-cols', GRID.COLS);
    root.style.setProperty('--grid-rows', GRID.ROWS);
    root.style.setProperty('--cell-size', `${GRID.CELL_SIZE_PX}px`);
  }

  /**
   * Creates the 8x11 grid of square cells once at startup (avoids recreating DOM nodes every tick).
   */
  buildBoard() {
    this.boardEl.innerHTML = '';
    this.cells = [];

    for (let row = 0; row < GRID.ROWS; row++) {
      for (let col = 0; col < GRID.COLS; col++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = String(row);
        cell.dataset.col = String(col);
        this.boardEl.appendChild(cell);
        this.cells.push(cell);
      }
    }
  }

  populateSpeedOptions() {
    this.speedSelectEl.innerHTML = '';
    for (const value of SPEED_OPTIONS) {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = String(value).padStart(2, '0'); // Formats 5 as "05"
      if (value === 5) option.selected = true;
      this.speedSelectEl.appendChild(option);
    }
  }

  /**
   * Maps (col, row) coordinates to the flat cell array index.
   */
  getCell(col, row) {
    return this.cells[row * GRID.COLS + col] || null;
  }

  /**
   * Paints the latest engine snapshot onto the board and HUD.
   */
  render({ player, aliens, score, speed, isPaused, isGameOver, isRunning }) {
    // 1. Clear previous ship styles
    for (const cell of this.cells) {
      cell.style.backgroundColor = '';
      cell.classList.remove('ship', 'player-ship', 'alien-ship');
    }

    // 2. Draw living aliens
    for (const alien of aliens) {
      const cell = this.getCell(alien.x, alien.y);
      if (cell) {
        cell.style.backgroundColor = alien.color;
        cell.classList.add('ship', 'alien-ship');
      }
    }

    // 3. Draw player ship
    const playerCell = this.getCell(player.x, player.y);
    if (playerCell) {
      playerCell.style.backgroundColor = player.color;
      playerCell.classList.add('ship', 'player-ship');
    }

    // 4. Update HUD text (matches mockup zero-padded speed)
    this.scoreEl.textContent = String(score);
    this.speedEl.textContent = String(speed).padStart(2, '0');

    if (isGameOver) {
      this.statusEl.textContent = 'Game Over — press Start to play again';
      this.startBtnEl.textContent = 'Restart';
    } else if (isPaused) {
      this.statusEl.textContent = 'Paused (tab inactive)';
    } else if (isRunning) {
      this.statusEl.textContent = 'Use ← / → to move, Space to shoot';
      this.startBtnEl.textContent = 'Restart';
    } else {
      this.statusEl.textContent = 'Select speed and press Start';
      this.startBtnEl.textContent = 'Start';
    }
  }

  /**
   * Shows a vertical laser beam from the player cell up to the hit alien (or top row).
   */
  showBeam({ col, fromRow, toRow }) {
    if (this.beamTimerId !== null) {
      window.clearTimeout(this.beamTimerId);
    }

    const leftPx = col * GRID.CELL_SIZE_PX + GRID.CELL_SIZE_PX / 2 - 2;
    const topPx = toRow * GRID.CELL_SIZE_PX + GRID.CELL_SIZE_PX / 2;
    const heightPx = Math.max(0, (fromRow - toRow) * GRID.CELL_SIZE_PX);

    const beam = document.createElement('div');
    beam.className = 'laser-beam';
    beam.style.left = `${leftPx}px`;
    beam.style.top = `${topPx}px`;
    beam.style.height = `${heightPx}px`;

    this.beamLayerEl.innerHTML = '';
    this.beamLayerEl.appendChild(beam);

    this.beamTimerId = window.setTimeout(() => {
      this.beamLayerEl.innerHTML = '';
      this.beamTimerId = null;
    }, GAMEPLAY.BEAM_DURATION_MS);
  }

  showError(message) {
    this.statusEl.textContent = `Error: ${message}`;
  }
}