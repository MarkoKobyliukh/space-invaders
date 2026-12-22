/**
 * Responsibilities: Provide typed domain exceptions for validation and runtime errors
 * Imports: None
 * Exports: GameError, ConfigError, BoundsError, DomMountError
 */

// Base error so callers can catch any game-specific exception with 'instanceof GameError'
export class GameError extends Error {
    constructor(message, code = 'GAME_ERROR') {
        super(message);
        this.name = this.constructor.name; // Ensures exact class name in logs/stacks
        this.code = code;
    }
}

// Thrown when speed selection, grid constants, or scoring parameters are invalid.
export class ConfigError extends GameError {
    constructor(message) {
        super(message, 'CONFIG_ERROR');
    }
}

// Thrown when a ship attempts to move outside the 8*11 grid boundaries
export class BoundsError extends GameError {
    constructor(message){
        super(message, 'BOUNDS_ERROR');
    }
}

// Thrown when required DOM nodes (board, HUD, form) are missing from index.html
export class DomMountError extends GameError {
    constructor(message){
        super(message, 'DOM_MOUNT_ERROR');
    }
}