# BrAwSer — Alien Grid

A browser game for **HomeTask #4: Objects, Events, Exceptions**. Shoot down the alien ships before they reach your row.

Plain JavaScript (ES modules), HTML and CSS. No libraries and no build step.

## Run

ES modules do not load from `file://`, so start a local server in this folder:

```powershell
python -m http.server 8000
```

Open <http://localhost:8000>. After changing the code, reload with **Ctrl+F5** so the browser does not use cached files.

## Controls

| Key / control | Action |
|---|---|
| Speed list | Choose the starting speed (01–08) |
| Start / Restart | Begin a new game |
| ← / → | Move your ship |
| Space | Shoot (one press, one shot) |

The game pauses while its browser tab is hidden.

## Rules

- The board is **8 × 11** cells. Your ship stays on the bottom row.
- A shot travels up your column and destroys the lowest alien in it.
- Each destroyed alien gives **100 points**.
- All aliens move down together, one row per step.
- A wave has **6 rows** of 3–6 ships each, in random columns and colours. Two rows are visible at the start, and a new row enters at the top after each step.
- If you clear the board before the wave is over, the next row appears at once.
- After the whole wave is destroyed, a new one is generated.
- Every **10,000 points** the speed goes up by one level, to a maximum of 10.
- The game is over when an alien reaches the bottom row.

The time between steps is `(11 - speed) × 400 ms`: 4 s at speed 01, 2.4 s at speed 05, 1.2 s at speed 08.

## Project structure

```
index.html                  Page layout: board, score, speed form
styles/main.css             Styles
js/main.js                  Start-up, form and keyboard events, error handling
js/config.js                Constants: board, points, timing, waves, colours
js/errors.js                Custom exceptions
js/entities/Ship.js         Base ship: coordinates, size, colour, move, destroy
js/entities/PlayerShip.js   Player ship
js/entities/AlienShip.js    Alien ship
js/engine/GameEngine.js     Game rules and timer (no DOM access)
js/ui/Renderer.js           Draws the board, laser beam and score
js/bom/WindowController.js  Pause on hidden tab, page title
```

## How it covers the task

| Requirement | Where |
|---|---|
| Objects | `Ship` with the subclasses `PlayerShip` and `AlienShip` |
| Events | Form `submit`, `keydown`, `visibilitychange`, `beforeunload` |
| Exceptions | `GameError` with `ConfigError`, `BoundsError`, `DomMountError` |
| Constants for cell size and points | `GRID.CELL_SIZE_PX` and `GAMEPLAY.ALIEN_POINTS` in `js/config.js` |
| Laser beam | `Renderer.showBeam` |
| Selectable speed × time constant | `GameEngine.getDescentIntervalMs` |

## Settings

Change `js/config.js` to tune the game:

- `GAMEPLAY.DESCENT_TIME_FACTOR_MS` — higher means slower aliens.
- `WAVE` — rows per wave and ships per row.
- `GAMEPLAY.SPEED_UP_THRESHOLD` — points needed for the next speed level.
