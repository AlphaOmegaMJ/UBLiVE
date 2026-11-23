/**
 * doorSystem.js — Automatic Push-Through Door System (1F & 2F)
 *
 * Every closed swinging or sliding door in the UB LRC smoothly swings or slides
 * open as the player walks up and pushes through it, opening AWAY from the side
 * the player approaches from, holding open while passing the threshold, and
 * gently gliding closed behind the player like a real hydraulic library door.
 *
 * All door pivots use the `push_door_*` naming prefix so sceneOptimizer.js
 * automatically keeps them dynamic (unmerged & unfrozen).
 */

export function registerPushDoor(scene, spec) {
  if (!scene || !spec || !spec.pivot) return null;
  if (!Array.isArray(scene._pushDoors)) {
    scene._pushDoors = [];
  }

  const mode = spec.mode === 'slide' ? 'slide' : 'swing';
  const len = Math.hypot(spec.normalX || 0, spec.normalZ || 0) || 1;
  const normalX = (spec.normalX || 0) / len;
  const normalZ = (spec.normalZ || 0) / len;

  const entry = {
    id:                spec.id || spec.pivot.name || `door_${scene._pushDoors.length}`,
    mode,
    pivot:             spec.pivot,
    floor:             typeof spec.floor === 'number' ? spec.floor : 0,
    centerX:           spec.centerX ?? spec.pivot.position?.x ?? 0,
    centerZ:           spec.centerZ ?? spec.pivot.position?.z ?? 0,
    normalX,
    normalZ,
    halfSpan:          spec.halfSpan ?? 0.55,
    triggerDepth:      spec.triggerDepth ?? (mode === 'slide' ? 1.65 : 1.55),
    holdDepth:         spec.holdDepth ?? (mode === 'slide' ? 1.85 : 1.75),
    holdSeconds:       spec.holdSeconds ?? (mode === 'slide' ? 0.55 : 0.45),
    // Swing params
    closedAngle:       spec.closedAngle ?? 0,
    pushPositiveAngle: spec.pushPositiveAngle ?? 1.42,
    pushNegativeAngle: spec.pushNegativeAngle ?? -1.42,
    // Slide params
    axis:              spec.axis || 'x',
    baseOffset:        mode === 'slide' ? (spec.pivot.position?.[spec.axis || 'x'] ?? 0) : 0,
    closedOffset:      spec.closedOffset ?? 0,
    openOffset:        spec.openOffset ?? 0.72,
    // Optional secret lock gate (e.g. 2F University Museum stays silently solid until 100% completion)
    isLocked:          typeof spec.isLocked === 'function' ? spec.isLocked : null,
    lockCollider:      spec.lockCollider || null,
    // Runtime state
    activeDir:         0,     // 0 = idle, +1 = pushed toward +normal, -1 = pushed toward -normal
    maxPush:           0,     // monotonic peak push [0..1] while crossing threshold
    holdTimer:         0,
    currentValue:      mode === 'slide' ? (spec.closedOffset ?? 0) : (spec.closedAngle ?? 0),
    targetValue:       mode === 'slide' ? (spec.closedOffset ?? 0) : (spec.closedAngle ?? 0),
  };

  // Start cleanly in the closed resting pose
  if (mode === 'swing') {
    entry.pivot.rotation.y = entry.closedAngle;
  } else {
    entry.pivot.position[entry.axis] = entry.baseOffset + entry.closedOffset;
  }

  scene._pushDoors.push(entry);
  return entry;
}

