// Hero scene: spinning 3D rooster on a golden pedestal, floating lanterns, sparkles.
import * as THREE from 'three';
import { C, mat, buildRooster, buildLantern, glowTexture } from './shared3d.js';

export function initHero(canvas, { onCrow } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x7a1018, 14, 34);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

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

  // Pedestal (a golden medallion stage)
  const stage = new THREE.Group();
  scene.add(stage);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.45, 48), mat(C.deep, { flatShading: false }));
  ped.position.y = -0.225;
  ped.receiveShadow = true;
  stage.add(ped);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.04, 48), mat(C.red, { flatShading: false }));
  top.position.y = 0.01;
  top.receiveShadow = true;
  stage.add(top);
  const ringMat = mat(C.gold, { metalness: 0.7, roughness: 0.25, flatShading: false });
  for (const [r, y] of [[2.62, 0.0], [2.8, -0.45]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 10, 80), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    stage.add(ring);
  }
  // little gold coins around the stage edge
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), ringMat);
    coin.position.set(Math.cos(a) * 2.72, -0.22, Math.sin(a) * 2.72);
    coin.rotation.order = 'YXZ'; // face each coin outward
    coin.rotation.set(Math.PI / 2, Math.PI / 2 - a, 0);
    stage.add(coin);
  }

  const rooster = buildRooster();
  rooster.pivot.scale.setScalar(0.82);
  stage.add(rooster.pivot);

  // Lanterns
  const lanterns = [];
  // Two arrangements: centred (phones/tablets) and wide (text left, rooster right)
  const SPOTS = {
    narrow: [
      [-6.8, 3.6, -3], [6.6, 4.2, -2.5], [-4.6, 6.2, -9], [5.2, 6.6, -10],
      [-11, 2.6, -11], [11.5, 3.0, -11], [-1.5, 8.0, -15], [-9.5, 7.0, -16], [10, 7.6, -17],
    ],
    wide: [
      [-1, 6.6, -3], [5.8, 6.0, -5], [9.5, 3.5, -9], [-7.5, 6.3, -10],
      [-14, 6.6, -14], [-3, 7.6, -15], [3, 8.0, -13], [13, 6.5, -15], [8, 0.8, -14],
    ],
  };
  SPOTS.narrow.forEach((_, i) => {
    const l = buildLantern();
    l.userData = { base: 0, phase: i * 1.3, spin: (i % 2 ? 1 : -1) * (0.2 + (i % 3) * 0.1) };
    scene.add(l);
    lanterns.push(l);
  });
  function placeLanterns(set) {
    lanterns.forEach((l, i) => {
      const [x, y, z] = set[i];
      l.position.set(x, y, z);
      l.userData.base = y;
    });
  }

  // Golden sparkles drifting upward
  const N = 520;
  const sp = new Float32Array(N * 3);
  const speeds = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    sp[i * 3] = (Math.random() - 0.5) * 26;
    sp[i * 3 + 1] = Math.random() * 14 - 3;
    sp[i * 3 + 2] = -Math.random() * 16 + 4;
    speeds[i] = 0.004 + Math.random() * 0.012;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    size: 0.16, map: glowTexture(), color: 0xffd27a, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(sparks);

  // Framing
  const lookAt = new THREE.Vector3();
  let baseZ = 15, offX = 0;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the rooster in the upper part of the screen; pull back on portrait screens
    const a = camera.aspect;
    const wide = a >= 1.2 && w >= 900; // side-by-side layout: text left, rooster right
    if (wide) {
      baseZ = 14.5;
      offX = -Math.tan(THREE.MathUtils.degToRad(17)) * baseZ * a * 0.48;
      lookAt.set(offX, 1.7, 0);
      placeLanterns(SPOTS.wide);
    } else {
      placeLanterns(SPOTS.narrow);
      offX = 0;
      baseZ = a < 0.8 ? 21 : 19;
      lookAt.set(0, a < 0.8 ? -2.2 : -2.6, 0);
    }
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Interaction: drag to spin, tap the rooster to make it crow
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false, lastX = 0, downX = 0, downY = 0, spinVel = 0, spin = 0;
  const mouse = { x: 0, y: 0 };
  const hitRooster = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects(rooster.meshes, false).length > 0;
  };
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = downX = e.clientX; downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (dragging) {
      spinVel = (e.clientX - lastX) * 0.008;
      spin += spinVel;
      lastX = e.clientX;
    } else if (e.pointerType === 'mouse') {
      canvas.style.cursor = hitRooster(e) ? 'pointer' : 'grab';
    }
  });
  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 8 && hitRooster(e)) crow();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  let crowT = -1, hopT = -1;
  function crow() {
    crowT = 0; hopT = 0;
    onCrow && onCrow();
  }

  // Render loop, paused when the hero is off-screen
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  let t = 0;

  function frame() {
    requestAnimationFrame(frame);
    const nowT = performance.now(); const dt = Math.min((nowT - last) / 1000, 0.05); last = nowT;
    if (!visible) return;
    t += reduce ? dt * 0.25 : dt;

    if (!dragging) { spin += spinVel; spinVel *= 0.95; }
    rooster.pivot.rotation.y = -0.65 + Math.sin(t * 0.45) * 0.75 + spin;

    // idle life: breathing, pecking, tail sway
    rooster.pivot.scale.y = 0.82 * (1 + Math.sin(t * 2.2) * 0.012);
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

    lanterns.forEach((l) => {
      const u = l.userData;
      l.position.y = u.base + Math.sin(t * 0.8 + u.phase) * 0.35;
      l.rotation.y += u.spin * dt;
      l.rotation.z = Math.sin(t * 0.7 + u.phase) * 0.06;
    });

    const p = sparkGeo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      p[i * 3 + 1] += speeds[i] * (reduce ? 0.3 : 1);
      p[i * 3] += Math.sin(t + i) * 0.002;
      if (p[i * 3 + 1] > 12) p[i * 3 + 1] = -3;
    }
    sparkGeo.attributes.position.needsUpdate = true;

    // gentle parallax towards the pointer
    camera.position.x += (offX + mouse.x * 1.6 - camera.position.x) * 0.04;
    camera.position.y += ((offX ? 4.2 : 3.2) - mouse.y * 1.0 - camera.position.y) * 0.04;
    camera.position.z = baseZ;
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  }
  frame();
  return { crow };
}
