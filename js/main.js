/**
 * main.js — Minimal open-world entry point
 */

import { createScene } from './scene.js';
import { setupPlayerController } from './playerController.js';

const canvas = document.getElementById('renderCanvas');
const loadScreen = document.getElementById('loading-screen');
const loaderBar = document.getElementById('loader-bar');
const loaderText = document.getElementById('loader-text');

function setProgress(pct, msg) {
  if (loaderBar) loaderBar.style.width = pct + '%';
  if (loaderText && msg) loaderText.textContent = msg;
}

function hideLoader() {
  if (!loadScreen) return;
  loadScreen.style.opacity = '0';
  loadScreen.style.transition = 'opacity 0.5s ease';
  setTimeout(() => { loadScreen.style.display = 'none'; }, 550);
}

async function init() {
  try {
    setProgress(10, 'Starting engine...');
    const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
    engine.resize();
    window.addEventListener('resize', () => engine.resize());

    setProgress(35, 'Building world...');
    const { scene, stairTriggerUp, stairTriggerDown } = await createScene(engine, canvas);

    setProgress(60, 'Spawning player...');
    const player = setupPlayerController(scene, canvas);

    setProgress(85, 'Wiring floor transitions...');
    setupStairLogic(scene, player, stairTriggerUp, stairTriggerDown);

    engine.runRenderLoop(() => { if (scene.activeCamera) scene.render(); });
    setTimeout(hideLoader, 700);
  } catch (err) {
    console.error('Init error:', err);
    if (loaderText) loaderText.textContent = 'Error: ' + (err?.message || err);
  }
}

function setupStairLogic(scene, player, triggerUp, triggerDown) {
  const FLOOR_HEIGHT = 4.0;
  let onSecondFloor = false;
  let cooldown = false;

  scene.onBeforeRenderObservable.add(() => {
    if (cooldown) return;
    const pp = player.position;

    if (!onSecondFloor) {
      const target = triggerUp.getAbsolutePosition();
      if (BABYLON.Vector3.Distance(pp, target) < 2.2) {
        switchFloor(1);
      }
    } else {
      const target = triggerDown.getAbsolutePosition();
      if (BABYLON.Vector3.Distance(pp, target) < 2.2) {
        switchFloor(0);
      }
    }
  });

  function switchFloor(floor) {
    cooldown = true;
    onSecondFloor = floor === 1;

    const ground = scene._groundFloor;
    const second = scene._secondFloor;

    if (onSecondFloor) {
      ground.setEnabled(false);
      second.setEnabled(true);
      player.position = new BABYLON.Vector3(9.5, FLOOR_HEIGHT + 1.7, 3.0);
      player.setTarget(new BABYLON.Vector3(9.5, FLOOR_HEIGHT + 1.7, 10.0));
      console.log('Floor switched: second floor');
    } else {
      second.setEnabled(false);
      ground.setEnabled(true);
      player.position = new BABYLON.Vector3(9.5, 1.7, 3.0);
      player.setTarget(new BABYLON.Vector3(9.5, 1.7, 10.0));
      console.log('Floor switched: ground floor');
    }

    setTimeout(() => { cooldown = false; }, 1200);
  }
}

init();
