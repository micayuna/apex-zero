# APEX ZERO — Coastal Twilight Sprint Karting

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/micayuna/apex-zero/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/micayuna/apex-zero/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

Realistic 3D sprint karting at coastal twilight, just after light rain: damp
asphalt with specular sheen, floodlights coming on, golden-hour sky over the
sea. Six mechanically detailed karts (tubular chassis, numbered side pods,
slicks with alloy rims and brake discs, titanium exhaust, reflective helmet
visors) race 3 laps of a closed-loop circuit with a fast straight, sweeper,
S-chicane and a wide hairpin.

## Features

- Arcade-sim physics: weight transfer, slip-angle drift (Space/Shift) that
  charges a boost, slipstream drafting, ERS cell pickups (E to deploy)
- 5 AI rivals on the racing line with line variation, overtaking, traffic
  avoidance and gentle rubber-banding
- Procedural PBR canvas textures (asphalt with rubbered racing line, kerbs,
  gravel, grass), ACES tone mapping, soft shadows, fog, PMREM environment
- Tire walls, catch fencing, Armco, braking boards, LED start gantry,
  grandstands, floodlights, pine trees, skidmarks, tire smoke, brake lights
- Minimal motorsport telemetry HUD: position, lap, timer, best lap, minimap,
  speedometer, RPM bar, drift-heat / slipstream status
- Synthesised WebAudio: engine, tire scrub, kerb rumble, wind, countdown beeps
- Checkpoint-valid laps, sliding barrier collision, instant reset (R),
  full results podium

## Controls

WASD / arrows drive · Space/Shift drift · E use ERS cell · R reset · P pause.
Touch buttons on coarse pointers.

## Run

Serve `game/` with any static HTTP server and open `index.html`.
Fully self-contained: Three.js is vendored under `game/vendor/`, zero network
requests. `main.ts` hands the game in by copying `game/` and `screenshots/`
to the output directory and writing `dossier.json`
(`text_max_bytes: 163840`, screenshots max 4 × 256 KiB).

MIT licensed. Original code, art and names.
