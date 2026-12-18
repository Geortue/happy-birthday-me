// Cake scene: tap candles (or blow into the mic) to put them out, then fireworks.
import * as THREE from 'three';
import { createRenderer, fitToCanvas, startLoop, toNDC, createSpinControls } from './runtime.js';
import { buildCake, CANDLE_COUNT } from './cakeModel.js';
import { LIGHT_INTENSITY } from './candle.js';
import { createSmoke } from './smoke.js';
import { createFireworks } from './fireworks.js';

const IDLE_SPIN = 0.004;

function addLights(scene) {
  const hemi = new THREE.HemisphereLight(0xffe7c4, 0x2a0a0e, 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0dd, 1.3);
  key.position.set(4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2 });
  scene.add(key);
  return hemi;
}

export function initCake(canvas, { age, onBlowOne, onAllOut } = {}) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  const lookAt = new THREE.Vector3(0, 2.3, 0);
  const hemi = addLights(scene);
  fitToCanvas(canvas, renderer, camera);

  const cake = buildCake({ age });
  scene.add(cake.group);
  const smoke = createSmoke();
  const fireworks = createFireworks(scene);

  // candle state: lit flag plus k, an eased 0..1 "how lit" value used for animation
  const candles = cake.candles.map((c) => ({ ...c, lit: true, k: 1, phase: Math.random() * 10 }));
  const litCount = () => candles.filter((c) => c.lit).length;

  function blow(i) {
    const c = candles[i];
    if (!c.lit) return;
    c.lit = false;
    smoke.puff(c.group);
    const left = litCount();
    onBlowOne && onBlowOne(left);
    if (left === 0) {
      fireworks.celebrate();
      onAllOut && onAllOut();
    }
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const targets = candles.map((c) => c.target);
  function pick(e) {
    raycaster.setFromCamera(toNDC(e, canvas, ndc), camera);
    const hit = raycaster.intersectObjects(targets, false).find((h) => candles[h.object.userData.index].lit);
    return hit ? hit.object.userData.index : -1;
  }
  const input = createSpinControls(canvas, {
    sensitivity: 0.01,
    onTap: (e) => { const i = pick(e); if (i >= 0) blow(i); },
    onHover: (e) => { canvas.style.cursor = pick(e) >= 0 ? 'pointer' : 'grab'; },
  });
  input.vel = IDLE_SPIN;

  let wind = 0, t = 0;
  startLoop(canvas, (dt) => {
    t += dt;
    if (!input.dragging) { input.spin += input.vel; input.vel += (IDLE_SPIN - input.vel) * 0.03; } // ease back to idle spin
    cake.group.rotation.y = input.spin;

    candles.forEach((c) => {
      c.k += ((c.lit ? 1 : 0) - c.k) * (c.lit ? 0.08 : 0.25);
      const flicker = 1 + Math.sin(t * 18 + c.phase) * 0.06 + Math.sin(t * 31 + c.phase * 2) * 0.04;
      c.flame.scale.set(c.k * (1 + wind * 0.3), c.k * flicker * (1 - wind * 0.3), c.k);
      c.flame.rotation.z = Math.sin(t * 7 + c.phase) * 0.08 + wind * 0.7;
      c.flame.visible = c.k > 0.02;
      c.light.intensity = LIGHT_INTENSITY * c.k * flicker * (1 - wind * 0.4);
    });
    smoke.update(dt);
    fireworks.update(dt);

    // the room dims slightly as candles go out
    hemi.intensity = 0.55 + 0.35 * (candles.reduce((s, c) => s + c.k, 0) / CANDLE_COUNT);

    const narrow = camera.aspect < 0.9;
    camera.position.set(Math.sin(t * 0.2) * 0.4, narrow ? 6.6 : 6.0, narrow ? 13.5 : 11.2);
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  });

  return {
    blowOne() {
      const lit = candles.map((c, i) => (c.lit ? i : -1)).filter((i) => i >= 0);
      if (lit.length) blow(lit[(Math.random() * lit.length) | 0]);
    },
    relight() {
      candles.forEach((c) => { c.lit = true; });
      fireworks.stop();
    },
    setWind(v) { wind = Math.min(1, v); },
    litCount,
  };
}
