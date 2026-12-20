// Score popups: short gold lines that appear where points were just earned and float upward.
// The mission rules push them with the real points; the HUD projects and draws them.

import * as THREE from '../../vendor/three.module.min.js';

const PROJECTED = new THREE.Vector3();

export function createScorePopups() {
  const list = [];
  return {
    list,
    // text: main line ("+66"), tag: second part ("x2 STREAK"), at: world position, tone: gold|good|bad
    push(text, tag, at, tone, life) {
      list.push({ text, tag: tag || '', x: at.x, y: at.y, z: at.z, age: 0, life: life || 2.6, tone: tone || 'gold', sx: 0, sy: 0, visible: false });
      if (list.length > 6) list.shift();
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].age += dt;
        if (list[i].age >= list[i].life) list.splice(i, 1);
      }
    },
    // Projects every popup to HUD pixels; popups behind the camera slide to a fixed place
    // beside the centre so a gate just flown through still shows its score.
    project(camera, width, height) {
      for (const p of list) {
        PROJECTED.set(p.x, p.y, p.z).project(camera);
        const behind = PROJECTED.z > 1 || Math.abs(PROJECTED.x) > 0.95 || Math.abs(PROJECTED.y) > 0.9;
        if (behind) {
          if (!p.pinned) {
            p.pinned = true;
            p.pinX = width * 0.62;
            p.pinY = height * 0.36;
          }
        }
        if (p.pinned) {
          p.sx = p.pinX;
          p.sy = p.pinY - p.age * 14;
        } else {
          p.sx = (PROJECTED.x * 0.5 + 0.5) * width;
          p.sy = (-PROJECTED.y * 0.5 + 0.5) * height - p.age * 16;
          p.pinX = p.sx;
          p.pinY = p.sy + p.age * 14;
        }
        p.visible = true;
      }
    },
    clear() {
      list.length = 0;
    },
  };
}
