/**
 * librarian.js — Real-Time Physics Collision NPC Controller
 * Guarantees NPCs can NEVER walk through walls, glass partitions, bookshelves, or tables.
 */

const TARGET_HEIGHT = 1.78; // metres (authentic adult humanoid scale)

const NPCS = [
  {
    file: 'librarian_v2.glb',
    name: 'Mrs. Paulita A. Javier', // Chief Librarian (Chief Circulation Desk)
    x: -4.25,
    z: 26.02,
    speed: 1.15,
    waypoints: [
      { x: -4.25, z: 26.02, pause: 1.8 }, // Open aisle in front of Green-Glass Scanner Desk
      { x: -3.00, z: 26.02, pause: 1.8 }, // Beside Blue-edged Circulation PC desk
      { x: -3.00, z: 26.18, pause: 1.8 }, // Clear staff walkway near PC desk & Return Cart
      { x: -4.25, z: 26.18, pause: 1.8 }, // Open aisle behind Periodicals ledger table
    ],
  },
  {
    file: 'librarian_female2_v2.glb',
    name: 'Ms. Honey Grace D. Magpantay', // Technical Services Librarian
    x: 11.40,
    z: 23.50,
    speed: 1.15,
    waypoints: [
      { x: 11.40, z: 23.50, pause: 1.8 }, // Open interior aisle east of Reception L-wing
      { x: 12.40, z: 23.50, pause: 1.8 }, // East aisle north of archive shelf
      { x: 12.40, z: 24.45, pause: 1.8 }, // Rear corridor south of archive stacks
      { x: 11.40, z: 24.45, pause: 1.8 }, // Clear interior walkway away from entry door
    ],
  },
  {
    file: 'librarian_male_v2.glb',
    name: 'Mr. Aguido B. Ebreo', // Library Assistant (2F Stacks Supervisor)
    floor: 1,                    // Second Floor — General Circulation & North Promenade
    x: -4.60,
    z: 23.35,
    speed: 1.15,
    waypoints: [
      { x: -4.60, z: 23.35, pause: 1.6 }, // 2F Promenade outside Discussion Room 3 & West Stacks
      { x: -1.40, z: 23.35, pause: 1.6 }, // In front of 2F OPAC Station & General Circulation Stacks 1–3
      { x:  1.45, z: 23.35, pause: 1.6 }, // In front of New Acquisitions & General Circulation Stacks 4–5
      { x: -1.40, z: 23.35, pause: 1.4 }, // Return sweep along 2F North Promenade
    ],
  },
];

export class NPCController {
  constructor(collider, root, name, cfg, animGroups, scene) {
    this.collider = collider; // Physics Capsule Collider with moveWithCollisions
    this.root = root;         // 3D Visual Humanoid Mesh
    this.name = name;
    this.floor = cfg.floor ?? 0; // Ground Floor = 0, Second Floor = 1
    this.animGroups = animGroups || [];
    this.animIdle = this.animGroups.find(ag => ag.name === 'Idle' || ag.name.toLowerCase().includes('idle'));
    this.animWalk = this.animGroups.find(ag => ag.name === 'Walk' || ag.name.toLowerCase().includes('walk'));

    this.waypoints = cfg.waypoints || [];
    this.currentWaypointIndex = 1;
    this.speed = cfg.speed || 1.15;
    this.isSeated = Boolean(cfg.isSeated);
    this.homeYaw = typeof cfg.homeYaw === 'number' ? cfg.homeYaw : (collider?.rotation?.y ?? 0);
    this.npcData = cfg.npcData || null;
    this._onAttentionPose = typeof cfg.onAttentionPose === 'function' ? cfg.onAttentionPose : null;
    this._onMissionCompleteVisual = typeof cfg.onMissionCompleteVisual === 'function' ? cfg.onMissionCompleteVisual : null;
    this.isInteracting = false;
    this._interactingTarget = null;
    this._attendingPlayer = null;
    this._postInteractTarget = null;
    this.pauseTimer = 0;
    this._stuckTimer = 0;
    this.scene = scene;
    this.targetRotationY = this.homeYaw;

    // Displacement vector for physics collision movement
    this._moveVec = new BABYLON.Vector3(0, 0, 0);

    // Animation state machine (seated NPCs keep custom skeletal reading pose)
    this._animState = null;
    if (!this.isSeated) {
      this.playAnimation('idle');
    } else {
      this._animState = 'seated';
      for (const ag of this.animGroups) ag.stop();
    }

    this._startPatrolLoop();
  }

