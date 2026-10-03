/**
 * eastRooms.js — Two glass-walled rooms east of the EW corridor door.
 * South wall connects to the EW glass panel (z=10.65).
 * West wall connects to X=-4.50 (flush behind the corridor lounge sofa).
 * East wall at x=0.47 (east end of EW glass wall).
 * North wall at z=15.65 with a centred door opening per sub-room.
 */

import { CH, X_W_MID, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';
import { C, mkMat, buildGlassPanel, vWall } from '../layout/walls.js';

const X_W   = -4.50;                             // West wall flush behind corridor lounge sofa
const X_E   = X_W_MID + 11.8;                    //  0.47 east end of EW wall
const Z_S   = Z_PART_S + INTERNET_ROOM_DEPTH;    // 10.65 south (aligned with Internet Room wall)
const Z_N   = 15.65;                              // north wall
const X_DIV = (X_W + X_E) / 2;                   // -2.015 centre divider
const DOOR_W = 1.0;
const DOOR_H = 2.2;

export function buildEastRooms(scene, parent) {
  const divMat  = mkMat(scene, C.wall, 'er_div');
  const woodTrimMat = mkMat(scene, [0.30, 0.13, 0.06], 'er_wood_trim');

  // ── West Wall (Behind the Lounge Sofa, X = -4.50, Z: 10.65 -> 15.65) ────────
  // Matches Photo 1: lower solid wainscoting (Y=0->0.9m), middle glass window panels
  // with dark wood frames (Y=0.9->2.2m), and upper solid wall (Y=2.2->CH) with crown molding.
  const wainscotH = 0.90;
  const windowH   = 1.30;
  const upperH    = CH - (wainscotH + windowH);
  const wLen      = Z_N - Z_S;
  const wMidZ     = (Z_S + Z_N) / 2;

  // Lower solid wainscot
  const lowWall = BABYLON.MeshBuilder.CreateBox('er_w_lower', { width: 0.10, height: wainscotH, depth: wLen }, scene);
  lowWall.parent = parent;
  lowWall.position = new BABYLON.Vector3(X_W, wainscotH / 2, wMidZ);
  lowWall.material = divMat;
  lowWall.checkCollisions = true;

  // Dark wood baseboard
  const baseboard = BABYLON.MeshBuilder.CreateBox('er_w_baseboard', { width: 0.12, height: 0.10, depth: wLen }, scene);
  baseboard.parent = parent;
  baseboard.position = new BABYLON.Vector3(X_W, 0.05, wMidZ);
  baseboard.material = woodTrimMat;

  // Wood window sill rail
  const sill = BABYLON.MeshBuilder.CreateBox('er_w_sill', { width: 0.14, height: 0.04, depth: wLen }, scene);
  sill.parent = parent;
  sill.position = new BABYLON.Vector3(X_W, wainscotH, wMidZ);
  sill.material = woodTrimMat;

  // Middle glass panel with dark wood mullions
  buildGlassPanel(scene, parent, 'er_w', X_W, Z_S, X_W, Z_N);

  // Upper solid wall (Y = 2.20m to CH)
  const upWall = BABYLON.MeshBuilder.CreateBox('er_w_upper', { width: 0.10, height: upperH, depth: wLen }, scene);
  upWall.parent = parent;
  upWall.position = new BABYLON.Vector3(X_W, wainscotH + windowH + upperH / 2, wMidZ);
  upWall.material = divMat;
  upWall.checkCollisions = true;

  // Dark wood crown molding along the top
  const crown = BABYLON.MeshBuilder.CreateBox('er_w_crown', { width: 0.12, height: 0.12, depth: wLen }, scene);
  crown.parent = parent;
  crown.position = new BABYLON.Vector3(X_W, CH - 0.06, wMidZ);
  crown.material = woodTrimMat;

  // ── East Wall (at x=0.47) ──────────────────────────────────────────────────
  buildGlassPanel(scene, parent, 'er_e', X_E, Z_S, X_E, Z_N);

  // ── Centre Divider (Solid wall north-south at X_DIV = -2.015) ───────────────
  vWall(scene, parent, 'er_div', X_DIV, Z_S, Z_N, divMat);

  // ── North Wall: Sub-Room 1 (West half, X: -4.50 -> -2.015) ─────────────────
  const c1 = (X_W + X_DIV) / 2;
  buildGlassPanel(scene, parent, 'er_n1_w', X_W,              Z_N, c1 - DOOR_W / 2, Z_N);
  buildGlassPanel(scene, parent, 'er_n1_e', c1 + DOOR_W / 2,  Z_N, X_DIV,           Z_N);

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

  const mkLintel = (name, cx) => {
    const l = BABYLON.MeshBuilder.CreateBox(name, {
      width: DOOR_W, height: lintelH, depth: 0.08,
    }, scene);
    l.parent   = parent;
    l.position = new BABYLON.Vector3(cx, DOOR_H + lintelH / 2, Z_N);
    l.material = glassMat;
    l.checkCollisions = true;
  };
  mkLintel('er_n1_lintel', c1);
  mkLintel('er_n2_lintel', c2);
}
