// Wisps of smoke that rise from a candle after it is blown out.
import * as THREE from 'three';
import { glowTexture } from './textures.js';

export function createSmoke() {
  const base = new THREE.SpriteMaterial({ map: glowTexture(), color: 0xbbbbbb, transparent: true, depthWrite: false, opacity: 0.5 });
  const wisps = [];

  /** Release a puff from `parent` (a candle group), at the flame's height. */
  function puff(parent) {
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Sprite(base.clone());
      s.position.set(0, 1.2, 0);
      s.scale.setScalar(0.2);
      s.userData = { vy: 0.012 + Math.random() * 0.01, vx: (Math.random() - 0.5) * 0.008, life: 0, delay: i * 0.08 };
      parent.add(s);
      wisps.push(s);
    }
  }

  function update(dt) {
    for (let i = wisps.length - 1; i >= 0; i--) {
      const s = wisps[i], u = s.userData;
      u.life += dt;
      if (u.life < u.delay) { s.visible = false; continue; }
      s.visible = true;
      const age = u.life - u.delay;
      s.position.y += u.vy;
      s.position.x += u.vx + Math.sin(u.life * 4) * 0.003;
      s.scale.setScalar(0.2 + age * 0.5);
      s.material.opacity = Math.max(0, 0.45 - age * 0.25);
      if (s.material.opacity <= 0) {
        s.parent.remove(s);
        s.material.dispose();
        wisps.splice(i, 1);
      }
    }
  }
  return { puff, update };
}
