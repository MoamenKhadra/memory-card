# Poké Memory

A fast-paced Pokémon memory game built with Angular, Tailwind CSS and daisyUI.

The board reshuffles after every pick. Some faces stay, some are swapped out, and
you have to keep track of which Pokémon you have already chosen.

## How to play

1. Pick a Pokémon you have not picked yet in this level.
2. The board reshuffles after every pick — the layout and some faces change.
3. Picking the same Pokémon twice ends the level. So does letting the timer run out.
4. Clear a level by picking every new face before the time is up.
5. There are five levels per run. The time allowed per pick drops each level:
   15s → 12s → 9s → 6s → 3s.

Difficulties change the board size:

| Difficulty | Cards on the board | Pokémon in the level pool |
| ---------- | ------------------ | ------------------------- |
| Easy       | 8                  | 12                        |
| Medium     | 12                 | 14                        |
| Hard       | 16                 | 18                        |

Results (win/loss, level, score, duration) are stored in `localStorage` and the
best winning score per difficulty is shown on the home screen.

## Stack

- Angular 21 (standalone components, signals, OnPush, zone.js change detection)
- Tailwind CSS 3 + daisyUI 4 with custom `pokeday` (light) and `pokenight` (dark) themes
- `canvas-confetti` (lazily imported on a win)
- Web Audio API for synthesized sound effects — no audio assets are bundled
- Sprites and data from [PokéAPI](https://pokeapi.co)

## Themes

The game ships with two palettes: `pokeday` (cream and navy, the default) and
`pokenight` (navy and Poké Ball red). The sun/moon button next to the sound
toggle on the home screen switches between them. A first visit follows the
operating system preference; the choice is then remembered in `localStorage`.

Saved preferences:

| Key           | Contents                                      |
| ------------- | --------------------------------------------- |
| `gameRecords` | Recent runs (win/loss, level, score, time)    |
| `mc:sound`    | `true`/`false` sound preference               |
| `mc:theme`    | `pokeday` or `pokenight`                      |

## Development server

The API URL is read from `src/.env`, which is generated into
`src/environments/environment*.ts` on every `start`/`build`:

```bash
# src/.env
apiUrl=https://pokeapi.co/api/v2/pokemon
```

Then run:

```bash
npm install
npm start
```

Open `http://localhost:4200/`. The app reloads on file changes.

## Production build

```bash
npm run build
```

Artifacts are written to `dist/`.

## Unit tests

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

Karma needs a Chromium-based browser. If Chrome is not installed at the default
location, point `CHROME_BIN` at one before running the tests, for example:

```powershell
$env:CHROME_BIN = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
npm test -- --watch=false --browsers=ChromeHeadless
```

## Project layout

```
src/app
├── components
│   ├── game        # board, HUD, timer, result dialog
│   ├── home        # hero, difficulty picker, how-to dialog
│   ├── poke-card   # single flip card
│   ├── score-board # recent results
│   └── theme-toggle # light/dark switcher
├── guards          # level navigation guard
├── models          # Pokémon, difficulty, level and record types
├── pipes           # duration formatting
├── services        # game state, PokéAPI access, storage, sound
└── utils           # shuffle, parameter parsing, type colours, confetti
```
