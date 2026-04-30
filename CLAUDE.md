# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the project

No build step. Must be served over HTTP (ES modules and WebXR block on `file://`):

```bash
python3 -m http.server 8080
# or
npx serve .
```

Open `http://localhost:8080` in Chrome. For VR testing use the WebXR API Emulator extension or a Meta Quest browser.

## Architecture

Vanilla ES modules loaded from `index.html`. Babylon.js and its loaders are pulled from CDN as global `BABYLON.*` — there is no npm install and no bundler.

**Boot sequence** (`main.js`):
1. `createScene(engine, canvas)` — builds all 3D geometry, returns `{ scene, stairTriggerUp, stairTriggerDown, floorMeshes }`
2. `setupPlayerController(scene, canvas)` — replaces the preview camera with a first-person `UniversalCamera`, returns the camera as `player`
3. `setupStairLogic(scene, player, stairTriggerUp, stairTriggerDown)` — frame-loop that teleports the player between floors on proximity
4. `scene.createDefaultXRExperienceAsync({ floorMeshes })` — WebXR (wrapped in try/catch; fails silently on desktop)

**Floor system** (`scene.js`):
- Two `TransformNode` parents: `groundFloor` (y=0) and `secondFloor` (y=4.0). Children inherit parent transform, so all geometry positions are floor-relative.
- `scene._groundFloor` / `scene._secondFloor` are set so `setupStairLogic` can call `setEnabled(true/false)` on them.
- `buildFloorShell(scene, parent, suffix, hasDoor)` builds the outer shell (floor slab, ceiling, four perimeter walls). `hasDoor=true` splits the north wall into L panel + R panel + lintel to leave a 2m walkable gap. `hasDoor=false` builds a solid north wall.
- All geometry uses `CreateBox` / `CreateGround` primitives with `checkCollisions = true`.

**Building coordinate system:**
- X: `−BW/2` (−14.505) → `+BW/2` (+14.505)
- Z: `0` (north/entrance wall) → `BD` (34.66, south wall)
- Y: `0` = floor surface of current level; ceiling at `CH` (3.2)
- Constants at top of `scene.js`: `BW=29.01`, `BD=34.66`, `CH=3.2`, `FLOOR_HEIGHT=4.0`

**Interaction & quest pipeline:**
- `InteractionManager` runs a `onBeforeRenderObservable` loop checking `Vector3.Distance` against registered section roots (radius 5 m) and the NPC trigger (radius 3 m).
- Sections are registered via `interactionManager.registerSections(sections)` where each section object has `{ id, label, root, visited }`.
- `QuestSystem` persists visited section IDs to `localStorage` under key `ublive_quest`. Reset via `quest.reset()`.
- `ui.js` owns all DOM mutations; other modules import named functions from it rather than touching the DOM directly.

**Phase 2 stubs** (`firebaseConfig.js`, `miniGame.js`): All Firebase calls are commented out. To activate, add the Firebase CDN scripts to `index.html`, fill `FIREBASE_CONFIG`, and uncomment the implementation blocks.

## Key patterns

**Adding a new wall:**
```js
createWall(scene, parentNode, 'unique_name', width, height, depth,
  new BABYLON.Vector3(x, height/2, z), material);
```
`createWall` is not exported — add walls inside `scene.js` or pass `scene`/`parentNode` if calling from outside.

**Adding a new section to the quest:**
1. Add the string ID to `ALL_SECTIONS` in `questSystem.js`
2. Add the display label to `GROUND_SECTIONS` or `SECOND_SECTIONS` in `ui.js`
3. Create a mesh in `scene.js`, set `mesh.metadata = { type: 'section', id: '...' }`, and register it via `interactionManager.registerSections([...])`
