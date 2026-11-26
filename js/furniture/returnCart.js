/**
 * returnCart.js — 3D Procedural Wheeled Book Return Cart
 * Parked near the Circulation Counter.
 * Interacting launches the Dewey Decimal book sorting minigame.
 */

export function buildReturnCart(scene, parent, position, rotationY = 0, name = 'book_return_cart') {
  const root = new BABYLON.TransformNode(name, scene);
  if (parent) root.parent = parent;
  root.position = position.clone();
  root.rotation = new BABYLON.Vector3(0, rotationY, 0);

  // Materials
  const metalMat = new BABYLON.StandardMaterial(`${name}_metalMat`, scene);
  metalMat.diffuseColor = new BABYLON.Color3(0.25, 0.06, 0.10); // UB Maroon powder-coated steel
  metalMat.specularColor = new BABYLON.Color3(0.4, 0.3, 0.3);

  const shelfMat = new BABYLON.StandardMaterial(`${name}_shelfMat`, scene);
  shelfMat.diffuseColor = new BABYLON.Color3(0.18, 0.20, 0.24); // Dark charcoal steel
  shelfMat.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);

  const chromeMat = new BABYLON.StandardMaterial(`${name}_chromeMat`, scene);
  chromeMat.diffuseColor = new BABYLON.Color3(0.85, 0.85, 0.88);
  chromeMat.specularColor = new BABYLON.Color3(0.9, 0.9, 0.9);

  const rubberMat = new BABYLON.StandardMaterial(`${name}_rubberMat`, scene);
  rubberMat.diffuseColor = new BABYLON.Color3(0.05, 0.05, 0.06);

  const goldMat = new BABYLON.StandardMaterial(`${name}_goldMat`, scene);
  goldMat.diffuseColor = new BABYLON.Color3(0.92, 0.74, 0.20);

  const cartW = 1.05; // Length
  const cartD = 0.52; // Depth
  const cartH = 1.08; // Height

  // 1. Four Caster Wheels
  const wheelOffsets = [
    [-cartW / 2 + 0.08, -cartD / 2 + 0.08],
    [ cartW / 2 - 0.08, -cartD / 2 + 0.08],
    [-cartW / 2 + 0.08,  cartD / 2 - 0.08],
    [ cartW / 2 - 0.08,  cartD / 2 - 0.08],
  ];

  wheelOffsets.forEach(([ox, oz], i) => {
    // Stem
    const stem = BABYLON.MeshBuilder.CreateCylinder(`${name}_stem_${i}`, { diameter: 0.025, height: 0.06 }, scene);
    stem.parent = root;
    stem.position = new BABYLON.Vector3(ox, 0.08, oz);
    stem.material = chromeMat;

    // Wheel
    const wheel = BABYLON.MeshBuilder.CreateCylinder(`${name}_wheel_${i}`, { diameter: 0.10, height: 0.035 }, scene);
    wheel.parent = root;
    wheel.rotation.z = Math.PI / 2;
    wheel.position = new BABYLON.Vector3(ox, 0.05, oz);
    wheel.material = rubberMat;
  });

  // 2. Left & Right End Frame Panels (with push handles)
  [-cartW / 2, cartW / 2].forEach((xPos, idx) => {
    const sidePanel = BABYLON.MeshBuilder.CreateBox(`${name}_side_${idx}`, {
      width: 0.04,
      height: cartH - 0.10,
      depth: cartD,
    }, scene);
    sidePanel.parent = root;
    sidePanel.position = new BABYLON.Vector3(xPos, 0.58, 0);
    sidePanel.material = metalMat;
    sidePanel.checkCollisions = true;

    // Curved handle bar on top
    const handle = BABYLON.MeshBuilder.CreateCylinder(`${name}_handle_${idx}`, {
      diameter: 0.03,
      height: cartD - 0.08,
    }, scene);
    handle.parent = root;
    handle.rotation.x = Math.PI / 2;
    handle.position = new BABYLON.Vector3(xPos, cartH + 0.04, 0);
    handle.material = chromeMat;
  });

  // 3. Three Tiers of Book Shelves
  const shelfHeights = [0.22, 0.54, 0.86];
  shelfHeights.forEach((sy, sIdx) => {
    const shelf = BABYLON.MeshBuilder.CreateBox(`${name}_tier_${sIdx}`, {
      width: cartW - 0.04,
      height: 0.03,
      depth: cartD - 0.04,
    }, scene);
    shelf.parent = root;
    shelf.position = new BABYLON.Vector3(0, sy, 0);
    shelf.material = shelfMat;
    shelf.checkCollisions = true;

    // Shelf back lip
    const backLip = BABYLON.MeshBuilder.CreateBox(`${name}_lip_${sIdx}`, {
      width: cartW - 0.04,
      height: 0.12,
      depth: 0.02,
    }, scene);
    backLip.parent = root;
    backLip.position = new BABYLON.Vector3(0, sy + 0.06, 0);
    backLip.material = shelfMat;
  });

  // 4. Stacks of Books resting on the cart tiers
  const bookColors = [
    new BABYLON.Color3(0.75, 0.15, 0.20), // Red
    new BABYLON.Color3(0.12, 0.35, 0.65), // Blue
    new BABYLON.Color3(0.15, 0.55, 0.25), // Green
    new BABYLON.Color3(0.85, 0.65, 0.15), // Gold
    new BABYLON.Color3(0.45, 0.18, 0.55), // Purple
    new BABYLON.Color3(0.70, 0.40, 0.15), // Amber
  ];

  // Populate top and middle shelves with books leaning and stacked
  let bookCount = 0;
  [0.88, 0.56].forEach((tierY, tIdx) => {
    for (let bx = -0.38; bx <= 0.38; bx += 0.09) {
      const bMat = new BABYLON.StandardMaterial(`${name}_bm_${bookCount}`, scene);
      bMat.diffuseColor = bookColors[bookCount % bookColors.length];

      const book = BABYLON.MeshBuilder.CreateBox(`${name}_book_${bookCount}`, {
        width: 0.06,
        height: 0.24,
        depth: 0.18,
      }, scene);
      book.parent = root;
      book.position = new BABYLON.Vector3(bx, tierY + 0.12, (bookCount % 2 === 0 ? -0.08 : 0.08));
      // Subtle natural lean
      book.rotation.z = (Math.sin(bookCount * 2.3) * 0.12);
      book.material = bMat;
      book.isPickable = false;
      bookCount++;
    }
  });

  // 5. Hanging Gold Signplate: "RETURN CART • DEWEY DECIMAL SORTING"
  const signMesh = BABYLON.MeshBuilder.CreatePlane(`${name}_sign`, { width: 0.65, height: 0.22 }, scene);
  signMesh.parent = root;
  signMesh.position = new BABYLON.Vector3(0, 0.54, -cartD / 2 - 0.02);
  signMesh.isPickable = true;

  const signTex = new BABYLON.DynamicTexture(`${name}_signTex`, { width: 512, height: 180 }, scene, true);
  const ctx = signTex.getContext();
  ctx.fillStyle = '#24060c';
  ctx.fillRect(0, 0, 512, 180);
  ctx.strokeStyle = '#e6be58';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 172);

  ctx.fillStyle = '#e6be58';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOOK RETURN CART', 256, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Dewey Decimal Reshelving Station', 256, 88);

  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('[E] SORT BOOKS', 256, 140);
  signTex.update();

  const signMat = new BABYLON.StandardMaterial(`${name}_signMat`, scene);
  signMat.diffuseTexture = signTex;
  signMat.emissiveTexture = signTex;
  signMesh.material = signMat;

  // Interaction trigger box surrounding cart
  const trigger = BABYLON.MeshBuilder.CreateBox(`${name}_trigger`, { width: 1.05, height: 1.45, depth: 0.75 }, scene);
  trigger.parent = root;
  trigger.position.y = 0.75;
  trigger.isVisible = false;
  trigger.isPickable = true;
  trigger.checkCollisions = false;

  const isRotated = Math.abs(Math.sin(rotationY)) > 0.5;
  root.metadata = {
    type: 'return_cart',
    name: 'Book Return Cart',
    prompt: '[E] Sort Returned Books (Dewey Decimal Challenge)',
    position: position,
    halfW: isRotated ? 0.30 : 0.48,
    halfD: isRotated ? 0.48 : 0.30,
  };
  trigger.metadata = root.metadata;
  signMesh.metadata = root.metadata;

  return root;
}
