/**
 * Responsibilities: Represent an alien square with score value and downward step
 * Imports: Ship, GRID, GAMEPLAY
 * Exports: AlienShip
 */

import { Ship } from "./Ship.js";
import { GRID, GAMEPLAY } from "../config.js";

export class AlienShip extends Ship {
    constructor({x, y, color, points = GAMEPLAY.ALIEN_POINTS}) {
        super({
            x, 
            y, 
            color,
            size: GRID.CELL_SIZE_PX,
        });
        this.points = points; // Points awarded when this ship is destroyed
    }

    // Moves the alien down one full row; throws BoundsError if it crosses the bottom edge
    descendOneRow() {
        this.move(0, 1, { clamp: false });
    }
}