export function attachPushDoorSystem(scene, player) {
  if (!scene || !player) return;

  const stepDoors = (dtOverride = null) => {
    if (scene._isPrewarming) return;
    const doors = scene._pushDoors;
    if (!doors || doors.length === 0) return;

    const rawDt = typeof dtOverride === 'number'
      ? dtOverride
      : ((scene.getEngine?.()?.getDeltaTime?.() ?? 16.67) / 1000);
    const dt = Math.min(0.05, Math.max(0.004, rawDt));

    const pp = player.position;
    if (!pp) return;
    const activeFloor = typeof scene._onFloor === 'number'
      ? scene._onFloor
      : (pp.y >= 3.2 ? 1 : 0);

    for (let i = 0; i < doors.length; i++) {
      const d = doors[i];
      if (!d.pivot || d.pivot.isDisposed?.()) continue;

      const locked = Boolean(d.isLocked && d.isLocked(scene, player));
      if (d.lockCollider && !d.lockCollider.isDisposed?.()) {
        d.lockCollider.checkCollisions = locked;
      }

      // Gently reset doors on inactive floors — or silently keep locked doors shut with zero spoiler prompts!
      if (d.floor !== activeFloor || locked) {
        d.activeDir = 0;
        d.maxPush = 0;
        d.holdTimer = 0;
        d.targetValue = d.mode === 'slide' ? d.closedOffset : d.closedAngle;
      } else {
        const dx = pp.x - d.centerX;
        const dz = pp.z - d.centerZ;
        const signedPerp = dx * d.normalX + dz * d.normalZ;
        const absPerp = Math.abs(signedPerp);
        // Tangent along door plane = (-normalZ, normalX)
        const absAlong = Math.abs(dx * (-d.normalZ) + dz * d.normalX);

        const inTrigger = absPerp < d.triggerDepth && absAlong < (d.halfSpan + 0.55);
        const inHold    = absPerp < d.holdDepth    && absAlong < (d.halfSpan + 0.80);

        if (inTrigger) {
          // Lock swing direction when first entering the push zone so door swings AWAY from player
          // and never flips back in their face as they cross signedPerp = 0!
          if (d.activeDir === 0) {
            d.activeDir = signedPerp <= 0 ? 1 : -1;
          }
          // Progressive push feel: yields immediately on approach, swings full 100% as you push through
          const pushFrac = Math.min(
            1.0,
            0.32 + 0.68 * Math.max(0, (d.triggerDepth - absPerp) / Math.max(0.25, d.triggerDepth - 0.72))
          );
          if (pushFrac > d.maxPush) d.maxPush = pushFrac;
          d.holdTimer = d.holdSeconds;

          if (d.mode === 'slide') {
            d.targetValue = d.closedOffset + (d.openOffset - d.closedOffset) * d.maxPush;
          } else {
            const fullOpen = d.activeDir > 0 ? d.pushPositiveAngle : d.pushNegativeAngle;
            d.targetValue = d.closedAngle + (fullOpen - d.closedAngle) * d.maxPush;
          }
        } else if (inHold && d.activeDir !== 0) {
          // Still right beside the open leaf — keep held open cleanly
          d.holdTimer = d.holdSeconds;
        } else if (d.activeDir !== 0) {
          d.holdTimer -= dt;
          if (d.holdTimer <= 0) {
            d.activeDir = 0;
            d.maxPush = 0;
            d.holdTimer = 0;
            d.targetValue = d.mode === 'slide' ? d.closedOffset : d.closedAngle;
          }
        }
      }

      // Snappy responsive open (pushing feel), gentle hydraulic door-closer return
      const restVal = d.mode === 'slide' ? d.closedOffset : d.closedAngle;
      const isOpening = Math.abs(d.targetValue - restVal) >= Math.abs(d.currentValue - restVal);
      const rate = isOpening ? 9.5 : 3.4;
      const alpha = 1 - Math.exp(-rate * dt);
      const nextVal = d.currentValue + (d.targetValue - d.currentValue) * alpha;
      d.currentValue = Math.abs(d.targetValue - nextVal) < 0.001 ? d.targetValue : nextVal;

      if (d.mode === 'swing') {
        d.pivot.rotation.y = d.currentValue;
      } else {
        d.pivot.position[d.axis] = d.baseOffset + d.currentValue;
      }
    }
  };

  scene.onBeforeRenderObservable?.add(() => stepDoors(null));
  scene._updatePushDoors = stepDoors;
}
