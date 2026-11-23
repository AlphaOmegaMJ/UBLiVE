/**
 * scene.js — Scene initialisation and orchestration.
 * Imports all geometry builders; owns only lighting and the createScene export.
 */

import { WEST_DOOR_Z, FLOOR_HEIGHT } from './layout/anchors.js';
import { buildFloorShell, buildSlabBand } from './layout/floors.js?v=12.51';
import { buildStaircase, buildLibraryStairs } from './layout/staircase.js?v=12.41';
import { buildOutdoorArea }                from './layout/outdoor.js?v=12.51';
import { buildOutdoorStudyArea }           from './layout/outdoorStudyArea.js?v=12.41';
import { buildExteriorFacade }             from './layout/exteriorFacade.js?v=12.41';
import { buildGlassPartition, buildGlassDoor, buildInteriorWalls, buildYellowPartition } from './layout/partitions.js?v=12.43';
import { buildDiscussionRoom1 }            from './sections/discussionRoom1.js?v=12.43';
import { buildNorthEntryRoom }             from './sections/northEntryRoom.js?v=12.43';
import { buildInternetRoom }               from './sections/internetRoom.js?v=12.18';
import { buildInternetHallway }            from './sections/internetHallway.js?v=12.51';
import { buildNorthEastRooms }             from './sections/northEastRooms.js?v=12.51';
import { buildNorthWestRoom }              from './sections/northWestRoom.js';
import { buildSouthWestRoom }             from './sections/southWestRoom.js';
import { buildEastRooms }                from './sections/eastRooms.js?v=12.43';
import { buildReferenceSection }         from './sections/referenceSection.js?v=12.51';
import { buildSecondFloor }              from './sections/secondFloor.js?v=12.51';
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
  // Keep fragment shader light uniforms <= 4 and specularPower <= 32 so mobile GPUs
  // (Snapdragon 480 Adreno 619 / MediaTek Helio G99 Mali-G57 / iOS Safari mediump FP16)
  // never hit uniform limits or pow(NdotH, 64..96) NaN black-floor rendering artifacts!
  if ('maxSimultaneousLights' in mat && mat.maxSimultaneousLights > 4) {
    mat.maxSimultaneousLights = 4;
  }
  if (typeof mat.specularPower === 'number' && mat.specularPower > 32) {
    mat.specularPower = 32;
  }
  if (mat.getClassName && (mat.getClassName() === 'PBRMaterial' || mat.getClassName() === 'PBRBaseMaterial')) {
    if (mat.transparencyMode !== undefined && (mat.alpha === undefined || mat.alpha >= 0.99)) {
      mat.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_OPAQUE;
    }
    mat.enableSpecularAntiAliasing = true;
  }
}

