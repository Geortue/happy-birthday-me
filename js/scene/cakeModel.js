// Two-tier birthday cake with a text band, drips, pearls, strawberries,
// a little rooster on top and a ring of candles.
import * as THREE from 'three';
import { C, mat } from './palette.js';
import { bandTexture, stripeTexture } from './textures.js';
import { buildRooster } from './rooster.js';
import { buildCandle } from './candle.js';

export const CANDLE_COUNT = 5;

/** Returns { group, candles } where candles are buildCandle() results. */
export function buildCake({ age }) {
  const group = new THREE.Group();
  const add = (geo, m, p, s) => {
    const mesh = new THREE.Mesh(geo, m);
    if (p) mesh.position.set(...p);
    if (s) mesh.scale.set(...s);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const ring = (count, radius, y, fn) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      fn(Math.cos(a) * radius, y, Math.sin(a) * radius, i, a);
    }
  };
  const smooth = { flatShading: false };
  const cream = mat(C.cream, { ...smooth, roughness: 0.7 });
  const red = mat(C.red, smooth);
  const gold = mat(C.gold, { ...smooth, metalness: 0.7, roughness: 0.25 });
  const sponge = mat(0xfff0cc, smooth);

  // plate
  add(new THREE.CylinderGeometry(3.35, 3.1, 0.18, 64), mat(0xffffff, { ...smooth, metalness: 0.2, roughness: 0.3 }), [0, 0.09, 0]);
  add(new THREE.TorusGeometry(3.3, 0.06, 8, 96), gold, [0, 0.18, 0]).rotation.x = Math.PI / 2;

  // bottom tier, with its greeting band, cream drips and gold pearls
  add(new THREE.CylinderGeometry(2.5, 2.5, 1.5, 64), red, [0, 0.93, 0]);
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(2.515, 2.515, 0.55, 96, 1, true),
    new THREE.MeshStandardMaterial({ map: bandTexture(`✦ Chúc Mừng Sinh Nhật Mẹ ✦ ${age} tuổi ✦ Phúc Thọ An Khang `), transparent: true, roughness: 0.5 }),
  );
  band.position.y = 0.82;
  group.add(band);
  add(new THREE.TorusGeometry(2.47, 0.15, 12, 96), cream, [0, 1.68, 0]).rotation.x = Math.PI / 2;
  ring(28, 2.5, 1.58, (x, y, z, i) => {
    const len = 1.2 + (i % 3) * 0.5;
    add(new THREE.SphereGeometry(0.12, 12, 10), cream, [x, y - len * 0.08, z], [1, len, 0.9]);
  });
  ring(40, 2.52, 0.3, (x, y, z) => add(new THREE.SphereGeometry(0.09, 10, 8), gold, [x, y, z]));

  // top tier
  add(new THREE.CylinderGeometry(1.7, 1.7, 1.0, 64), sponge, [0, 2.18, 0]);
  add(new THREE.TorusGeometry(1.68, 0.12, 12, 80), cream, [0, 2.68, 0]).rotation.x = Math.PI / 2;
  ring(24, 1.72, 1.78, (x, y, z) => add(new THREE.SphereGeometry(0.08, 10, 8), red, [x, y, z]));
  for (let i = 0; i < 10; i++) { // strawberries
    const a = (i / 10) * Math.PI * 2 + 0.3;
    add(new THREE.SphereGeometry(0.14, 12, 10), red, [Math.cos(a) * 1.5, 2.8, Math.sin(a) * 1.5], [1, 1.25, 1]);
  }

  // rooster topper
  const topper = buildRooster();
  topper.pivot.scale.setScalar(0.22);
  topper.pivot.position.y = 2.7;
  topper.pivot.rotation.y = -0.5;
  group.add(topper.pivot);

  // candles in a ring around the rooster
  const stripes = [stripeTexture('#fbf3e2', '#d62f3a'), stripeTexture('#f6dc9a', '#b3202a')];
  const candles = [];
  for (let i = 0; i < CANDLE_COUNT; i++) {
    const a = (i / CANDLE_COUNT) * Math.PI * 2 + Math.PI / 2;
    const c = buildCandle(stripes[i % 2]);
    c.group.position.set(Math.cos(a) * 1.15, 2.68, Math.sin(a) * 1.15);
    c.target.userData.index = i;
    group.add(c.group);
    candles.push(c);
  }
  return { group, candles };
}
