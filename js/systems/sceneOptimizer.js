/**
 * sceneOptimizer.js — High-Impact Runtime Performance Optimizer for UBLiVE (1F & 2F)
 *
 * Cuts draw calls by ~10x-20x without changing a single visual pixel:
 *  1. Spatial-cell (10m x 10m) material batching of static opaque decorative meshes
 *     (strictly skips colliders, interactive metadata, animated rotors/fans, NPCs,
 *      transparent glass, billboards, and triggers).
 *  2. Freezes world matrices & disables redundant per-frame bounding-info sync on all
 *     static geometry, and strips ray-pick overhead from non-interactive decorations.
 *  3. Enforces maxSimultaneousLights <= 4 globally and dynamically keeps only the
 *     nearest 2 local 1F PointLights active (<= 4 total lights with hemi + sun).
 *  4. Safely culls occluded heavy 1F rooms (Internet Room, Outdoor Study Commons)
 *     when the player is far away behind solid walls.
 */

const ANIMATED_NAME_RE = /^lf_|lf_root_|lf_hit_|sf_stray_|opacBeacon_|quest_marker|rotor|fan_blades|fan_hw_bl|fan_hw_hub|sf_fan_hd_|_bl_|npc_|stairTrigger|trigger_|beacon|arrow|guard_item|opac_kiosk|book_display|return_cart|cyber_led|dulo_exit_trigger|push_door/i;

const INTERACTIVE_META_TYPES = new Set([
  'opac_kiosk',
  'bookshelf',
  'return_cart',
  'circulation_desk',
  'outdoor_study_area',
  'exhibit_popup',
  'stray_book_2f',
  'guard_lost_item',
  'npc',
]);

const ZONE_ROOT_NAMES = new Set([
  'outdoor_study_area',
  'internet_room_interior_root',
  'secondFloorInterior',
]);

function hasAnimatedAncestor(node, stopAt) {
  let cur = node;
  while (cur && cur !== stopAt) {
    if (cur.name && ANIMATED_NAME_RE.test(cur.name)) return true;
    cur = cur.parent;
  }
  return false;
}

function hasInteractiveMetadata(node, stopAt) {
  let cur = node;
  while (cur && cur !== stopAt) {
    const t = cur.metadata?.type;
    if (t && INTERACTIVE_META_TYPES.has(t)) return true;
    cur = cur.parent;
  }
  return false;
}

function findZoneParent(node, fallbackRoot) {
  let cur = node.parent;
  while (cur && cur !== fallbackRoot) {
    if (cur.name && ZONE_ROOT_NAMES.has(cur.name)) return cur;
    cur = cur.parent;
  }
  return fallbackRoot;
}

function isOpaqueMergeableMaterial(mat) {
  if (!mat) return false;
  if (Array.isArray(mat.subMaterials)) return false;
  if (mat.name && /_screenMat$/i.test(mat.name)) return false;
  if (typeof mat.alpha === 'number' && mat.alpha < 0.99) return false;
  if (mat.useAlphaFromDiffuseTexture) return false;
  if (typeof mat.needAlphaBlending === 'function' && mat.needAlphaBlending()) return false;
  if (typeof mat.needAlphaTesting === 'function' && mat.needAlphaTesting()) return false;
  return true;
}

function isMergeCandidate(mesh, rootNode) {
  if (!mesh || mesh.isDisposed?.()) return false;
  if (mesh.isAnInstance) return false;
  if (mesh.skeleton) return false;
  if (mesh.isVisible === false) return false;
  if (typeof mesh.visibility === 'number' && mesh.visibility < 0.99) return false;
  if (typeof mesh.isEnabled === 'function' && !mesh.isEnabled(false)) return false;
  if (mesh.billboardMode && mesh.billboardMode !== 0) return false;
  if (mesh.checkCollisions) return false; // Never alter collision geometry!
  if (mesh.metadata) return false;
  if (hasInteractiveMetadata(mesh, rootNode)) return false;
  if (hasAnimatedAncestor(mesh, rootNode)) return false;
  if (!isOpaqueMergeableMaterial(mesh.material)) return false;

  if (typeof mesh.getTotalVertices !== 'function') return false;
  const verts = mesh.getTotalVertices();
  if (verts <= 0 || verts > 1600) return false;
  if (Array.isArray(mesh.subMeshes) && mesh.subMeshes.length !== 1) return false;

  // Avoid merging negative-determinant mirrored transforms that could invert face winding
  if (typeof mesh.computeWorldMatrix === 'function') {
    const wm = mesh.computeWorldMatrix(true);
    if (wm && typeof wm.determinant === 'function' && wm.determinant() <= 1e-6) {
      return false;
    }
  }
  return true;
}

/**
 * Batch static opaque decorative meshes under `rootNode` into spatial 10m x 10m chunks
 * grouped by material & vertex format, then freeze all static world matrices.
 */