export async function createScene(engine, canvas, { deferSecondFloor = false } = {}) {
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
  const outdoorStudyRoot = buildOutdoorStudyArea(scene, groundFloor);
  if (outdoorStudyRoot?._floorGround) floorMeshes.push(outdoorStudyRoot._floorGround);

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

  // Build authentic Second Floor interior (eager on desktop; lazily built on mobile when
  // ascending stairs so initial mobile RAM/VRAM stays well below iOS Safari & Android limits!)
  let secondFloorInterior;
  let secondFloorBuilt = false;
  if (deferSecondFloor) {
    secondFloorInterior = new BABYLON.TransformNode('second_floor_interior', scene);
    secondFloorInterior.parent = secondFloor;
    secondFloorInterior.setEnabled(false);
    scene._buildSecondFloorInterior = () => {
      if (secondFloorBuilt) return secondFloorInterior;
      secondFloorBuilt = true;
      buildSecondFloor(scene, secondFloor, secondFloorInterior);
      return secondFloorInterior;
    };
  } else {
    secondFloorBuilt = true;
    secondFloorInterior = buildSecondFloor(scene, secondFloor);
    secondFloorInterior.setEnabled(false);
    scene._buildSecondFloorInterior = () => secondFloorInterior;
  }
  scene._isSecondFloorBuilt = () => secondFloorBuilt;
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

  // Register exact non-bleeding AABB section bounds for every remaining Ground & Second Floor zone
  // so all 21 checklist locations unlock smoothly both on arrival AND when talking to area NPCs.
  const existingIds = new Set(sections.map(s => s.id));
  const extraSectionBounds = [
    // Ground Floor (Y: -0.5..3.2)
    { id: 'lobby',               label: 'Lobby / Circulation',     root: groundFloor, bounds: { minX: -11.30, maxX: -2.50, minZ: 19.40, maxZ: 28.95, minY: -0.5, maxY: 3.2 } },
    { id: 'periodicals',         label: 'Periodicals',             root: groundFloor, bounds: { minX: -11.30, maxX: -5.38, minZ: 10.75, maxZ: 19.35, minY: -0.5, maxY: 3.2 } },
    { id: 'reading_area',        label: 'Reading Area',            root: groundFloor, bounds: { minX:  -2.45, maxX:  7.45, minZ: 18.95, maxZ: 28.95, minY: -0.5, maxY: 3.2 } },
    { id: 'gen_references',      label: 'General References & Law Library', root: groundFloor, bounds: { minX:   0.45, maxX:  8.14, minZ:  7.50, maxZ: 16.20, minY: -0.5, maxY: 3.2 } },
    { id: 'study_area',          label: 'Study Area',              root: groundFloor, bounds: { minX:   8.15, maxX: 11.35, minZ:  7.50, maxZ: 16.20, minY: -0.5, maxY: 3.2 } },
    { id: 'undergrad_theses',    label: 'Undergrad Theses',        root: groundFloor, bounds: { minX:  11.36, maxX: 13.50, minZ:  7.50, maxZ: 16.20, minY: -0.5, maxY: 3.2 } },
    { id: 'graduate_collection', label: 'Graduate Collection',     root: groundFloor, bounds: { minX:  13.55, maxX: 17.25, minZ:  3.30, maxZ: 15.40, minY: -0.5, maxY: 3.2 } },
    { id: 'technical_room',      label: 'Technical Room',          root: groundFloor, bounds: { minX:   7.62, maxX: 13.48, minZ: 18.96, maxZ: 28.95, minY: -0.5, maxY: 3.2 } },
    { id: 'heritage_center',     label: 'Batangas Heritage Center',root: groundFloor, bounds: { minX:  13.58, maxX: 17.25, minZ: 18.96, maxZ: 28.95, minY: -0.5, maxY: 3.2 } },
    { id: 'staff_office',        label: "Chief Librarian's Office",root: groundFloor, bounds: { minX:  -5.28, maxX: -2.48, minZ: 10.72, maxZ: 15.58, minY: -0.5, maxY: 3.2 } },
    { id: 'audio_visual',        label: 'Audio Visual Room',       root: groundFloor, bounds: { minX:  -2.38, maxX:  0.42, minZ: 10.72, maxZ: 15.58, minY: -0.5, maxY: 3.2 } },
    // Second Floor (Y: 3.2..7.8)
    { id: 'gen_circulation',     label: '2F General Circulation',  root: secondFloorInterior, bounds: { minX:  -4.80, maxX:  5.50, minZ:  9.00, maxZ: 19.20, minY: 3.2, maxY: 7.8 } },
    { id: 'new_acquisition',     label: 'New Acquisition',         root: secondFloorInterior, bounds: { minX:  -0.35, maxX:  4.80, minZ: 25.58, maxZ: 28.95, minY: 3.2, maxY: 7.8 } },
    { id: 'faculty_reading',     label: 'Faculty Reading Area',    root: secondFloorInterior, bounds: { minX:  -4.20, maxX:  7.60, minZ: 19.25, maxZ: 24.40, minY: 3.2, maxY: 7.8 } },
    { id: 'discussion_room',     label: '2F Discussion Room',      root: secondFloorInterior, bounds: { minX:  -7.60, maxX: -1.68, minZ: 25.58, maxZ: 28.95, minY: 3.2, maxY: 7.8 } },
    { id: 'filipiniana',         label: '2F Filipiniana & Carrels',root: secondFloorInterior, bounds: { minX: -15.50, maxX: -5.15, minZ:  5.30, maxZ: 19.50, minY: 3.2, maxY: 7.8 } },
    {
      id: 'museum',
      label: '2F University Museum',
      root: secondFloorInterior,
      bounds: { minX: 0.50, maxX: 17.25, minZ: 0.00, maxZ: 5.28, minY: 3.2, maxY: 7.8 },
      // Walking right up to the mahogany double doors catalogs the Museum (granting % toward 100%) even while locked!
      extraBounds: [
        { minX: 7.90, maxX: 10.80, minZ: 5.28, maxZ: 7.15, minY: 3.2, maxY: 7.8 },
      ],
    },
    { id: 'storage',             label: '2F Circulation & Staff',  root: secondFloorInterior, bounds: { minX:   5.80, maxX: 13.50, minZ: 24.45, maxZ: 28.95, minY: 3.2, maxY: 7.8 } },
  ];
  for (const s of extraSectionBounds) {
    if (!existingIds.has(s.id)) {
      sections.push({ ...s, visited: false });
      existingIds.add(s.id);
    }
  }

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
