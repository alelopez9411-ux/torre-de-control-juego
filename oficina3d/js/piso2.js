// Piso 2: cubículos, oficinas de Alejandra y de Claude, sala de juntas.
import * as THREE from 'three';
import * as T from './texturas.js';
import { SALA, M, caja, bloquear, planta } from './edificio.js';

const vidrio = () => new THREE.MeshPhysicalMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, side: THREE.DoubleSide });

const marcoAcero = () => M({ color: 0x9aa3ad, metalness: .8, roughness: .3 });
function cubiculo(g, x, z, color, quien, objeto) {
  const vg = vidrio(), ma = marcoAcero();
  // Mamparas de vidrio con marco fino (fondo, lado izquierdo y media pared al pasillo)
  const vf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.04), vg); vf.position.set(x, 0.85, z - 1.1); g.add(vf);
  const vl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.5, 2.2), vg); vl.position.set(x - 1.3, 0.85, z); g.add(vl);
  const vr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.5, 1.0), vg); vr.position.set(x + 1.3, 0.85, z - 0.6); g.add(vr);
  for (const [px, pz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 0.1]]) caja(0.05, 1.6, 0.05, ma, x + px, 0.8, z + pz, g, false);
  caja(2.62, 0.04, 0.05, ma, x, 1.6, z - 1.1, g, false); caja(0.05, 0.04, 2.2, ma, x - 1.3, 1.6, z, g, false);
  // Escritorio blanco con patas de madera
  caja(2.2, 0.06, 0.9, M({ color: 0xf2f0ec, roughness: .4 }), x, 0.78, z - 0.65, g);
  for (const sx of [-1, 1]) caja(0.06, 0.76, 0.8, M({ map: T.listones([1, 1], false), roughness: .5 }), x + sx * 1.0, 0.38, z - 0.65, g, false);
  caja(0.75, 0.45, 0.04, M({ color: 0x14161c, roughness: .3 }), x, 1.15, z - 0.9, g);
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.38), new THREE.MeshBasicMaterial({ color: [0x7fb8e6, 0x8fd3b5, 0xe8c27a, 0xb9a3e3][Math.floor(Math.abs(x * 7 + z) % 4)] })); pant.position.set(x, 1.15, z - 0.875); g.add(pant);
  caja(0.1, 0.2, 0.1, M({ color: 0x555 }), x, 0.93, z - 0.9, g, false);
  const si = M({ color: 0x4a4f58, roughness: .8 });
  caja(0.6, 0.1, 0.6, si, x, 0.5, z + 0.1, g); caja(0.6, 0.65, 0.1, si, x, 0.9, z + 0.4, g); caja(0.08, 0.45, 0.08, ma, x, 0.25, z + 0.1, g, false);
  objeto(g, x, z, color);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.26), new THREE.MeshBasicMaterial({ map: T.letrero(quien, 512, 120, '#f4f1ea', '#3b3b3b', 'bold 42px Georgia') }));
  placa.position.set(x, 1.3, z - 1.07); g.add(placa);
  bloquear(x, z - 0.5, 2.6, 1.9, 0.1);
}
const taza = (g, x, z, c = 0xd94f3a) => caja(0.14, 0.14, 0.14, M({ color: c }), x + 0.8, 0.89, z - 0.55, g, false);
const mini = (g, x, z, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M({ color: c })); m.position.set(x - 0.8, 0.95, z - 0.6); m.castShadow = true; g.add(m); };
const pot = (g, x, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 8), M({ color: 0x3f9a5a })); m.position.set(x + 0.55, 0.98, z - 0.55); g.add(m); caja(0.2, 0.14, 0.2, M({ color: 0xc8745a }), x + 0.55, 0.85, z - 0.55, g, false); };

