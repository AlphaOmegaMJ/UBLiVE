/**
 * librarian.js — Real-Time Physics Collision NPC Controller
 * Guarantees NPCs can NEVER walk through walls, glass partitions, bookshelves, or tables.
 */

const TARGET_HEIGHT = 1.78; // metres (authentic adult humanoid scale)

const NPCS = [
  {
    file: 'librarian_v2.glb',
    name: 'Mrs. Paulita A. Javier', // Chief Librarian (Chief Circulation Desk)
    x: -3.6,
    z: 26.25,
    speed: 1.15,
    waypoints: [
      { x: -4.05, z: 26.25, pause: 3.0 }, // Open circulation aisle behind 3-bay window (between front counter & scanner/PC desks)
      { x: -2.85, z: 26.25, pause: 2.5 }, // Beside Blue-edged Circulation PC desk
      { x: -2.75, z: 25.85, pause: 2.5 }, // Near Return Cart & open Graduate Studies aisle
      { x: -4.05, z: 25.85, pause: 2.5 }, // Behind Periodicals front ledger table
    ],
  },
  {
    file: 'librarian_female2_v2.glb',
    name: 'Ms. Honey Grace D. Magpantay', // Technical Services Librarian
    x: 10.5,
    z: 22.0,
    speed: 1.15,
    waypoints: [
      { x: 10.5, z: 22.0, pause: 2.5 }, // Technical Services Office
      { x: 12.0, z: 22.0, pause: 2.0 }, // Cataloging station
      { x: 12.0, z: 20.5, pause: 2.5 }, // Reference consultation
      { x: 10.5, z: 20.5, pause: 2.0 }, // Archive desk
    ],
  },
  {
    file: 'librarian_male_v2.glb',
    name: 'Mr. Aguido B. Ebreo', // Library Assistant (Stacks Supervisor)
    x: 2.0,
    z: 17.2,
    speed: 1.15,
    waypoints: [
      { x: 2.0,  z: 17.2, pause: 2.0 }, // Promenade outside General Reference Entrance
      { x: 4.5,  z: 17.2, pause: 2.0 }, // Promenade outside Study Tables
      { x: 7.0,  z: 17.2, pause: 2.0 }, // Promenade outside Thesis Section
      { x: 4.5,  z: 17.2, pause: 1.5 }, // Return promenade
    ],
  },
];

export class NPCController {
  constructor(collider, root, name, cfg, animGroups, scene) {
    this.collider = collider; // Physics Capsule Collider with moveWithCollisions
    this.root = root;         // 3D Visual Humanoid Mesh
    this.name = name;
    this.animGroups = animGroups || [];
    this.animIdle = this.animGroups.find(ag => ag.name === 'Idle' || ag.name.toLowerCase().includes('idle'));
    this.animWalk = this.animGroups.find(ag => ag.name === 'Walk' || ag.name.toLowerCase().includes('walk'));

    this.waypoints = cfg.waypoints || [];
    this.currentWaypointIndex = 1;
    this.speed = cfg.speed || 1.15;
    this.isInteracting = false;
    this.pauseTimer = 0;
    this.scene = scene;
    this.targetRotationY = 0;

    // Displacement vector for physics collision movement
    this._moveVec = new BABYLON.Vector3(0, 0, 0);

    // Animation state machine
    this._animState = null;
    this.playAnimation('idle');

    if (this.waypoints.length > 1) {
      this._startPatrolLoop();
    }
  }

  playAnimation(state) {
    if (this._animState === state) return;
    this._animState = state;

    if (state === 'walk') {
      if (this.animIdle) {
        this.animIdle.stop();
        this.animIdle.reset();
      }
      if (this.animWalk) {
        this.animWalk.stop();
        this.animWalk.reset();
        this.animWalk.start(true, 1.0);
      }
    } else { // 'idle'
      if (this.animWalk) {
        this.animWalk.stop();
        this.animWalk.reset();
      }
      if (this.animIdle) {
        this.animIdle.stop();
        this.animIdle.reset();
        this.animIdle.start(true, 1.0);
      }
    }
  }

