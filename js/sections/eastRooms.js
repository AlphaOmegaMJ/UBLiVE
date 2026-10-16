/**
 * eastRooms.js — Two glass-walled rooms east of the EW corridor door.
 * South wall connects to the EW glass panel (z=10.65).
 * West wall connects to X=-4.50 (flush behind the corridor lounge sofa).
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

  // ── West Wall (Behind the Lounge Sofa, X = -5.33, Z: 10.65 -> 18.80) ────────
  // Matches authentic hallway photo (media_1792145966376_ae02cc57.png):
  // - Rear section (Z = 10.65 -> 12.60, behind metal racks): solid cream-white wall
  // - Middle window section (Z = 12.60 -> 16.60, above yellow sofa): 4-bay dark mahogany
  //   window with dark-tinted reflective glass (Y = 0.90 -> 2.20m)
  // - Foreground section (Z = 16.60 -> 18.80): solid wall enclosing study area chairs
  const Z_CORR_N  = 18.80; // Extends continuously past viewer to enclose study hall chairs
  const wainscotH = 0.90;
  const windowH   = 1.30;
  const upperH    = CH - (wainscotH + windowH);
  const wLen      = Z_CORR_N - Z_S; // 8.15m
  const wMidZ     = (Z_S + Z_CORR_N) / 2; // 14.725m
  const cFaceX    = X_W - 0.05; // -5.38 (corridor face of wall)

  const winZStart = 12.60;
  const winZEnd   = 16.60;
  const winSpan   = winZEnd - winZStart; // 4.00m (4 bays of 1.00m)
  const winMidZ   = (winZStart + winZEnd) / 2; // 14.60m

  // Lower solid wainscot (full length Z = 10.65 -> 18.80)
  const lowWall = BABYLON.MeshBuilder.CreateBox('er_w_lower', { width: 0.10, height: wainscotH, depth: wLen }, scene);
  lowWall.parent = parent;
  lowWall.position = new BABYLON.Vector3(X_W, wainscotH / 2, wMidZ);
  lowWall.material = divMat;
  lowWall.checkCollisions = true;

  // Solid middle wall south of window (Z = 10.65 -> 12.60, behind grey metal rack & Knowledge rack)
  const rearSolidLen = winZStart - Z_S; // 1.95m
  const rearSolidWall = BABYLON.MeshBuilder.CreateBox('er_w_mid_rear', { width: 0.10, height: windowH, depth: rearSolidLen }, scene);
  rearSolidWall.parent = parent;
  rearSolidWall.position = new BABYLON.Vector3(X_W, wainscotH + windowH / 2, (Z_S + winZStart) / 2);
  rearSolidWall.material = divMat;
  rearSolidWall.checkCollisions = true;

  // Solid middle wall north of window (Z = 16.60 -> 18.80, foreground enclosure)
  const fgSolidLen = Z_CORR_N - winZEnd; // 2.20m
  const fgSolidWall = BABYLON.MeshBuilder.CreateBox('er_w_mid_fg', { width: 0.10, height: windowH, depth: fgSolidLen }, scene);
  fgSolidWall.parent = parent;
  fgSolidWall.position = new BABYLON.Vector3(X_W, wainscotH + windowH / 2, (winZEnd + Z_CORR_N) / 2);
  fgSolidWall.material = divMat;
  fgSolidWall.checkCollisions = true;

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

  // Middle 4-bay window with authentic dark-tinted reflective glass (Z = 12.60 -> 16.60)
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
    { width: 0.09, height: 0.055, depth: winSpan + 0.10 }, scene);
  winTopRail.parent = parent;
  winTopRail.position = new BABYLON.Vector3(cFaceX - 0.035, wainscotH + windowH, winMidZ);
  winTopRail.material = woodTrimMat;

  // 5 Rectangular vertical dark mahogany mullions dividing window into 4 bays of 1.00m
  const mullionSpacing = 1.00;
  for (let mz = winZStart; mz <= winZEnd + 0.01; mz += mullionSpacing) {
    const mul = BABYLON.MeshBuilder.CreateBox(`er_w_mul_${Math.round(mz * 10)}`,
      { width: 0.08, height: windowH + 0.04, depth: 0.09 }, scene);
    mul.parent = parent;
    mul.position = new BABYLON.Vector3(cFaceX - 0.03, wainscotH + windowH / 2, mz);
    mul.material = woodTrimMat;
  }

  // Upper solid wall (Y = 2.20m to CH, full length Z = 10.65 -> 18.80)
  const upWall = BABYLON.MeshBuilder.CreateBox('er_w_upper', { width: 0.10, height: upperH, depth: wLen }, scene);
  upWall.parent = parent;
  upWall.position = new BABYLON.Vector3(X_W, wainscotH + windowH + upperH / 2, wMidZ);
  upWall.material = divMat;
  upWall.checkCollisions = true;

  // Framed Award / Certificate on upper wall (Photo 1 upper left above window)
  const certFrame = BABYLON.MeshBuilder.CreateBox('er_w_cert_frame', { width: 0.03, height: 0.65, depth: 0.50 }, scene);
  certFrame.parent = parent;
  certFrame.position = new BABYLON.Vector3(X_W - 0.06, 2.62, 15.10);
  certFrame.material = woodTrimMat; // Dark mahogany frame

  const dtCert = new BABYLON.DynamicTexture('dt_cert_doc', { width: 512, height: 640 }, scene, false);
  const cCtx = dtCert.getContext();
  cCtx.fillStyle = '#faf8f2';
  cCtx.fillRect(0, 0, 512, 640);
  // Gold double border
  cCtx.strokeStyle = '#c5a03e';
  cCtx.lineWidth = 8;
  cCtx.strokeRect(16, 16, 480, 608);
  cCtx.lineWidth = 2;
  cCtx.strokeRect(28, 28, 456, 584);
  // Header
  cCtx.fillStyle = '#101014';
  cCtx.font = 'bold 24px Georgia, serif';
  cCtx.textAlign = 'center';
  cCtx.fillText('UNIVERSITY OF BATANGAS', 256, 90);
  cCtx.font = 'italic 18px Georgia, serif';
  cCtx.fillText('Learning Resource Center', 256, 120);
  // Certificate Title
  cCtx.fillStyle = '#8a1828';
  cCtx.font = 'bold 30px Georgia, serif';
  cCtx.fillText('CERTIFICATE OF ACCREDITATION', 256, 190);
  // Text lines
  cCtx.fillStyle = '#333338';
  cCtx.font = '16px Georgia, serif';
  cCtx.fillText('PAASCU Level IV Re-Accredited Status', 256, 260);
  cCtx.fillText('Granted in recognition of academic excellence', 256, 300);
  cCtx.fillText('and exceptional learning facilities.', 256, 330);
  // Gold rosette seal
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
  certFace.rotation.y = Math.PI / 2; // FACES WEST INTO CORRIDOR!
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

  // Interior Computer Desks inside East Room (Visible through the glass windows, matching Photo 1)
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

  // ── Centre Divider (Solid wall north-south at X_DIV = -3.515) ───────────────
  vWall(scene, parent, 'er_div', X_DIV, Z_S, Z_N, divMat);

  // ── North Wall: Sub-Room 1 (Inside room only: X: -7.40 -> -3.515) ───────────
  // Solid wall partition with door opening matching blueprint groundfloor.png
  const c1 = (X_W + 0.10 + X_DIV) / 2;
  hWall(scene, parent, 'er_n1_w', X_W + 0.10, c1 - DOOR_W / 2, Z_N, divMat);
  hWall(scene, parent, 'er_n1_e', c1 + DOOR_W / 2, X_DIV, Z_N, divMat);

  // ── North Wall: Sub-Room 2 (East half, X: -2.015 -> 0.47) ──────────────────
  const c2 = (X_DIV + X_E) / 2;
  buildGlassPanel(scene, parent, 'er_n2_w', X_DIV,             Z_N, c2 - DOOR_W / 2, Z_N);
  buildGlassPanel(scene, parent, 'er_n2_e', c2 + DOOR_W / 2,  Z_N, X_E,             Z_N);

  // Glass lintels above the two north door openings
  const lintelH = CH - DOOR_H;
  const glassMat = new BABYLON.StandardMaterial('mat_er_lintel', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.alpha           = 0.15;
  glassMat.backFaceCulling = false;

  const mkLintel = (name, cx, mat) => {
    const l = BABYLON.MeshBuilder.CreateBox(name, {
      width: DOOR_W, height: lintelH, depth: 0.10,
    }, scene);
    l.parent   = parent;
    l.position = new BABYLON.Vector3(cx, DOOR_H + lintelH / 2, Z_N);
    l.material = mat;
    l.checkCollisions = true;
  };
  mkLintel('er_n1_lintel', c1, divMat);
  mkLintel('er_n2_lintel', c2, glassMat);
}
