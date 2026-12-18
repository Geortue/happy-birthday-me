// Hero scene: the rooster on its stage, floating lanterns and sparkles.
// Drag to spin; tap the rooster to make it crow.
import * as THREE from 'three';
import { createRenderer, fitToCanvas, startLoop, toNDC, createSpinControls } from './runtime.js';
import { buildRooster } from './rooster.js';
import { buildLantern } from './lantern.js';
import { buildStage } from './stage.js';
import { createSparkles } from './sparkles.js';

// Lantern positions for the two layouts: centred (phones/tablets) and wide (text left, rooster right).
const LANTERN_SPOTS = {
  narrow: [
    [-6.8, 3.6, -3], [6.6, 4.2, -2.5], [-4.6, 6.2, -9], [5.2, 6.6, -10],
    [-11, 2.6, -11], [11.5, 3.0, -11], [-1.5, 8.0, -15], [-9.5, 7.0, -16], [10, 7.6, -17],
  ],
  wide: [
    [-1, 6.6, -3], [5.8, 6.0, -5], [9.5, 3.5, -9], [-7.5, 6.3, -10],
    [-14, 6.6, -14], [-3, 7.6, -15], [3, 8.0, -13], [13, 6.5, -15], [8, 0.8, -14],
  ],
};
const ROOSTER_SCALE = 0.82;

function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x5a1010, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 7, bottom: -2 });
  scene.add(key);
  const rim = new THREE.PointLight(0xffc060, 60, 30);
  rim.position.set(-4, 5, -3);
  scene.add(rim);
}

function createLanterns(scene) {
  const lanterns = LANTERN_SPOTS.narrow.map((_, i) => {
    const l = buildLantern();
    l.userData = { base: 0, phase: i * 1.3, spin: (i % 2 ? 1 : -1) * (0.2 + (i % 3) * 0.1) };
    scene.add(l);
    return l;
  });
  return {
    place(spots) {
      lanterns.forEach((l, i) => {
        const [x, y, z] = spots[i];
        l.position.set(x, y, z);
        l.userData.base = y;
      });
    },
    update(t, dt) {
      lanterns.forEach((l) => {
        const u = l.userData;
        l.position.y = u.base + Math.sin(t * 0.8 + u.phase) * 0.35;
        l.rotation.y += u.spin * dt;
        l.rotation.z = Math.sin(t * 0.7 + u.phase) * 0.06;
      });
    },
  };
}

/** Rooster idle life (breathing, pecking, tail sway) plus the crow-and-hop reaction. */
function createRoosterAnimator(rooster) {
  let crowT = -1, hopT = -1;
  return {
    crow() { crowT = 0; hopT = 0; },
    update(t, dt) {
      rooster.pivot.scale.y = ROOSTER_SCALE * (1 + Math.sin(t * 2.2) * 0.012);
      rooster.tail.rotation.z = Math.sin(t * 1.3) * 0.05;
      let headTilt = Math.max(0, Math.sin(t * 0.9) - 0.85) * -1.2; // occasional peck
      if (crowT >= 0) {
        crowT += dt;
        const k = crowT < 0.25 ? crowT / 0.25 : crowT < 1.3 ? 1 : Math.max(0, 1 - (crowT - 1.3) / 0.35);
        headTilt = 0.55 * k + Math.sin(crowT * 40) * 0.03 * k;
        rooster.tail.rotation.z += 0.15 * k;
        if (crowT > 1.7) crowT = -1;
      }
      rooster.head.rotation.z = headTilt;
      let hop = 0;
      if (hopT >= 0) {
        hopT += dt;
        hop = Math.max(0, Math.sin(hopT * Math.PI * 3)) * 0.35 * Math.max(0, 1 - hopT);
        if (hopT > 1) hopT = -1;
      }
      rooster.pivot.position.y = hop;
    },
  };
}

export function initHero(canvas, { onCrow, reducedMotion = false } = {}) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x7a1018, 14, 34);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  addLights(scene);

  const stage = buildStage();
  scene.add(stage);
  const rooster = buildRooster();
  rooster.pivot.scale.setScalar(ROOSTER_SCALE);
  stage.add(rooster.pivot);
  const animator = createRoosterAnimator(rooster);
  const lanterns = createLanterns(scene);
  const sparkles = createSparkles();
  scene.add(sparkles.points);

  // Framing: on wide screens shift the camera so the rooster sits on the right.
  const lookAt = new THREE.Vector3();
  let baseZ = 15, offX = 0;
  fitToCanvas(canvas, renderer, camera, (w) => {
    const a = camera.aspect;
    if (a >= 1.2 && w >= 900) {
      baseZ = 14.5;
      offX = -Math.tan(THREE.MathUtils.degToRad(17)) * baseZ * a * 0.48;
      lookAt.set(offX, 1.7, 0);
      lanterns.place(LANTERN_SPOTS.wide);
    } else {
      offX = 0;
      baseZ = a < 0.8 ? 21 : 19;
      lookAt.set(0, a < 0.8 ? -2.2 : -2.6, 0);
      lanterns.place(LANTERN_SPOTS.narrow);
    }
  });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitsRooster = (e) => {
    raycaster.setFromCamera(toNDC(e, canvas, ndc), camera);
    return raycaster.intersectObjects(rooster.meshes, false).length > 0;
  };
  const crow = () => { animator.crow(); onCrow && onCrow(); };
  const input = createSpinControls(canvas, {
    sensitivity: 0.008,
    onTap: (e) => { if (hitsRooster(e)) crow(); },
    onHover: (e) => { canvas.style.cursor = hitsRooster(e) ? 'pointer' : 'grab'; },
  });

  let t = 0;
  startLoop(canvas, (dt) => {
    t += reducedMotion ? dt * 0.25 : dt;

    if (!input.dragging) { input.spin += input.vel; input.vel *= 0.95; } // coast to a stop
    rooster.pivot.rotation.y = -0.65 + Math.sin(t * 0.45) * 0.75 + input.spin;
    animator.update(t, dt);
    lanterns.update(t, dt);
    sparkles.update(t, reducedMotion ? 0.3 : 1);

    // gentle parallax toward the pointer
    const { x, y } = input.pointer;
    camera.position.x += (offX + x * 1.6 - camera.position.x) * 0.04;
    camera.position.y += ((offX ? 4.2 : 3.2) - y * 1.0 - camera.position.y) * 0.04;
    camera.position.z = baseZ;
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  });

  return { crow };
}