  getWorldPosition() {
    if (this.collider?.getAbsolutePosition) {
      return this.collider.getAbsolutePosition();
    }
    return this.collider?.position || this.root?.getAbsolutePosition?.() || null;
  }

  refreshMissionVisual(completed) {
    if (this._onMissionCompleteVisual) {
      this._onMissionCompleteVisual(Boolean(completed));
    }
  }

  playAnimation(state) {
    if (this.isSeated) return;
    if (this._animState === state) return;
    this._animState = state;

    const target = state === 'walk' ? this.animWalk : this.animIdle;
    for (const ag of this.animGroups) {
      if (ag !== target) ag.stop();
    }
    if (target) {
      target.stop();
      target.reset();
      target.start(true, 1.0);
    }
  }

  _resolveTargetPos(target) {
    if (!target) return null;
    return target.position || target;
  }

  _faceTargetPos(targetPos, dt = null) {
    if (!targetPos) return;
    const pos = this.collider.position;
    const dx = targetPos.x - pos.x;
    const dz = targetPos.z - pos.z;
    if (Math.hypot(dx, dz) < 0.01) return;
    // Heading pointing directly towards the player (+ Math.PI aligns Babylon left-handed coordinates)
    const desired = Math.atan2(dx, dz) + Math.PI;
    if (this.isSeated) {
      // Seated NPCs stay planted on their chair and gently turn upper gaze toward the visitor
      if (this._onAttentionPose) this._onAttentionPose(desired, this.homeYaw, dt);
      return;
    }
    this.targetRotationY = desired;
    if (dt === null) {
      this.collider.rotation.y = this.targetRotationY;
    } else if (typeof BABYLON.Scalar?.LerpAngle === 'function') {
      this.collider.rotation.y = BABYLON.Scalar.LerpAngle(
        this.collider.rotation.y,
        this.targetRotationY,
        Math.min(1, dt * 14.0)
      );
    } else {
      this.collider.rotation.y = BABYLON.Scalar.Lerp(
        this.collider.rotation.y,
        this.targetRotationY,
        Math.min(1, dt * 14.0)
      );
    }
  }

  setPlayerAttention(player) {
    this._attendingPlayer = player || null;
  }

  startInteraction(playerOrPos) {
    this.isInteracting = true;
    this._interactingTarget = playerOrPos || this._attendingPlayer || null;
    this._postInteractTarget = this._interactingTarget;

    // Immediately stop walking, stand completely still (or look up if seated), and face the player
    this.playAnimation('idle');
    this._faceTargetPos(this._resolveTargetPos(this._interactingTarget), null);
  }

  endInteraction() {
    this.isInteracting = false;
    this._interactingTarget = null;
    this.pauseTimer = 0.8;
    this.playAnimation('idle');
    // Keep facing the player via _postInteractTarget until they actually walk away
  }

  _startPatrolLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      if (this.collider?.isEnabled && !this.collider.isEnabled(true)) return;
      const engine = this.scene.getEngine();
      const rawDt = engine ? engine.getDeltaTime() / 1000 : 0.016;
      const dt = Math.min(rawDt > 0 ? rawDt : 0.016, 0.05);

      // Stand completely still & continuously look at the player during interaction,
      // while the player is close enough to talk, or right after talking until they walk away.
      let focusTarget = this.isInteracting ? this._interactingTarget : (this._attendingPlayer || this._postInteractTarget);
      if (focusTarget && !this.isInteracting) {
        const fp = this._resolveTargetPos(focusTarget);
        if (!fp || Math.hypot(fp.x - this.collider.position.x, fp.z - this.collider.position.z) > 2.6) {
          this._postInteractTarget = null;
          focusTarget = this._attendingPlayer;
        }
      }

      if (this.isInteracting || focusTarget) {
        this.playAnimation('idle');
        this._faceTargetPos(this._resolveTargetPos(focusTarget), dt);
        return;
      }