export function construirPiso2(escena) {
  const g = new THREE.Group(); escena.add(g);
  const W = SALA.x1 - SALA.x0, D = SALA.z1 - SALA.z0, cx = 0, cz = 0;
  const paredMat = M({ color: 0xe9e3d6, roughness: .9 });

  // Piso: alfombra gris azulada + pasillo de madera
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M({ color: 0xcfd2d6, roughness: .8 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
  const pasillo = new THREE.Mesh(new THREE.PlaneGeometry(W, 3), M({ map: T.maderaClara([W / 4, 0.75]), roughness: .55 })); pasillo.rotation.x = -Math.PI / 2; pasillo.position.set(0, 0.01, -1.6); pasillo.receiveShadow = true; g.add(pasillo);

  // Paredes
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(W, SALA.alto), paredMat); fondo.position.set(0, SALA.alto / 2, SALA.z0); fondo.receiveShadow = true; g.add(fondo);
  const izq = new THREE.Mesh(new THREE.PlaneGeometry(D, SALA.alto), paredMat); izq.rotation.y = Math.PI / 2; izq.position.set(SALA.x0, SALA.alto / 2, 0); g.add(izq);
  const ciudad = new THREE.Mesh(new THREE.PlaneGeometry(D - 3, 3.6), new THREE.MeshBasicMaterial({ map: T.ciudadNoche() })); ciudad.rotation.y = Math.PI / 2; ciudad.position.set(SALA.x0 + 0.03, 2.9, 0); g.add(ciudad);
  const marco = M({ color: 0x8a5a2a, roughness: .5 });
  caja(0.12, 0.14, D - 2.8, marco, SALA.x0 + .08, 4.74, 0, g, false); caja(0.12, 0.14, D - 2.8, marco, SALA.x0 + .08, 1.1, 0, g, false);
  for (let i = 0; i <= 4; i++) caja(0.1, 3.7, 0.12, marco, SALA.x0 + .08, 2.9, SALA.z0 + 1.5 + i * ((D - 3) / 4), g, false);
  const aw = 4.0, ah = 4.15;
  const parDer = (z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, SALA.alto), paredMat); m.rotation.y = -Math.PI / 2; m.position.set(SALA.x1, SALA.alto / 2, (z0 + z1) / 2); g.add(m); };
  parDer(SALA.z0, 0.5 - aw / 2); parDer(0.5 + aw / 2, SALA.z1);
  const dint = new THREE.Mesh(new THREE.PlaneGeometry(aw, SALA.alto - ah), paredMat); dint.rotation.y = -Math.PI / 2; dint.position.set(SALA.x1, ah + (SALA.alto - ah) / 2, 0.5); g.add(dint);
  caja(W, 0.3, 0.1, M({ color: 0xbfb49c }), 0, 0.15, SALA.z0 + 0.05, g, false);

  // Rótulo
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.9), new THREE.MeshBasicMaterial({ map: T.letrero('PISO 2 · OFICINAS', 1024, 220, '#2b1c06', '#f6dc94', 'bold 80px Georgia') })); rot.position.set(-3.5, 4.4, SALA.z0 + 0.06); g.add(rot);

  // ---- Sala de juntas (esquina trasera izquierda) ----
  const sjx = -7.2, sjz = -5;
  caja(7.4, 0.06, 5.4, M({ color: 0x9aa0a7, roughness: .9 }), sjx, 0.04, sjz, g, false);
  caja(4.6, 0.12, 1.6, M({ map: T.listones([2, 1], true), roughness: .35 }), sjx, 0.78, sjz, g);
  caja(0.4, 0.75, 0.4, M({ color: 0x3b2a1a }), sjx - 1.4, 0.38, sjz, g, false); caja(0.4, 0.75, 0.4, M({ color: 0x3b2a1a }), sjx + 1.4, 0.38, sjz, g, false);
  const si = M({ color: 0xd9d6d0, roughness: .8 });
  for (let i = 0; i < 5; i++) for (const lado of [-1, 1]) { const x = sjx - 1.9 + i * 0.95, z = sjz + lado * 1.15; caja(0.55, 0.1, 0.55, si, x, 0.5, z, g); caja(0.55, 0.6, 0.08, si, x, 0.85, z + lado * 0.26, g); }
  caja(2.8, 1.5, 0.1, M({ color: 0x0f1218, roughness: .25 }), sjx, 2.4, SALA.z0 + 0.1, g);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: T.letrero('Reunión de datos', 512, 256, '#10243a', '#9fd8ff', 'bold 52px Georgia') })); gr.position.set(sjx, 2.4, SALA.z0 + 0.17); g.add(gr);
  const v = vidrio();
  const vp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, 5.4), v); vp.position.set(sjx + 3.7, 1.3, sjz); g.add(vp);
  const vp2 = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.6, 0.06), v); vp2.position.set(sjx, 1.3, sjz + 2.7); g.add(vp2);
  caja(0.1, 2.6, 0.1, M({ color: 0x222 }), sjx + 3.7, 1.3, sjz + 2.7, g, false);
  const lp = new THREE.PointLight(0xfff0d0, 14, 10, 1.5); lp.position.set(sjx, 3.8, sjz); g.add(lp);
  bloquear(sjx, sjz, 4.8, 2.2, .1);
  // (la puerta de vidrio se deja abierta: hueco de 1.6 m cerca del pasillo)
  bloquear(sjx + 3.7, sjz - 0.9, 0.1, 3.6, .1); bloquear(sjx, sjz + 2.7, 5.0, 0.1, .1); // paredes de vidrio: solo parte, con hueco

  // ---- Oficinas (esquina trasera derecha) ----
  function oficina(x0, x1, color, titulo, extra) {
    const w = x1 - x0, cxo = (x0 + x1) / 2, zc = -5.4, zf = zc + 2.0;
    caja(w, 0.06, 4.6, M({ color: 0xb9b4aa, roughness: 1 }), cxo, 0.04, zc, g, false);
    // paredes de vidrio: frente con puerta al centro, laterales completos
    const gap = 1.2, lado = (w - gap) / 2;
    for (const s2 of [-1, 1]) { const vi = new THREE.Mesh(new THREE.BoxGeometry(lado, 2.8, 0.05), v); vi.position.set(cxo + s2 * (gap / 2 + lado / 2), 1.4, zf); g.add(vi); caja(0.06, 2.8, 0.06, M({ color: 0x2a2a2a }), cxo + s2 * gap / 2, 1.4, zf, g, false); }
    caja(gap, 0.06, 0.06, M({ color: 0x2a2a2a }), cxo, 2.8, zf, g, false);
    for (const xx of [x0, x1]) { const vl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.8, 4.0), v); vl.position.set(xx, 1.4, zc - 0.3); g.add(vl); caja(0.07, 2.8, 0.07, M({ color: 0x2a2a2a }), xx, 1.4, zf, g, false); }
    caja(w * 0.55, 0.1, 1.2, M({ map: T.listones([1, 1], true), roughness: .4 }), cxo, 0.85, zc - 0.7, g);
    caja(w * 0.55, 0.8, 0.08, M({ color: 0x3b2a1a }), cxo, 0.4, zc - 0.7, g, false);
    caja(1.0, 0.55, 0.05, M({ color: 0x14161c }), cxo, 1.3, zc - 1.0, g);
    const sr = M({ color: 0x4a4f58, roughness: .7 }); caja(0.8, 0.1, 0.8, sr, cxo, 0.5, zc + 0.3, g); caja(0.8, 0.8, 0.1, sr, cxo, 0.95, zc + 0.72, g);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.6), new THREE.MeshBasicMaterial({ map: T.letrero(titulo, 700, 150, '#2b1c06', '#f6dc94', 'bold 50px Georgia') })); pl.position.set(cxo, 3.0, zf); g.add(pl);
    const lo = new THREE.PointLight(0xffe0b0, 9, 7, 1.6); lo.position.set(cxo, 3.4, zc); g.add(lo);
    bloquear(cxo, zc - 0.7, w * 0.6, 1.4, .1);
    bloquear(x0, zc - 0.3, 0.1, 4.0, .05); bloquear(x1, zc - 0.3, 0.1, 4.0, .05);
    bloquear(cxo - gap / 2 - lado / 2, zf, lado, 0.1, .05); bloquear(cxo + gap / 2 + lado / 2, zf, lado, 0.1, .05);
    extra && extra(cxo, zc);
  }
  oficina(0.6, 4.6, 0xc9a98f, 'Alejandra · Dirección', (x, z) => { planta(x - 1.4, z - 1.8, 1.1, g); caja(0.8, 0.3, 0.3, M({ color: 0xe0b44c }), x - 1.0, 0.95, z - 0.4, g, false); caja(1.6, 1.6, 0.35, M({ map: T.listones([1, 1], true), roughness: .5 }), x + 0.5, 0.8, z - 2.05, g); bloquear(x + 0.5, z - 2.05, 1.6, .4, .05); });
  oficina(6.0, 10.0, 0x9fb8d0, 'Claude · Gerente General', (x, z) => { planta(x + 1.5, z - 1.8, 1.0, g); const c = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), M({ color: 0xff7a59, emissive: 0x501a0a })); c.position.set(x + 0.9, 1.0, z - 0.5); g.add(c); });

  // ---- Cubículos (7), cada uno con su toque ----
  const cols = [0xd77a61, 0x6fae8f, 0xe3b04b, 0x8e7fc2, 0x5aa5c8, 0xd98aa6, 0x9bb55a];
  const pos = [[-9.2, 1.3], [-6.4, 1.3], [-3.6, 1.3], [-0.8, 1.3], [-9.2, 5.6], [-6.4, 5.6], [-3.6, 5.6]];
  const quien = ['Cubículo 1', 'El Investigador', 'La Archivista', 'Cubículo 4', 'Cubículo 5', 'Cubículo 6', 'Cubículo 7'];
  const obj = [taza, (a, b, c) => mini(a, b, c, 0x58c46a), (a, b, c) => pot(a, b, c), (a, b, c) => taza(a, b, c, 0x3a8fd8), (a, b, c) => mini(a, b, c, 0xe6a23c), taza, pot];
  pos.forEach(([x, z], i) => cubiculo(g, x, z, cols[i], quien[i], obj[i]));
  // Plantas y detalles
  planta(10, -7, 1.3, g); planta(-10.2, 7, 1.3, g); planta(-0.3, 6.8, 1.1, g); planta(3, 4, 1.0, g); planta(4.2, 7, 0.9, g);
  // Impresora y archivador
  caja(1.0, 0.9, 0.7, M({ color: 0xdcdcdc }), 3.0, 0.45, 7.3, g); caja(0.8, 0.12, 0.5, M({ color: 0x333 }), 3.0, 0.96, 7.3, g, false); bloquear(3.0, 7.3, 1.1, .8, .15);
  caja(0.9, 1.6, 0.6, M({ color: 0x7a8a99 }), 5.2, 0.8, 7.5, g); bloquear(5.2, 7.5, 1, .7, .1);
  // Lámparas de techo
  for (const [x, z] of [[-6, 3.4], [-1.5, 3.4], [3, 2], [-6, -4]]) { const l = new THREE.PointLight(0xfff0d8, 12, 11, 1.5); l.position.set(x, 4.3, z); g.add(l); }
  g.visible = false;
  return g;
}
