// Golden sparkles drifting upward through the hero scene.
import * as THREE from 'three';
import { glowTexture } from './textures.js';

export function createSparkles(count = 520) {
  const pos = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 1] = Math.random() * 14 - 3;
    pos[i * 3 + 2] = -Math.random() * 16 + 4;
    speeds[i] = 0.004 + Math.random() * 0.012;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.16, map: glowTexture(), color: 0xffd27a, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));

  /** t: scene time in seconds; speed: 1 normally, lower for reduced motion. */
  function update(t, speed = 1) {
    const p = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      p[i * 3 + 1] += speeds[i] * speed;
      p[i * 3] += Math.sin(t + i) * 0.002;
      if (p[i * 3 + 1] > 12) p[i * 3 + 1] = -3;
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { points, update };
}
