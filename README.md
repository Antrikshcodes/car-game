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
| C | Switch close/wide chase camera |
| R | Reset the car |
| Esc | Pause/resume |
| H | Hide/show control guide |

## Production build

```bash
npm run build
npm run preview
```

The static production site is generated in `dist/`. Import this GitHub repository in Vercel and use the Vite defaults (`npm run build`, output directory `dist`). The game only uses the root route, so no custom rewrite is needed. No environment variables or backend are required.

## Project layout

- `src/components/Car` — procedural car model and Rapier driving controller
- `src/components/Camera` — smoothed chase camera
- `src/components/Environment` — connected road grid, varied city blocks, parking, instanced street props, and static colliders
- `src/components/HUD` — speed display, controls, and pause menu
- `src/game/controls` — continuous keyboard input state
- `src/scenes` — Three.js canvas and Rapier world setup

The car uses Rapier's raycast vehicle controller with four independently tuned wheels. Suspension travel, progressive throttle and braking, speed-sensitive steering, rear-wheel drive, and a fading handbrake drift response are simulated at a fixed 60 Hz physics step. The visual wheels follow the suspension and wheel rotation, while brake lights and rear tire smoke respond to driving input.

Vehicle tuning lives in `src/game/config/vehicleConfig.ts`, including wheelbase, suspension, grip, steering, engine force, and speed limits.

The first coastal district spans about 348 × 300 m. Six north–south streets and five east–west streets form 30 marked junctions, with wide avenues, sidewalks, a shoreline edge, 19 varied buildings, and an accessible parking structure. Reusable city pieces and placement settings live under `src/components/Environment`; repeated trees, lights, and crosswalk stripes use instancing.
