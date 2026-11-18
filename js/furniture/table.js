/**
 * table.js — Authentic UB LRC Rectangular Wooden Study Table with 6 Rounded Black Padded Chairs.
 *
 * Faithfully reproduces the main reading hall study tables in media_1794980106290_21286063.png:
 * - Warm honey-brown rectangular wooden tabletop (width = 1.06m along X, length = 2.08m along Z, height = 0.74m)
 * - Solid warm-brown wooden slab end-panels (North & South ends) + center modesty panel
 * - 6 Black tubular-steel study chairs with rounded black padded backrests and black padded seats
 *   (3 along the West side facing East +X, and 3 along the East side facing West -X)
 */

export async function initTable(scene, parent, position, rotationY = 0) {
  const root = new BABYLON.TransformNode('study_table_set', scene);
  if (parent) root.parent = parent;
  root.position = position.clone();
  root.rotation = new BABYLON.Vector3(0, rotationY, 0);

  const mat = (name, r, g, b, { spec = 0.15, power = 28 } = {}) => {
    const key = `mat_st_${name}`;
    let m = scene.getMaterialByName(key);
    if (m) return m;
    m = new BABYLON.StandardMaterial(key, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    return m;
  };

  const woodTop   = mat('wood_top',   0.64, 0.40, 0.22, { spec: 0.28, power: 36 }); // Warm honey-brown tabletop
  const woodPanel = mat('wood_panel', 0.50, 0.28, 0.14, { spec: 0.20, power: 28 }); // Solid wooden end-panels
  const woodEdge  = mat('wood_edge',  0.36, 0.18, 0.09, { spec: 0.18, power: 24 });
  const padBlack  = mat('pad_black',  0.11, 0.12, 0.14, { spec: 0.22, power: 24 }); // Black padded vinyl seat & backrest
  const steelBlk  = mat('steel_blk',  0.08, 0.09, 0.10, { spec: 0.40, power: 48 }); // Black tubular steel frame

  const box = (name, w, h, d, cx, cy, cz, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    b.isPickable = false;
    return b;
  };

  const cyl = (name, d, h, cx, cy, cz, m, par = root, tess = 16) => {
    const c = BABYLON.MeshBuilder.CreateCylinder(name, { diameter: d, height: h, tessellation: tess }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, cy, cz);
    c.material = m;
    c.checkCollisions = false;
    c.isPickable = false;
    return c;
  };

  // ── 1. Warm Honey-Brown Rectangular Study Table (Full 6-Seat Library Scale) ──
  const tW = 1.42; // width along X (comfortable for facing laptops & textbooks)
  const tL = 2.56; // length along Z (3 full adult seats per side)
  const tH = 0.76;

  box('st_top',     tW, 0.042, tL, 0, tH - 0.021, 0, woodTop, true);
  box('st_edge_w',  0.018, 0.044, tL + 0.01, -tW / 2, tH - 0.022, 0, woodEdge, false);
  box('st_edge_e',  0.018, 0.044, tL + 0.01,  tW / 2, tH - 0.022, 0, woodEdge, false);
  box('st_panel_n', tW - 0.08, tH - 0.042, 0.045, 0, (tH - 0.042) / 2,  tL / 2 - 0.06, woodPanel, true);
  box('st_panel_s', tW - 0.08, tH - 0.042, 0.045, 0, (tH - 0.042) / 2, -tL / 2 + 0.06, woodPanel, true);
  box('st_modesty', 0.032, 0.44, tL - 0.16, 0, tH - 0.26, 0, woodPanel, false);

  // ── 2. Rounded Black Padded Steel-Frame Study Chairs (3 West + 3 East) ─────
  const buildBlackPaddedChair = (name, cx, cz, rotY) => {
    const cNode = new BABYLON.TransformNode(name, scene);
    cNode.parent = root;
    cNode.position = new BABYLON.Vector3(cx, 0, cz);
    cNode.rotation.y = rotY;

    const sH = 0.45;
    const sW = 0.44;
    const sD = 0.42;

    // Padded black seat cushion
    box(`${name}_seat`, sW, 0.045, sD, 0, sH, 0, padBlack, false, cNode);

    // 4 black tubular steel legs (slightly splayed at bottom as in photo)
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
      cyl(`${name}_leg_${lx}_${lz}`, 0.024, sH, lx, sH / 2, lz, steelBlk, cNode, 10);
    }

    // Rear steel backrest uprights
    cyl(`${name}_up_l`, 0.022, 0.42, -0.16, sH + 0.21, -0.19, steelBlk, cNode, 10);
    cyl(`${name}_up_r`, 0.022, 0.42,  0.16, sH + 0.21, -0.19, steelBlk, cNode, 10);

    // Rounded black padded backrest (rectangular lower pad + semicircular arched top pad!)
    box(`${name}_back_rect`, 0.38, 0.22, 0.04, 0, sH + 0.22, -0.19, padBlack, false, cNode);
    const archTop = cyl(`${name}_back_arch`, 0.38, 0.04, 0, sH + 0.33, -0.19, padBlack, cNode, 20);
    archTop.rotation.x = Math.PI / 2;
  };

  const chairZs = [-0.82, 0, 0.82];
  chairZs.forEach((cz, idx) => {
    // 3 chairs tucked cleanly along West (-X) side facing East (+X)
    buildBlackPaddedChair(`ch_w_${idx}`, -tW / 2 - 0.08, cz, Math.PI / 2);
    // 3 chairs tucked cleanly along East (+X) side facing West (-X)
    buildBlackPaddedChair(`ch_e_${idx}`,  tW / 2 + 0.08, cz, -Math.PI / 2);
  });

  return root;
}
