// Particle fireworks: call celebrate() to fire bursts for a few seconds.
import * as THREE from 'three';
import { glowTexture } from './textures.js';

const PALETTE = [0xffd27a, 0xff5a4a, 0xffffff, 0xe8b64c, 0xff8ad0, 0x9fe8ff];
const LIFE = 1.9; // seconds each burst stays visible

export function createFireworks(scene) {
  const bursts = [];
  let showUntil = 0, nextAt = 0;

  function launch() {
    const n = 220;
    const pos = new Float32Array(n * 3);
    const vel = [];
    const origin = new THREE.Vector3((Math.random() - 0.5) * 12, 3 + Math.random() * 2.5, -5 - Math.random() * 4);
    for (let i = 0; i < n; i++) {
      pos.set([origin.x, origin.y, origin.z], i * 3);
      vel.push(new THREE.Vector3().randomDirection().multiplyScalar(0.09 + Math.random() * 0.07));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.55, map: glowTexture(), color: PALETTE[(Math.random() * PALETTE.length) | 0],
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    scene.add(pts);
    bursts.push({ pts, vel, life: 0 });
  }

  function update(dt) {
    const now = performance.now();
    if (now < showUntil && now > nextAt) { launch(); nextAt = now + 280 + Math.random() * 380; }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      const p = b.pts.geometry.attributes.position;
      b.vel.forEach((v, j) => {
        v.y -= 0.0012;
        v.multiplyScalar(0.985);
        p.setXYZ(j, p.getX(j) + v.x, p.getY(j) + v.y, p.getZ(j) + v.z);
      });
      p.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.life / LIFE);
      if (b.life > LIFE) {
        scene.remove(b.pts);
        b.pts.geometry.dispose();
        b.pts.material.dispose();
        bursts.splice(i, 1);
      }
    }
  }

  return {
    update,
    celebrate(ms = 6000) { showUntil = performance.now() + ms; },
    stop() { showUntil = 0; },
  };
}
