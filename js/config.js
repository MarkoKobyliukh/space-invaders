/**
 * Responsibilities: hold immutable game constants and tuning parameters
 * Imports: None (leaf configuration module)
 * Exports: GRID, GAMEPLAY, SPEED_OPTIONS, COLORS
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
    DESCENT_TIME_MS: 140,
});

// Discrete speed choices shown in the right-hand selector 
export const SPEED_OPTIONS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);

// Palette inspired by the mockup's pyramid formation and dark player ship
export const COLORS = Object.freeze({
    PLAYER: '#2e0854',
    ALIEN_PALETTE: Object.freeze([
        '#ef3b14',
        '#ffe600',
        '#1478e6',
        '#b5a7d6'
    ]),
});

