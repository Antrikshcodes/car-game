# Open Road — City Driver

A browser based free roam driving prototype built with React, TypeScript, Three.js, React Three Fiber, and Rapier.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL after the server starts. Use a modern desktop browser with WebGL enabled.

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Accelerate |
| S / ↓ | Brake and reverse |
| A / ← | Steer left |
| D / → | Steer right |
| Space | Handbrake and reduce rear grip |
| Shift | Temporary acceleration boost |
| C | Cycle standard, close, wide, and cockpit cameras |
| G | Cycle graphics quality |
| T | Toggle clear/rainy visuals |
| R | Reset the car |
| Esc | Pause/resume |
| H | Hide/show control guide |

## Production build

```bash
npm run build
npm run preview
```

The static production site is generated in `dist/`. Vercel settings are:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- Root directory: repository root

The game only uses the root route, so no custom rewrite or server functions are needed. No environment variables or backend are required. Import `Antrikshcodes/car-game` from the Vercel dashboard, keep the settings above, and deploy. Later pushes to the connected production branch trigger a new deployment.

The start screen loads the 3D scene and Rapier physics only after the player starts. Browser audio is synthesized with Web Audio after that user gesture. Graphics, weather, and audio mix preferences are stored locally in the browser.

## Project layout

- `src/components/Car` — procedural car model and Rapier driving controller
- `src/components/Camera` — smoothed chase camera
- `src/components/Environment` — connected road grid, varied city blocks, parking, instanced street props, and static colliders
- `src/components/HUD` — telemetry, minimap, controls, start/pause/settings screens
- `src/game/audio` — procedural engine, tire, shift, impact, and ambient audio
- `src/game/telemetry.ts` — throttled vehicle data shared with the interface and audio
- `src/game/controls` — continuous keyboard input state
- `src/scenes` — Three.js canvas and Rapier world setup

The car uses Rapier's raycast vehicle controller with four independently tuned wheels. Suspension travel, progressive throttle and braking, speed-sensitive steering, rear-wheel drive, and a fading handbrake drift response are simulated at a fixed 60 Hz physics step. The visual wheels follow the suspension and wheel rotation, while brake lights and rear tire smoke respond to driving input.

Vehicle tuning lives in `src/game/config/vehicleConfig.ts`, including wheelbase, suspension, grip, steering, engine force, and speed limits.

The first coastal district spans about 348 × 300 m. Six north–south streets and five east–west streets form 30 marked junctions, with wide avenues, sidewalks, a shoreline edge, 19 varied buildings, and an accessible parking structure. Reusable city pieces and placement settings live under `src/components/Environment`; repeated trees, lights, and crosswalk stripes use instancing.
