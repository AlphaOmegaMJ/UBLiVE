/**
 * scene.js — Scene initialisation and orchestration.
 * Imports all geometry builders; owns only lighting and the createScene export.
 */

import { WEST_DOOR_Z, FLOOR_HEIGHT } from './layout/anchors.js';
import { buildFloorShell, buildSlabBand } from './layout/floors.js?v=12.09';
import { buildStaircase, buildLibraryStairs } from './layout/staircase.js?v=12.15';
import { buildOutdoorArea }                from './layout/outdoor.js';
import { buildOutdoorStudyArea }           from './layout/outdoorStudyArea.js?v=12.23';
import { buildExteriorFacade }             from './layout/exteriorFacade.js';
import { buildGlassPartition, buildGlassDoor, buildInteriorWalls, buildYellowPartition } from './layout/partitions.js?v=12.23';
import { buildDiscussionRoom1 }            from './sections/discussionRoom1.js?v=12.18';
import { buildNorthEntryRoom }             from './sections/northEntryRoom.js?v=11.71';
import { buildInternetRoom }               from './sections/internetRoom.js?v=12.18';
import { buildInternetHallway }            from './sections/internetHallway.js?v=11.78';
import { buildNorthEastRooms }             from './sections/northEastRooms.js?v=12.19';
import { buildNorthWestRoom }              from './sections/northWestRoom.js';
import { buildSouthWestRoom }             from './sections/southWestRoom.js';
import { buildEastRooms }                from './sections/eastRooms.js?v=11.76';
import { buildReferenceSection }         from './sections/referenceSection.js?v=12.23';
import { buildSecondFloor }              from './sections/secondFloor.js?v=12.23';
import { buildAnchorLabels }              from './debug/anchorLabels.js';
import { initWallLabels }                 from './layout/walls.js?v=11.34';

export { buildInteriorWalls };

export function sanitizeMaterial(mat) {
  if (!mat) return;
  if ('ditheringEnabled' in mat) mat.ditheringEnabled = false;
  if ('dithering' in mat) mat.dithering = false;
  if (mat.imageProcessingConfiguration) {
    mat.imageProcessingConfiguration.ditheringEnabled = false;
    mat.imageProcessingConfiguration.ditheringIntensity = 0;
  }
  if (mat.getClassName && (mat.getClassName() === 'PBRMaterial' || mat.getClassName() === 'PBRBaseMaterial')) {
    if (mat.transparencyMode !== undefined && (mat.alpha === undefined || mat.alpha >= 0.99)) {
      mat.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_OPAQUE;
    }
    mat.enableSpecularAntiAliasing = true;
  }
}

export async function createScene(engine, canvas) {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor     = new BABYLON.Color4(0.52, 0.60, 0.72, 1);
  scene.fogMode        = BABYLON.Scene.FOGMODE_EXP;
  scene.fogColor       = new BABYLON.Color3(0.85, 0.82, 0.76);
  scene.fogDensity     = 0.008;
  scene.gravity        = new BABYLON.Vector3(0, -0.5, 0);
  scene.collisionsEnabled = true;

  // Globally disable screen-space dithering artifacts on all materials and image processing
  if (scene.imageProcessingConfiguration) {
    scene.imageProcessingConfiguration.ditheringEnabled = false;
    scene.imageProcessingConfiguration.ditheringIntensity = 0;
  }
  scene.onNewMaterialAddedObservable.add(sanitizeMaterial);
  scene.materials.forEach(sanitizeMaterial);

  const BW = 34.66;
  const preview = new BABYLON.FreeCamera('previewCam',
    new BABYLON.Vector3(-(BW / 2 + 3), 1.7, WEST_DOOR_Z), scene);
  preview.setTarget(new BABYLON.Vector3(-BW / 2, 1.5, WEST_DOOR_Z));
  preview.minZ = 0.2;
  preview.maxZ = 200;
  preview.attachControl(canvas, true);
  scene.activeCamera = preview;

  buildLighting(scene);

  const floorMeshes = [];

  const groundFloor = new BABYLON.TransformNode('groundFloor', scene);
  initWallLabels(scene, groundFloor);
  floorMeshes.push(...buildFloorShell(scene, groundFloor, 'gf', true));

  const secondFloor = new BABYLON.TransformNode('secondFloor', scene);
  secondFloor.position.y = FLOOR_HEIGHT;
  floorMeshes.push(...buildFloorShell(scene, secondFloor, 'sf', false, secondFloor));

  buildSlabBand(scene, secondFloor);

  const { stairTriggerUp, stairTriggerDown } = buildStaircase(scene, groundFloor, secondFloor, 9.5, 20.0);
  const libStairs = buildLibraryStairs(scene, groundFloor, secondFloor);
  floorMeshes.push(buildOutdoorArea(scene));
  buildExteriorFacade(scene);
  buildOutdoorStudyArea(scene, groundFloor);

  buildDiscussionRoom1(scene, groundFloor);
  buildNorthEntryRoom(scene, groundFloor);
  buildGlassPartition(scene, groundFloor);
  buildGlassDoor(scene, groundFloor);
  buildInternetRoom(scene, groundFloor);
  buildInternetHallway(scene, groundFloor);
  buildNorthEastRooms(scene, groundFloor);
  buildNorthWestRoom(scene, groundFloor);
  buildSouthWestRoom(scene, groundFloor);
  buildEastRooms(scene, groundFloor);
  buildReferenceSection(scene, groundFloor);
  buildYellowPartition(scene, groundFloor);
  buildAnchorLabels(scene, groundFloor);

  // Build authentic Second Floor interior (toggled active when player ascends stairs so 1F stays fast)
  const secondFloorInterior = buildSecondFloor(scene, secondFloor);
  secondFloorInterior.setEnabled(false);
  scene._secondFloorInterior = secondFloorInterior;

  scene._groundFloor = groundFloor;
  scene._secondFloor = secondFloor;
  scene._onFloor     = 0;

  const sections = scene.meshes
    .filter(m => m.metadata?.type === 'section')
    .map(m => ({
      id: m.metadata.id,
      label: m.metadata.label,
      bounds: m.metadata.bounds || null,
      root: m,
      visited: false,
    }));

  return { scene, stairTriggerUp, stairTriggerDown, libStairs, floorMeshes, sections };
}

function buildLighting(scene) {
  const hemi = new BABYLON.HemisphericLight('hemi', new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity   = 0.65;
  hemi.diffuse     = new BABYLON.Color3(0.96, 0.95, 0.93);
  hemi.groundColor = new BABYLON.Color3(0.42, 0.40, 0.38);

  const sun = new BABYLON.DirectionalLight('sun', new BABYLON.Vector3(0.2, -1, 0.3), scene);
  sun.position  = new BABYLON.Vector3(0, 14, 0);
  sun.intensity = 0.25;
}
