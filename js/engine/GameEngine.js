/**
 * Responsibilities: Core game loop, random wave generation, beam hit detection, scoring, and speed-up
 * Imports: config.js, errors.js, PlayerShip.js, AlienShip.js
 * Exports: GameEngine
 */

import { GRID, GAMEPLAY, WAVE, COLORS, SPEED_OPTIONS } from "../config.js";
import { ConfigError, BoundsError } from "../errors.js";
import { PlayerShip } from "../entities/PlayerShip.js";
import { AlienShip } from "../entities/AlienShip.js";

export class GameEngine {
    /**
     * @param {Object} callbacks - Hooks passed from main.js so the engine stays DOM-free
     * @param {Function} callbacks.onStateChange - Called whenever board/HUD needs re-render
     * @param {Function} callbacks.onBeamFired - Called with { col, fromRow, toRow } for beam FX
     * @param {Function} callbacks.onGameOver - Called with final score on bottom-row breach
     */
    constructor({ onStateChange, onBeamFired, onGameOver }) {
        this.onStateChange = onStateChange;
        this.onBeamFired = onBeamFired;
        this.onGameOver = onGameOver;

        this.player = new PlayerShip();
        this.aliens = [];
        this.pendingRows = 0;               // Rows of the current wave that have not appeared yet
        this.score = 0;
        this.wave = 1;
        this.speed = SPEED_OPTIONS[4];      // Default to 5
        this.nextSpeedUpAt = GAMEPLAY.SPEED_UP_THRESHOLD;

        this.isRunning = false;
        this.isPaused = false;
        this.isGameOver = false;
        this.descentTimerId = null;
    }

    /**
     * Starts a fresh game with the chosen discrete speed level
     */
    start(selectedSpeed) {
        const parsedSpeed = Number(selectedSpeed);
        if (!Number.isInteger(parsedSpeed) || !SPEED_OPTIONS.includes(parsedSpeed)) {
            throw new ConfigError(
                `Invalid speed "${selectedSpeed}". Choose one of: ${SPEED_OPTIONS.join(', ')}`
            );
        }

        this.stopTimer();
        this.speed = parsedSpeed;
        this.score = 0;
        this.wave = 1;
        this.nextSpeedUpAt = GAMEPLAY.SPEED_UP_THRESHOLD;
        this.isRunning = true;
        this.isPaused = false;
        this.isGameOver = false;

        this.player.resetPosition();
        this.spawnWave();
        this.startTimer();
        this.emitState();
    }

    /**
     * Starts a new wave: the first rows are visible at once, the rest enter from the top
     */
    spawnWave() {
        this.aliens = [];
        this.pendingRows = WAVE.ROWS;

        for (let i = 0; i < WAVE.START_ROWS; i++) {
            this.aliens.forEach((alien) => alien.descendOneRow());
            this.addTopRow();
        }
    }

    /**
     * Adds one row at the top with a random number of ships, random columns and random colours
     */
    addTopRow() {
        const count = WAVE.MIN_SHIPS_PER_ROW
            + this.randomInt(WAVE.MAX_SHIPS_PER_ROW - WAVE.MIN_SHIPS_PER_ROW + 1);
        const freeColumns = Array.from({ length: GRID.COLS }, (_, col) => col);

        for (let i = 0; i < count; i++) {
            const [col] = freeColumns.splice(this.randomInt(freeColumns.length), 1);
            this.aliens.push(
                new AlienShip({
                    x: col,
                    y: 0,
                    color: COLORS.ALIEN_PALETTE[this.randomInt(COLORS.ALIEN_PALETTE.length)],
                    points: GAMEPLAY.ALIEN_POINTS,
                })
            );
        }
        this.pendingRows -= 1;
    }

    // Random integer in 0 .. limit - 1
    randomInt(limit) {
        return Math.floor(Math.random() * limit);
    }

    /**
     * Converts discrete speed level to interval ms using the experimental constant
     */
    getDescentIntervalMs() {
        // Higher speed => smaller interval (faster descent)
        const interval = (GAMEPLAY.MAX_SPEED_LEVEL - this.speed + 1) * GAMEPLAY.DESCENT_TIME_FACTOR_MS;
        // setInterval treats NaN as 0 and the aliens would drop instantly, so fail loudly instead
        if (!(interval > 0)) {
            throw new ConfigError('Bad descent interval. Reload the page with Ctrl+F5.');
        }
        return interval;
    }

    startTimer() {
        this.stopTimer();
        this.descentTimerId = window.setInterval(() => {
            if (this.isRunning && !this.isPaused && !this.isGameOver) {
                this.stepAliensDown();
            }
        }, this.getDescentIntervalMs());
    }

    stopTimer() {
        if (this.descentTimerId !== null) {
            window.clearInterval(this.descentTimerId);
            this.descentTimerId = null;
        }
    }

    setPaused(paused) {
        if (!this.isRunning || this.isGameOver) return;
        this.isPaused = paused;
        this.emitState();
    }

    movePlayerLeft() {
        if (!this.canControl()) return;
        this.player.moveLeft();
        this.emitState();
    }

    movePlayerRight() {
        if (!this.canControl()) return;
        this.player.moveRight();
        this.emitState();
    }

    /**
     * Fires a vertical beam from the player column to the lowest living alien in that column
     */
    fireBeam() {
        if (!this.canControl()) return;

        const target = this.aliens
            .filter((alien) => alien.alive && alien.x === this.player.x)
            .sort((a, b) => b.y - a.y)[0] || null;      // Highest y = closest to player

        this.onBeamFired?.({
            col: this.player.x,
            fromRow: this.player.y,
            toRow: target ? target.y : 0,               // Empty column: beam travels to the top row
        });

        if (target) {
            target.destroy();
            this.score += target.points;
            this.checkSpeedUp();
            this.checkWaveClear();
        }

        this.emitState();
    }

    // All ranks move down together, then the next rank of the wave enters at the top
    stepAliensDown() {
        try {
            const living = this.aliens.filter((alien) => alien.alive);
            living.forEach((alien) => alien.descendOneRow());

            // If any alien reaches the player's bottom row, the defense is breached
            if (living.some((alien) => alien.y >= this.player.y)) {
                this.triggerGameOver();
                return;
            }
            if (this.pendingRows > 0) this.addTopRow();
            this.emitState();
        } catch (err) {
            if (err instanceof BoundsError) {
                this.triggerGameOver();
                return;
            }
            throw err;
        }
    }

    checkSpeedUp() {
        if (this.score >= this.nextSpeedUpAt && this.speed < GAMEPLAY.MAX_SPEED_LEVEL) {
            this.speed += 1;
            this.nextSpeedUpAt += GAMEPLAY.SPEED_UP_THRESHOLD;
            this.startTimer();              // Restart interval with new faster cadence
        }
    }

    checkWaveClear() {
        if (this.aliens.some((alien) => alien.alive)) return;

        if (this.pendingRows > 0) {
            this.addTopRow();               // Board is empty: do not make the player wait
        } else {
            this.wave += 1;
            this.spawnWave();
        }
        this.startTimer();                  // A full interval before the next step
    }

    triggerGameOver() {
        this.isGameOver = true;
        this.isRunning = false;
        this.stopTimer();
        this.emitState();
        this.onGameOver?.(this.score);
    }

    canControl() {
        return this.isRunning && !this.isPaused && !this.isGameOver;
    }

    emitState() {
        this.onStateChange?.({
            player: this.player,
            aliens: this.aliens.filter((alien) => alien.alive),
            score: this.score,
            speed: this.speed,
            wave: this.wave,
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            isGameOver: this.isGameOver,
        });
    }
}
