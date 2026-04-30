/**
 * interactionManager.js — Proximity-based section visit detection.
 */

const SECTION_RADIUS = 5.0;

export class InteractionManager {
  constructor(scene, player, questSystem) {
    this._scene  = scene;
    this._player = player;
    this._quest  = questSystem;
    this._sections = [];

    scene.onBeforeRenderObservable.add(() => this._tick());
  }

  registerSections(sections) {
    this._sections.push(...sections);
  }

  _tick() {
    const pp = this._player.position;
    for (const s of this._sections) {
      if (s.visited) continue;
      const pos = s.root.getAbsolutePosition();
      if (BABYLON.Vector3.Distance(pp, pos) < SECTION_RADIUS) {
        s.visited = true;
        this._quest.markSectionVisited(s.id);
      }
    }
  }
}
