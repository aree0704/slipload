// Things dropped from the aircraft that fall under gravity and drift with the wind: cargo crates
// on small parachutes and life rafts. Each reports where it landed to the rule that dropped it.

import * as THREE from '../../vendor/three.module.min.js';
import { mergeParts, box, cone, cylinder } from '../scatter/geometry-merge.js';

const MAX_OBJECTS = 24;
const DUMMY = new THREE.Object3D();
const DRIFT = new THREE.Vector3();

function crateGeometry() {
  return mergeParts([
    box(1.6, 1.3, 1.6, 0, 0, 0, 0xc9954f),
    box(1.7, 0.2, 1.7, 0, 0.35, 0, 0x8a5a2b),
    box(1.7, 0.2, 1.7, 0, -0.35, 0, 0x8a5a2b),
    cone(3.6, 2.2, 8, 0, 3.2, 0, 0xff6a2a, true),
    cylinder(0.03, 0.03, 2.6, 3, 0.7, 0.6, 0.7, 0xffffff),
    cylinder(0.03, 0.03, 2.6, 3, -0.7, 0.6, -0.7, 0xffffff),
  ]);
}

function raftGeometry() {
  return mergeParts([
    cylinder(2.2, 2.2, 0.7, 8, 0, -0.2, 0, 0xff7a1a),
    cylinder(1.5, 1.5, 0.3, 8, 0, 0.3, 0, 0x2a2f38),
    cone(1.7, 1.6, 6, 0, 0.6, 0, 0xffd23c, true),
  ]);
}

export function createFallingObjects() {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const meshes = {
    crate: new THREE.InstancedMesh(crateGeometry(), material, MAX_OBJECTS),
    raft: new THREE.InstancedMesh(raftGeometry(), material, MAX_OBJECTS),
  };
  const group = new THREE.Group();
  group.name = 'falling-objects';
  for (const key of Object.keys(meshes)) {
    meshes[key].name = `dropped-${key}`;
    meshes[key].frustumCulled = false;
    meshes[key].count = 0;
    group.add(meshes[key]);
  }
  const objects = [];
  return {
    group,
    objects,
    // kind: 'crate' | 'raft'; onLand(object) is called once when it reaches the surface.
    drop(kind, pos, vel, onLand) {
      if (objects.length >= MAX_OBJECTS) objects.shift();
      const o = { kind, x: pos.x, y: pos.y - 1.5, z: pos.z, vx: vel.x * 0.85, vy: Math.min(vel.y, 0) - 1, vz: vel.z * 0.85, landed: false, onLand, spin: 0, age: 0 };
      objects.push(o);
      return o;
    },
    update(dt, env, wind) {
      wind.drift(DRIFT);
      const counts = { crate: 0, raft: 0 };
      for (const o of objects) {
        o.age += dt;
        if (!o.landed) {
          // Parachute drag: horizontal speed bleeds toward the wind, sink settles near 9 m/s.
          const k = Math.min(1, 0.9 * dt);
          o.vx += (DRIFT.x - o.vx) * k;
          o.vz += (DRIFT.z - o.vz) * k;
          o.vy += (-9 - o.vy) * Math.min(1, 1.6 * dt);
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          o.z += o.vz * dt;
          o.spin += dt * 0.8;
          const ground = Math.max(env.heightAt(o.x, o.z), env.waterLevel ?? -1e9);
          if (o.y <= ground + 0.6) {
            o.y = ground + 0.6;
            o.landed = true;
            o.onWater = ground <= (env.waterLevel ?? -1e9) + 0.01;
            if (o.onLand) o.onLand(o);
          }
        } else if (o.onWater) {
          o.y = (env.waterLevel ?? 0) + 0.4 + Math.sin(o.age * 2) * 0.15;
        }
        DUMMY.position.set(o.x, o.y, o.z);
        DUMMY.rotation.set(0, o.spin, 0);
        DUMMY.scale.setScalar(o.kind === 'crate' && o.landed ? 1.6 : 1.8);
        DUMMY.updateMatrix();
        const mesh = meshes[o.kind];
        mesh.setMatrixAt(counts[o.kind]++, DUMMY.matrix);
      }
      for (const key of Object.keys(meshes)) {
        meshes[key].count = counts[key];
        meshes[key].instanceMatrix.needsUpdate = true;
      }
    },
    clear() {
      objects.length = 0;
    },
  };
}
