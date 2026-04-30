/**
 * main.js — Engine bootstrap, stair logic, and system wiring.
 */

import { createScene }           from './scene.js';
import { setupPlayerController } from './player/playerController.js';
import { QuestSystem }           from './systems/questSystem.js';
import { InteractionManager }    from './systems/interactionManager.js';
import { Minimap }               from './minimap.js';

const canvas     = document.getElementById('renderCanvas');
const loadScreen = document.getElementById('loading-screen');
const loaderBar  = document.getElementById('loader-bar');
const loaderText = document.getElementById('loader-text');

function setProgress(pct, msg) {
  if (loaderBar)  loaderBar.style.width = pct + '%';
  if (loaderText && msg) loaderText.textContent = msg;
}

function hideLoader() {
  if (!loadScreen) return;
  loadScreen.style.opacity    = '0';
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
    const { scene, stairTriggerUp, stairTriggerDown, floorMeshes, sections } =
      await createScene(engine, canvas);

    setProgress(60, 'Spawning player...');
    const player = setupPlayerController(scene, canvas);

    setProgress(72, 'Wiring systems...');
    const quest   = new QuestSystem();
    const manager = new InteractionManager(scene, player, quest);
    manager.registerSections(sections);

    const minimapCanvas = document.getElementById('minimap-canvas');
    if (minimapCanvas) new Minimap(minimapCanvas, player, [], scene);

    setProgress(85, 'Wiring floor transitions...');
    setupStairLogic(scene, player, stairTriggerUp, stairTriggerDown);

    setProgress(93, 'Enabling VR mode...');
    try {
      await scene.createDefaultXRExperienceAsync({ floorMeshes, optionalFeatures: true });
    } catch (e) {
      console.warn('[VR] WebXR unavailable:', e.message);
    }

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
  let cooldown      = false;

  scene.onBeforeRenderObservable.add(() => {
    if (cooldown) return;
    const pp = player.position;

    if (!onSecondFloor) {
      if (BABYLON.Vector3.Distance(pp, triggerUp.getAbsolutePosition()) < 2.2) switchFloor(1);
    } else {
      if (BABYLON.Vector3.Distance(pp, triggerDown.getAbsolutePosition()) < 2.2) switchFloor(0);
    }
  });

  function switchFloor(floor) {
    cooldown      = true;
    onSecondFloor = floor === 1;

    const ground = scene._groundFloor;
    const second = scene._secondFloor;

    if (onSecondFloor) {
      ground.setEnabled(false);
      second.setEnabled(true);
      player.position = new BABYLON.Vector3(9.5, FLOOR_HEIGHT + 1.7, 22.0);
      player.setTarget(new BABYLON.Vector3(9.5, FLOOR_HEIGHT + 1.7, 15.0));
    } else {
      second.setEnabled(false);
      ground.setEnabled(true);
      player.position = new BABYLON.Vector3(9.5, 1.7, 22.0);
      player.setTarget(new BABYLON.Vector3(9.5, 1.7, 15.0));
    }

    setTimeout(() => { cooldown = false; }, 1200);
  }
}

init();