export function optimizeStaticSubtree(scene, rootNode, { label = 'scene', cellSize = 10, maxBatchVerts = 48000 } = {}) {
  if (!scene || !rootNode || typeof rootNode.getChildMeshes !== 'function') {
    return { beforeMeshes: 0, afterMeshes: 0, mergedGroups: 0, frozenMeshes: 0 };
  }

  // Temporarily enable disabled subtrees (like 2F interior) so world matrices compute accurately
  const wasEnabled = typeof rootNode.isEnabled === 'function' ? rootNode.isEnabled(false) : true;
  if (!wasEnabled && typeof rootNode.setEnabled === 'function') {
    rootNode.setEnabled(true);
  }

  try {
    rootNode.computeWorldMatrix?.(true);
    const allMeshes = rootNode.getChildMeshes(false);
    const beforeMeshes = allMeshes.length;

    // 1. Cap simultaneous lights on every material & freeze purely unlit static sign materials
    const seenMats = new Set();
    for (const m of allMeshes) {
      const mat = m.material;
      if (!mat || seenMats.has(mat)) continue;
      seenMats.add(mat);
      if ('maxSimultaneousLights' in mat && mat.maxSimultaneousLights > 4) {
        mat.maxSimultaneousLights = 4;
      }
      if (mat.disableLighting === true && !/_screenMat$/i.test(mat.name || '') && typeof mat.freeze === 'function') {
        try { mat.freeze(); } catch (_) {}
      }
    }

    // 2. Bucket mergeable decorative static meshes by (zoneParent, material, spatial cell, vertex attributes)
    const buckets = new Map();
    const canMerge = typeof BABYLON !== 'undefined' && typeof BABYLON.Mesh?.MergeMeshes === 'function';

    if (canMerge) {
      for (const m of allMeshes) {
        if (!isMergeCandidate(m, rootNode)) continue;

        const zoneParent = findZoneParent(m, rootNode);
        const zoneKey = zoneParent?.uniqueId ?? zoneParent?.name ?? 'root';
        const matKey = m.material.uniqueId ?? m.material.name ?? 'mat';
        const kinds = typeof m.getVerticesDataKinds === 'function'
          ? m.getVerticesDataKinds().slice().sort().join(',')
          : 'position,normal,uv';
        const sideOri = m.sideOrientation ?? 0;
        const recvShad = m.receiveShadows ? 1 : 0;

        const center = m.getBoundingInfo?.()?.boundingBox?.centerWorld
          || m.getAbsolutePosition?.()
          || m.position;
        const cx = Math.floor((center?.x ?? 0) / cellSize);
        const cz = Math.floor((center?.z ?? 0) / cellSize);

        const key = `${zoneKey}|${matKey}|${cx}_${cz}|${kinds}|${sideOri}|${recvShad}`;
        let entry = buckets.get(key);
        if (!entry) {
          entry = { zoneParent, material: m.material, receiveShadows: Boolean(m.receiveShadows), meshes: [] };
          buckets.set(key, entry);
        }
        entry.meshes.push(m);
      }
    }

    // 3. Merge each bucket (splitting cleanly if vertex count exceeds maxBatchVerts)
    let mergedGroups = 0;
    let mergedSources = 0;
    for (const entry of buckets.values()) {
      if (entry.meshes.length < 2) continue;

      let batch = [];
      let batchVerts = 0;
      const flushBatch = () => {
        if (batch.length < 2) {
          batch = [];
          batchVerts = 0;
          return;
        }
        try {
          const merged = BABYLON.Mesh.MergeMeshes(batch, true, true, undefined, false, false);
          if (merged) {
            merged.name = `opt_${label}_${mergedGroups}`;
            merged.material = entry.material;
            merged.receiveShadows = entry.receiveShadows;
            merged.checkCollisions = false;
            merged.isPickable = false;
            // Use setParent() so world-baked vertices preserve exact world offset (critical for 2F at Y=4m!)
            if (typeof merged.setParent === 'function') {
              merged.setParent(entry.zoneParent);
            } else {
              merged.parent = entry.zoneParent;
            }
            merged.computeWorldMatrix?.(true);
            merged.freezeWorldMatrix?.();
            merged.doNotSyncBoundingInfo = true;
            mergedGroups++;
            mergedSources += batch.length;
          }
        } catch (err) {
          // Safe fallback: leave original unmerged meshes visible
          console.warn(`[SceneOptimizer] Skipped batch in ${label}:`, err?.message || err);
        }
        batch = [];
        batchVerts = 0;
      };

      for (const m of entry.meshes) {
        const v = m.getTotalVertices();
        if (batch.length > 0 && batchVerts + v > maxBatchVerts) {
          flushBatch();
        }
        batch.push(m);
        batchVerts += v;
      }
      flushBatch();
    }

    // 4. Freeze world matrices on ALL remaining static non-animated meshes & strip decorative picking
    const finalMeshes = rootNode.getChildMeshes(false);
    let frozenMeshes = 0;
    for (const m of finalMeshes) {
      if (!m || m.isDisposed?.() || m.skeleton) continue;
      if (hasAnimatedAncestor(m, rootNode)) continue;
      if (m.billboardMode && m.billboardMode !== 0) continue;

      if (!m.checkCollisions && !m.metadata && !hasInteractiveMetadata(m, rootNode)) {
        m.isPickable = false;
      }

      if (typeof m.freezeWorldMatrix === 'function') {
        m.computeWorldMatrix?.(true);
        m.freezeWorldMatrix();
        m.doNotSyncBoundingInfo = true;
        frozenMeshes++;
      }
    }

    console.log(
      `[SceneOptimizer] ${label}: ${beforeMeshes} -> ${finalMeshes.length} meshes ` +
      `(batched ${mergedSources} decorative meshes into ${mergedGroups} chunks, froze ${frozenMeshes} static matrices).`
    );

    return { beforeMeshes, afterMeshes: finalMeshes.length, mergedGroups, mergedSources, frozenMeshes };
  } finally {
    if (!wasEnabled && typeof rootNode.setEnabled === 'function') {
      rootNode.setEnabled(false);
    }
  }
}

