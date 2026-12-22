/**
 * Responsibilities: Core game loop, wave spawning, beam hit detection, scoring, and speed-up
 * Imports: config.js, errors.js, PlayerShip.js, AlienShip.js
 * Exports: GameEngine
 */

import { GRID, GAMEPLAY, COLORS, SPEED_OPTIONS} from "../config.js";
import {ConfigError, BoundsError} from "../errors.js";
import { PlayerShip} from "../entities/PlayerShip.js";
import {AlienShip} from "../entities/AlienShip.js";

export class GameEngine {
    /**
     * @param {Object} callbacks - Hooks passed from main.js so the engine stays DOM-free
     * @param {Function} callbacks.onStateChange - Called whenever board/HUD needs re-render
     * @param {Function} callbacks.onBeamFired - Called with { col, fromRow, toRow } for beam FX
     * @param {Function} callbacks.onGameOver - Called with final score on bottom-row breach
     */

    constructor({onStateChange, onBeamFired, onGameOver}) {
        this.onStateChange = onStateChange;
        this.onBeamFired = onBeamFired;
        this.onGameOver = onGameOver;

        this.player = new PlayerShip();
        this.aliens = [];
        this.score = 0;
        this.wave = 1;
        this.speed = SPEED_OPTIONS[4]; // Default to 5 
        this.nextSpeedUpAt = GAMEPLAY.SPEED_UP_THRESHOLD;

        this.isRunning = false;
        this.isPaused = false;
        this.GameOver = false;
        this.descentTimerId = null;
    }

    /**
     * Starts a fresh game with the chosen discrete speed level
     */

    start(selectedSpeed){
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
     * Generate the inverted-pyramid alien wave from the mockup (rows 0..4)
     */

    spawnWave() {
        this.aliens = [];
        const totalRows = 5;

        for (let row = 0; row < totalRows; row++) {
            // Narrow each row symmetrically: 8, 6, 4, 2 ... clamped to at least 2 ships
            const startCol = Math.min(row, Math.floor(GRID.COLS / 2) - 1);
            const endCol = GRID.COLS - 1 - startCol;

            for(let col = startCol; col <= endCol; col++) {
                const colorIndex = (row + col) % COLORS.ALIEN_PALETTE.length;
                this.alien.push(
                    new AlienShip({
                        x: col,
                        y: row,
                        color: COLORS.ALIEN_PALETTE[colorIndex],
                        points: GAMEPLAY.ALIEN_POINTS,
                    })
                );
            }
        }
    }

    /**
     * Converts discrete speed level to interval ms using the experimental constant
     */

    getDescentIntervalMs() {
        // Higher speed => smaller interval (faster descent)
        const invertedMultiplier = GAMEPLAY.MAX_SPEED_LEVEL - this.speed + 1;
        return invertedMultiplier * GAMEPLAY.DESCENT_TIME_FACTOR_MS;
    }

    startTimer(){
        this.stopTimer();
        this.descentTimerId = window.setInterval(() => {
            if(this.isRunning && !this.isPaused && !this.isGameOver) {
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

    setPaused(paused){
        if (!this.isRunning || this.isGameOver) return;
        this.isPaused = paused;
        this.emitState();
    }

    movePlayerLeft() {
        if(!this.canControl()) return;
        this.player.moveLeft();
        this.emitState();
    }

    movePlayerRight() {
        if(!this.canControl()) return;
        this.player.moveRight();
        this.emitState();
    }

    /**
     * Fires a vertical beam from the player column to the lowest living alien in that column
     */

    fireBeam() {
        if(!this.canControl()) return;

        const columnAliens = this.aliens
            .filter((alien) => alien.alive && alien.x === this.player.x)
            .sort((a, b) => b.y - a.y);     // Highest y = closest to player
        

        const target = columnAliens[0] || null;
        const beamEndRow = target ? target.y : 0;           // If column is empty, beam travels to row

        this.onBeamFired?.({
            col: this.player.x,
            fromRow: this.player.y,
            toRow: beamEndRow,
        });

        if (target) {
            target.destroy();
            this.score += target.points;
            this.checkSpeedUp();
            this.checkWaveClear();
        }

        this.emitState();
    }

    stepAliensDown() {
        try {
            for (const alien of this.aliens){
                if (!alien.alive) continue;
                alien.descendOneRow();

                // If any alien reaches the player's bottom row, the defense is breached
                if (alien.y >= this.player.y) {
                    this.triggerGameOver();
                    return;
                }
            }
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
        if(this.score >= this.nextSpeedUpAt && this.speed < GAMEPLAY.MAX_SPEED_LEVEL) {
            this.speed += 1;
            this.nextSpeedUpAt += GAMEPLAY.SPEED_UP_THRESHOLD;
            this.startTimer();              // Restart interval with new faster cadence
        }
    }

    checkWaveClear() {
        const anyAlive = this.aliens.some((alien) => alien.alive);
        if(!anyAlive){
            this.wave += 1;
            this.spawnWave();
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        this.isRunning = false;
        this.stopTimer();
        this.emitState();
        this.onGameOver?.(this.score);
    }

    canControl() {
        return this.isRunning && isPaused && !this.isGameOver;
    }

    emitState() {
        this.onStateChange?.((
            player: this.player,
            aliens: this.aliens.filter((alien) => alien.alive),
            score: this.score,
            speed: this.speed,
            wave: this.wave,
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            isGameOver: this.isGameOver,
        ));
    }






}