      // Stationary standing or seated NPCs gently return to their natural home orientation
      if (this.isSeated || this.waypoints.length <= 1) {
        if (this.isSeated) {
          if (this._onAttentionPose) this._onAttentionPose(null, this.homeYaw, dt);
        } else {
          this.playAnimation('idle');
          if (typeof BABYLON.Scalar?.LerpAngle === 'function') {
            this.collider.rotation.y = BABYLON.Scalar.LerpAngle(
              this.collider.rotation.y,
              this.homeYaw,
              Math.min(1, dt * 4.0)
            );
          }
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

      if (dist < 0.30) {
        this._stuckTimer = 0;
        this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        this.pauseTimer = target.pause || 1.0;
        this.playAnimation('idle');
      } else {
        const step = Math.min(dist, this.speed * dt);
        const dirX = dx / dist;
        const dirZ = dz / dist;

        // 1. Dual-Height 3-Ray Environmental Collision Probe Ahead (world-Y aware for both 1F and 2F!)
        let blocked = false;
        const angles = [0, -0.35, 0.35];
        const floorBaseY = (this.collider.getAbsolutePosition?.().y ?? 0.90) - 0.90;
        for (const probeY of [0.50, 1.05]) {
          if (blocked) break;
          const rayOrigin = new BABYLON.Vector3(curX, floorBaseY + probeY, curZ);
          for (const a of angles) {
            const rx = dirX * Math.cos(a) - dirZ * Math.sin(a);
            const rz = dirX * Math.sin(a) + dirZ * Math.cos(a);
            const ray = new BABYLON.Ray(rayOrigin, new BABYLON.Vector3(rx, 0, rz), 0.65);
            const hit = this.scene.pickWithRay(ray, mesh => {
              if (!mesh || !mesh.checkCollisions) return false;
              if (mesh === this.collider || (mesh.isDescendantOf && mesh.isDescendantOf(this.root))) return false;
              if (mesh.metadata?.type === 'npc') return false;
              const nm = mesh.name || '';
              if (nm.includes('floor') || nm.includes('ground') || nm.includes('ceil')) return false;
              return true;
            });

            if (hit && hit.hit && hit.distance < 0.48) {
              blocked = true;
              break;
            }
          }
        }

        if (blocked) {
          // Obstacle ahead — cycle cleanly to next waypoint
          this._stuckTimer = 0;
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
          this.pauseTimer = 0.4;
          this.playAnimation('idle');
          return;
        }

        // 2. Continuous Physics Move with Collisions (6cm ellipsoid clearance above y=0 floor plane prevents coplanar stall)
        const prevX = curX;
        const prevZ = curZ;
        this._moveVec.set(dirX * step, 0, dirZ * step);
        this.collider.moveWithCollisions(this._moveVec);

        // 3. True Interior Building Perimeter Boundaries (X in [-16.5, 16.5], Z in [2.5, 28.5])
        let clampedX = Math.max(-16.5, Math.min(16.5, this.collider.position.x));
        let clampedZ = Math.max(2.5, Math.min(28.5, this.collider.position.z));

        this.collider.position.x = clampedX;
        this.collider.position.z = clampedZ;
        this.collider.position.y = 0.90; // 0.84m ellipsoid bottom sits at y = +0.06m, free of floor friction

        // Verify actual spatial displacement so NPCs never walk in place if clipped by an ellipsoid corner
        const moved = Math.hypot(clampedX - prevX, clampedZ - prevZ);
        if (moved < step * 0.15) {
          this._stuckTimer += dt;
          if (this._stuckTimer > 0.45) {
            this._stuckTimer = 0;
            this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
            this.pauseTimer = 0.3;
            this.playAnimation('idle');
            return;
          }
        } else {
          this._stuckTimer = 0;
        }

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

function createLibrarianMissionMarker(scene, collider, id, completed) {
  const tex = new BABYLON.DynamicTexture(`dt_lib_mk_${id}`, { width: 128, height: 128 }, scene, true);
  tex.hasAlpha = true;

  const drawBadge = (done) => {
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#15803d' : '#7b1127';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = done ? '#bbf7d0' : '#f4cf67';
    ctx.stroke();

    ctx.fillStyle = done ? '#ffffff' : '#fef3c7';
    ctx.font = 'bold 74px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(done ? '✓' : '!', 64, 68);
    tex.update();
  };
  drawBadge(completed);

  const mat = new BABYLON.StandardMaterial(`mat_lib_mk_${id}`, scene);
  mat.diffuseTexture = tex;
  mat.emissiveTexture = tex;
  mat.opacityTexture = tex;
  mat.disableLighting = true;
  mat.backFaceCulling = false;

  const disc = BABYLON.MeshBuilder.CreatePlane(`quest_marker_lib_${id}`, { size: 0.42 }, scene);
  disc.parent = collider;
  disc.position = new BABYLON.Vector3(0, 1.32, 0);
  disc.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  disc.material = mat;
  disc.isPickable = false;
  disc.checkCollisions = false;

  let phase = 0;
  scene.onBeforeRenderObservable.add(() => {
    if (!disc || disc.isDisposed?.()) return;
    phase += 0.04;
    disc.position.y = 1.32 + Math.sin(phase) * 0.06;
  });

  return {
    setCompleted: (done) => drawBadge(Boolean(done)),
  };
}

function isBorrowMissionDone() {
  try {
    const raw = localStorage.getItem('ublive_npc_missions_v1');
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.includes('npc_mission_circulation_borrow')) return true;
    }
    const booksRaw = localStorage.getItem('ublive_borrowed_books_v1');
    if (booksRaw) {
      const books = JSON.parse(booksRaw);
      if (Array.isArray(books) && books.length > 0) return true;
    }
  } catch (_) {}
  return false;
}

async function loadNPC(scene, parentNode, cfg) {
  // 1. Invisible Physics Capsule Collider (1.76m height x 0.30m radius, ellipsoid bottom 6cm above y=0 floor)
  const collider = BABYLON.MeshBuilder.CreateCapsule(`npc_collider_${cfg.name}`, {
    radius: 0.30,
    height: 1.76,
    subdivisions: 4,
    capSubdivisions: 4,
  }, scene);
  collider.parent = parentNode;
  collider.position = new BABYLON.Vector3(cfg.x, 0.90, cfg.z);
  collider.isVisible = false;
  collider.checkCollisions = false; // NPCs collide against walls via ellipsoid, without blocking player passage
  collider.ellipsoid = new BABYLON.Vector3(0.30, 0.84, 0.30);
  collider.ellipsoidOffset = new BABYLON.Vector3(0, 0, 0);

  // 2. Import 3D Humanoid Mesh and mount inside the Physics Capsule
  const result = await BABYLON.SceneLoader.ImportMeshAsync(
    '', './assets/models/', cfg.file, scene, null, '.glb'
  );

  const root = result.meshes[0];
  root.parent = collider;
  root.position = new BABYLON.Vector3(0, -0.90, 0); // Position feet flush at y = 0.00m on floor tile
  root.rotationQuaternion = null;
  root.rotation = new BABYLON.Vector3(0, 0, 0);

  result.meshes.forEach(m => {
    m.metadata = { type: 'npc' };
    m.isPickable = true;
    m.checkCollisions = false; // Internal visual bones don't collide with their own capsule
  });

  collider.metadata = { type: 'npc' };
  collider.isPickable = true;

  // Give Chief Librarian Mrs. Paulita A. Javier the floating (! -> ✓) Book Borrowing Mission marker!
  let marker = null;
  const enrichedCfg = { ...cfg };
  if (cfg.name && cfg.name.includes('Javier')) {
    marker = createLibrarianMissionMarker(scene, collider, 'chief_borrow', isBorrowMissionDone());
    enrichedCfg.onMissionCompleteVisual = (done) => marker.setCompleted(done);
    enrichedCfg.borrowMissionId = 'npc_mission_circulation_borrow';
  }

  const controller = new NPCController(collider, root, cfg.name, enrichedCfg, result.animationGroups, scene);
  if (enrichedCfg.borrowMissionId) {
    controller.borrowMissionId = enrichedCfg.borrowMissionId;
  }
  console.log(`[Librarian] ${cfg.name} loaded with physics collider at (${cfg.x}, ${cfg.z})`);
  return controller;
}

export async function initLibrarian(scene, groundFloor, secondFloorInterior = null, { targetFloor = null } = {}) {
  try {
    const list = (targetFloor === 0 || targetFloor === 1)
      ? NPCS.filter(cfg => (cfg.floor ?? 0) === targetFloor)
      : NPCS;
    const npcs = await Promise.all(
      list.map(cfg => {
        const parentNode = (cfg.floor === 1 && secondFloorInterior) ? secondFloorInterior : groundFloor;
        return loadNPC(scene, parentNode, cfg);
      })
    );
    return npcs;
  } catch (e) {
    console.warn('[Librarian] load failed:', e);
    return [];
  }
}
