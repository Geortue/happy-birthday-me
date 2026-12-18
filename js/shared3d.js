// Shared 3D building blocks: the Kỷ Dậu (Earth Rooster), lanterns, glow textures.
import * as THREE from 'three';

export const C = {
  red: 0xd62f3a,
  deep: 0x7a1018,
  gold: 0xe8b64c,
  ochre: 0xc98b3a,
  cream: 0xfbf3e2,
  ink: 0x24140c,
};

export const mat = (color, opts = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08, flatShading: true, ...opts });

let _glow;
export function glowTexture() {
  if (_glow) return _glow;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,.6)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  _glow.colorSpace = THREE.SRGBColorSpace;
  return _glow;
}

export function glowSprite(color, scale, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color, transparent: true, opacity,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  s.scale.setScalar(scale);
  return s;
}

// Tube along a curve that tapers to a point: used for the sickle tail feathers.
function taperedTube(curve, radius, segs = 32, radial = 6) {
  const geo = new THREE.TubeGeometry(curve, segs, radius, radial, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, center);
    const k = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) * (1 - t * 0.55);
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(k).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Low-poly rooster built from primitives. Faces +x. Returns
 * { pivot, head, tail, meshes } where pivot is centred for spinning.
 */
export function buildRooster() {
  const root = new THREE.Group();
  const meshes = [];
  const red = mat(C.red);
  const deep = mat(C.deep);
  const gold = mat(C.gold, { metalness: 0.45, roughness: 0.35 });
  const ochre = mat(C.ochre);
  const cream = mat(C.cream, { flatShading: false });
  const ink = mat(C.ink, { flatShading: false, roughness: 0.15 });

  const add = (geo, m, p, s, r, parent = root) => {
    const mesh = new THREE.Mesh(geo, m);
    if (p) mesh.position.set(...p);
    if (s) mesh.scale.set(...s);
    if (r) mesh.rotation.set(...r);
    mesh.castShadow = true;
    parent.add(mesh);
    meshes.push(mesh);
    return mesh;
  };

  // Body + breast
  add(new THREE.SphereGeometry(1, 16, 12), red, [0, 1.75, 0], [1.25, 1, 0.85], [0, 0, 0.22]);
  add(new THREE.SphereGeometry(0.78, 14, 10), red, [0.72, 2.0, 0], [1, 1.12, 0.92]);
  // Wings
  for (const z of [0.7, -0.7]) {
    add(new THREE.SphereGeometry(0.7, 14, 10), gold, [-0.15, 1.8, z], [1.18, 0.62, 0.3], [0, 0, 0.35]);
    add(new THREE.SphereGeometry(0.5, 12, 8), ochre, [-0.55, 1.7, z * 1.02], [1.2, 0.45, 0.25], [0, 0, 0.5]);
  }

  // Head group: pivot at base of the neck so it can tilt back to crow.
  const head = new THREE.Group();
  head.position.set(0.72, 2.3, 0);
  root.add(head);
  add(new THREE.CylinderGeometry(0.33, 0.58, 1.2, 12), ochre, [0.2, 0.45, 0], null, [0, 0, -0.35], head);
  // hackle feathers (neck ruff)
  add(new THREE.ConeGeometry(0.7, 0.9, 12), gold, [0.08, 0.15, 0], null, [0, 0, -0.3], head);
  add(new THREE.SphereGeometry(0.46, 14, 12), ochre, [0.42, 1.05, 0], null, null, head);
  // comb
  [[0.18, 1.48, 0.15], [0.36, 1.6, 0.2], [0.55, 1.58, 0.19], [0.72, 1.45, 0.15]].forEach(([x, y, s]) =>
    add(new THREE.SphereGeometry(1, 10, 8), red, [x, y, 0], [s * 0.85, s * 1.35, s * 0.55], null, head));
  // beak
  add(new THREE.ConeGeometry(0.14, 0.44, 8), gold, [0.98, 1.0, 0], null, [0, 0, -Math.PI / 2], head);
  // wattle
  add(new THREE.SphereGeometry(0.15, 10, 8), red, [0.82, 0.66, 0], [1, 1.8, 0.75], null, head);
  // eyes
  for (const s of [1, -1]) {
    add(new THREE.SphereGeometry(0.1, 12, 10), cream, [0.64, 1.16, 0.36 * s], null, null, head);
    add(new THREE.SphereGeometry(0.065, 12, 10), ink, [0.68, 1.17, 0.42 * s], null, null, head);
  }

  // Tail: fan of tapered sickle feathers
  const tail = new THREE.Group();
  tail.position.set(-1.0, 2.0, 0);
  root.add(tail);
  const tailMats = [deep, gold, red, ochre, deep, gold, red, ochre, deep];
  const n = tailMats.length;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const z = (f - 0.5) * 0.7;
    const h = 1.0 + Math.sin(f * Math.PI) * 0.55;
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 0, z * 0.4),
      new THREE.Vector3(-0.2, 1.5 * h, z),
      new THREE.Vector3(-1.5 * h, 2.0 * h, z * 1.6),
      new THREE.Vector3(-1.9 * h, 0.4 * h - f * 0.4, z * 2.2),
    );
    add(taperedTube(curve, 0.2), tailMats[i], null, [1, 1, 0.6], null, tail);
  }

  // Legs and feet
  const legGeo = new THREE.CylinderGeometry(0.075, 0.075, 1.15, 8);
  const toeGeo = new THREE.CylinderGeometry(0.045, 0.03, 0.48, 6);
  toeGeo.translate(0, 0.24, 0);
  for (const z of [0.32, -0.32]) {
    add(legGeo, gold, [0.2, 0.6, z]);
    const foot = new THREE.Group();
    foot.position.set(0.2, 0.05, z);
    root.add(foot);
    for (const a of [-0.55, 0, 0.55, Math.PI]) {
      add(toeGeo, gold, null, a === Math.PI ? [1, 0.55, 1] : null, [0, a, -Math.PI / 2], foot);
    }
  }

  // Centre horizontally so it spins nicely
  const box = new THREE.Box3().setFromObject(root);
  const c = box.getCenter(new THREE.Vector3());
  root.position.x -= c.x;
  root.position.z -= c.z;
  const pivot = new THREE.Group();
  pivot.add(root);
  return { pivot, head, tail, meshes, height: box.max.y };
}

export function buildLantern() {
  const g = new THREE.Group();
  const pts = [];
  for (let k = 0; k <= 12; k++) {
    const t = -Math.PI / 2 + (k / 12) * Math.PI;
    pts.push(new THREE.Vector2(0.18 + 0.48 * Math.cos(t), 0.68 * Math.sin(t)));
  }
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 14),
    new THREE.MeshStandardMaterial({
      color: 0xd62f3a, emissive: 0xff3a22, emissiveIntensity: 0.85,
      roughness: 0.6, flatShading: true, side: THREE.DoubleSide,
    }),
  );
  g.add(body);
  const gold = mat(C.gold, { metalness: 0.5, roughness: 0.35 });
  const cap = new THREE.CylinderGeometry(0.24, 0.26, 0.12, 14);
  const top = new THREE.Mesh(cap, gold); top.position.y = 0.72; g.add(top);
  const bot = new THREE.Mesh(cap, gold); bot.position.y = -0.72; g.add(bot);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.55, 8), gold);
  tassel.position.y = -1.08; tassel.rotation.x = Math.PI; g.add(tassel);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 4, 4), mat(0x3a1a10));
  string.position.y = 2.75; g.add(string);
  const glow = glowSprite(0xff6a2a, 3.4, 0.55);
  g.add(glow);
  return g;
}
