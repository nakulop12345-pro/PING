# NAKUL DRIVE
Browser 3D driving game (Three.js 0.160, plain ES modules, no build step, no backend).

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000
(ES modules and GLB loading need http://, not file://.) Three.js loads from the jsDelivr CDN via the import map in `index.html`; to play offline, download three@0.160.0 into `vendor/` and change the import map.

## Deploy on GitHub Pages
1. Create a repo, upload everything in this folder (keep `index.html` in the root).
2. Settings → Pages → Source: "Deploy from a branch" → `main` / `/ (root)` → Save.
3. Open `https://<user>.github.io/<repo>/`.

## Controls
W/S throttle/brake-reverse · A/D steer · Space handbrake · C camera (chase, close chase, hood, cockpit, cinematic) · R reset to road · E/Q shift (manual, enable in Settings) · Esc menu.

## What is implemented (written, NOT yet run or tested by the author)
Procedural 24×24-block city (downtown towers, residential, industrial, ring of mountains), custom arcade-sim vehicle physics (torque curve, 7-speed auto/manual gearbox, traction limit, handbrake drift, weight-transfer body motion, per-car specs in `js/cars.js`), lane-following AI traffic, AI racers, 7 modes (free roam, street race, circuit, time trial with saved best, drift scoring, traffic scoring, timed checkpoint challenge), 5 cameras, day/night cycle, rain, WebAudio synthesised sounds (engine, gearshift/collision, tyre squeal, wind, rain, ambience), garage (car/paint/wheel finish/stats), minimap + map screen, LOW/MEDIUM/HIGH presets (LOW default: 0.6× render scale, no shadows, light traffic, short fog; changing preset reloads), chunked instanced buildings with distance culling.

## NOT implemented (be aware)
- **Real car models are not included.** The build environment had no internet, so nothing was downloaded. Cars use a procedural placeholder body until you add GLBs — see `ASSET_SOURCES.md`.
- OpenStreetMap / elevation / satellite import, tunnels, bridges, mountain roads, highways, fuel stations, parking lots, dedicated circuits (circuits are loops on the city grid).
- SSAO, texture compression, skybox (flat sky colour), detailed interiors (cockpit camera sits at the driver position; an interior only appears if your GLB has one), cargo of licensed audio files (all audio is synthesised).
- Traffic ignores traffic lights, cross traffic and AI-vs-AI collisions.

## Adding real cars
Put `assets/cars/<id>.glb` for ids in `js/cars.js` (aventador, revuelto, ferrari, bmwm, amg, porsche911, gtr, supra, r8, mclaren). Models are auto-scaled to the car's length and grounded; they should face +Z or have their length along X/Z. Materials named like "paint"/"body" take the garage colour. Then fill in `MODEL_LICENSES.md`.