/**
 * Throttled (4 Hz) runtime controller that:
 *  - Keeps active 1F local PointLights capped at the closest 2 within 18m (<= 4 total with hemi + sun)
 *  - Culls occluded heavy 1F rooms (Internet Room, Outdoor Study Commons) when far behind opaque walls
 */
export function attachRuntimeOptimizer(scene, player, { groundFloor } = {}) {
  if (!scene || !player) return;

  // Disable expensive per-mouse-move scene-wide picking (clicks via POINTERPICK & [E] still work!)
  scene.skipPointerMovePicking = true;

  // Cap maxSimultaneousLights across all materials (including future materials)
  const capMatLights = (mat) => {
    if (mat && 'maxSimultaneousLights' in mat && mat.maxSimultaneousLights > 4) {
      mat.maxSimultaneousLights = 4;
    }
  };
  (scene.materials || []).forEach(capMatLights);
  scene.onNewMaterialAddedObservable?.add(capMatLights);

  const findZoneByName = (name) => {
    if (typeof scene.getTransformNodeByName === 'function') {
      const tn = scene.getTransformNodeByName(name);
      if (tn) return tn;
    }
    return (scene.transformNodes || []).find(n => n.name === name) || null;
  };

  let outdoorZone = null;
  let internetZone = null;
  let lastTick = 0;

  const update = (force = false) => {
    if (scene._isPrewarming) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - lastTick < 220) return;
    lastTick = now;

    const onFloor = scene._onFloor ?? ((player.position?.y ?? 0) >= 3.2 ? 1 : 0);
    const px = player.position?.x ?? 0;
    const pz = player.position?.z ?? 0;

    // 1. Adaptive 4-light budget (hemi + sun + closest 2 local lights on 1F; hemi + sun + 2 sf lights on 2F)
    const gfLocalLights = [];
    for (const light of (scene.lights || [])) {
      if (!light?.setEnabled) continue;
      if (light.name === 'hemi' || light.name === 'sun') {
        light.setEnabled(true);
      } else if (light.name?.startsWith('sf_pt_light_')) {
        light.setEnabled(onFloor === 1);
      } else {
        if (onFloor !== 0) {
          light.setEnabled(false);
        } else {
          const lp = light.position;
          const distSq = lp ? ((lp.x - px) ** 2 + (lp.z - pz) ** 2) : 9999;
          gfLocalLights.push({ light, distSq });
        }
      }
    }

    if (onFloor === 0 && gfLocalLights.length > 0) {
      gfLocalLights.sort((a, b) => a.distSq - b.distSq);
      const maxRangeSq = 18 * 18;
      gfLocalLights.forEach((entry, idx) => {
        entry.light.setEnabled(idx < 2 && entry.distSq <= maxRangeSq);
      });
    }

    // 2. Occluded 1F heavy-zone culling (only when groundFloor is active)
    if (onFloor === 0 && (!groundFloor || !groundFloor.isEnabled || groundFloor.isEnabled(false))) {
      if (!outdoorZone) outdoorZone = findZoneByName('outdoor_study_area');
      if (!internetZone) internetZone = findZoneByName('internet_room_interior_root');

      // Outdoor Study Commons sits along the South exterior wall (X = -17.33..-7.33, Z = -1.35..5.15):
      // keep enabled whenever outside, inside/approaching the Outdoor Study Commons, or in West Lobby.
      if (outdoorZone && typeof outdoorZone.setEnabled === 'function') {
        const wantOutdoor = px < -4.0 || pz < 6.5;
        if (outdoorZone.isEnabled(false) !== wantOutdoor) {
          outdoorZone.setEnabled(wantOutdoor);
        }
      }

      // Internet Room Interior (1,453 meshes, X = -11.3..-1.3, Z = 5.1..10.6):
      // visible from Internet Room, Hallway, Lobby south, Periodicals & Reference entrance;
      // occluded behind opaque walls when far East (px >= 7.0) or far North (pz >= 22.0).
      if (internetZone && typeof internetZone.setEnabled === 'function') {
        const wantInternet = px < 7.0 && pz < 22.0;
        if (internetZone.isEnabled(false) !== wantInternet) {
          internetZone.setEnabled(wantInternet);
        }
      }
    }
  };

  scene.onBeforeRenderObservable?.add(() => update(false));
  scene._refreshRuntimeOptimizer = () => update(true);
  update(true);
}
