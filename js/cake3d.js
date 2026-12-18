// 3D birthday cake: tap candles (or blow into the mic) to blow them out, then fireworks.
import * as THREE from 'three';
import { C, mat, buildRooster, glowSprite, glowTexture } from './shared3d.js';

function bandTexture(text) {
  // one phrase per half of the cake; texture repeats twice around it
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 128;
  const g = c.getContext('2d');
  let size = 64;
  do { g.font = `600 ${size}px "Playfair Display", serif`; size -= 2; } while (g.measureText(text).width > 1940 && size > 20);
  g.fillStyle = '#f6dc9a';
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.fillText(text, 1024, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = 2;
  tex.anisotropy = 4;
  return tex;
}

function stripeTexture(a, b) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = b; g.lineWidth = 10;
  for (let i = -64; i < 128; i += 22) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function initCake(canvas, { age = 57, onAllOut, onBlowOne } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  const lookAt = new THREE.Vector3(0, 2.3, 0);

  const hemi = new THREE.HemisphereLight(0xffe7c4, 0x2a0a0e, 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0dd, 1.3);
  key.position.set(4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2 });
  scene.add(key);

  const cake = new THREE.Group();
  scene.add(cake);
  const add = (geo, m, p, s, parent = cake) => {
    const mesh = new THREE.Mesh(geo, m);
    if (p) mesh.position.set(...p);
    if (s) mesh.scale.set(...s);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const smooth = { flatShading: false };
  const cream = mat(C.cream, { ...smooth, roughness: 0.7 });
  const red = mat(C.red, smooth);
  const goldM = mat(C.gold, { ...smooth, metalness: 0.7, roughness: 0.25 });
  const light = mat(0xfff0cc, smooth);

  // plate
  add(new THREE.CylinderGeometry(3.35, 3.1, 0.18, 64), mat(0xffffff, { ...smooth, metalness: 0.2, roughness: 0.3 }), [0, 0.09, 0]);
  add(new THREE.TorusGeometry(3.3, 0.06, 8, 96), goldM, [0, 0.18, 0]).rotation.x = Math.PI / 2;
  // bottom tier
  add(new THREE.CylinderGeometry(2.5, 2.5, 1.5, 64), red, [0, 0.93, 0]);
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(2.515, 2.515, 0.55, 96, 1, true),
    new THREE.MeshStandardMaterial({ map: bandTexture(`✦ Chúc Mừng Sinh Nhật Mẹ ✦ ${age} tuổi ✦ Phúc Thọ An Khang `), transparent: true, roughness: 0.5 }),
  );
  band.position.y = 0.82;
  cake.add(band);
  add(new THREE.TorusGeometry(2.47, 0.15, 12, 96), cream, [0, 1.68, 0]).rotation.x = Math.PI / 2;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const l = 1.2 + (i % 3) * 0.5;
    add(new THREE.SphereGeometry(0.12, 12, 10), cream, [Math.cos(a) * 2.5, 1.58 - l * 0.08, Math.sin(a) * 2.5], [1, l, 0.9]);
  }
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    add(new THREE.SphereGeometry(0.09, 10, 8), goldM, [Math.cos(a) * 2.52, 0.3, Math.sin(a) * 2.52]);
  }
  // top tier
  add(new THREE.CylinderGeometry(1.7, 1.7, 1.0, 64), light, [0, 2.18, 0]);
  add(new THREE.TorusGeometry(1.68, 0.12, 12, 80), cream, [0, 2.68, 0]).rotation.x = Math.PI / 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    add(new THREE.SphereGeometry(0.08, 10, 8), red, [Math.cos(a) * 1.72, 1.78, Math.sin(a) * 1.72]);
  }
  // strawberries on top edge
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    add(new THREE.SphereGeometry(0.14, 12, 10), red, [Math.cos(a) * 1.5, 2.8, Math.sin(a) * 1.5], [1, 1.25, 1]);
  }

  // rooster topper
  const topper = buildRooster();
  topper.pivot.scale.setScalar(0.22);
  topper.pivot.position.y = 2.7;
  topper.pivot.rotation.y = -0.5;
  cake.add(topper.pivot);

  // candles
  const candles = [];
  const hit = [];
  const flameInner = new THREE.MeshBasicMaterial({ color: 0xfff4c0 });
  const flameOuter = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.75 });
  const stripes = [stripeTexture('#fbf3e2', '#d62f3a'), stripeTexture('#f6dc9a', '#b3202a')];
  const COUNT = 5;
  for (let i = 0; i < COUNT; i++) {
    const a = (i / COUNT) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * 1.15, z = Math.sin(a) * 1.15;
    const g = new THREE.Group();
    g.position.set(x, 2.68, z);
    cake.add(g);
    add(new THREE.CylinderGeometry(0.085, 0.085, 0.95, 16), new THREE.MeshStandardMaterial({ map: stripes[i % 2], roughness: 0.6 }), [0, 0.475, 0], null, g);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), mat(0x2a1a10), [0, 1.02, 0], null, g);
    const flame = new THREE.Group();
    flame.position.y = 1.2;
    g.add(flame);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), flameOuter);
    outer.scale.set(0.11, 0.24, 0.11);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), flameInner);
    inner.scale.set(0.06, 0.14, 0.06);
    inner.position.y = -0.03;
    flame.add(outer, inner, glowSprite(0xffb050, 1.3, 0.9));
    const pl = new THREE.PointLight(0xffa040, 1.6, 6, 1.6);
    pl.position.y = 1.25;
    g.add(pl);
    const target = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 1.9, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    target.position.y = 0.9;
    target.userData.index = i;
    g.add(target);
    hit.push(target);
    candles.push({ g, flame, pl, lit: true, k: 1, phase: Math.random() * 10 });
  }

  // smoke + fireworks particles
  const smokeMat = new THREE.SpriteMaterial({ map: glowTexture(), color: 0xbbbbbb, transparent: true, depthWrite: false, opacity: 0.5 });
  const smokes = [];
  function puff(c) {
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Sprite(smokeMat.clone());
      s.position.set(0, 1.2, 0);
      s.scale.setScalar(0.2);
      s.userData = { vy: 0.012 + Math.random() * 0.01, vx: (Math.random() - 0.5) * 0.008, life: 0, delay: i * 0.08 };
      c.g.add(s);
      smokes.push(s);
    }
  }

  const fireworks = [];
  const palette = [0xffd27a, 0xff5a4a, 0xffffff, 0xe8b64c, 0xff8ad0, 0x9fe8ff];
  function launch() {
    const n = 220;
    const pos = new Float32Array(n * 3);
    const vel = [];
    const origin = new THREE.Vector3((Math.random() - 0.5) * 12, 3 + Math.random() * 2.5, -5 - Math.random() * 4);
    for (let i = 0; i < n; i++) {
      pos.set([origin.x, origin.y, origin.z], i * 3);
      const v = new THREE.Vector3().randomDirection().multiplyScalar(0.09 + Math.random() * 0.07);
      vel.push(v);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({
      size: 0.55, map: glowTexture(), color: palette[(Math.random() * palette.length) | 0],
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, m);
    scene.add(pts);
    fireworks.push({ pts, vel, life: 0 });
  }
  let showUntil = 0;

  // sizing
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // interaction
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false, lastX = 0, downX = 0, downY = 0, spin = 0, spinVel = 0.004;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hit, false).filter((h) => candles[h.object.userData.index].lit);
    return hits.length ? hits[0].object.userData.index : -1;
  }
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = downX = e.clientX; downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragging) {
      const dx = e.clientX - lastX;
      spin += dx * 0.01;
      spinVel = dx * 0.01;
      lastX = e.clientX;
    } else if (e.pointerType === 'mouse') {
      canvas.style.cursor = pick(e) >= 0 ? 'pointer' : 'grab';
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 8) {
      const i = pick(e);
      if (i >= 0) blow(i);
    }
  });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  function blow(i) {
    const c = candles[i];
    if (!c.lit) return;
    c.lit = false;
    puff(c);
    onBlowOne && onBlowOne(litCount());
    if (litCount() === 0) {
      showUntil = performance.now() + 6000;
      onAllOut && onAllOut();
    }
  }
  const litCount = () => candles.filter((c) => c.lit).length;

  let wind = 0;
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  let last = performance.now();
  let t = 0, nextFw = 0;

  function frame() {
    requestAnimationFrame(frame);
    const nowT = performance.now(); const dt = Math.min((nowT - last) / 1000, 0.05); last = nowT;
    if (!visible) return;
    t += dt;

    if (!dragging) { spin += spinVel; spinVel += (0.004 - spinVel) * 0.03; }
    cake.rotation.y = spin;

    candles.forEach((c) => {
      c.k += ((c.lit ? 1 : 0) - c.k) * (c.lit ? 0.08 : 0.25);
      const fl = 1 + Math.sin(t * 18 + c.phase) * 0.06 + Math.sin(t * 31 + c.phase * 2) * 0.04;
      c.flame.scale.set(c.k * (1 + wind * 0.3), c.k * fl * (1 - wind * 0.3), c.k);
      c.flame.rotation.z = Math.sin(t * 7 + c.phase) * 0.08 + wind * 0.7;
      c.flame.visible = c.k > 0.02;
      c.pl.intensity = 1.6 * c.k * fl * (1 - wind * 0.4);
    });
    for (let i = smokes.length - 1; i >= 0; i--) {
      const s = smokes[i], u = s.userData;
      u.life += dt;
      if (u.life < u.delay) { s.visible = false; continue; }
      s.visible = true;
      s.position.y += u.vy; s.position.x += u.vx + Math.sin(u.life * 4) * 0.003;
      s.scale.setScalar(0.2 + (u.life - u.delay) * 0.5);
      s.material.opacity = Math.max(0, 0.45 - (u.life - u.delay) * 0.25);
      if (s.material.opacity <= 0) { s.parent.remove(s); smokes.splice(i, 1); }
    }

    const now = performance.now();
    if (now < showUntil && now > nextFw) { launch(); nextFw = now + 280 + Math.random() * 380; }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.life += dt;
      const p = f.pts.geometry.attributes.position;
      f.vel.forEach((v, j) => {
        v.y -= 0.0012; v.multiplyScalar(0.985);
        p.setXYZ(j, p.getX(j) + v.x, p.getY(j) + v.y, p.getZ(j) + v.z);
      });
      p.needsUpdate = true;
      f.pts.material.opacity = Math.max(0, 1 - f.life / 1.9);
      if (f.life > 1.9) { scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); fireworks.splice(i, 1); }
    }

    // room darkens slightly as candles go out
    hemi.intensity = 0.55 + 0.35 * (candles.reduce((s, c) => s + c.k, 0) / COUNT);

    const narrow = camera.aspect < 0.9;
    camera.position.set(Math.sin(t * 0.2) * 0.4, narrow ? 6.6 : 6.0, narrow ? 13.5 : 11.2);
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  }
  frame();

  return {
    blowOne() {
      const lit = candles.map((c, i) => (c.lit ? i : -1)).filter((i) => i >= 0);
      if (lit.length) blow(lit[(Math.random() * lit.length) | 0]);
    },
    relight() { candles.forEach((c) => { c.lit = true; }); showUntil = 0; },
    setWind(v) { wind = Math.min(1, v); },
    litCount,
  };
}
