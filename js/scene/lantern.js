// Glowing red paper lantern with gold caps and tassel.
import * as THREE from 'three';
import { C, mat } from './palette.js';
import { glowSprite } from './textures.js';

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
