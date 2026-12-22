/**
 * Responsibilities: hold immutable game constants and tuning parameters
 * Imports: None (leaf configuration module)
 * Exports: GRID, GAMEPLAY, WAVE, SPEED_OPTIONS, COLORS
 */

// Relative board size required by the spec: 8 columns (width) * 11 rows (height)
export const GRID = Object.freeze({
    COLS: 8,
    ROWS: 11,
    CELL_SIZE_PX: 48, // Constant square dimension in pixels (used by CSS var + beam math)
});

export const GAMEPLAY = Object.freeze({
    ALIEN_POINTS: 100,                 // Points awarded per destroyed alien square
    SPEED_UP_THRESHOLD: 10_000,        // Increase speed tier after every 10_000  points
    MAX_SPEED_LEVEL: 10,               
    BEAM_DURATION_MS: 140,             // How long the player-to-alien laser beam stays visible
    DESCENT_TIME_FACTOR_MS: 400,       // Experimental time constant: one row every (11 - speed) * 400 ms
});

// Each wave is generated randomly within these limits
export const WAVE = Object.freeze({
    ROWS: 6,                 // Total ranks in one wave
    START_ROWS: 2,           // Ranks visible when the wave begins
    MIN_SHIPS_PER_ROW: 3,
    MAX_SHIPS_PER_ROW: 6,
});

// Discrete speed choices shown in the right-hand selector 
export const SPEED_OPTIONS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);

// Mockup palette and dark player ship
export const COLORS = Object.freeze({
    PLAYER: '#2e0854',
    ALIEN_PALETTE: Object.freeze([
        '#ffe600',  // yellow
        '#ef3b14',  // red
        '#1478e6',  // blue
        '#b5a7d6'   // lavender
    ]),
});

