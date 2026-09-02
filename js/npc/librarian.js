/**
 * librarian.js — Loads all librarian GLBs, handles waypoint patrol walking,
 * and pauses/faces the player during interactions.
 */

const TARGET_HEIGHT = 1.75; // metres

const NPCS = [
  {
    file: 'librarian_v2.glb',
    name: 'Mrs. Paulita A. Javier', // Chief Librarian
    x: -7.5,
    z: 17.5,
    speed: 1.25,
    waypoints: [
      { x: -7.5, z: 17.5, pause: 3.0 }, // Stationed near Chief Circulation Desk
      { x: -5.5, z: 17.5, pause: 2.0 }, // Front lobby promenade (completely clear of tables)
      { x: -5.5, z: 16.0, pause: 2.5 }, // Central open corridor (completely clear of couch)
      { x: -7.5, z: 16.0, pause: 2.0 }, // North walkway
      { x: -7.5, z: 17.5, pause: 3.0 },
    ],
  },
  {
    file: 'librarian_female2_v2.glb',
    name: 'Ms. Honey Grace D. Magpantay', // Technical Services Librarian
    x: -2.0,
    z: 8.0,
    speed: 1.20,
    waypoints: [
      { x: -2.0, z: 8.0, pause: 2.5 }, // Promenade near Cyber Nook & Glass Door entrance
      { x: -2.0, z: 6.2, pause: 2.5 }, // OPAC & Digital catalog station promenade
      { x: -6.5, z: 6.6, pause: 2.0 }, // Central aisle between round tables and PC row
      { x: -2.0, z: 6.6, pause: 2.0 }, // Return promenade
    ],
  },
  {
    file: 'librarian_male_v2.glb',
    name: 'Mr. Aguido B. Ebreo', // Library Assistant (Stacks Supervisor)
    x: 0.0,
    z: 15.5,
    speed: 1.25,
    waypoints: [
      { x: 0.0, z: 15.5, pause: 2.0 }, // Main Hallway (completely clear of tables & chairs)
      { x: 5.0, z: 15.5, pause: 2.0 }, // North stacks entrance aisle
      { x: 5.0, z: 2.0,  pause: 3.0 }, // Center aisle between bookshelf stacks (X=5.0)
      { x: 0.0, z: 2.0,  pause: 2.0 }, // South cross-aisle
      { x: 0.0, z: 15.5, pause: 2.0 }, // West return promenade
    ],
  },
];

export class NPCController {
  constructor(root, name, cfg, rig, animGroups, scene) {
    this.root = root;
    this.name = name;
    this.rig = rig || {};
    this.animGroups = animGroups || [];
    this.animIdle = this.animGroups.find(ag => ag.name === 'Idle' || ag.name.toLowerCase().includes('idle'));
    this.animWalk = this.animGroups.find(ag => ag.name === 'Walk' || ag.name.toLowerCase().includes('walk'));
    this.animWave = this.animGroups.find(ag => ag.name === 'Wave' || ag.name.toLowerCase().includes('wave'));

    this.waypoints = cfg.waypoints || [];
    this.currentWaypointIndex = 1;
    this.speed = cfg.speed || 1.25;
    this.isInteracting = false;
    this.pauseTimer = 0;
    this.scene = scene;
    this.targetRotationY = 0;

    // Start idle animation
    if (this.animIdle) this.animIdle.start(true, 1.0);

    if (this.waypoints.length > 1) {
      this._startPatrolLoop();
    }
  }

  startInteraction(playerPos) {
    this.isInteracting = true;
    if (this.animWalk?.isPlaying) this.animWalk.stop();

    if (playerPos) {
      const dx = playerPos.x - this.root.position.x;
      const dz = playerPos.z - this.root.position.z;
      this.targetRotationY = Math.atan2(dx, dz);
    }

    // Immediate greeting wave gesture upon interaction
    if (this.animWave) {
      this.animIdle?.stop();
      this.animWave.start(false, 1.0, 0, 45, false);
      this.animWave.onAnimationEndObservable.addOnce(() => {
        if (this.isInteracting && this.animIdle) this.animIdle.start(true, 1.0);
      });
    } else if (this.animIdle && !this.animIdle.isPlaying) {
      this.animIdle.start(true, 1.0);
    }
  }

  endInteraction() {
    this.isInteracting = false;
    this.pauseTimer = 1.2; // brief pause before resuming walking
    if (this.animWave?.isPlaying) this.animWave.stop();
    if (this.animIdle && !this.animIdle.isPlaying) this.animIdle.start(true, 1.0);
  }

  _startPatrolLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      const dt = Math.min(this.scene.getEngine().getDeltaTime() / 1000, 0.05);
      if (dt <= 0) return;

