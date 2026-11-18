/**
 * eastRooms.js — Two glass-walled rooms east of the EW corridor door.
 * South wall connects to the EW glass panel (z=10.65).
 * West wall connects to X=-5.33 (flush behind the corridor lounge sofa).
 * East wall at x=0.47 (east end of EW glass wall).
 * North wall at z=15.65 with a centred door opening per sub-room.
 */

import { CH, X_W_MID, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';
import { C, mkMat, buildGlassPanel, vWall, hWall } from '../layout/walls.js';

const X_W   = -5.33;                             // West wall flush behind corridor lounge sofa (expansive 6.00m corridor)
const X_E   = X_W_MID + 11.8;                    //  0.47 east end of EW wall
const Z_S   = Z_PART_S + INTERNET_ROOM_DEPTH;    // 10.65 south (aligned with Internet Room wall)
const Z_N   = 15.65;                              // north wall
const X_DIV = (X_W + X_E) / 2;                   // -2.43 centre divider
const DOOR_W = 1.0;
const DOOR_H = 2.2;

export function buildEastRooms(scene, parent) {
  const divMat  = mkMat(scene, new BABYLON.Color3(0.96, 0.96, 0.94), 'er_div');
  const woodTrimMat = mkMat(scene, new BABYLON.Color3(0.38, 0.18, 0.09), 'er_wood_trim');
  woodTrimMat.specularColor = new BABYLON.Color3(0.20, 0.12, 0.08);
  woodTrimMat.specularPower = 32;

  // ── West Wall (Behind the Lounge Sofa, X = -5.33, Z: 10.65 -> 15.65) ────────
  const Z_CORR_N  = Z_N; // Exactly 15.65m (authentic corridor opening into lobby)
  const wainscotH = 0.90;
  const windowH   = 1.30;
  const upperH    = CH - (wainscotH + windowH);
  const wLen      = Z_CORR_N - Z_S; // 5.00m
  const wMidZ     = (Z_S + Z_CORR_N) / 2; // 13.15m
  const cFaceX    = X_W - 0.05; // -5.38 (corridor face of wall)

  const winZStart = 12.05;
  const winZEnd   = Z_CORR_N; // 15.65m
  const winSpan   = winZEnd - winZStart; // 3.60m (4 bays of 0.90m)
  const winMidZ   = (winZStart + winZEnd) / 2; // 13.85m

  // Lower solid wainscot (full length Z = 10.65 -> 15.65)
  const lowWall = BABYLON.MeshBuilder.CreateBox('er_w_lower', { width: 0.10, height: wainscotH, depth: wLen }, scene);
  lowWall.parent = parent;
  lowWall.position = new BABYLON.Vector3(X_W, wainscotH / 2, wMidZ);
  lowWall.material = divMat;
  lowWall.checkCollisions = true;

  // Solid middle wall south of window (Z = 10.65 -> 12.05)
  const rearSolidLen = winZStart - Z_S; // 1.40m
  const rearSolidWall = BABYLON.MeshBuilder.CreateBox('er_w_mid_rear', { width: 0.10, height: windowH, depth: rearSolidLen }, scene);
  rearSolidWall.parent = parent;
  rearSolidWall.position = new BABYLON.Vector3(X_W, wainscotH + windowH / 2, (Z_S + winZStart) / 2);
  rearSolidWall.material = divMat;
  rearSolidWall.checkCollisions = true;

  // Dark wood baseboard (protruding into corridor)
  const baseboard = BABYLON.MeshBuilder.CreateBox('er_w_baseboard', { width: 0.08, height: 0.10, depth: wLen }, scene);
  baseboard.parent = parent;
  baseboard.position = new BABYLON.Vector3(cFaceX - 0.03, 0.05, wMidZ);
  baseboard.material = woodTrimMat;

  // Wood window sill / chair rail (protruding into corridor along full length)
  const sill = BABYLON.MeshBuilder.CreateBox('er_w_sill', { width: 0.09, height: 0.05, depth: wLen }, scene);
  sill.parent = parent;
  sill.position = new BABYLON.Vector3(cFaceX - 0.035, wainscotH, wMidZ);
  sill.material = woodTrimMat;

  // Middle 4-bay window with authentic dark-tinted reflective glass (Z = 12.05 -> 15.65)
  const windowGlassMat = new BABYLON.StandardMaterial('mat_er_w_glass', scene);
  windowGlassMat.diffuseColor    = new BABYLON.Color3(0.08, 0.10, 0.12);
  windowGlassMat.specularColor   = new BABYLON.Color3(0.88, 0.90, 0.94);
  windowGlassMat.specularPower   = 64;
  windowGlassMat.alpha           = 0.84;
  windowGlassMat.backFaceCulling = false;

  const winGlass = BABYLON.MeshBuilder.CreateBox('er_w_glass_pane',
    { width: 0.02, height: windowH, depth: winSpan }, scene);
  winGlass.parent = parent;
  winGlass.position = new BABYLON.Vector3(X_W, wainscotH + windowH / 2, winMidZ);
  winGlass.material = windowGlassMat;

  // Window top header rail
  const winTopRail = BABYLON.MeshBuilder.CreateBox('er_w_win_top',
    { width: 0.09, height: 0.055, depth: winSpan + 0.06 }, scene);
  winTopRail.parent = parent;
  winTopRail.position = new BABYLON.Vector3(cFaceX - 0.035, wainscotH + windowH, winMidZ);
  winTopRail.material = woodTrimMat;

  // 5 Rectangular vertical dark mahogany mullions dividing window into 4 bays of 0.90m
  const mullionSpacing = 0.90;
  for (let mz = winZStart; mz <= winZEnd + 0.01; mz += mullionSpacing) {
    const mul = BABYLON.MeshBuilder.CreateBox(`er_w_mul_${Math.round(mz * 10)}`,
      { width: 0.08, height: windowH + 0.04, depth: 0.09 }, scene);
    mul.parent = parent;
    mul.position = new BABYLON.Vector3(cFaceX - 0.03, wainscotH + windowH / 2, mz);
    mul.material = woodTrimMat;
  }

  // Upper solid wall (Y = 2.20m to CH, full length Z = 10.65 -> 15.65)
  const upWall = BABYLON.MeshBuilder.CreateBox('er_w_upper', { width: 0.10, height: upperH, depth: wLen }, scene);
  upWall.parent = parent;
  upWall.position = new BABYLON.Vector3(X_W, wainscotH + windowH + upperH / 2, wMidZ);
  upWall.material = divMat;
  upWall.checkCollisions = true;

  // Framed Award / Certificate on upper wall
  const certFrame = BABYLON.MeshBuilder.CreateBox('er_w_cert_frame', { width: 0.03, height: 0.65, depth: 0.50 }, scene);
  certFrame.parent = parent;
  certFrame.position = new BABYLON.Vector3(X_W - 0.06, 2.62, 13.85);
  certFrame.material = woodTrimMat;

  const dtCert = new BABYLON.DynamicTexture('dt_cert_doc', { width: 512, height: 640 }, scene, false);
  const cCtx = dtCert.getContext();
  cCtx.fillStyle = '#faf8f2';
  cCtx.fillRect(0, 0, 512, 640);
  cCtx.strokeStyle = '#c5a03e';
  cCtx.lineWidth = 8;
  cCtx.strokeRect(16, 16, 480, 608);
  cCtx.lineWidth = 2;
  cCtx.strokeRect(28, 28, 456, 584);
  cCtx.fillStyle = '#101014';
  cCtx.font = 'bold 24px Georgia, serif';
  cCtx.textAlign = 'center';
  cCtx.fillText('UNIVERSITY OF BATANGAS', 256, 90);
  cCtx.font = 'italic 18px Georgia, serif';
  cCtx.fillText('Learning Resource Center', 256, 120);
  cCtx.fillStyle = '#8a1828';
  cCtx.font = 'bold 30px Georgia, serif';
  cCtx.fillText('CERTIFICATE OF ACCREDITATION', 256, 190);
  cCtx.fillStyle = '#333338';
  cCtx.font = '16px Georgia, serif';
  cCtx.fillText('PAASCU Level IV Re-Accredited Status', 256, 260);
  cCtx.fillText('Granted in recognition of academic excellence', 256, 300);
  cCtx.fillText('and exceptional learning facilities.', 256, 330);
  cCtx.fillStyle = '#d4af37';
  cCtx.beginPath();
  cCtx.arc(256, 450, 44, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.fillStyle = '#8a1828';
  cCtx.font = 'bold 15px sans-serif';
  cCtx.fillText('UB SEAL', 256, 455);
  dtCert.update();

  const certMat = new BABYLON.StandardMaterial('mat_cert_unlit', scene);
  certMat.diffuseTexture = dtCert;
  certMat.emissiveTexture = dtCert;
  certMat.emissiveColor = new BABYLON.Color3(1, 1, 1);
  certMat.disableLighting = true;
  certMat.backFaceCulling = false;

  const certFace = BABYLON.MeshBuilder.CreatePlane('er_w_cert_face', { width: 0.44, height: 0.59 }, scene);
  certFace.parent = parent;
  certFace.position = new BABYLON.Vector3(X_W - 0.08, 2.62, 15.10);
  certFace.rotation.y = Math.PI / 2;
  certFace.material = certMat;

  // Dark wood crown molding along the ceiling (protruding into corridor)
  const crown = BABYLON.MeshBuilder.CreateBox('er_w_crown', { width: 0.10, height: 0.12, depth: wLen }, scene);
  crown.parent = parent;
  crown.position = new BABYLON.Vector3(cFaceX - 0.04, CH - 0.06, wMidZ);
  crown.material = woodTrimMat;

  // Secondary decorative wood trim band ~30cm below ceiling
  const cBand = BABYLON.MeshBuilder.CreateBox('er_w_band_trim', { width: 0.06, height: 0.04, depth: wLen }, scene);
  cBand.parent = parent;
  cBand.position = new BABYLON.Vector3(cFaceX - 0.02, CH - 0.35, wMidZ);
  cBand.material = woodTrimMat;

  // Interior Computer Desks inside East Room
  const mkOfficeDesk = (name, dx, dz) => {
    const dDesk = BABYLON.MeshBuilder.CreateBox(name + '_desk', { width: 1.20, height: 0.74, depth: 0.70 }, scene);
    dDesk.parent = parent;
    dDesk.position = new BABYLON.Vector3(dx, 0.37, dz);
    dDesk.material = woodTrimMat;

    const dMon = BABYLON.MeshBuilder.CreateBox(name + '_mon', { width: 0.50, height: 0.35, depth: 0.04 }, scene);
    dMon.parent = parent;
    dMon.position = new BABYLON.Vector3(dx, 0.95, dz);
    dMon.material = mkMat(scene, new BABYLON.Color3(0.12, 0.12, 0.14), name + '_mon_mat');

    const dChair = BABYLON.MeshBuilder.CreateBox(name + '_chair', { width: 0.45, height: 0.85, depth: 0.45 }, scene);
    dChair.parent = parent;
    dChair.position = new BABYLON.Vector3(dx + 0.50, 0.425, dz);
    dChair.material = mkMat(scene, new BABYLON.Color3(0.15, 0.15, 0.18), name + '_chair_mat');
  };
  mkOfficeDesk('er_desk_1', X_W + 1.40, 12.00);
  mkOfficeDesk('er_desk_2', X_W + 1.40, 14.00);

  // ── South Wall (Separating East Rooms from Internet Room at Z=10.65) ────────
  hWall(scene, parent, 'er_south_wall', X_W, X_E, Z_S, divMat);

  // ── East Wall (at x=0.47) ──────────────────────────────────────────────────
  buildGlassPanel(scene, parent, 'er_e', X_E, Z_S, X_E, Z_N);

  // ── Centre Divider (Solid wall north-south at X_DIV = -2.43) ───────────────
  vWall(scene, parent, 'er_div', X_DIV, Z_S, Z_N, divMat);

  // ── North Wall (Z = 15.65, X = -5.33 -> 0.47): Glazed Wood Partition & "DISCUSSION ROOM 2" Door ──
  // Matches the far-right glazed partition wall & wooden glass-panel door in media_1794980106290_21286063.png!
  const nSpan   = X_E - X_W; // 5.80 m
  const nMidX   = (X_W + X_E) / 2; // -2.43 m
  const nSillH  = 0.34;
  const nTransY = 2.40;
  const nGlassH = nTransY - nSillH;
  const nLintH  = CH - nTransY;

  const woodDoorMat = mkMat(scene, new BABYLON.Color3(0.50, 0.27, 0.13), 'er_wood_door');
  woodDoorMat.specularColor = new BABYLON.Color3(0.22, 0.14, 0.08);
  woodDoorMat.specularPower = 28;

  const glassPartMat = new BABYLON.StandardMaterial('mat_er_n_glass', scene);
  glassPartMat.diffuseColor    = new BABYLON.Color3(0.90, 0.94, 0.97);
  glassPartMat.specularColor   = new BABYLON.Color3(0.90, 0.92, 0.95);
  glassPartMat.alpha           = 0.26;
  glassPartMat.backFaceCulling = false;

  const mkNBox = (name, w, h, d, cx, cy, cz, m, coll = false) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  // Continuous upper transom rail, transom glass & ceiling rail across Z = 15.65
  mkNBox('er_n_trans_bar', nSpan, 0.08, 0.10, nMidX, nTransY, Z_N, woodTrimMat, false);
  mkNBox('er_n_trans_gls', nSpan, nLintH - 0.08, 0.04, nMidX, nTransY + (nLintH - 0.08) / 2, Z_N, glassPartMat, false);
  mkNBox('er_n_top_rail',  nSpan, 0.08, 0.10, nMidX, CH - 0.04, Z_N, woodTrimMat, false);

  // Doorway positioned at X = -4.25 -> -3.25 (matching media_1794980106290_21286063.png right side!)
  const drX1 = -4.25;
  const drX2 = -3.25;
  const drMidX = (drX1 + drX2) / 2; // -3.75

  // Left glass segment (X = -5.33 -> -4.25) & Right glass segment (X = -3.25 -> 0.47)
  const segL = drX1 - X_W; // 1.08 m
  const segR = X_E - drX2; // 3.72 m
  mkNBox('er_n_sill_l',  segL, nSillH, 0.10, X_W + segL / 2, nSillH / 2, Z_N, woodTrimMat, true);
  mkNBox('er_n_glass_l', segL, nGlassH, 0.05, X_W + segL / 2, nSillH + nGlassH / 2, Z_N, glassPartMat, true);
  mkNBox('er_n_sill_r',  segR, nSillH, 0.10, drX2 + segR / 2, nSillH / 2, Z_N, woodTrimMat, true);
  mkNBox('er_n_glass_r', segR, nGlassH, 0.05, drX2 + segR / 2, nSillH + nGlassH / 2, Z_N, glassPartMat, true);

  // Vertical dark-brown wooden mullions along Z = 15.65
  for (const mx of [X_W + 0.05, drX1, drX2, -2.00, -0.75, X_E - 0.05]) {
    mkNBox(`er_n_mull_${mx.toFixed(2)}`, 0.09, CH, 0.10, mx, CH / 2, Z_N, woodTrimMat, true);
  }

  // Warm-brown wooden stile-and-rail glass-panel door at X = -3.75 (non-colliding so players can enter)
  const dH = nTransY - 0.04;
  mkNBox('er_dr2_stile_w', 0.14, dH, 0.05, drX1 + 0.07, dH / 2, Z_N, woodDoorMat, false);
  mkNBox('er_dr2_stile_e', 0.14, dH, 0.05, drX2 - 0.07, dH / 2, Z_N, woodDoorMat, false);
  mkNBox('er_dr2_rail_b',  0.72, 0.40, 0.05, drMidX, 0.20, Z_N, woodDoorMat, false);
  mkNBox('er_dr2_rail_t',  0.72, 0.20, 0.05, drMidX, dH - 0.10, Z_N, woodDoorMat, false);
  mkNBox('er_dr2_glass',   0.72, dH - 0.60, 0.02, drMidX, 0.40 + (dH - 0.60) / 2, Z_N, glassPartMat, false);

  // Red & White "DISCUSSION ROOM 2" sign on upper door glass (media_1794980106290_21286063.png right!)
  const dtDr2 = new BABYLON.DynamicTexture('dt_er_dr2_sign', { width: 256, height: 160 }, scene, false);
  const d2Ctx = dtDr2.getContext();
  d2Ctx.fillStyle = '#ffffff';
  d2Ctx.fillRect(0, 0, 256, 160);
  d2Ctx.fillStyle = '#d9534f';
  d2Ctx.fillRect(8, 8, 240, 144);
  d2Ctx.fillStyle = '#ffffff';
  d2Ctx.textAlign = 'center';
  d2Ctx.font = 'bold 28px Arial, sans-serif';
  d2Ctx.fillText('DISCUSSION', 128, 52);
  d2Ctx.fillText('ROOM 2', 128, 96);
  dtDr2.update();
  const dr2SignMat = new BABYLON.StandardMaterial('mat_er_dr2_sign', scene);
  dr2SignMat.diffuseTexture  = dtDr2;
  dr2SignMat.emissiveTexture = dtDr2;
  dr2SignMat.emissiveColor   = new BABYLON.Color3(1, 1, 1);
  dr2SignMat.disableLighting = true;
  dr2SignMat.backFaceCulling = false;
  const dr2Plane = BABYLON.MeshBuilder.CreatePlane('er_dr2_sign_plane', { width: 0.28, height: 0.17 }, scene);
  dr2Plane.parent = parent;
  dr2Plane.position = new BABYLON.Vector3(drMidX, 1.72, Z_N + 0.03);
  dr2Plane.rotation.y = Math.PI;
  dr2Plane.material = dr2SignMat;
}
