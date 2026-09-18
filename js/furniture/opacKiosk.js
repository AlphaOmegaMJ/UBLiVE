/**
 * opacKiosk.js — Procedural 3D OPAC Catalog Pedestal Kiosk
 * Placed in the UB Library Lobby and Stacks Entrance.
 * Features illuminated interactive screen with live canvas texture.
 */

export function buildOPACKiosk(scene, parent, position, rotationY = 0, name = 'opac_kiosk') {
  const root = new BABYLON.TransformNode(name, scene);
  if (parent) root.parent = parent;
  root.position = position.clone();
  root.rotation = new BABYLON.Vector3(0, rotationY, 0);

  // ── Materials ──
  const baseMat = new BABYLON.StandardMaterial(`${name}_baseMat`, scene);
  baseMat.diffuseColor = new BABYLON.Color3(0.18, 0.05, 0.08); // UB Deep Maroon
  baseMat.specularColor = new BABYLON.Color3(0.3, 0.1, 0.1);

  const trimMat = new BABYLON.StandardMaterial(`${name}_trimMat`, scene);
  trimMat.diffuseColor = new BABYLON.Color3(0.92, 0.74, 0.20); // Brass Gold
  trimMat.specularColor = new BABYLON.Color3(0.85, 0.75, 0.35);

  const darkMat = new BABYLON.StandardMaterial(`${name}_darkMat`, scene);
  darkMat.diffuseColor = new BABYLON.Color3(0.08, 0.09, 0.11); // Matte Black Metal

  // ── 1. Heavy Base Plate ──
  const basePlate = BABYLON.MeshBuilder.CreateBox(`${name}_basePlate`, { width: 0.75, height: 0.06, depth: 0.75 }, scene);
  basePlate.parent = root;
  basePlate.position.y = 0.03;
  basePlate.material = darkMat;
  basePlate.checkCollisions = true;

  // Gold footing trim
  const footTrim = BABYLON.MeshBuilder.CreateBox(`${name}_footTrim`, { width: 0.65, height: 0.03, depth: 0.65 }, scene);
  footTrim.parent = root;
  footTrim.position.y = 0.075;
  footTrim.material = trimMat;

  // ── 2. Pedestal Column ──
  const column = BABYLON.MeshBuilder.CreateBox(`${name}_column`, { width: 0.38, height: 0.95, depth: 0.38 }, scene);
  column.parent = root;
  column.position.y = 0.55;
  column.material = baseMat;
  column.checkCollisions = true;

  // Column gold vertical accent strips
  const stripF = BABYLON.MeshBuilder.CreateBox(`${name}_stripF`, { width: 0.04, height: 0.95, depth: 0.01 }, scene);
  stripF.parent = root;
  stripF.position = new BABYLON.Vector3(0, 0.55, -0.195);
  stripF.material = trimMat;

  // ── 3. Slanted Console Head ──
  const headRoot = new BABYLON.TransformNode(`${name}_head`, scene);
  headRoot.parent = root;
  headRoot.position = new BABYLON.Vector3(0, 1.05, 0);
  headRoot.rotation.x = -Math.PI * 0.16; // 28.8 deg tilt toward user

  const consoleHousing = BABYLON.MeshBuilder.CreateBox(`${name}_housing`, { width: 0.72, height: 0.54, depth: 0.12 }, scene);
  consoleHousing.parent = headRoot;
  consoleHousing.position = new BABYLON.Vector3(0, 0.22, 0);
  consoleHousing.material = darkMat;
  consoleHousing.checkCollisions = true;

  const housingTrim = BABYLON.MeshBuilder.CreateBox(`${name}_housingTrim`, { width: 0.74, height: 0.56, depth: 0.02 }, scene);
  housingTrim.parent = headRoot;
  housingTrim.position = new BABYLON.Vector3(0, 0.22, 0.05);
  housingTrim.material = trimMat;

  // ── 4. High-Res Interactive OPAC Screen Display ──
  const screenMesh = BABYLON.MeshBuilder.CreatePlane(`${name}_screen`, { width: 0.64, height: 0.46 }, scene);
  screenMesh.parent = headRoot;
  screenMesh.position = new BABYLON.Vector3(0, 0.22, -0.068);
  screenMesh.rotation.y = Math.PI; // Face forward
  screenMesh.isPickable = true;
  screenMesh.receiveShadows = false;

  // Dynamic Canvas Texture for Screen
  const dynamicTex = new BABYLON.DynamicTexture(`${name}_tex`, { width: 1024, height: 768 }, scene, true);
  const ctx = dynamicTex.getContext();

  function drawScreen(blink = false) {
    // Background Dark Slate Blue
    ctx.fillStyle = '#080e18';
    ctx.fillRect(0, 0, 1024, 768);

    // Top Header Bar
    ctx.fillStyle = '#3a0812'; // UB Maroon
    ctx.fillRect(0, 0, 1024, 110);

    ctx.fillStyle = '#e6be58'; // Gold rule
    ctx.fillRect(0, 108, 1024, 6);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('UNIVERSITY OF BATANGAS', 60, 52);

    ctx.font = '600 24px sans-serif';
    ctx.fillStyle = '#e6be58';
    ctx.fillText('LEARNING RESOURCE CENTER • OPAC KIOSK', 60, 90);

    // Search Bar Box
    ctx.fillStyle = '#101826';
    ctx.strokeStyle = '#e6be58';
    ctx.lineWidth = 4;
    ctx.fillRect(60, 160, 904, 110);
    ctx.strokeRect(60, 160, 904, 110);

    ctx.fillStyle = '#7890a8';
    ctx.font = '28px monospace';
    ctx.fillText('SEARCH: [Title, Author, Dewey Decimal Call No.]', 100, 226);

    // Main Body Info
    ctx.fillStyle = '#d4d8e8';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('ONLINE PUBLIC ACCESS CATALOG', 60, 340);

    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#a0acc0';
    ctx.fillText('✦ 000 Computer Science, Information & Systems', 80, 400);
    ctx.fillText('✦ 100 Philosophy, Logic & Professional Ethics', 80, 445);
    ctx.fillText('✦ 300 Social Sciences, Education & Law', 80, 490);
    ctx.fillText('✦ 500 Pure Sciences & College Mathematics', 80, 535);
    ctx.fillText('✦ 600 Technology, Engineering & Nursing Care', 80, 580);
    ctx.fillText('✦ Filipiniana & UB Thesis Special Collections', 80, 625);

    // Bottom Action Prompt Bar
    ctx.fillStyle = blink ? '#2a0812' : '#e6be58';
    ctx.fillRect(60, 670, 904, 70);

    ctx.fillStyle = blink ? '#e6be58' : '#140407';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLICK OR PRESS [E] TO SEARCH OPAC CATALOG', 512, 716);
    ctx.textAlign = 'left';

    dynamicTex.update();
  }

  drawScreen();

  // Subtle breathing blink on bottom button
  let blinkTimer = 0;
  let blinkState = false;
  scene.onBeforeRenderObservable.add(() => {
    blinkTimer++;
    if (blinkTimer >= 45) {
      blinkTimer = 0;
      blinkState = !blinkState;
      drawScreen(blinkState);
    }
  });

  const screenMat = new BABYLON.StandardMaterial(`${name}_screenMat`, scene);
  screenMat.diffuseTexture = dynamicTex;
  screenMat.emissiveTexture = dynamicTex;
  screenMat.emissiveColor = new BABYLON.Color3(1.0, 1.0, 1.0);
  screenMat.disableLighting = true;
  screenMat.backFaceCulling = false;
  screenMesh.material = screenMat;

  // Metadata for interaction system
  root.metadata = {
    type: 'opac_kiosk',
    name: 'OPAC Search Terminal',
    prompt: '[E] Search OPAC Catalog',
    position: position,
  };
  screenMesh.metadata = root.metadata;

  return root;
}
