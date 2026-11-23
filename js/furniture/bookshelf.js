/**
 * bookshelf.js — Places interactive bookshelves with shelf ID and catalog bindings.
 */

const BOOKSHELF_MODEL = 'metal_bookshelf.glb';

export const SHELF_INFO = {
  'shelf_1_4':  { id: 'shelf_1_4',  label: 'Shelf A-1', category: '000 Computer Science & Information', dewey: '000–099' },
  'shelf_1_8':  { id: 'shelf_1_8',  label: 'Shelf A-2', category: '100 Philosophy, Ethics & Logic', dewey: '100–299' },
  'shelf_1_12': { id: 'shelf_1_12', label: 'Shelf A-3', category: '300 Social Sciences & Law', dewey: '300–399' },
  'shelf_2_4':  { id: 'shelf_2_4',  label: 'Shelf B-1', category: '500 Pure Sciences & Mathematics', dewey: '500–599' },
  'shelf_2_8':  { id: 'shelf_2_8',  label: 'Shelf B-2', category: '600 Engineering, Technology & Health', dewey: '600–699' },
  'shelf_2_12': { id: 'shelf_2_12', label: 'Shelf B-3', category: '800 Literature & World Classics', dewey: '800–899' },
  'shelf_3_4':  { id: 'shelf_3_4',  label: 'Shelf C-1', category: '900 History, Geography & Asian Studies', dewey: '900–999' },
  'shelf_3_8':  { id: 'shelf_3_8',  label: 'Shelf C-2', category: 'Filipiniana & Batangas Heritage', dewey: 'FIL 800–900' },
  'shelf_3_12': { id: 'shelf_3_12', label: 'Shelf C-3', category: 'University of Batangas Thesis Archives', dewey: 'THESIS CS/IT' },
};

const _shelfContainerCache = new WeakMap();

async function getBookshelfContainer(scene) {
  let promise = _shelfContainerCache.get(scene);
  if (!promise) {
    promise = BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', BOOKSHELF_MODEL, scene);
    _shelfContainerCache.set(scene, promise);
  }
  return promise;
}