  startInteraction(playerPos) {
    this.isInteracting = true;
    this._interactingPlayerPos = playerPos ? new BABYLON.Vector3(playerPos.x, playerPos.y, playerPos.z) : null;

    // Immediately switch to idle animation
    this.playAnimation('idle');

    if (playerPos) {
      const pos = this.collider.position;
      const dx = playerPos.x - pos.x;
      const dz = playerPos.z - pos.z;
      // Heading pointing directly towards the player (+ Math.PI aligns Babylon left-handed coordinates)
      this.targetRotationY = Math.atan2(dx, dz) + Math.PI;
      // Immediately face the player directly
      this.collider.rotation.y = this.targetRotationY;
    }
  }

  endInteraction() {
    this.isInteracting = false;
    this._interactingPlayerPos = null;
    this.pauseTimer = 0.8; // brief pause before resuming walking
    this.playAnimation('idle');
  }

  _startPatrolLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      const dt = Math.min(this.scene.getEngine().getDeltaTime() / 1000, 0.05);
      if (dt <= 0) return;

      if (this.isInteracting) {
        // Stop movement and firmly face the player while interacting
        this.playAnimation('idle');

        if (this._interactingPlayerPos) {
          const pos = this.collider.position;
          const dx = this._interactingPlayerPos.x - pos.x;
          const dz = this._interactingPlayerPos.z - pos.z;
          this.targetRotationY = Math.atan2(dx, dz) + Math.PI;
        }

        if (typeof BABYLON.Scalar?.LerpAngle === 'function') {
          this.collider.rotation.y = BABYLON.Scalar.LerpAngle(
            this.collider.rotation.y,
            this.targetRotationY,
            dt * 15.0
          );
        } else {
          this.collider.rotation.y = BABYLON.Scalar.Lerp(
            this.collider.rotation.y,
            this.targetRotationY,
            dt * 15.0
          );
        }
        return;
      }

      if (this.pauseTimer > 0) {
        this.pauseTimer -= dt;
        this.playAnimation('idle');
        return;
      }

      const target = this.waypoints[this.currentWaypointIndex];
      if (!target) return;

