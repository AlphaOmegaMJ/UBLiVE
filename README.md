# 📚 VR Library System — Base Setup

A modular WebXR virtual library built with **Babylon.js**.  
This is **Phase 1 — Core Environment** of the thesis prototype.

---

## Project Structure

```
vr-library/
├── index.html            ← Entry point (loads scripts, HUD markup)
├── styles.css            ← Global styles + HUD layout
├── dialogue.css          ← NPC dialogue overlay styles
└── js/
    ├── main.js           ← Bootstrap: wires all modules together
    ├── scene.js          ← 3D environment (room, shelves, NPC, sections)
    ├── playerController.js ← First-person camera (KB + mouse + touch + gyro)
    ├── interactionManager.js ← Proximity & click interaction system
    ├── questSystem.js    ← Visit tracking & quest progress (localStorage)
    ├── ui.js             ← DOM helpers (toast, labels, quest panel)
    ├── firebaseConfig.js ← Firebase stubs (ready for Phase 2)
    └── miniGame.js       ← Mini-game stub (ready for Phase 2)
```

---

## Quick Start (No Build Tools Needed)

### Option A — VS Code Live Server (Recommended)
1. Open the `vr-library/` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.
4. Open `http://127.0.0.1:5500` in Chrome or Firefox.

### Option B — Python HTTP Server
```bash
cd vr-library
python3 -m http.server 8080
# Open http://localhost:8080
```

### Option C — Node.js serve
```bash
npx serve vr-library
```

> ⚠️ **Must run via HTTP server** — `file://` URLs block ES modules and WebXR.

---

## Controls

| Input          | Action           |
|----------------|------------------|
| W/A/S/D or ↑↓←→ | Move           |
| Mouse drag     | Look around      |
| Click canvas   | Pointer lock (desktop look) |
| E              | Interact with NPC |
| Touch drag     | Look (mobile)    |
| 🥽 VR button   | Enter VR mode    |

---

## WebXR / VR Setup

- Works in **Chrome** on **Android** with a Cardboard or standalone headset.
- Works with **Meta Quest** browser (open the page URL in the headset).
- On desktop, Chrome supports WebXR emulation via:
  [WebXR API Emulator](https://chrome.google.com/webstore/detail/webxr-api-emulator/mjddjgeghkdijejnciaefnkjmkafnnje)

---

## Firebase Setup (Phase 2)

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a project → Register a Web App → copy the config.
3. Enable **Authentication** (Email/Password).
4. Enable **Firestore Database** (start in test mode).
5. Open `js/firebaseConfig.js` and fill in `FIREBASE_CONFIG`.
6. Add Firebase SDK `<script>` tags to `index.html` (links in `firebaseConfig.js`).
7. Uncomment the Firebase code in `firebaseConfig.js`.

---

## Phase Roadmap

| Phase | Status | Content |
|-------|--------|---------|
| 1 — Core Environment | ✅ This build | 3D library, navigation, sections, NPC, quest tracking |
| 2 — Auth + Firebase | 🔜 Next | Login/signup, roles, cloud save |
| 3 — Mini-Games | 🔜 | Quiz game, object matching |
| 4 — Analytics + Polish | 🔜 | Firestore analytics, VR optimization |

---

## Performance Tips

- Tested on mid-range mobile (Snapdragon 730). All meshes are **low-poly** (box/sphere primitives).
- Fog is enabled to cull distant rendering naturally.
- No physics engine — collision only via Babylon's built-in ellipsoid.
- To further reduce load: lower `fogDensity` in `scene.js` or reduce book counts in `buildShelfUnit`.