export async function placeBookshelf(scene, parent, x, y, z, name, rotationY = 0, shelfId = null) {
  try {
    let root;
    let meshes;

    if (typeof BABYLON.SceneLoader?.LoadAssetContainerAsync === 'function') {
      const container = await getBookshelfContainer(scene);
      const inst = container.instantiateModelsToScene(n => `${name}_${n}`, false);
      root = inst.rootNodes[0];
      meshes = root?.getChildMeshes ? root.getChildMeshes(false) : [];
    } else {
      const result = await BABYLON.SceneLoader.ImportMeshAsync(
        '', './assets/models/', BOOKSHELF_MODEL, scene
      );
      root = result.meshes[0];
      meshes = result.meshes;
    }

    root.name = name;
    root.parent = parent;
    root.position = new BABYLON.Vector3(x, y, z);
    root.rotation = new BABYLON.Vector3(0, rotationY, 0);

    const info = shelfId && SHELF_INFO[shelfId] ? SHELF_INFO[shelfId] : null;
    const shelfMeta = info ? {
      type: 'bookshelf',
      shelfId: info.id,
      label: info.label,
      category: info.category,
      dewey: info.dewey,
      position: new BABYLON.Vector3(x, y + 1.2, z),
      halfW: 0.25,
      halfD: 0.65,
    } : null;

    // Disable heavy per-triangle GLB collisions; a single lightweight box collider handles player collision!
    meshes.forEach(m => {
      m.checkCollisions = false;
      m.receiveShadows = false;
      m.isPickable = Boolean(info);
      if (m.material) {
        m.material.dithering = false;
        if ('ditheringEnabled' in m.material) m.material.ditheringEnabled = false;
        if ('maxSimultaneousLights' in m.material && m.material.maxSimultaneousLights > 4) {
          m.material.maxSimultaneousLights = 4;
        }
        if (m.material.imageProcessingConfiguration) {
          m.material.imageProcessingConfiguration.ditheringEnabled = false;
          m.material.imageProcessingConfiguration.ditheringIntensity = 0;
        }
        if (m.material.transparencyMode !== undefined) {
          m.material.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_OPAQUE;
        }
        if (m.material.enableSpecularAntiAliasing !== undefined) {
          m.material.enableSpecularAntiAliasing = true;
        }
      }
      if (shelfMeta) m.metadata = shelfMeta;
      m.computeWorldMatrix?.(true);
    });

    // Collapse the ~326 static sub-meshes of metal_bookshelf.glb by material (1,956 -> ~30 meshes across 6 shelves!)
    if (typeof BABYLON.Mesh?.MergeMeshes === 'function' && meshes.length > 1) {
      root.computeWorldMatrix?.(true);
      const groupsByMat = new Map();
      for (const m of meshes) {
        if (!m || m === root || typeof m.getTotalVertices !== 'function' || m.getTotalVertices() <= 0) continue;
        if (m.skeleton || (m.subMeshes && m.subMeshes.length > 1)) continue;
        m.computeWorldMatrix?.(true);
        const matKey = m.material ? (m.material.uniqueId ?? m.material.name ?? 'mat') : 'nomat';
        const vbSig = [
          m.isVerticesDataPresent?.('normal') ? 'N' : '',
          m.isVerticesDataPresent?.('uv') ? 'U' : '',
          m.isVerticesDataPresent?.('uv2') ? 'U2' : '',
          m.isVerticesDataPresent?.('color') ? 'C' : '',
          m.isVerticesDataPresent?.('tangent') ? 'T' : '',
        ].join('');
        const key = `${matKey}|${vbSig}`;
        let bucket = groupsByMat.get(key);
        if (!bucket) {
          bucket = [];
          groupsByMat.set(key, bucket);
        }
        bucket.push(m);
      }
      let gIdx = 0;
      for (const bucket of groupsByMat.values()) {
        if (bucket.length < 2) {
          bucket[0]?.freezeWorldMatrix?.();
          if (bucket[0]) bucket[0].doNotSyncBoundingInfo = true;
          continue;
        }
        try {
          const merged = BABYLON.Mesh.MergeMeshes(bucket, true, true, undefined, false, false);
          if (merged) {
            merged.name = `${name}_merged_${gIdx++}`;
            merged.parent = parent;
            merged.checkCollisions = false;
            merged.receiveShadows = false;
            merged.isPickable = Boolean(info);
            if (shelfMeta) merged.metadata = shelfMeta;
            merged.computeWorldMatrix?.(true);
            merged.freezeWorldMatrix?.();
            merged.doNotSyncBoundingInfo = true;
          }
        } catch (_) {
          for (const m of bucket) {
            m.freezeWorldMatrix?.();
            m.doNotSyncBoundingInfo = true;
          }
        }
      }
    } else {
      meshes.forEach(m => {
        m.freezeWorldMatrix?.();
        m.doNotSyncBoundingInfo = true;
      });
    }

    // Single lightweight collision box per bookshelf rack (replaces thousands of GLB collision triangles!)
    const colBox = BABYLON.MeshBuilder.CreateBox(`${name}_col`, {
      width: 1.32,
      height: 2.15,
      depth: 0.52,
    }, scene);
    colBox.parent = parent;
    colBox.position = new BABYLON.Vector3(x, y + 1.075, z);
    colBox.rotation = new BABYLON.Vector3(0, rotationY, 0);
    colBox.isVisible = false;
    colBox.isPickable = false;
    colBox.checkCollisions = true;
    colBox.computeWorldMatrix?.(true);
    colBox.freezeWorldMatrix?.();
    colBox.doNotSyncBoundingInfo = true;

    // If shelfId provided, attach an invisible interaction hitbox between the pair
    if (info && !name.endsWith('_b')) {
      const trigger = BABYLON.MeshBuilder.CreateBox(`trigger_${shelfId}`, {
        width: 1.4,
        height: 2.2,
        depth: 1.8,
      }, scene);
      trigger.parent = parent;
      trigger.position = new BABYLON.Vector3(x + 0.55, 1.1, z);
      trigger.isVisible = false;
      trigger.isPickable = true;
      trigger.checkCollisions = false;
      trigger.metadata = {
        type: 'bookshelf',
        shelfId: info.id,
        label: info.label,
        category: info.category,
        dewey: info.dewey,
        position: new BABYLON.Vector3(x + 0.55, 1.1, z),
        halfW: 0.20,
        halfD: 0.65,
      };
      trigger.computeWorldMatrix?.(true);
      trigger.freezeWorldMatrix?.();
    }

    scene._syncInteractiveObjects?.();
    return root;
  } catch (err) {
    console.warn(`[Bookshelf] Failed to load ${BOOKSHELF_MODEL}:`, err);
    return null;
  }
}
