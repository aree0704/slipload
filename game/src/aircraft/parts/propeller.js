// Propeller: spinner, blades that turn at low RPM and a translucent disc with a tip ring at speed.

import * as THREE from '../../../vendor/three.module.min.js';

export function buildPropeller(mount, materials, index) {
  const group = new THREE.Group();
  group.name = `propeller-${index + 1}`;
  group.position.set(mount.x, mount.y, mount.z);

  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), materials.accent);
  spinner.rotation.x = -Math.PI / 2;
  spinner.position.z = -0.22;
  spinner.name = 'spinner';
  group.add(spinner);

  const blades = new THREE.Group();
  blades.name = 'propeller-blades';
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, mount.radius, 0.04), materials.dark);
    blade.position.y = mount.radius / 2;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.14, 0.045), materials.propTip);
    tip.position.y = mount.radius - 0.07;
    const arm = new THREE.Group();
    arm.rotation.z = (i / 3) * Math.PI * 2;
    blade.rotation.y = 0.35;
    arm.add(blade, tip);
    blades.add(arm);
  }
  group.add(blades);

  const disc = new THREE.Mesh(new THREE.CircleGeometry(mount.radius, 64), materials.propDisc);
  // Rotating translucent sectors suggest the blade sweep even at full RPM.
  const alpha = [];
  const coords = disc.geometry.attributes.position;
  for (let i = 0; i < coords.count; i++) {
    const phi = Math.atan2(coords.getY(i), coords.getX(i));
    alpha.push(1, 1, 1, i === 0 ? 0.7 : 0.32 + Math.pow(Math.cos(1.5 * phi), 8) * 1.8);
  }
  disc.geometry.setAttribute("color", new THREE.Float32BufferAttribute(alpha, 4));
  disc.material.vertexColors = true;
  disc.position.z = -0.03;
  disc.name = 'propeller-disc';
  disc.renderOrder = 5;
  group.add(disc);
  const ring = new THREE.Mesh(new THREE.RingGeometry(mount.radius * 0.94, mount.radius, 64), materials.propTip);
  ring.position.z = -0.035;
  ring.name = 'propeller-tip-ring';
  ring.renderOrder = 6;
  group.add(ring);
  return { group, blades, disc, ring };
}

// Spins the blades and cross-fades to the disc as RPM rises.
export function animatePropeller(prop, rpm, dt) {
  prop.blades.rotation.z += (rpm / 60) * Math.PI * 2 * dt * 0.35;
  prop.disc.rotation.z = prop.blades.rotation.z;
  const blur = Math.min(1, Math.max(0, (rpm - 500) / 900));
  prop.blades.visible = blur < 0.98;
  prop.disc.visible = blur > 0.02 && !prop.fromSeat;
  prop.ring.visible = blur > 0.02 && !prop.fromSeat;
  if (prop.fromSeat) prop.blades.visible = false;
}