      if (this.isInteracting) {
        // Stop walking completely and face player
        if (this.animWalk?.isPlaying) this.animWalk.stop();
        this.root.rotation.y = BABYLON.Scalar.Lerp(
          this.root.rotation.y,
          this.targetRotationY,
          dt * 12.0
        );
        return;
      }

      if (this.pauseTimer > 0) {
        this.pauseTimer -= dt;
        if (this.animWalk?.isPlaying) this.animWalk.stop();
        if (this.animIdle && !this.animIdle.isPlaying) this.animIdle.start(true, 1.0);
        return;
      }

      const target = this.waypoints[this.currentWaypointIndex];
      if (!target) return;

      const curX = this.root.position.x;
      const curZ = this.root.position.z;
      const dx = target.x - curX;
      const dz = target.z - curZ;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 0.4) {
        this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        this.pauseTimer = target.pause || 1.0;
        if (this.animWalk?.isPlaying) this.animWalk.stop();
        if (this.animIdle && !this.animIdle.isPlaying) this.animIdle.start(true, 1.0);
      } else {
        const moveDist = Math.min(dist, this.speed * dt);
        const dirX = dx / dist;
        const dirZ = dz / dist;

        // 1. Raycast obstacle probe ahead
        const rayOrigin = new BABYLON.Vector3(curX, 0.8, curZ);
        const rayDir = new BABYLON.Vector3(dirX, 0, dirZ);
        const ray = new BABYLON.Ray(rayOrigin, rayDir, 0.75);
        const hit = this.scene.pickWithRay(ray, mesh => {
          if (!mesh || !mesh.checkCollisions) return false;
          if (mesh.metadata?.type === 'npc') return false;
          if (mesh.name?.includes('floor') || mesh.name?.includes('ground')) return false;
          if (mesh.isDescendantOf && mesh.isDescendantOf(this.root)) return false;
          return true;
        });

        if (hit && hit.hit && hit.distance < 0.65) {
          // Obstacle detected directly ahead — smoothly advance to next waypoint
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
          this.pauseTimer = 0.5;
          return;
        }

        let nextX = curX + dirX * moveDist;
        let nextZ = curZ + dirZ * moveDist;

        // 2. Safe environmental boundary clamping
        nextX = Math.max(-16.0, Math.min(16.0, nextX));
        nextZ = Math.max(1.5, Math.min(23.5, nextZ));

        // Glass wall (Z = 9.0, doorway at X in [-4.5, -1.5])
        if (nextX < -4.5 || nextX > -1.5) {
          if (curZ >= 9.2 && nextZ < 9.4) nextZ = 9.4; // prevent walking south through glass
          if (curZ <= 8.8 && nextZ > 8.6) nextZ = 8.6; // prevent walking north through glass
        }

        this.root.position.x = nextX;
        this.root.position.z = nextZ;

        // Face direction of movement with smooth human turning
        const desiredHeading = Math.atan2(dirX, dirZ);
        this.root.rotation.y = BABYLON.Scalar.Lerp(
          this.root.rotation.y,
          desiredHeading,
          dt * 6.0
        );

        // Play Natural Human Walk animation smoothly
        if (this.animWalk && !this.animWalk.isPlaying) {
          this.animIdle?.stop();
          this.animWalk.start(true, 1.0);
        }
      }
    });
  }
}

async function loadNPC(scene, groundFloor, cfg) {
  const result = await BABYLON.SceneLoader.ImportMeshAsync(
    '', './assets/models/', cfg.file, scene, null, '.glb'
  );

  const root = result.meshes[0];
  root.parent   = groundFloor;
  root.position = new BABYLON.Vector3(cfg.x, 0, cfg.z);
  root.rotationQuaternion = null;
  root.rotation = new BABYLON.Vector3(0, 0, 0);

  result.meshes.forEach(m => {
    m.metadata        = { type: 'npc' };
    m.isPickable      = true;
    m.checkCollisions = false;
  });

  // Skinned models are authored at exact 1.78m height in Blender
  root.scaling = new BABYLON.Vector3(1.0, 1.0, 1.0);
  root.position.y = 0;

  const controller = new NPCController(root, cfg.name, cfg, {}, result.animationGroups, scene);
  console.log(`[Librarian] ${cfg.name} loaded with animations [${result.animationGroups.map(a => a.name).join(', ')}] at (${cfg.x}, ${cfg.z})`);
  return controller;
}

export async function initLibrarian(scene, groundFloor) {
  try {
    const npcs = await Promise.all(NPCS.map(cfg => loadNPC(scene, groundFloor, cfg)));
    return npcs;
  } catch (e) {
    console.warn('[Librarian] load failed:', e);
    return [];
  }
}
