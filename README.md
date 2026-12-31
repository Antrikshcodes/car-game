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
- `src/components/Environment` — procedural city blocks, road grid, and static colliders
- `src/components/HUD` — speed display, controls, and pause menu
- `src/game/controls` — continuous keyboard input state
- `src/scenes` — Three.js canvas and Rapier world setup

The driving controller uses a dynamic Rapier rigid body with a simple chassis collider and arcade vehicle forces. The current prototype does not yet have raycast wheels, suspension travel, or a separate wheel-by-wheel tire simulation.
