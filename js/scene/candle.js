// A striped birthday candle with a flickering flame, its own light, and a generous tap target.
import * as THREE from 'three';
import { mat } from './palette.js';
import { glowSprite } from './textures.js';

const flameInner = new THREE.MeshBasicMaterial({ color: 0xfff4c0 });
const flameOuter = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.75 });
const targetMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

export const LIGHT_INTENSITY = 1.6;

/** Returns { group, flame, light, target }. The group's origin is the candle's base. */
export function buildCandle(stripes) {
  const group = new THREE.Group();
  const add = (mesh, y) => {
    mesh.position.y = y;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.95, 16), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.6 })), 0.475);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), mat(0x2a1a10)), 1.02);

  const flame = new THREE.Group();
  flame.position.y = 1.2;
  group.add(flame);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), flameOuter);
  outer.scale.set(0.11, 0.24, 0.11);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), flameInner);
  inner.scale.set(0.06, 0.14, 0.06);
  inner.position.y = -0.03;
  flame.add(outer, inner, glowSprite(0xffb050, 1.3, 0.9));

  const light = new THREE.PointLight(0xffa040, LIGHT_INTENSITY, 6, 1.6);
  light.position.y = 1.25;
  group.add(light);

  // invisible, wider than the candle so it is easy to tap on a phone
  const target = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.9, 8), targetMat);
  target.position.y = 0.9;
  group.add(target);

  return { group, flame, light, target };
}
