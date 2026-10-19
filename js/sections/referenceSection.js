/**
 * referenceSection.js — Authentic UB LRC Undergraduate Theses & General References Section.
 *
 * Anchored directly to the player's World Architect viewpoint:
 *   Camera / Start Position: X = 2.42, Y = 1.51, Z = 16.33, Yaw = 174° (looking South -Z)
 *
 * Note on Babylon.js coordinates when looking South (Yaw = 174° / ~180°):
 *   - Forward (into scene): -Z (South, from Z = 15.25 down to Z = 7.80)
 *   - Screen LEFT:  +X (East, X > 2.52 -> Left shelf at X = 3.32, Study tables at X = 4.55, Theses at X = 6.00..8.80)
 *   - Screen RIGHT: -X (West, X < 2.52 -> Right shelf at X = 1.72, Low bookcase at X = 0.70 against X = 0.47 window wall)
 */

import { CH } from '../layout/anchors.js';
import { SHELF_INFO } from '../furniture/bookshelf.js';

export function buildReferenceSection(scene, parent) {
  const root = new BABYLON.TransformNode('general_references_section', scene);
  root.parent = parent;

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.05, power = 16, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_rs_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  // Fail-safe unlit material for DynamicTextures: 100% bright, double-sided, immune to darkness/culling
  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_' + name, scene);
    m.diffuseTexture = dt;
    m.emissiveTexture = dt;
    m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const woodMahogany  = mat('wood_mahogany',  0.42, 0.19, 0.09, { spec: 0.28, power: 40 });
  const woodDark      = mat('wood_dark',      0.26, 0.11, 0.05, { spec: 0.20, power: 28 });
  const woodTable     = mat('wood_table',     0.72, 0.39, 0.18, { spec: 0.25, power: 36 }); // warm golden oak/teak
  const woodTrim      = mat('wood_trim',      0.30, 0.13, 0.06, { spec: 0.18, power: 32 }); // crown molding
  const maroonChair   = mat('maroon_chair',   0.45, 0.07, 0.11, { spec: 0.35, power: 44 }); // UB burgundy monobloc
  const greyChair     = mat('grey_chair',     0.42, 0.44, 0.46, { spec: 0.30, power: 36 }); // grey monobloc chair
  const metalGrey     = mat('metal_grey',     0.46, 0.47, 0.49, { spec: 0.40, power: 48 });
  const shelfLipRed   = mat('shelf_lip_red',  0.86, 0.12, 0.14, { spec: 0.35, power: 32 }); // vivid red shelf trims
  const whitePlaster  = mat('white_plaster',  0.95, 0.95, 0.93, { emi: [0.20, 0.20, 0.19] });
  const whitePlastic  = mat('white_plastic',  0.92, 0.92, 0.90, { spec: 0.40, power: 32 });
  const blackMat      = mat('black',          0.08, 0.08, 0.09, { spec: 0.30, power: 32 });
  const thesisMaroon  = mat('thesis_maroon',  0.38, 0.05, 0.08, { spec: 0.30, power: 36 }); // uniform burgundy hardbound
  const goldFoil      = mat('gold_foil',      0.88, 0.72, 0.22, { spec: 0.90, power: 64, emi: [0.15, 0.12, 0.03] });
  const paperMat      = mat('paper',          0.96, 0.95, 0.92, { emi: [0.12, 0.12, 0.11] });
  const trofferLight  = mat('troffer_light',  1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const screenGlow    = mat('screen_glow',    0.15, 0.25, 0.40, { emi: [0.20, 0.32, 0.50], spec: 0.6 });
  const skinTone      = mat('skin_nurse',     0.88, 0.70, 0.58, { spec: 0.15, power: 16 });
  const hairBlack     = mat('hair_black',     0.08, 0.07, 0.08, { spec: 0.20, power: 24 });
  const poloPeach     = mat('polo_peach',     0.94, 0.58, 0.44, { spec: 0.10, power: 16 });
  const poloWhite     = mat('polo_white',     0.96, 0.96, 0.95, { spec: 0.12, power: 16 });
  const poloBlack     = mat('polo_black',     0.12, 0.12, 0.14, { spec: 0.15, power: 16 });
  const shirtGreen    = mat('shirt_green',    0.12, 0.32, 0.18, { spec: 0.10, power: 16 });
  const shirtMaroon   = mat('shirt_maroon',   0.52, 0.10, 0.14, { spec: 0.10, power: 16 });
  const jeansBlue     = mat('jeans_blue',     0.22, 0.34, 0.50, { spec: 0.10, power: 12 });
  const jeansDark     = mat('jeans_dark',     0.16, 0.18, 0.24, { spec: 0.10, power: 12 });
  const clawClipMat   = mat('claw_clip_white', 0.98, 0.98, 0.98, { spec: 0.80, power: 64 });

  // ── Primitive Helpers ───────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('rs_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 16) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('rs_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, x, y, z, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('rs_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(x, y, z);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ── Monobloc Chair Builder (Authentic UB Burgundy/Maroon or Grey) ──────────
  const createMonoblocChair = (name, cx, cz, rotY, par = root, chairMat = maroonChair) => {
    const c = new BABYLON.TransformNode('chair_' + name, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, 0, cz);
    c.rotation.y = rotY;

    const seatH = 0.44;
    box(`${name}_seat`, 0.44, 0.035, 0.42, 0, seatH, 0, chairMat, true, c);
    const back = box(`${name}_back`, 0.44, 0.42, 0.03, 0, seatH + 0.22, 0.19, chairMat, true, c);
    back.rotation.x = -0.12;
    box(`${name}_slot`, 0.22, 0.08, 0.035, 0, seatH + 0.22, 0.19, blackMat, false, c);

    const lH = seatH - 0.02;
    cyl(`${name}_l1`, 0.025, 0.02, lH, -0.18, lH / 2, -0.16, chairMat, true, c);
    cyl(`${name}_l2`, 0.025, 0.02, lH,  0.18, lH / 2, -0.16, chairMat, true, c);
    cyl(`${name}_l3`, 0.025, 0.02, lH, -0.18, lH / 2,  0.16, chairMat, true, c);
    cyl(`${name}_l4`, 0.025, 0.02, lH,  0.18, lH / 2,  0.16, chairMat, true, c);
    return c;
  };

  // ── Section Hitbox & Quest Registration ─────────────────────────────────────
  const sectionTrigger = BABYLON.MeshBuilder.CreateBox('section_ref_trigger', {
    width: 9.0, height: 2.8, depth: 8.5
  }, scene);
  sectionTrigger.parent = root;
  sectionTrigger.position = new BABYLON.Vector3(4.5, 1.4, 12.0);
  sectionTrigger.isVisible = false;
  sectionTrigger.checkCollisions = false;
  sectionTrigger.metadata = {
    type: 'section',
    id: 'section_reference',
    label: 'Undergraduate Theses & Reference Section',
  };

  // ─── 1. General References Stacks & Central Aisle (Photo 1 Center) ──────────
  // Starts directly in front of player at (X = 2.42, Z = 16.33, Yaw = 174°):
  //   - Aisle Center: aisleX = 2.52
  //   - North Endcap: zEnd = 14.55 (facing North +Z toward camera at Z = 16.33)
  //   - South Endcap: zStart = 9.75 (length = 4.80m)
  //   - Screen LEFT  (East stack): X = 3.32 (has "OPEN SHELF SYSTEM" placard & "HOW IT WORKS")
  //   - Screen RIGHT (West stack): X = 1.72 (has "SCRAPBOOK" / "Soups" & Encyclopedias)
  const aisleX   = 2.52;
  const leftStackX  = 3.32; // Screen LEFT when looking South (Yaw 174°)
  const rightStackX = 1.72; // Screen RIGHT when looking South (Yaw 174°)
  const shelfLen = 4.80;
  const zStart   = 9.75;
  const zEnd     = 14.55;
  const shelfH   = 2.20;
  const shelfD   = 0.50;
  const numBays  = 3;
  const bayLen   = shelfLen / numBays; // 1.60m per bay
  const shelfLevels = [0.38, 0.78, 1.18, 1.58, 1.98];

  const buildGeneralReferencesStacks = () => {
    const stacksNode = new BABYLON.TransformNode('gen_ref_stacks_node', scene);
    stacksNode.parent = root;

    // Catalog shelf IDs for Screen-Left (East) and Screen-Right (West) Stacks
    const leftShelfIds  = ['shelf_1_12', 'shelf_1_8', 'shelf_1_4']; // South to North
    const rightShelfIds = ['shelf_2_12', 'shelf_2_8', 'shelf_2_4']; // South to North

    // ── Reusable Metal Bookshelf Builder (matching Photo 1 industrial slotted steel) ──
    // isEastStack = true for X = 3.32 (Screen LEFT when looking South), false for X = 1.72 (Screen RIGHT)
    const buildMetalShelf = (name, shelfX, isEastStack) => {
      const sRoot = new BABYLON.TransformNode(name, scene);
      sRoot.parent = stacksNode;

      // 4 Corner Angle-Iron Uprights + 2 Intermediate Uprights along Z
      const zPosts = [zStart, zStart + bayLen, zStart + 2 * bayLen, zEnd];
      zPosts.forEach((zp, pIdx) => {
        box(`${name}_post_w_${pIdx}`, 0.04, shelfH, 0.04, shelfX - shelfD / 2 + 0.02, shelfH / 2, zp, metalGrey, true, sRoot);
        box(`${name}_post_e_${pIdx}`, 0.04, shelfH, 0.04, shelfX + shelfD / 2 - 0.02, shelfH / 2, zp, metalGrey, true, sRoot);
      });

      // Sheet metal back panel enclosing outer side (keeps aisle open, outer face solid)
      const backX = isEastStack ? (shelfX + shelfD / 2 + 0.005) : (shelfX - shelfD / 2 - 0.005);
      box(`${name}_back_panel`, 0.015, shelfH, shelfLen, backX, shelfH / 2, zStart + shelfLen / 2, metalGrey, true, sRoot);

      // 5 Horizontal Sheet Metal Shelf Planks + Vivid Red Shelf Lip Edge Trims facing aisle (Photo 1)
      shelfLevels.forEach((sy, sIdx) => {
        box(`${name}_plank_${sIdx}`, shelfD, 0.03, shelfLen, shelfX, sy, zStart + shelfLen / 2, metalGrey, true, sRoot);

        // Vivid Red Lip Edge Trim facing the central aisle (X = 2.52)
        const lipX = isEastStack ? (shelfX - shelfD / 2 - 0.008) : (shelfX + shelfD / 2 + 0.008);
        box(`${name}_lip_${sIdx}`, 0.015, 0.035, shelfLen, lipX, sy + 0.015, zStart + shelfLen / 2, shelfLipRed, false, sRoot);
      });

      // Populate Each Bay with Reference Books & Attach Interactive Triggers
      const bayShelfIds = isEastStack ? leftShelfIds : rightShelfIds;
      const spineColors = [
        mat(`${name}_sp_r`, 0.62, 0.15, 0.18),
        mat(`${name}_sp_b`, 0.15, 0.28, 0.58),
        mat(`${name}_sp_g`, 0.18, 0.48, 0.25),
        mat(`${name}_sp_y`, 0.75, 0.58, 0.15),
        mat(`${name}_sp_k`, 0.18, 0.18, 0.20),
        mat(`${name}_sp_m`, 0.48, 0.12, 0.22),
      ];

      for (let bay = 0; bay < numBays; bay++) {
        const bzMid = zStart + bay * bayLen + bayLen / 2;
        const shelfId = bayShelfIds[bay];
        const info = SHELF_INFO[shelfId] || null;

        shelfLevels.forEach((sy, sIdx) => {
          const numBooks = 14;
          const bookThick = (bayLen - 0.08) / numBooks;

          for (let b = 0; b < numBooks; b++) {
            const bkZ = zStart + bay * bayLen + 0.04 + b * bookThick + bookThick / 2;
            const bkH = 0.28 + ((b * 3 + sIdx) % 5) * 0.015;
            const bkD = shelfD - 0.08;
            const cMat = spineColors[(b + sIdx * 2 + bay) % spineColors.length];

            const bMesh = box(`${name}_bk_${bay}_${sIdx}_${b}`, bkD, bkH, bookThick * 0.92, shelfX, sy + bkH / 2 + 0.015, bkZ, cMat, false, sRoot);
            bMesh.isPickable = Boolean(info);

            // White Dewey call-number spine label facing the aisle
            const tagX = isEastStack ? (shelfX - bkD / 2 - 0.002) : (shelfX + bkD / 2 + 0.002);
            box(`${name}_tag_${bay}_${sIdx}_${b}`, 0.004, 0.04, bookThick * 0.75, tagX, sy + bkH * 0.28, bkZ, paperMat, false, sRoot);
          }
        });

        if (info) {
          const trigX = isEastStack ? (shelfX - 0.45) : (shelfX + 0.45);
          const trigger = BABYLON.MeshBuilder.CreateBox(`trigger_${shelfId}`, {
            width: 0.90, height: 2.20, depth: bayLen - 0.10
          }, scene);
          trigger.parent = sRoot;
          trigger.position = new BABYLON.Vector3(trigX, 1.10, bzMid);
          trigger.isVisible = false;
          trigger.isPickable = true;
          trigger.checkCollisions = false;
          trigger.metadata = {
            type: 'bookshelf',
            shelfId: info.id,
            label: info.label,
            category: info.category,
            dewey: info.dewey,
            position: new BABYLON.Vector3(trigX, 1.10, bzMid),
          };
        }
      }

      return sRoot;
    };

    // Build Screen-Left Shelf (East, X = 3.32) & Screen-Right Shelf (West, X = 1.72)
    buildMetalShelf('gen_ref_left',  leftStackX,  true);
    buildMetalShelf('gen_ref_right', rightStackX, false);

    // ── North Endcap Slotted Horizontal Tie Bars (Photo 1 prominent horizontal grey bars) ──
    [leftStackX, rightStackX].forEach((sx, sIdx) => {
      shelfLevels.forEach((sy, lIdx) => {
        // Horizontal slotted grey steel tie bar across North endcap
        box(`endcap_tie_${sIdx}_${lIdx}`, shelfD, 0.045, 0.02, sx, sy, zEnd + 0.005, metalGrey, false, stacksNode);
        // Intermediate horizontal brace bar mid-bay (Photo 1 endcap has double horizontal grey bars per tier)
        box(`endcap_brace_${sIdx}_${lIdx}`, shelfD, 0.038, 0.018, sx, sy + 0.20, zEnd + 0.005, metalGrey, false, stacksNode);
      });
    });

    // ── Laminated Placard: "THIS SECTION FOLLOWS OPEN SHELF SYSTEM" (Photo 1 Left Shelf) ──
    const placardW = 0.40;
    const placardH = 0.34;
    const placardY = 1.38;
    const placardZ = zEnd + 0.022;

    box('placard_open_shelf_base', placardW, placardH, 0.008, leftStackX, placardY, placardZ, whitePlastic, false, stacksNode);

    const dtOpenShelf = new BABYLON.DynamicTexture('dt_open_shelf', { width: 512, height: 440 }, scene, false);
    const osCtx = dtOpenShelf.getContext();
    osCtx.fillStyle = '#ffffff';
    osCtx.fillRect(0, 0, 512, 440);

    osCtx.lineWidth = 8;
    osCtx.strokeStyle = '#c8aa78';
    osCtx.strokeRect(8, 8, 496, 424);

    // UB Seal on upper left
    osCtx.fillStyle = '#7a1827';
    osCtx.beginPath();
    osCtx.arc(64, 64, 34, 0, Math.PI * 2);
    osCtx.fill();
    osCtx.fillStyle = '#ffd700';
    osCtx.font = 'bold 16px Arial, sans-serif';
    osCtx.textAlign = 'center';
    osCtx.fillText('UB', 64, 70);

    // Text on left half: "THIS SECTION FOLLOWS OPEN SHELF SYSTEM"
    osCtx.fillStyle = '#334155';
    osCtx.font = 'bold 20px Arial, sans-serif';
    osCtx.fillText('THIS SECTION', 165, 130);
    osCtx.fillText('FOLLOWS', 165, 160);
    osCtx.fillStyle = '#1d4ed8';
    osCtx.font = '900 34px "Arial Black", Arial, sans-serif';
    osCtx.fillText('OPEN', 165, 210);
    osCtx.fillText('SHELF', 165, 255);
    osCtx.fillStyle = '#334155';
    osCtx.font = 'bold 22px Arial, sans-serif';
    osCtx.fillText('SYSTEM', 165, 295);

    // Colorful Bookshelf Illustration on right half (matching Photo 1 placard graphic!)
    osCtx.fillStyle = '#b48246';
    osCtx.fillRect(290, 90, 190, 260);
    osCtx.fillStyle = '#5c3a18';
    for (let r = 0; r < 4; r++) {
      osCtx.fillRect(298, 100 + r * 62, 174, 50);
      const bCols = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
      for (let b = 0; b < 8; b++) {
        osCtx.fillStyle = bCols[(b + r * 2) % bCols.length];
        osCtx.fillRect(304 + b * 20, 106 + r * 62, 16, 44);
      }
      osCtx.fillStyle = '#5c3a18';
    }
    dtOpenShelf.update();

    const openShelfMat = makeUnlitSignMat('open_shelf', dtOpenShelf);
    plane('placard_open_shelf_face', placardW - 0.01, placardH - 0.01, leftStackX, placardY, placardZ + 0.005, Math.PI, openShelfMat, stacksNode);

    // ── Screen-Left Shelf Endcap (leftStackX = 3.32, Photo 1 Left) ──
    // Level 5 (Top, sy = 1.98): "how it works" vertical red-spined reference set + dark volumes
    box('endcap_l_top_tan', 0.14, 0.30, 0.22, leftStackX + 0.14, 1.98 + 0.15, zEnd - 0.12, mat('hiw_tan', 0.78, 0.65, 0.48), false, stacksNode);
    box('endcap_l_top_red', 0.07, 0.32, 0.22, leftStackX + 0.03, 1.98 + 0.16, zEnd - 0.12, mat('hiw_red', 0.58, 0.14, 0.12), false, stacksNode);
    box('endcap_l_top_blk', 0.20, 0.32, 0.22, leftStackX - 0.11, 1.98 + 0.16, zEnd - 0.12, mat('hiw_blk', 0.16, 0.17, 0.19), false, stacksNode);

    // Level 3 (sy = 1.18): Dark blue/black illustrated science volumes (Photo 1)
    box('endcap_l_mid_1', 0.20, 0.30, 0.20, leftStackX + 0.11, 1.18 + 0.15, zEnd - 0.11, mat('el_m1', 0.16, 0.20, 0.26), false, stacksNode);
    box('endcap_l_mid_2', 0.20, 0.30, 0.20, leftStackX - 0.11, 1.18 + 0.15, zEnd - 0.11, mat('el_m2', 0.14, 0.22, 0.38), false, stacksNode);

    // Level 2 (sy = 0.78): Archival reference volume with gold crown emblem (Photo 1 lower-left)
    box('endcap_l_low_1', 0.22, 0.32, 0.20, leftStackX + 0.10, 0.78 + 0.16, zEnd - 0.11, mat('el_l1', 0.34, 0.26, 0.20), false, stacksNode);
    box('endcap_l_low_2', 0.18, 0.28, 0.20, leftStackX - 0.11, 0.78 + 0.14, zEnd - 0.11, paperMat, false, stacksNode);

    // ── Screen-Right Shelf Endcap (rightStackX = 1.72, Photo 1 Right) ──
    // Level 5 (Top, sy = 1.98): "Soups" cookbook & red/tan reference volumes (Photo 1 upper-right)
    box('endcap_r_top_1', 0.22, 0.30, 0.20, rightStackX + 0.10, 1.98 + 0.15, zEnd - 0.11, mat('er_t1', 0.24, 0.22, 0.20), false, stacksNode);
    box('endcap_r_top_2', 0.20, 0.30, 0.20, rightStackX - 0.11, 1.98 + 0.15, zEnd - 0.11, mat('er_t2', 0.78, 0.16, 0.16), false, stacksNode);

    // Level 4 (sy = 1.58): Red/black/white volumes facing out (Photo 1)
    box('endcap_r_l4_1', 0.20, 0.28, 0.20, rightStackX + 0.11, 1.58 + 0.14, zEnd - 0.11, mat('er_41', 0.65, 0.14, 0.16), false, stacksNode);
    box('endcap_r_l4_2', 0.20, 0.28, 0.20, rightStackX - 0.11, 1.58 + 0.14, zEnd - 0.11, paperMat, false, stacksNode);

    // Level 3 (sy = 1.18): White & Maroon Complete Reference volumes (Photo 1)
    box('endcap_r_l3_1', 0.20, 0.30, 0.20, rightStackX + 0.11, 1.18 + 0.15, zEnd - 0.11, paperMat, false, stacksNode);
    box('endcap_r_l3_2', 0.20, 0.30, 0.20, rightStackX - 0.11, 1.18 + 0.15, zEnd - 0.11, mat('er_32', 0.32, 0.14, 0.16), false, stacksNode);

    // Level 2 (sy = 0.78): Blue Medical Dictionary & Red Reference Volume (Photo 1 lower-right)
    box('endcap_r_l2_1', 0.20, 0.32, 0.20, rightStackX + 0.11, 0.78 + 0.16, zEnd - 0.11, mat('er_21', 0.16, 0.26, 0.42), false, stacksNode);
    box('endcap_r_l2_2', 0.20, 0.30, 0.20, rightStackX - 0.11, 0.78 + 0.15, zEnd - 0.11, mat('er_22', 0.76, 0.12, 0.14), false, stacksNode);
  };
  buildGeneralReferencesStacks();

  // ─── 2. Suspended Overhead Sign: "GENERAL REFERENCES" & Ceiling Fans (Photo 1) ─
  const buildGeneralReferencesOverhead = () => {
    const signZ  = 13.95;
    const signY  = 2.52;
    const width  = 0.88;
    const height = 0.20;
    const signD  = 0.025;

    box('gen_ref_main_board', width, height, signD, aisleX, signY, signZ, whitePlaster);

    const dtGenRef = new BABYLON.DynamicTexture('dt_sign_gen_ref_main', { width: 1024, height: 256 }, scene, false);
    const grCtx = dtGenRef.getContext();
    grCtx.fillStyle = '#ffffff';
    grCtx.fillRect(0, 0, 1024, 256);

    grCtx.lineWidth = 10;
    grCtx.strokeStyle = '#a31c2c';
    grCtx.strokeRect(6, 6, 1012, 244);

    grCtx.textAlign = 'center';
    grCtx.textBaseline = 'middle';
    grCtx.fillStyle = '#9e1b24';
    grCtx.font = '900 84px "Arial Black", Arial, sans-serif';
    grCtx.fillText('GENERAL REFERENCES', 512, 130);
    dtGenRef.update();

    const genRefSignMat = makeUnlitSignMat('gen_ref_main_sign', dtGenRef);
    plane('gen_ref_front', width - 0.01, height - 0.01, aisleX, signY, signZ + signD / 2 + 0.003, Math.PI, genRefSignMat);
    plane('gen_ref_back',  width - 0.01, height - 0.01, aisleX, signY, signZ - signD / 2 - 0.003, 0,       genRefSignMat);

    const rodH = CH - (signY + height / 2);
    const rodY = signY + height / 2 + rodH / 2;
    cyl('gen_ref_rod_l', 0.008, 0.008, rodH, aisleX - width * 0.38, rodY, signZ, metalGrey);
    cyl('gen_ref_rod_r', 0.008, 0.008, rodH, aisleX + width * 0.38, rodY, signZ, metalGrey);

    // Helper for authentic ceiling-mounted oscillating orbit fans seen in Photo 1
    const addCeilingOrbitFan = (name, fx, fz) => {
      const fanNode = new BABYLON.TransformNode('fan_' + name, scene);
      fanNode.parent = root;
      const fY = 2.82;
      cyl(`${name}_base`,  0.22, 0.22, 0.08, fx, CH - 0.04, fz, whitePlastic, false, fanNode);
      cyl(`${name}_rod`,   0.04, 0.04, 0.26, fx, CH - 0.17, fz, whitePlastic, false, fanNode);
      cyl(`${name}_motor`, 0.16, 0.16, 0.12, fx, fY,        fz, metalGrey,    false, fanNode);
      cyl(`${name}_cage`,  0.48, 0.48, 0.08, fx, fY - 0.06, fz, mat(`${name}_cg`, 0.85, 0.87, 0.90, { spec: 0.5 }), false, fanNode, 24);
      cyl(`${name}_hub`,   0.10, 0.10, 0.04, fx, fY - 0.07, fz, whitePlastic, false, fanNode);
      const rotor = new BABYLON.TransformNode('rotor_' + name, scene);
      rotor.parent = fanNode;
      rotor.position.set(fx, fY - 0.06, fz);
      for (let b = 0; b < 3; b++) {
        const blade = box(`${name}_bl_${b}`, 0.19, 0.01, 0.06, 0, 0, 0, mat(`${name}_blm`, 0.30, 0.45, 0.65), false, rotor);
        blade.rotation.y = (b * Math.PI * 2) / 3;
      }
      scene.onBeforeRenderObservable.add(() => {
        rotor.rotation.y += 0.06;
      });
    };

    // Foreground ceiling fan right above GENERAL REFERENCES sign (Photo 1 top-center)
    addCeilingOrbitFan('gr_front', aisleX + 0.18, 14.55);
    // Mid-aisle ceiling fan further South (Photo 1 down aisle)
    addCeilingOrbitFan('gr_rear',  aisleX - 0.10, 11.40);
    // Left ceiling fan above study tables (Photo 1 upper-left)
    addCeilingOrbitFan('gr_left',  4.65, 13.50);
  };
  buildGeneralReferencesOverhead();

  // ─── 3. Foreground Varnished Mahogany Low Counter (Photo 1 Bottom Foreground) ─
  const buildAisleForegroundBarrier = () => {
    // Positioned at Z = 15.25 right in front of the player at (X = 2.42, Z = 16.33, Yaw = 174°)!
    // In Photo 1, this glossy reddish-brown wooden counter occupies the right-center foreground
    // (X: 0.95 -> 2.58), while X: 2.58 -> 5.40 is open tiled floor leading into the aisle and study tables!
    const bZ = 15.25;
    const bH = 0.86;
    const bD = 0.36;

    const barNode = new BABYLON.TransformNode('aisle_barrier_node', scene);
    barNode.parent = root;

    // Right/Center Foreground Counter (Photo 1 bottom foreground: X = 0.95 -> 2.58)
    const rW = 1.63;
    const rX = 0.95 + rW / 2; // 1.765
    box('aisle_bar_r_body', rW, bH - 0.04, bD, rX, (bH - 0.04) / 2, bZ, woodMahogany, true, barNode);
    box('aisle_bar_r_top',  rW + 0.03, 0.04, bD + 0.03, rX, bH - 0.02, bZ, woodMahogany, true, barNode);
    box('aisle_bar_r_kick', rW, 0.10, bD - 0.04, rX, 0.05, bZ, woodDark, false, barNode);

    // Far-Left Foreground Counter (Photo 2 bottom-left foreground: X = 5.55 -> 7.35)
    const lW = 1.80;
    const lX = 5.55 + lW / 2; // 6.45
    box('aisle_bar_l_body', lW, bH - 0.04, bD, lX, (bH - 0.04) / 2, bZ, woodMahogany, true, barNode);
    box('aisle_bar_l_top',  lW + 0.03, 0.04, bD + 0.03, lX, bH - 0.02, bZ, woodMahogany, true, barNode);
    box('aisle_bar_l_kick', lW, 0.10, bD - 0.04, lX, 0.05, bZ, woodDark, false, barNode);
  };
  buildAisleForegroundBarrier();

  // ─── 4. Right Side Low Reference Bookcase & Window Frame (Photo 1 Right Edge) ─
  // Runs North-South along the East wall of eastRooms.js (X = 0.47, Z = 10.65 -> 15.00),
  // facing East (+X) toward the Right grey steel shelf (X = 1.72)!
  const buildRightLowBookcase = () => {
    const bcX = 0.70;
    const bcZ = 12.80;
    const bcD = 0.36; // X thickness
    const bcL = 3.20; // Z length along the window wall
    const bcH = 1.05;

    const bcNode = new BABYLON.TransformNode('low_bookcase_node', scene);
    bcNode.parent = root;

    // Warm brown bookcase carcass running along Z
    box('low_bc_body', bcD, bcH, bcL, bcX, bcH / 2, bcZ, woodMahogany, true, bcNode);
    box('low_bc_top',  bcD + 0.04, 0.04, bcL + 0.04, bcX, bcH + 0.02, bcZ, woodMahogany, true, bcNode);

    // Dark mahogany framed glass window on top of the low bookcase (Photo 1 right edge)
    const winH = 0.95;
    const winY = bcH + 0.04 + winH / 2;
    box('low_bc_win_top',  0.08, 0.06, bcL, bcX - 0.10, bcH + 0.04 + winH, bcZ, woodDark, false, bcNode);
    box('low_bc_win_bot',  0.08, 0.05, bcL, bcX - 0.10, bcH + 0.06,        bcZ, woodDark, false, bcNode);
    box('low_bc_win_post1', 0.08, winH, 0.06, bcX - 0.10, winY, bcZ + bcL / 2 - 0.03, woodDark, false, bcNode);
    box('low_bc_win_post2', 0.08, winH, 0.06, bcX - 0.10, winY, bcZ,                  woodDark, false, bcNode);
    box('low_bc_win_post3', 0.08, winH, 0.06, bcX - 0.10, winY, bcZ - bcL / 2 + 0.03, woodDark, false, bcNode);

    // White structural pillar with dark brown crown molding at South end of window (Photo 1 upper-right)
    box('right_win_pillar', 0.38, CH, 0.38, 0.68, CH / 2, 10.65, whitePlaster, true, bcNode);
    box('right_win_pillar_crown', 0.44, 0.10, 0.44, 0.68, CH - 0.05, 10.65, woodTrim, false, bcNode);

    // 2 Shelves inside the low bookcase facing East (+X)
    const shelfYs = [0.42, 0.78];
    const spineColors = [
      paperMat,
      mat('lbc_sp1', 0.75, 0.72, 0.65),
      mat('lbc_sp2', 0.20, 0.32, 0.48),
      mat('lbc_sp3', 0.48, 0.16, 0.18),
    ];

    shelfYs.forEach((sy, sIdx) => {
      box(`low_bc_sh_${sIdx}`, bcD - 0.02, 0.025, bcL - 0.06, bcX, sy, bcZ, woodDark, false, bcNode);

      const numBooks = 22;
      const bThick = (bcL - 0.12) / numBooks;
      for (let b = 0; b < numBooks; b++) {
        const bz = bcZ - (bcL - 0.12) / 2 + b * bThick + bThick / 2;
        const bh = 0.26 + (b % 3) * 0.02;
        const bd = bcD - 0.06;
        const cMat = spineColors[(b + sIdx * 2) % spineColors.length];
        box(`low_bc_bk_${sIdx}_${b}`, bd, bh, bThick * 0.88, bcX + 0.02, sy + bh / 2 + 0.012, bz, cMat, false, bcNode);
      }
    });
  };
  buildRightLowBookcase();

  // ─── 5. Far End Aisle Study Table with Two Seated Students (Photo 1 Center Background) ─
  const buildAisleStudyTable = () => {
    const atX = aisleX; // 2.52 — Centered straight down the General References aisle!
    const atZ = 8.40;
    const atW = 1.50;
    const atD = 0.80;
    const atH = 0.74;

    const atNode = new BABYLON.TransformNode('aisle_study_table_node', scene);
    atNode.parent = root;

    box('aisle_t_top', atW, 0.04, atD, atX, atH - 0.02, atZ, woodTable, true, atNode);
    cyl('aisle_t_leg1', 0.04, 0.04, atH - 0.04, atX - atW / 2 + 0.06, (atH - 0.04) / 2, atZ - atD / 2 + 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg2', 0.04, 0.04, atH - 0.04, atX + atW / 2 - 0.06, (atH - 0.04) / 2, atZ - atD / 2 + 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg3', 0.04, 0.04, atH - 0.04, atX - atW / 2 + 0.06, (atH - 0.04) / 2, atZ + atD / 2 - 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg4', 0.04, 0.04, atH - 0.04, atX + atW / 2 - 0.06, (atH - 0.04) / 2, atZ + atD / 2 - 0.06, metalGrey, true, atNode);

    // 2 North Monobloc Chairs (facing South into desk, backs to camera — Photo 1 center aisle!)
    // Screen-Left chair (East): X = atX + 0.28, Screen-Right chair (West): X = atX - 0.28
    const chLeftX  = atX + 0.26;
    const chRightX = atX - 0.26;
    const chNorthZ = atZ + 0.48;
    createMonoblocChair('chair_aisle_n_l', chLeftX,  chNorthZ, 0, atNode);
    createMonoblocChair('chair_aisle_n_r', chRightX, chNorthZ, 0, atNode);
    createMonoblocChair('chair_aisle_s_l', chLeftX,  atZ - 0.48, Math.PI, atNode);
    createMonoblocChair('chair_aisle_s_r', chRightX, atZ - 0.48, Math.PI, atNode);

    // Seated Student on Screen-Left (Green Shirt, Photo 1 center background)
    box('aisle_st_l_torso', 0.30, 0.34, 0.18, chLeftX, 0.68, chNorthZ - 0.04, shirtGreen, false, atNode);
    box('aisle_st_l_thigh', 0.26, 0.10, 0.32, chLeftX, 0.46, chNorthZ - 0.14, jeansBlue,  false, atNode);
    const headAL = BABYLON.MeshBuilder.CreateSphere('aisle_st_l_head', { diameter: 0.17 }, scene);
    headAL.parent = atNode;
    headAL.position.set(chLeftX, 0.96, chNorthZ - 0.05);
    headAL.material = hairBlack;

    // Seated Student on Screen-Right (Maroon Shirt, Photo 1 center background)
    box('aisle_st_r_torso', 0.32, 0.36, 0.19, chRightX, 0.69, chNorthZ - 0.04, shirtMaroon, false, atNode);
    box('aisle_st_r_thigh', 0.28, 0.10, 0.32, chRightX, 0.46, chNorthZ - 0.14, jeansDark,   false, atNode);
    const headAR = BABYLON.MeshBuilder.CreateSphere('aisle_st_r_head', { diameter: 0.18 }, scene);
    headAR.parent = atNode;
    headAR.position.set(chRightX, 0.99, chNorthZ - 0.05);
    headAR.material = hairBlack;

    // Open reference books on table
    box('aisle_t_book1', 0.22, 0.02, 0.28, chLeftX,  atH + 0.01, atZ, paperMat, false, atNode);
    box('aisle_t_book2', 0.22, 0.02, 0.28, chRightX, atH + 0.01, atZ, paperMat, false, atNode);
  };
  buildAisleStudyTable();

  // ─── 6. Foreground Nursing Students Study Table (Photo 1 Left Edge & Photo 2 Center) ─
  const buildStudyAreaForeground = () => {
    // Positioned immediately to the Screen-LEFT (East, +X) of the Left General References shelf (X = 3.32):
    //   Table Center: tX = 4.55, tZ = 14.15
    //   When looking South (Yaw = 174°):
    //     - Student 2 (black/peach "COLLEGE OF NURSING" polo + white hair claw clip, facing forward)
    //       sits on the RIGHT side of this table (s2X = 4.12, s2Z = 14.65), right next to the
    //       Left General References shelf (X = 3.32) — so she is caught on the left edge of Photo 1!
    //     - Student 1 (peach/white "COLLEGE OF NURSING AND MIDWIFERY" polo, facing horizontally left)
    //       sits on the LEFT side of this table (s1X = 4.95, s1Z = 14.65) facing her laptop!
    const tX = 4.55;
    const tZ = 14.15;
    const tW = 1.80;
    const tD = 0.85;
    const tH = 0.74;

    const tNode = new BABYLON.TransformNode('main_study_table_node', scene);
    tNode.parent = root;

    // Warm golden-brown wooden top + solid wooden end panels (matching Photo 1 & Photo 2)
    box('study_t1_top',   tW, 0.04, tD, tX, tH - 0.02, tZ, woodTable, true, tNode);
    box('study_t1_side_l', 0.04, tH - 0.04, tD - 0.06, tX + tW / 2 - 0.04, (tH - 0.04) / 2, tZ, woodMahogany, true, tNode);
    box('study_t1_side_r', 0.04, tH - 0.04, tD - 0.06, tX - tW / 2 + 0.04, (tH - 0.04) / 2, tZ, woodMahogany, true, tNode);
    box('study_t1_modesty', tW - 0.08, 0.45, 0.03, tX, tH - 0.25, tZ, woodMahogany, false, tNode);

    // 2 Opposite (South) Monobloc Chairs tucked under desk (facing North, rotY = Math.PI)
    createMonoblocChair('chair_study_s1', tX - 0.40, tZ - 0.55, Math.PI, tNode);
    createMonoblocChair('chair_study_s2', tX + 0.40, tZ - 0.55, Math.PI, tNode);

    // ── Tabletop Study Equipment (Photo 2) ──
    // Open Laptop in front-left of Student 1 (at larger X = Screen LEFT when looking South!)
    const lap1X = tX + 0.48; // 5.03
    const lap1Z = tZ - 0.05; // 14.10
    box('laptop1_base', 0.32, 0.015, 0.24, lap1X, tH + 0.008, lap1Z, blackMat, false, tNode);
    const lap1Screen = box('laptop1_screen_lid', 0.32, 0.22, 0.012, lap1X, tH + 0.11, lap1Z - 0.11, blackMat, false, tNode);
    lap1Screen.rotation.x = 0.24;
    const lap1Display = BABYLON.MeshBuilder.CreatePlane('laptop1_display_glow', { width: 0.30, height: 0.20 }, scene);
    lap1Display.parent = lap1Screen;
    lap1Display.position = new BABYLON.Vector3(0, 0, 0.007);
    lap1Display.material = screenGlow;

    // Beige iced-coffee cup between the two students (Photo 2)
    cyl('coffee_cup', 0.08, 0.06, 0.12, tX + 0.08, tH + 0.06, tZ - 0.04, mat('cup_bvg', 0.90, 0.80, 0.70), false, tNode);
    cyl('coffee_lid', 0.082, 0.082, 0.02, tX + 0.08, tH + 0.125, tZ - 0.04, whitePlastic, false, tNode);

    // Smartphone & notebooks on Student 2 side (Screen RIGHT of table)
    box('smartphone', 0.075, 0.008, 0.15, tX - 0.08, tH + 0.005, tZ - 0.10, blackMat, false, tNode);
    const nbX = tX - 0.38;
    const nbZ = tZ - 0.06;
    box('spiral_notebook', 0.24, 0.012, 0.32, nbX, tH + 0.006, nbZ, paperMat, false, tNode);
    cyl('notebook_coil', 0.012, 0.012, 0.32, nbX + 0.12, tH + 0.012, nbZ, metalGrey, false, tNode);

    // ── Student Uniform Dynamic Textures (Photo 2) ──
    const dtUniform1 = new BABYLON.DynamicTexture('dt_nurse_uniform1', { width: 512, height: 512 }, scene, false);
    const u1Ctx = dtUniform1.getContext();
    u1Ctx.fillStyle = '#f09170';
    u1Ctx.fillRect(0, 0, 512, 180);
    u1Ctx.fillStyle = '#fbfbfe';
    u1Ctx.fillRect(0, 180, 512, 332);
    u1Ctx.fillStyle = '#7a1827';
    u1Ctx.beginPath();
    u1Ctx.arc(120, 90, 48, 0, Math.PI * 2);
    u1Ctx.fill();
    u1Ctx.strokeStyle = '#ffd700';
    u1Ctx.lineWidth = 4;
    u1Ctx.beginPath();
    u1Ctx.arc(120, 90, 42, 0, Math.PI * 2);
    u1Ctx.stroke();
    u1Ctx.fillStyle = '#ffd700';
    u1Ctx.font = '900 18px Arial, sans-serif';
    u1Ctx.textAlign = 'center';
    u1Ctx.textBaseline = 'middle';
    u1Ctx.fillText('UB', 120, 90);
    u1Ctx.fillStyle = '#1a2744';
    u1Ctx.font = 'bold 24px Arial, sans-serif';
    u1Ctx.textAlign = 'left';
    u1Ctx.fillText('COLLEGE OF NURSING', 185, 80);
    u1Ctx.font = 'bold 18px Arial, sans-serif';
    u1Ctx.fillText('AND MIDWIFERY', 185, 114);
    dtUniform1.update();
    const uniformMat1 = makeUnlitSignMat('uniform1', dtUniform1);

    const dtUniform2 = new BABYLON.DynamicTexture('dt_nurse_uniform2', { width: 512, height: 512 }, scene, false);
    const u2Ctx = dtUniform2.getContext();
    u2Ctx.fillStyle = '#f09170';
    u2Ctx.fillRect(0, 0, 512, 512);
    u2Ctx.fillStyle = '#16171a';
    u2Ctx.beginPath();
    u2Ctx.moveTo(0, 0);
    u2Ctx.lineTo(240, 0);
    u2Ctx.lineTo(150, 320);
    u2Ctx.lineTo(0, 320);
    u2Ctx.closePath();
    u2Ctx.fill();
    u2Ctx.fillStyle = '#d4af37';
    u2Ctx.beginPath();
    u2Ctx.arc(280, 85, 40, 0, Math.PI * 2);
    u2Ctx.fill();
    u2Ctx.fillStyle = '#7a1827';
    u2Ctx.font = '900 18px Arial, sans-serif';
    u2Ctx.textAlign = 'center';
    u2Ctx.textBaseline = 'middle';
    u2Ctx.fillText('UB', 280, 85);
    u2Ctx.fillStyle = '#0f172a';
    u2Ctx.font = '900 28px Arial, sans-serif';
    u2Ctx.textAlign = 'center';
    u2Ctx.fillText('COLLEGE OF NURSING', 256, 175);
    dtUniform2.update();
    const uniformMat2 = makeUnlitSignMat('uniform2', dtUniform2);

    // ─── STUDENT 1: Screen-LEFT Student in Photo 2 (s1X = tX + 0.40 = 4.95, facing left toward laptop) ───
    const s1X = tX + 0.40; // 4.95 (Screen LEFT when looking South!)
    const s1Z = tZ + 0.52; // 14.67
    const s1Node = new BABYLON.TransformNode('student_nurse_1', scene);
    s1Node.parent = tNode;

    createMonoblocChair('chair_nurse_1', s1X, s1Z, 0, s1Node);

    box('s1_thigh_l', 0.12, 0.11, 0.36, s1X + 0.08, 0.46, s1Z - 0.18, jeansBlue, false, s1Node);
    box('s1_thigh_r', 0.12, 0.11, 0.36, s1X - 0.08, 0.46, s1Z - 0.18, jeansBlue, false, s1Node);
    cyl('s1_shin_l',  0.10, 0.08, 0.38, s1X + 0.08, 0.22, s1Z - 0.34, jeansBlue, false, s1Node);
    cyl('s1_shin_r',  0.10, 0.08, 0.38, s1X - 0.08, 0.22, s1Z - 0.34, jeansBlue, false, s1Node);
    box('s1_shoe_l',  0.10, 0.06, 0.18, s1X + 0.08, 0.03, s1Z - 0.32, whitePlastic, false, s1Node);
    box('s1_shoe_r',  0.10, 0.06, 0.18, s1X - 0.08, 0.03, s1Z - 0.32, whitePlastic, false, s1Node);

    // Torso angled toward Screen-LEFT (+X, where laptop is)
    const s1Torso = new BABYLON.TransformNode('s1_torso', scene);
    s1Torso.parent = s1Node;
    s1Torso.position.set(s1X, 0.70, s1Z - 0.06);
    s1Torso.rotation.y = -0.35; // Rotates front (-Z) toward +X (Screen LEFT)

    box('s1_torso_white', 0.34, 0.38, 0.20, 0, 0, 0, poloWhite, false, s1Torso);
    box('s1_torso_peach', 0.345, 0.16, 0.205, 0, 0.11, 0, poloPeach, false, s1Torso);
    plane('s1_uniform_back', 0.32, 0.36, 0, 0, 0.103, 0, uniformMat1, s1Torso);

    // Left Arm (+X side on screen) bent resting on desk, hand propping cheek/chin (Photo 2)
    cyl('s1_arm_l_up',  0.07, 0.06, 0.24,  0.20, 0.07, -0.04, poloPeach, false, s1Torso);
    cyl('s1_arm_l_low', 0.06, 0.05, 0.22,  0.20, 0.05, -0.16, skinTone, false, s1Torso);
    box('s1_hand_l',    0.06, 0.06, 0.08,  0.16, 0.17, -0.18, skinTone, false, s1Torso);

    // Right Arm (-X side on screen) extended toward laptop keyboard
    cyl('s1_arm_r_up',  0.07, 0.06, 0.24, -0.20, 0.07, -0.04, poloPeach, false, s1Torso);
    cyl('s1_arm_r_low', 0.06, 0.05, 0.24, -0.14, 0.03, -0.18, skinTone, false, s1Torso);
    box('s1_hand_r',    0.06, 0.04, 0.08, -0.08, 0.03, -0.26, skinTone, false, s1Torso);

    // Head turned horizontally to Screen-LEFT (+X, toward laptop screen!)
    const s1Head = new BABYLON.TransformNode('s1_head', scene);
    s1Head.parent = s1Torso;
    s1Head.position.set(0, 0.32, -0.02);
    s1Head.rotation.y = -0.80; // Front (-Z) points toward +X (Screen LEFT)
    s1Head.rotation.x = 0.16;

    cyl('s1_neck', 0.08, 0.09, 0.10, 0, -0.06, 0, skinTone, false, s1Head);
    const head1 = BABYLON.MeshBuilder.CreateSphere('s1_head_mesh', { diameterX: 0.17, diameterY: 0.20, diameterZ: 0.18 }, scene);
    head1.parent = s1Head;
    head1.position.set(0, 0.05, 0);
    head1.material = skinTone;

    const hair1 = BABYLON.MeshBuilder.CreateSphere('s1_hair_mesh', { diameterX: 0.178, diameterY: 0.18, diameterZ: 0.188 }, scene);
    hair1.parent = s1Head;
    hair1.position.set(0, 0.07, -0.015);
    hair1.material = hairBlack;

    cyl('s1_ponytail_tie', 0.03, 0.03, 0.02, 0, 0.02, 0.10, mat('tie_red', 0.6, 0.1, 0.15), false, s1Head);
    cyl('s1_ponytail',     0.04, 0.025, 0.22, 0, -0.08, 0.12, hairBlack, false, s1Head);
    cyl('s1_earphone', 0.014, 0.012, 0.02, 0.09, 0.04, 0.01, whitePlastic, false, s1Head);

    // ─── STUDENT 2: Screen-RIGHT Student in Photo 2 / Caught on Left Edge of Photo 1 (s2X = 4.02) ───
    const s2X = tX - 0.53; // 4.02 — Right beside the Left grey steel shelf (X = 3.32) so she is in Photo 1!
    const s2Z = tZ + 0.52; // 14.67
    const s2Node = new BABYLON.TransformNode('student_nurse_2', scene);
    s2Node.parent = tNode;

    createMonoblocChair('chair_nurse_2', s2X, s2Z, 0, s2Node);

    box('s2_thigh_l', 0.12, 0.11, 0.36, s2X + 0.08, 0.46, s2Z - 0.18, jeansDark, false, s2Node);
    box('s2_thigh_r', 0.12, 0.11, 0.36, s2X - 0.08, 0.46, s2Z - 0.18, jeansDark, false, s2Node);
    cyl('s2_shin_l',  0.10, 0.08, 0.38, s2X + 0.08, 0.22, s2Z - 0.34, jeansDark, false, s2Node);
    cyl('s2_shin_r',  0.10, 0.08, 0.38, s2X - 0.08, 0.22, s2Z - 0.34, jeansDark, false, s2Node);
    box('s2_shoe_l',  0.10, 0.06, 0.18, s2X + 0.08, 0.03, s2Z - 0.32, whitePlastic, false, s2Node);
    box('s2_shoe_r',  0.10, 0.06, 0.18, s2X - 0.08, 0.03, s2Z - 0.32, whitePlastic, false, s2Node);

    // Torso facing forward (-Z South into desk, slightly angled toward Student 1)
    const s2Torso = new BABYLON.TransformNode('s2_torso', scene);
    s2Torso.parent = s2Node;
    s2Torso.position.set(s2X, 0.70, s2Z - 0.06);
    s2Torso.rotation.y = -0.14;

    box('s2_torso_peach', 0.34, 0.38, 0.20, 0, 0, 0, poloPeach, false, s2Torso);
    box('s2_torso_blk_sh', 0.16, 0.20, 0.205, 0.09, 0.09, 0, poloBlack, false, s2Torso);
    plane('s2_uniform_back', 0.32, 0.36, 0, 0, 0.103, 0, uniformMat2, s2Torso);

    cyl('s2_arm_l',      0.07, 0.06, 0.28,  0.20, 0.06, -0.06, poloBlack, false, s2Torso);
    cyl('s2_arm_l_fore', 0.06, 0.05, 0.22,  0.16, 0.03, -0.18, skinTone, false, s2Torso);
    cyl('s2_arm_r',      0.07, 0.06, 0.28, -0.20, 0.06, -0.06, poloPeach, false, s2Torso);
    cyl('s2_arm_r_fore', 0.06, 0.05, 0.22, -0.16, 0.03, -0.18, skinTone, false, s2Torso);

    // Head facing forward into desk with iconic WHITE RECTANGULAR HAIR CLAW CLIP on back!
    const s2Head = new BABYLON.TransformNode('s2_head', scene);
    s2Head.parent = s2Torso;
    s2Head.position.set(0, 0.32, -0.02);
    s2Head.rotation.y = -0.18;
    s2Head.rotation.x = 0.14;

    cyl('s2_neck', 0.08, 0.09, 0.10, 0, -0.06, 0, skinTone, false, s2Head);
    const head2 = BABYLON.MeshBuilder.CreateSphere('s2_head_mesh', { diameterX: 0.17, diameterY: 0.20, diameterZ: 0.18 }, scene);
    head2.parent = s2Head;
    head2.position.set(0, 0.05, 0);
    head2.material = skinTone;

    const hair2 = BABYLON.MeshBuilder.CreateSphere('s2_hair_mesh', { diameterX: 0.178, diameterY: 0.185, diameterZ: 0.188 }, scene);
    hair2.parent = s2Head;
    hair2.position.set(0, 0.07, -0.015);
    hair2.material = hairBlack;

    const hairBun2 = BABYLON.MeshBuilder.CreateSphere('s2_hair_bun', { diameterX: 0.09, diameterY: 0.11, diameterZ: 0.07 }, scene);
    hairBun2.parent = s2Head;
    hairBun2.position.set(0, 0.07, 0.09);
    hairBun2.material = hairBlack;

    // Prominent White Rectangular Hair Claw Clip (visible in both Photo 1 & Photo 2!)
    box('s2_claw_clip_main',   0.065, 0.045, 0.03, 0, 0.07, 0.125, clawClipMat, false, s2Head);
    box('s2_claw_clip_spring', 0.025, 0.02,  0.01, 0, 0.09, 0.128, goldFoil,    false, s2Head);
  };
  buildStudyAreaForeground();

  // ─── 7. Second Wooden Study Table Behind Nursing Students (Photo 1 Left & Photo 2 Right) ─
  const buildSideStudyTable = () => {
    const stX = 4.45;
    const stZ = 11.85;
    const stW = 0.90;
    const stD = 1.80; // Oriented North-South along Z with solid wooden end panel facing camera!
    const stH = 0.74;

    const stNode = new BABYLON.TransformNode('side_study_table_node', scene);
    stNode.parent = root;

    box('side_t_top',     stW, 0.04, stD, stX, stH - 0.02, stZ, woodTable, true, stNode);
    box('side_t_panel_n', stW - 0.04, stH - 0.04, 0.04, stX, (stH - 0.04) / 2, stZ + stD / 2 - 0.04, woodMahogany, true, stNode);
    box('side_t_panel_s', stW - 0.04, stH - 0.04, 0.04, stX, (stH - 0.04) / 2, stZ - stD / 2 + 0.04, woodMahogany, true, stNode);

    // Grey & Maroon Monobloc Chairs on the sides (matching Photo 1 left & Photo 2 right!)
    createMonoblocChair('chair_side_r1', stX - 0.55, stZ + 0.42, -Math.PI / 2, stNode, greyChair);
    createMonoblocChair('chair_side_r2', stX - 0.55, stZ - 0.42, -Math.PI / 2, stNode, maroonChair);
    createMonoblocChair('chair_side_l1', stX + 0.55, stZ + 0.42,  Math.PI / 2, stNode, maroonChair);
    createMonoblocChair('chair_side_l2', stX + 0.55, stZ - 0.42,  Math.PI / 2, stNode, maroonChair);

    // Grey water flask & black/white spine book on North end of table (visible in Photo 1 & Photo 2!)
    cyl('side_t_flask', 0.07, 0.07, 0.24, stX - 0.28, stH + 0.12, stZ + 0.65, metalGrey, false, stNode);
    box('side_t_book1', 0.24, 0.04, 0.18, stX + 0.05, stH + 0.02, stZ + 0.62, blackMat,  false, stNode);
    box('side_t_book1_lbl', 0.16, 0.03, 0.004, stX + 0.05, stH + 0.02, stZ + 0.712, paperMat, false, stNode);
  };
  buildSideStudyTable();

  // ─── 8. Undergraduate Theses Counter & Wall-to-Wall Bookcases (Photo 2 Left) ─
  const buildThesesSection = () => {
    const thNode = new BABYLON.TransformNode('theses_section_node', scene);
    thNode.parent = root;

    // A. Chest-High Mahogany Enclosure Counter (Photo 2 Left: X = 6.00, Z: 10.20 -> 14.80)
    const counterH = 1.15;
    const counterD = 0.38;
    const sideCounterX = 6.00;
    const sideZStart = 10.20;
    const sideZEnd   = 14.80;
    const sideLen    = sideZEnd - sideZStart; // 4.60m
    const sideZMid   = (sideZStart + sideZEnd) / 2;

    box('th_side_counter_body', counterD - 0.04, counterH - 0.05, sideLen, sideCounterX, (counterH - 0.05) / 2, sideZMid, woodMahogany, true, thNode);
    box('th_side_counter_top',  counterD + 0.04, 0.04, sideLen + 0.04, sideCounterX, counterH - 0.02, sideZMid, woodMahogany, true, thNode);
    box('th_side_counter_kick', counterD - 0.06, 0.12, sideLen, sideCounterX, 0.06, sideZMid, woodDark, false, thNode);

    // Rear Counter Return (Z = 10.20, X: 5.00 -> 8.20) with Acrylic Tent Signs (Photo 2 center)
    const retStartX = 5.00;
    const retEndX   = 8.20;
    const retW      = retEndX - retStartX;
    const retXMid   = (retStartX + retEndX) / 2;
    const retZ      = 10.20;

    box('th_ret_counter_body', retW, counterH - 0.05, counterD - 0.04, retXMid, (counterH - 0.05) / 2, retZ, woodMahogany, true, thNode);
    box('th_ret_counter_top',  retW + 0.06, 0.04, counterD + 0.04, retXMid, counterH - 0.02, retZ, woodMahogany, true, thNode);

    // Acrylic Tent Signs on Counter ("PLEASE RETURN BOOKS HERE" & "REGISTRATION FOR BORROWING BOOKS HERE")
    const tentH = 0.16;
    const tentW = 0.38;
    const tent1 = box('tent_ret_wedge', tentW, tentH, 0.14, 5.55, counterH + tentH / 2, retZ + 0.15, whitePlastic, false, thNode);
    const dtRet = new BABYLON.DynamicTexture('dt_tent_ret', { width: 512, height: 256 }, scene, false);
    const retCtx = dtRet.getContext();
    retCtx.fillStyle = '#ffffff';
    retCtx.fillRect(0, 0, 512, 256);
    retCtx.fillStyle = '#111111';
    retCtx.font = 'bold 34px Arial, sans-serif';
    retCtx.textAlign = 'center';
    retCtx.fillText('PLEASE RETURN', 256, 110);
    retCtx.fillText('BORROWED BOOKS HERE', 256, 165);
    dtRet.update();
    plane('tent_ret_face', tentW, tentH, 0, 0, 0.072, Math.PI, makeUnlitSignMat('tent_ret', dtRet), tent1);

    // B. Suspended "THESES (Undergraduate)" Sign (Photo 2 Upper Center)
    const signX = 5.35;
    const signZ = 12.60;
    const signY = 2.52;
    const sW = 0.72;
    const sH = 0.24;
    const sD = 0.025;
    box('theses_main_board', sW, sH, sD, signX, signY, signZ, whitePlaster, false, thNode);

    const dtTheses = new BABYLON.DynamicTexture('dt_sign_theses_main', { width: 512, height: 256 }, scene, false);
    const thCtx = dtTheses.getContext();
    thCtx.fillStyle = '#ffffff';
    thCtx.fillRect(0, 0, 512, 256);
    thCtx.lineWidth = 10;
    thCtx.strokeStyle = '#7a1827';
    thCtx.strokeRect(6, 6, 500, 244);
    thCtx.textAlign = 'center';
    thCtx.textBaseline = 'middle';
    thCtx.fillStyle = '#8b1a25';
    thCtx.font = '900 78px "Arial Black", Arial, sans-serif';
    thCtx.fillText('THESES', 256, 98);
    thCtx.font = 'bold 42px Arial, sans-serif';
    thCtx.fillText('(Undergraduate)', 256, 176);
    dtTheses.update();

    const thesesSignMat = makeUnlitSignMat('theses_main_sign', dtTheses);
    plane('theses_front', sW - 0.01, sH - 0.01, signX, signY, signZ + sD / 2 + 0.003, Math.PI, thesesSignMat, thNode);
    plane('theses_back',  sW - 0.01, sH - 0.01, signX, signY, signZ - sD / 2 - 0.003, 0,       thesesSignMat, thNode);
    const rodH = CH - (signY + sH / 2);
    cyl('theses_rod_l', 0.008, 0.008, rodH, signX - sW * 0.35, signY + sH / 2 + rodH / 2, signZ, metalGrey, false, thNode);
    cyl('theses_rod_r', 0.008, 0.008, rodH, signX + sW * 0.35, signY + sH / 2 + rodH / 2, signZ, metalGrey, false, thNode);

    // C. East Wall of Theses Section (X = 8.60, Z: 7.80 -> 15.20) with Split AC Unit & Thesis Bookcases (Photo 2 Left)
    const eastWallX = 8.60;
    const eastZStart = 7.80;
    const eastZEnd   = 15.20;
    const eastWallLen = eastZEnd - eastZStart;
    const eastWallMidZ = (eastZStart + eastZEnd) / 2;

    box('thesis_east_wall', 0.15, CH, eastWallLen, eastWallX + 0.075, CH / 2, eastWallMidZ, whitePlaster, true, thNode);
    box('thesis_east_cornice', 0.08, 0.10, eastWallLen, eastWallX - 0.02, CH - 0.05, eastWallMidZ, woodTrim, false, thNode);

    // Split-Type Air Conditioner mounted high on East Wall facing West (-X, Photo 2 upper-left!)
    const acZ = 13.40;
    const acY = 2.55;
    box('split_ac_unit', 0.24, 0.32, 1.15, eastWallX - 0.12, acY, acZ, whitePlastic, false, thNode);
    box('ac_louver',     0.02, 0.08, 1.02, eastWallX - 0.24, acY - 0.08, acZ, blackMat, false, thNode);
    cyl('ac_pipe_down',  0.03, 0.03, acY - 0.20, eastWallX - 0.04, (acY - 0.20) / 2, acZ - 0.65, blackMat, false, thNode);

    // Tall Dark Mahogany Thesis Bookcases along East Wall (X = 8.60, facing West -X)
    const caseH = 2.20;
    const caseD = 0.36;
    const numEastBays = 3;
    const eastBayLen = (eastWallLen - 0.60) / numEastBays;
    const shelfYs = [0.46, 0.90, 1.34, 1.78];

    for (let b = 0; b < numEastBays; b++) {
      const bz = eastZStart + 0.30 + b * eastBayLen + eastBayLen / 2;
      const cx = eastWallX - caseD / 2;
      box(`th_ebay_back_${b}`, 0.02, caseH, eastBayLen - 0.02, eastWallX - 0.01, caseH / 2, bz, woodDark, false, thNode);
      box(`th_ebay_top_${b}`,  caseD, 0.04, eastBayLen, cx, caseH - 0.02, bz, woodMahogany, false, thNode);
      box(`th_ebay_l_${b}`,    caseD, caseH, 0.04, cx, caseH / 2, bz - eastBayLen / 2 + 0.02, woodDark, true, thNode);
      box(`th_ebay_r_${b}`,    caseD, caseH, 0.04, cx, caseH / 2, bz + eastBayLen / 2 - 0.02, woodDark, true, thNode);

      shelfYs.forEach((sy, sIdx) => {
        box(`th_esh_${b}_${sIdx}`, caseD - 0.02, 0.025, eastBayLen - 0.04, cx, sy, bz, woodDark, false, thNode);
        const numBooks = 18;
        const bThick = (eastBayLen - 0.12) / numBooks;
        for (let k = 0; k < numBooks; k++) {
          const kz = bz - (eastBayLen - 0.12) / 2 + k * bThick + bThick / 2;
          const bkH = 0.32 + (k % 3) * 0.01;
          box(`th_ebk_${b}_${sIdx}_${k}`, caseD - 0.06, bkH, bThick * 0.90, cx, sy + bkH / 2 + 0.012, kz, thesisMaroon, false, thNode);
          box(`th_egld_${b}_${sIdx}_${k}`, 0.003, 0.012, bThick * 0.85, cx - (caseD - 0.06) / 2 - 0.002, sy + bkH * 0.80, kz, goldFoil, false, thNode);
        }
      });
    }

    // D. South Back Wall (Z = 7.60, X: 0.90 -> 8.60) with Thesis Bookcases (Photo 1 & Photo 2 Background)
    const southWallZ = 7.60;
    const southStartX = 0.90;
    const southEndX   = 8.60;
    const southWallW  = southEndX - southStartX;
    const southWallMidX = (southStartX + southEndX) / 2;

    box('thesis_south_wall', southWallW, CH, 0.15, southWallMidX, CH / 2, southWallZ - 0.075, whitePlaster, true, thNode);
    box('thesis_south_cornice', southWallW, 0.10, 0.08, southWallMidX, CH - 0.05, southWallZ + 0.02, woodTrim, false, thNode);

    // Thesis Bookcase Bays on South Wall (X: 4.60 -> 8.40, visible in background of Photo 1 left & Photo 2 center!)
    const numSouthBays = 2;
    const sBayW = 1.80;
    for (let b = 0; b < numSouthBays; b++) {
      const bx = 4.80 + b * sBayW + sBayW / 2;
      const cz = southWallZ + caseD / 2;
      box(`th_sbay_back_${b}`, sBayW - 0.02, caseH, 0.02, bx, caseH / 2, southWallZ + 0.01, woodDark, false, thNode);
      box(`th_sbay_top_${b}`,  sBayW, 0.04, caseD, bx, caseH - 0.02, cz, woodMahogany, false, thNode);
      box(`th_sbay_l_${b}`,    0.04, caseH, caseD, bx - sBayW / 2 + 0.02, caseH / 2, cz, woodDark, true, thNode);
      box(`th_sbay_r_${b}`,    0.04, caseH, caseD, bx + sBayW / 2 - 0.02, caseH / 2, cz, woodDark, true, thNode);

      shelfYs.forEach((sy, sIdx) => {
        box(`th_ssh_${b}_${sIdx}`, sBayW - 0.04, 0.025, caseD - 0.02, bx, sy, cz, woodDark, false, thNode);
        const numBooks = 18;
        const bThick = (sBayW - 0.12) / numBooks;
        for (let k = 0; k < numBooks; k++) {
          const kx = bx - (sBayW - 0.12) / 2 + k * bThick + bThick / 2;
          const bkH = 0.32 + (k % 3) * 0.01;
          box(`th_sbk_${b}_${sIdx}_${k}`, bThick * 0.90, bkH, caseD - 0.06, kx, sy + bkH / 2 + 0.012, cz, thesisMaroon, false, thNode);
          box(`th_sgld_${b}_${sIdx}_${k}`, bThick * 0.85, 0.012, 0.003, kx, sy + bkH * 0.80, cz + (caseD - 0.06) / 2 + 0.002, goldFoil, false, thNode);
        }
      });
    }
  };
  buildThesesSection();

  // ─── 9. Ceiling Fluorescent Troffers & Ambient Lighting (Photo 1 & Photo 2) ─
  const buildCeilingLighting = () => {
    const troffers = [
      { x: 2.15, z: 15.60 }, // Foreground overhead troffer (Photo 1 top-right)
      { x: 3.45, z: 13.80 }, // Left shelf overhead troffer (Photo 1 top-left)
      { x: 2.15, z: 12.60 }, // Right-center aisle troffer (Photo 1 above GENERAL REFERENCES sign)
      { x: 2.52, z: 10.40 }, // Rear aisle troffer
      { x: 4.55, z: 14.20 }, // Study table overhead troffer (Photo 2 top-right)
      { x: 6.80, z: 13.80 }, // Theses counter overhead troffer (Photo 2 top-left)
      { x: 5.80, z: 11.20 }, // Theses rear troffer (Photo 2 center)
    ];

    troffers.forEach((tc, tIdx) => {
      box(`troffer_bz_${tIdx}`, 0.44, 0.02, 1.24, tc.x, CH - 0.01, tc.z, woodTrim);
      box(`troffer_df_${tIdx}`, 0.36, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });

    const refAisleLight = new BABYLON.PointLight('pt_ref_aisle', new BABYLON.Vector3(aisleX, 2.75, 13.20), scene);
    refAisleLight.intensity = 0.60;
    refAisleLight.range = 14.0;
    refAisleLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);

    const thesesPtLight = new BABYLON.PointLight('pt_theses_study', new BABYLON.Vector3(5.20, 2.75, 13.20), scene);
    thesesPtLight.intensity = 0.55;
    thesesPtLight.range = 12.0;
    thesesPtLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);
  };
  buildCeilingLighting();

  return root;
}
