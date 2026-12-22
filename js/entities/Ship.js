/**
 * Responsibilities: Base OOP entity for any ship square on the 8*11 grid
 * Imports: GRID (config.js), BoundsError (errors.js)
 * Exports: Ship
 */

import { GRID } from "../config.js";
import { BoundsError } from "../errors.js";

export class Ship{
    constructor({x, y, color, size = GRID.CELL_SIZE_PX}) {
        this.x = x;                     // Column index (0 .. GRID.COLS - 1)
        this.y = y;                     // Row index (0 .. GRID.ROWS - 1)
        this.color = color;             // CSS hex color string
        this.size = size;               // Relative square dimension in px (constant)
        this.alive = true;              // Soft-delete flag so engine can filter destroyed ships
    }

    // Relative move by (dx, dy) cells with optional strict bounds enforcement
    move(dx, dy, { clamp = false} = {}) {
        const nextX = this.x + dx;
        const nextY = this.y + dy;

        const outOfX = nextX < 0 || nextX >= GRID.COLS;
        const outOfY = nextY < 0 || nextY >= GRID.ROWS;

        if (outOfX || outOfY){
            if (clamp){
                this.x = Math.max(0, Math.min(GRID.COLS - 1, nextX));
                this.y = Math.max(0, Math.min(GRID.ROWS - 1, nextY));
                return;
            }
            throw new BoundsError(
                `Ship move out of bounds: (${nextX}, ${nextY} for ${GRID.COLS}x${GRID.ROWS} grid)`
            );
        }

        this.x = nextX;
        this.y = nextY;
    }

    // Marks ship destroyed: GameEngine removes/ignore dead ships on render & collision
    destroy() {
        this.alive = false;
    }
}