      const pos = this.collider.position;
      const curX = pos.x;
      const curZ = pos.z;
      const dx = target.x - curX;
      const dz = target.z - curZ;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.35) {
        this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        this.pauseTimer = target.pause || 1.0;
        this.playAnimation('idle');
      } else {
        const step = Math.min(dist, this.speed * dt);
        const dirX = dx / dist;
        const dirZ = dz / dist;

        // 1. Proactive 3-Ray Environmental Collision Probe Ahead
        const rayOrigin = new BABYLON.Vector3(curX, 0.9, curZ);
        let blocked = false;

        // Check center, left 25 deg, right 25 deg forward rays
        const angles = [0, -0.4, 0.4];
        for (const a of angles) {
          const rx = dirX * Math.cos(a) - dirZ * Math.sin(a);
          const rz = dirX * Math.sin(a) + dirZ * Math.cos(a);
          const ray = new BABYLON.Ray(rayOrigin, new BABYLON.Vector3(rx, 0, rz), 0.75);
          const hit = this.scene.pickWithRay(ray, mesh => {
            if (!mesh || !mesh.checkCollisions) return false;
            if (mesh === this.collider || (mesh.isDescendantOf && mesh.isDescendantOf(this.root))) return false;
            if (mesh.metadata?.type === 'npc') return false;
            if (mesh.name?.includes('floor') || mesh.name?.includes('ground')) return false;
            return true;
          });

          if (hit && hit.hit && hit.distance < 0.60) {
            blocked = true;
            break;
          }
        }

        if (blocked) {
          // Obstacle directly ahead — safely cycle to next waypoint
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
          this.pauseTimer = 0.5;
          this.playAnimation('idle');
          return;
        }

        // 2. Continuous Physics Move with Collisions
        this._moveVec.set(dirX * step, 0, dirZ * step);
        this.collider.moveWithCollisions(this._moveVec);

        // 3. Strict Glass Partition & Perimeter Walls Boundary Enforcement
        let clampedX = this.collider.position.x;
        let clampedZ = this.collider.position.z;

        // Perimeter room boundaries
        clampedX = Math.max(-14.2, Math.min(14.2, clampedX));
        clampedZ = Math.max(1.8, Math.min(22.8, clampedZ));

        // Glass partition wall at Z = 9.0 (Single direct doorway at Computer Room [-8.5, -5.5])
        const isDoorwayX = clampedX >= -8.5 && clampedX <= -5.5;
        if (!isDoorwayX) {
          if (curZ >= 9.2 && clampedZ < 9.35) clampedZ = 9.35; // Block crossing south through glass
          if (curZ <= 8.8 && clampedZ > 8.65) clampedZ = 8.65; // Block crossing north through glass
        }

        // East-West glass partition at X = -1.5 (Doorway at Z in [10.5, 13.5])
        const isDoorwayZ = clampedZ >= 10.5 && clampedZ <= 13.5;
        if (!isDoorwayZ) {
          if (curX <= -1.7 && clampedX > -1.65) clampedX = -1.65;
          if (curX >= -1.3 && clampedX < -1.35) clampedX = -1.35;
        }

        this.collider.position.x = clampedX;
        this.collider.position.z = clampedZ;
        this.collider.position.y = 0.88; // Keep firmly grounded above floor plane

        // 4. Smoothly face direction of movement (forward heading)
        const desiredHeading = Math.atan2(dirX, dirZ) + Math.PI;
        if (typeof BABYLON.Scalar?.LerpAngle === 'function') {
          this.collider.rotation.y = BABYLON.Scalar.LerpAngle(
            this.collider.rotation.y,
            desiredHeading,
            dt * 8.0
          );
        } else {
          this.collider.rotation.y = BABYLON.Scalar.Lerp(
            this.collider.rotation.y,
            desiredHeading,
            dt * 8.0
          );
        }

        // 5. Play Walk animation cleanly
        this.playAnimation('walk');
      }
    });
  }
}

async function loadNPC(scene, parentNode, cfg) {
  // 1. Invisible Physics Capsule Collider (1.76m height x 0.35m radius)
  const collider = BABYLON.MeshBuilder.CreateCapsule(`npc_collider_${cfg.name}`, {
    radius: 0.35,
    height: 1.76,
    subdivisions: 4,
    capSubdivisions: 4,
  }, scene);
  collider.parent = parentNode;
  collider.position = new BABYLON.Vector3(cfg.x, 0.88, cfg.z);
  collider.isVisible = false;
  collider.checkCollisions = true;
  collider.ellipsoid = new BABYLON.Vector3(0.35, 0.88, 0.35);
  collider.ellipsoidOffset = new BABYLON.Vector3(0, 0, 0);

  // 2. Import 3D Humanoid Mesh and mount inside the Physics Capsule
  const result = await BABYLON.SceneLoader.ImportMeshAsync(
    '', './assets/models/', cfg.file, scene, null, '.glb'
  );

  const root = result.meshes[0];
  root.parent = collider;
  root.position = new BABYLON.Vector3(0, -0.88, 0); // Position feet flush at bottom of capsule
  root.rotationQuaternion = null;
  root.rotation = new BABYLON.Vector3(0, 0, 0);

  result.meshes.forEach(m => {
    m.metadata = { type: 'npc' };
    m.isPickable = true;
    m.checkCollisions = false; // Internal visual bones don't collide with their own capsule
  });

  collider.metadata = { type: 'npc' };
  collider.isPickable = true;

  const controller = new NPCController(collider, root, cfg.name, cfg, result.animationGroups, scene);
  console.log(`[Librarian] ${cfg.name} loaded with physics collider at (${cfg.x}, ${cfg.z})`);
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
