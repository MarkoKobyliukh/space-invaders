/**
 * Responsibilities: Represent the keyboard-controlled player ship on the bottom row
 * Imports: Ship, GRID, COLORS
 * Exports: PlayerShip
 */

import { Ship } from "./Ship.js";
import { GRID, COLORS } from "../config.js";

export class PlayerShip extends Ship {
    constructor(startX = Math.floor(GRID.COLS / 2)) {
        super({
            x: startX,
            y: GRID.ROWS - 1, // Fixed bottom row
            color: COLORS.PLAYER,
            size: GRID.CELL_SIZE_PX,
        });
    }

    moveLeft(){
        this.move(-1, 0, {clamp:true});
    }

    moveRight(){
        this.move(1, 0, {clamp:true});
    }

    resetPosition(){
        this.x = Math.floor(GRID.COLS / 2);
        this.y = GRID.ROWS - 1;
        this.alive = true;
    }



}