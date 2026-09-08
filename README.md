<p align="center">
  <img src="assets/images/ub_logo.png" alt="University of Batangas Logo" width="220" />
</p>

# UBLiVE: Gamification Design in a Virtual Reality Library Environment of the University of Batangas

A WebXR Gamified Virtual Reality Library System (gVRLS) designed and developed for the **University of Batangas Learning Resource Center (LRC)** (Hilltop Site, Batangas City).

### Academic Information
- **Institution:** University of Batangas
- **Faculty:** College of Information and Communications Technology (CICT)
- **Degree:** Bachelor of Science in Computer Science (BSCS)
- **Academic Year:** S.Y. 2025–2026
- **Proponents:**
  - **Ilagan, Michael John M.**
  - **Castillo, Peter John G.**

---

## Project Structure

```
UBLiVE/
├── index.html            ← Main entry point (WebXR canvas, menus, HUD, credits modal)
├── about.html            ← Detailed thesis documentation & academic overview
├── styles.css            ← Global theme, HUD, retro credits scroller, settings styles
├── dialogue.css          ← NPC dialogue overlay styles
├── miniGame.css          ← Mini-game interaction overlay styles
└── js/
    ├── main.js           ← Bootstrap: connects scene, audio, HUD, settings & credits
    ├── scene.js          ← 3D digital twin (LRC architecture, shelves, NPCs, zones)
    ├── playerController.js ← First-person camera (KB, mouse, pointer lock, touch, gyro)
    ├── interactionManager.js ← Proximity & interaction system (NPCs, books, desks)
    ├── questSystem.js    ← Multi-stage exploration quests & XP progress
    ├── ui.js             ← HUD labels, toast notifications, quest overlay
    ├── miniGame.js       ← Interactive quizzes & Dewey Decimal mini-games
    ├── firebaseConfig.js ← Firebase Auth & Cloud Firestore sync
    └── systems/
        ├── audioManager.js   ← Web Audio SFX & spatial audio
        ├── settingsManager.js ← In-game performance, graphics, controls & audio settings
        └── creditsManager.js  ← Growtopia-inspired rolling credits & About modal
```

---

## Quick Start (No Build Tools Needed)

### Option A — VS Code Live Server (Recommended)
1. Open the `UBLiVE/` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.
4. Open `http://127.0.0.1:5500` in Chrome or Firefox.

### Option B — Python HTTP Server
```bash
cd UBLiVE
python3 -m http.server 8080
# Open http://localhost:8080
```

### Option C — Node.js serve
```bash
npx serve UBLiVE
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
