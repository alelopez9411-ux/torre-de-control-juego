// Piso 3: café vintage, zona de juegos y terraza.
import * as THREE from 'three';
import * as T from './texturas.js';
import { SALA, M, caja, bloquear, planta } from './edificio.js';

function lienzoTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

function mesaRedonda(g, x, z, sillas = 2) {
  const mad = M({ color: 0x8a5a2a, roughness: .5 });
  const tope = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24), M({ color: 0xf1e7d4, roughness: .3 })); tope.position.set(x, 0.74, z); tope.castShadow = true; g.add(tope);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.72, 10), mad); pie.position.set(x, 0.37, z); g.add(pie);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 16), mad); base.position.set(x, 0.02, z); g.add(base);
  const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.07, 12), M({ color: 0xf8f4ec })); taza.position.set(x + 0.1, 0.8, z); g.add(taza);
  const flor = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M({ color: 0xd9644a })); flor.position.set(x - 0.15, 0.86, z); g.add(flor);
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), M({ color: 0x3f7a4a })); tallo.position.set(x - 0.15, 0.8, z); g.add(tallo);
  for (let i = 0; i < sillas; i++) {
    const a = (i / sillas) * Math.PI * 2 + 0.6; const sx = x + Math.cos(a) * 0.78, sz = z + Math.sin(a) * 0.78;
    const s = new THREE.Group(); s.position.set(sx, 0, sz); s.rotation.y = -a - Math.PI / 2; g.add(s);
    caja(0.42, 0.06, 0.42, M({ color: 0x5f6b3f, roughness: .8 }), 0, 0.47, 0, s); caja(0.42, 0.5, 0.05, mad, 0, 0.75, -0.2, s);
    for (const [px, pz] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) caja(0.04, 0.46, 0.04, mad, px, 0.23, pz, s, false);
  }
  bloquear(x, z, 2.0, 2.0, -0.1);
}
function cabina(g, x, z, ry, titulo, sub, color) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  caja(0.85, 1.7, 0.8, M({ color: 0x1b1d2b, roughness: .5 }), 0, 0.85, 0, c);
  caja(0.85, 0.08, 0.95, M({ color: 0x2a2d40 }), 0, 1.0, 0.1, c);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshBasicMaterial({ map: lienzoTex(256, 200, (x2, w, h) => { x2.fillStyle = '#05060f'; x2.fillRect(0, 0, w, h); x2.fillStyle = color; for (let i = 0; i < 24; i++) x2.fillRect(20 + (i % 8) * 28, 30 + Math.floor(i / 8) * 28, 14, 10); x2.fillStyle = '#fff'; x2.font = 'bold 22px monospace'; x2.fillText(titulo, 20, 20); x2.fillStyle = '#7fe0ff'; x2.fillRect(w / 2 - 8, h - 40, 16, 14); }) }));
  sc.position.set(0, 1.22, 0.405); sc.rotation.x = -0.15; c.add(sc);
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.28), new THREE.MeshBasicMaterial({ map: T.letrero(titulo, 512, 180, '#10142a', color, 'bold 80px Georgia') })); mar.position.set(0, 1.56, 0.405); c.add(mar);
  const luz = new THREE.PointLight(new THREE.Color(color), 3, 3.5, 1.8); luz.position.set(0, 1.3, 0.9); c.add(luz);
  for (const [px, c2] of [[-0.2, 0xe0453a], [0, 0x3a8fd8], [0.2, 0xf2c94c]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M({ color: c2, emissive: c2, emissiveIntensity: .5 })); b.position.set(px, 1.05, 0.45); c.add(b); }
  bloquear(x, z, 1.0, 1.0, .15);
}

export function construirPiso3(escena) {
  const g = new THREE.Group(); escena.add(g);
  const W = SALA.x1 - SALA.x0, D = SALA.z1 - SALA.z0;
  const parMat = M({ color: 0xe9e3d6, roughness: .9 });
  const out = { arcades: [] };

  // Suelo: madera oscura en café, gris cálido en juegos
  const tileTex = lienzoTex(128, 128, (x, w, h) => { x.fillStyle = '#efe6d0'; x.fillRect(0, 0, w, h); x.fillStyle = '#5f6b3f'; x.fillRect(0, 0, w / 2, h / 2); x.fillRect(w / 2, h / 2, w / 2, h / 2); x.strokeStyle = 'rgba(60,40,20,.25)'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(11.5 / 0.9, D / 0.9); tileTex.anisotropy = 8;
  const pisoC = new THREE.Mesh(new THREE.PlaneGeometry(11.5, D), M({ map: tileTex, roughness: .35 })); pisoC.rotation.x = -Math.PI / 2; pisoC.position.set(-5.25, 0, 0); pisoC.receiveShadow = true; g.add(pisoC);
  const alfTex = lienzoTex(256, 256, (x, w, h) => { x.fillStyle = '#12102a'; x.fillRect(0, 0, w, h); const cs = ['#ff3ea5', '#2ee6ff', '#ffe14a', '#7a5cff']; for (let i = 0; i < 26; i++) { x.strokeStyle = cs[i % 4]; x.lineWidth = 3; x.beginPath(); const a = (i * 53) % w, b = (i * 97) % h; if (i % 3 == 0) { x.moveTo(a, b); x.lineTo(a + 40, b + 25); x.lineTo(a + 70, b - 10); } else if (i % 3 == 1) { x.rect(a, b, 30, 30); } else { x.arc(a, b, 16, 0, 7); } x.stroke(); } });
  alfTex.wrapS = alfTex.wrapT = THREE.RepeatWrapping; alfTex.repeat.set(10.5 / 2.4, D / 2.4);
  const pisoJ = new THREE.Mesh(new THREE.PlaneGeometry(10.5, D), M({ map: alfTex, roughness: .9 })); pisoJ.rotation.x = -Math.PI / 2; pisoJ.position.set(5.75, 0, 0); pisoJ.receiveShadow = true; g.add(pisoJ);

  // Paredes
  const fondoC = new THREE.Mesh(new THREE.PlaneGeometry(11.5, SALA.alto), M({ color: 0x59683f, roughness: .9 })); fondoC.position.set(-5.25, SALA.alto / 2, SALA.z0); fondoC.receiveShadow = true; g.add(fondoC);
  const boiserie = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 1.3), M({ map: T.listones([6, 1], true), roughness: .6 })); boiserie.position.set(-5.25, 0.65, SALA.z0 + 0.02); g.add(boiserie);
  caja(11.5, 0.08, 0.06, M({ color: 0xd9a940, metalness: .7, roughness: .35 }), -5.25, 1.32, SALA.z0 + 0.05, g, false);
  const muralTex = lienzoTex(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d0a26'); g.addColorStop(0.55, '#5b1a7a'); g.addColorStop(1, '#ff5d8f'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd34a'; x.beginPath(); x.arc(w / 2, h * 0.52, 110, Math.PI, 0); x.fill(); x.fillStyle = '#12082e'; x.fillRect(0, h * 0.62, w, h); x.strokeStyle = '#2ee6ff'; x.lineWidth = 2; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(w / 2 + (i - 8) * 8, h * 0.62); x.lineTo(w / 2 + (i - 8) * 120, h); x.stroke(); } for (let k = 1; k < 7; k++) { x.beginPath(); const y = h * 0.62 + Math.pow(k / 7, 2) * h * 0.38; x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } });
  const fondoJ = new THREE.Mesh(new THREE.PlaneGeometry(10.5, SALA.alto), new THREE.MeshBasicMaterial({ map: muralTex })); fondoJ.position.set(5.75, SALA.alto / 2, SALA.z0); g.add(fondoJ);
  // pared izquierda: ventanal con puerta a la terraza (hueco z 1..5)
  const parIz = (z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, SALA.alto), parMat); m.rotation.y = Math.PI / 2; m.position.set(SALA.x0, SALA.alto / 2, (z0 + z1) / 2); g.add(m); };
  parIz(SALA.z0, 0.8); parIz(5.2, SALA.z1);
  const dl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, SALA.alto - 3.2), parMat); dl.rotation.y = Math.PI / 2; dl.position.set(SALA.x0, 3.2 + (SALA.alto - 3.2) / 2, 3); g.add(dl);
  const vid = new THREE.MeshPhysicalMaterial({ color: 0xcfe8f0, transparent: true, opacity: .2, roughness: .05, side: THREE.DoubleSide });
  const mar = M({ color: 0x2a2a2a, metalness: .6, roughness: .4 });
  for (const zz of [0.8, 3, 5.2]) caja(0.1, 3.2, 0.09, mar, SALA.x0, 1.6, zz, g, false);
  caja(0.1, 0.09, 4.4, mar, SALA.x0, 3.2, 3, g, false);
  for (const z0 of [1.9, 4.1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.1, 2.1), vid); v.position.set(SALA.x0, 1.6, z0 + 0.0); g.add(v); }
  // pared derecha con hueco del ascensor
  const aw = 4.0, ah = 4.15;
  const parDer = (z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, SALA.alto), M({ color: 0xd9d6d0, roughness: .9 })); m.rotation.y = -Math.PI / 2; m.position.set(SALA.x1, SALA.alto / 2, (z0 + z1) / 2); g.add(m); };
  parDer(SALA.z0, 0.5 - aw / 2); parDer(0.5 + aw / 2, SALA.z1);
  const dint = new THREE.Mesh(new THREE.PlaneGeometry(aw, SALA.alto - ah), M({ color: 0xd9d6d0 })); dint.rotation.y = -Math.PI / 2; dint.position.set(SALA.x1, ah + (SALA.alto - ah) / 2, 0.5); g.add(dint);
  // ventanas del fondo de juegos: ninguna; ventanal en café lado izquierdo (arriba/abajo de la puerta)
  const ciudad = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshBasicMaterial({ map: T.ciudadNoche() })); ciudad.rotation.y = Math.PI / 2; ciudad.position.set(-24, 3.5, 2); g.add(ciudad);

  // ===== CAFÉ VINTAGE =====
  const bx = -6.2, bz = -6.5;
  caja(6.4, 1.05, 0.8, M({ color: 0x4f5d3a, roughness: .6 }), bx, 0.52, bz, g);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.8), M({ map: T.listones([4, 1], true), roughness: .6 })); frente.position.set(bx, 0.55, bz + 0.41); g.add(frente);
  caja(6.7, 0.1, 1.1, M({ color: 0xb4623a, roughness: .35 }), bx, 1.1, bz, g);
  caja(0.8, 1.05, 2.4, M({ color: 0x4f5d3a, roughness: .6 }), bx + 3.4, 0.52, bz + 1.0, g); caja(1.1, 0.1, 2.6, M({ color: 0xb4623a, roughness: .35 }), bx + 3.4, 1.1, bz + 1.0, g);
  bloquear(bx, bz, 6.8, 1.2, .2); bloquear(bx + 3.4, bz + 1.0, 1.2, 2.6, .2);
  // Máquina de espresso
  const acero = M({ color: 0xd8dade, metalness: .9, roughness: .2 }), cobre = M({ color: 0xb87333, metalness: .85, roughness: .3 });
  caja(0.9, 0.5, 0.5, acero, bx - 1.4, 1.4, bz - 0.1, g); caja(0.94, 0.08, 0.54, cobre, bx - 1.4, 1.69, bz - 0.1, g, false);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 10), M({ color: 0x222 })); m.position.set(bx - 1.4 + s * 0.22, 1.22, bz + 0.22); g.add(m); const ta = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.07, 10), M({ color: 0xf8f4ec })); ta.position.set(bx - 1.4 + s * 0.22, 1.16, bz + .22); g.add(ta); }
  caja(0.3, 0.35, 0.3, M({ color: 0x222 }), bx + 0.3, 1.33, bz, g); // molino
  // Estantes con tazas y frascos
  for (const y of [2.1, 2.7]) { caja(5.4, 0.06, 0.3, M({ color: 0x8a5a2a }), bx, y, SALA.z0 + 0.2, g); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 10), M({ color: [0xf8f4ec, 0xd9644a, 0xe0b84c, 0x7aa07a][i % 4] })); c.position.set(bx - 2.5 + i * 0.38, y + 0.08, SALA.z0 + 0.2); g.add(c); } }
  // Pizarra menú
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshBasicMaterial({ map: lienzoTex(512, 300, (x, w, h) => { x.fillStyle = '#1f2a20'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a2a'; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#f3ead6'; x.font = 'bold 40px Georgia'; x.textAlign = 'center'; x.fillText('Café de datos', w / 2, 62); x.font = '28px Georgia'; ['Tinto', 'Capuchino', 'Aromática', 'Postre del día'].forEach((t, i) => x.fillText(t, w / 2, 118 + i * 40)); }) })); menu.position.set(bx + 1.2, 3.35, SALA.z0 + 0.06); g.add(menu);
  // Lámparas colgantes terracota sobre la barra
  for (const lx of [bx - 2, bx, bx + 2]) { const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.8, 6), M({ color: 0x222 })); cable.position.set(lx, 4.3, bz + 0.2); g.add(cable); const cono = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.3, 20, 1, true), M({ color: 0xb4623a, side: THREE.DoubleSide, roughness: .5 })); cono.position.set(lx, 3.3, bz + 0.2); g.add(cono); const bomb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); bomb.position.set(lx, 3.25, bz + .2); g.add(bomb); const l = new THREE.PointLight(0xffc77a, 9, 6, 1.7); l.position.set(lx, 3.1, bz + .3); g.add(l); }
  // Taburetes
  for (let i = 0; i < 4; i++) { const x = bx - 2 + i * 1.3, z = bz + 1.1; const a = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16), M({ color: 0x4f5d3a })); a.position.set(x, 0.72, z); a.castShadow = true; g.add(a); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), M({ color: 0x2a2a2a })); p.position.set(x, 0.36, z); g.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.04, 14), M({ color: 0x2a2a2a })); b.position.set(x, 0.02, z); g.add(b); }
  // Mesas pequeñas con 2 sillas
  mesaRedonda(g, -8.5, -2.2); mesaRedonda(g, -5.5, -2.2); mesaRedonda(g, -8.5, 0.6); mesaRedonda(g, -5.5, 0.6);
  planta(-10.2, -7.2, 1.2, g); planta(-0.9, -7.3, 1.0, g); planta(-10.2, -3.8, 0.9, g); planta(-3, 2.6, 0.9, g);
  // Helechos colgantes y plantas de repisa
  for (const [px, pz] of [[-9.6, -7.6], [-3.1, -7.6]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), M({ color: 0x3f9a5a })); c.position.set(px, 3.3, pz); c.scale.y = .8; g.add(c); const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 6), M({ color: 0x222 })); cb.position.set(px, 4.0, pz); g.add(cb); }
  const alfC = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.2), M({ color: 0x8f4b35, roughness: 1 })); alfC.rotation.x = -Math.PI / 2; alfC.position.set(-7, 0.015, -1); g.add(alfC);
  const alfI = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 3.8), M({ color: 0xe6d6b8, roughness: 1 })); alfI.rotation.x = -Math.PI / 2; alfI.position.set(-7, 0.02, -1); g.add(alfI);

  // ===== ZONA DE JUEGOS =====
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.9), new THREE.MeshBasicMaterial({ map: T.letrero('ZONA DE JUEGOS', 1024, 210, '#101428', '#7fe0ff', 'bold 90px Georgia') })); neon.position.set(6, 3.7, SALA.z0 + 0.06); g.add(neon);
  const lnn = new THREE.PointLight(0x7fe0ff, 5, 7, 1.6); lnn.position.set(6, 3.6, SALA.z0 + 1); g.add(lnn);
  cabina(g, 2.0, -7.0, 0, 'GALAGA', 'galaga', '#ffd34a'); out.arcades.push({ x: 2.0, z: -6.2, tipo: 'galaga' });
  cabina(g, 3.2, -7.0, 0, 'SNAKE', 'culebrita', '#6fe08a'); out.arcades.push({ x: 3.2, z: -6.2, tipo: 'culebrita' });
  cabina(g, 4.4, -7.0, 0, 'PONG', 'pong', '#ff8ab8');
  // TV y consola
  const mueble = caja(3.4, 0.5, 0.5, M({ color: 0x3a3f4a, roughness: .6 }), 7.5, 0.25, SALA.z0 + 0.4, g); bloquear(7.5, SALA.z0 + 0.4, 3.4, 0.6, .15);
  caja(2.6, 1.5, 0.08, M({ color: 0x0d0f14, roughness: .2 }), 7.5, 1.7, SALA.z0 + 0.1, g);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.35), new THREE.MeshBasicMaterial({ map: lienzoTex(512, 280, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3b2a7a'); gr.addColorStop(1, '#12b5c9'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 54px Georgia'; x.textAlign = 'center'; x.fillText('¿Jugamos?', w / 2, h / 2 + 10); }) })); tv.position.set(7.5, 1.7, SALA.z0 + 0.15); g.add(tv);
  for (const [cx, cc] of [[6.7, 0x222222], [7.3, 0xf2f2f2]]) caja(0.35, 0.08, 0.25, M({ color: cc }), cx, 0.54, SALA.z0 + 0.4, g, false);
  // Sofá seccional blanco/gris frente a la TV
  const blan = M({ color: 0xf1efea, roughness: .9 }), gri = M({ color: 0x9aa0a8, roughness: .9 });
  function sofa(x, z, ry, w, mat) { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); caja(w, 0.5, 0.95, mat, 0, 0.35, 0, s); caja(w, 0.65, 0.25, mat, 0, 0.85, -0.4, s); caja(0.25, 0.65, 0.95, mat, -w / 2 + 0.12, 0.65, 0, s); caja(0.25, 0.65, 0.95, mat, w / 2 - 0.12, 0.65, 0, s); for (let i = -1; i <= 1; i += 2) caja(0.5, 0.35, 0.12, i > 0 ? gri : M({ color: 0xe0b44c }), i * w * 0.2, 0.78, -0.25, s); }
  sofa(7.5, -3.3, 0, 3.4, blan); bloquear(7.5, -3.3, 3.4, 1.2, .1);
  sofa(5.1, -5.3, Math.PI / 2, 2.0, gri); bloquear(5.1, -5.3, 1.2, 2.0, .1);
  const pufG = M({ color: 0xbfc3c9, roughness: .9 }); for (const [px, pz, c] of [[9.4, -4.8, 0xf1efea], [9.7, -3.4, 0x9aa0a8]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 18), M({ color: c, roughness: .9 })); p.position.set(px, 0.2, pz); p.castShadow = true; g.add(p); bloquear(px, pz, 0.8, 0.8, 0); }
  const alfJ = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.4), M({ color: 0x3b4252, roughness: 1 })); alfJ.rotation.x = -Math.PI / 2; alfJ.position.set(7.5, 0.015, -4.1); g.add(alfJ);
  caja(1.0, 0.04, 1.0, M({ color: 0xf1efea }), 7.5, 0.36, -4.9, g, false);
  // Estante de juguetes retro
  caja(2.0, 0.05, 0.3, M({ color: 0x8a5a2a }), 9.9, 2.2, -6.6, g); const ju = [0xe0453a, 0x3a8fd8, 0xf2c94c, 0x56c2a4]; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), M({ color: ju[i % 4] })); b.position.set(9.3 + i * 0.3, 2.35, -6.6); b.castShadow = true; g.add(b); }
  // Zona lounge central
  sofa(-1, 5.8, Math.PI, 3.0, blan); bloquear(-1, 5.8, 3.2, 1.2, .1);
  sofa(2.0, 3.4, -Math.PI / 2, 2.2, gri); bloquear(2.0, 3.4, 1.2, 2.2, .1);
  caja(1.3, 0.1, 1.3, M({ color: 0xf1efea, roughness: .3 }), 0.6, 0.4, 4.2, g); caja(0.12, 0.36, 0.12, M({ color: 0x222 }), 0.6, 0.18, 4.2, g, false); bloquear(0.6, 4.2, 1.3, 1.3, .0);
  planta(-3.8, 7, 1.0, g); planta(4.2, 7, 1.0, g); planta(9.8, 7, 1.2, g); planta(9.8, -7.4, 1.2, g);
  // Luces de techo
  for (const [x, z] of [[2, 2], [7, -3], [-6, 4]]) { const l = new THREE.PointLight(0xfff0d8, 10, 10, 1.6); l.position.set(x, 4.3, z); g.add(l); }


  // ===== EXTRAS VINTAGE (café) =====
  const latón = M({ color: 0xc99a3e, metalness: .85, roughness: .3 });
  const rielB = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.6, 10), latón); rielB.rotation.z = Math.PI / 2; rielB.position.set(bx, 0.3, bz + 0.5); g.add(rielB);
  // toldo a rayas sobre la barra
  const rayas = lienzoTex(256, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#f3ead6' : '#a33b2c'; x.fillRect(i * 16, 0, 16, h); } });
  const toldo = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 1.3), new THREE.MeshStandardMaterial({ map: rayas })); toldo.position.set(bx, 2.0, bz + 0.1); toldo.rotation.x = 0.22; g.add(toldo);
  const fal = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.25), new THREE.MeshBasicMaterial({ map: rayas })); fal.position.set(bx, 1.82, bz + 0.72); g.add(fal);
  // caja registradora antigua
  caja(0.5, 0.3, 0.4, latón, bx + 2.0, 1.3, bz, g); caja(0.4, 0.22, 0.25, M({ color: 0x3b2a1a }), bx + 2.0, 1.52, bz - 0.05, g); 
  // radio y tocadiscos
  caja(0.5, 0.28, 0.22, M({ color: 0x8a5a2a }), bx - 2.6, 1.29, bz, g); const alt = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0xd8c08a })); alt.position.set(bx - 2.72, 1.29, bz + 0.12); g.add(alt);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), M({ color: 0x111111 })); disco.position.set(bx - 3.2, 1.2, bz); g.add(disco); out.disco = disco;
  const etq = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 16), M({ color: 0xb4452f })); etq.position.set(bx - 3.2, 1.22, bz); disco.add(etq); etq.position.set(0, 0.01, 0);
  caja(0.55, 0.08, 0.5, M({ color: 0x5a3a1a }), bx - 3.2, 1.14, bz, g, false);
  // reloj de pared con la hora real
  const rel = new THREE.Group(); rel.position.set(bx + 2.9, 3.2, SALA.z0 + 0.08); g.add(rel);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: 0xf6efe0 })); rel.add(cara);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 32), latón); rel.add(aro);
  const manoH = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.01), M({ color: 0x222 })); manoH.geometry.translate(0, 0.11, 0); manoH.position.z = 0.02; rel.add(manoH);
  const manoM = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.01), M({ color: 0x222 })); manoM.geometry.translate(0, 0.16, 0); manoM.position.z = 0.03; rel.add(manoM); out.reloj = { manoH, manoM };
  // fotos antiguas enmarcadas (sepia)
  for (const [fx, fy] of [[-9.6, 3.2], [-8.5, 3.0], [-0.9, 3.0]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ map: lienzoTex(140, 180, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c9a878'); gr.addColorStop(1, '#8a6a42'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(60,40,20,.55)'; x.beginPath(); x.arc(w / 2, h * 0.4, 26, 0, 7); x.fill(); x.fillRect(w / 2 - 34, h * 0.55, 68, h * 0.4); }) })); f.position.set(fx, fy, SALA.z0 + 0.07); g.add(f); caja(0.8, 1.0, 0.04, latón, fx, fy, SALA.z0 + 0.04, g, false); }

  // ===== EXTRAS 80s/90s (zona de juegos) =====
  const tubo = (x, y, z, w, h, d, col) => { const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col })); t.position.set(x, y, z); g.add(t); const l = new THREE.PointLight(col, 4, 6, 1.7); l.position.set(x, y, z + (d < 0.2 ? 0.5 : 0)); g.add(l); };
  tubo(6.0, 2.3, SALA.z0 + 0.08, 8, 0.07, 0.07, 0xff3ea5); tubo(6.0, 0.4, SALA.z0 + 0.08, 8, 0.07, 0.07, 0x2ee6ff);
  tubo(SALA.x1 - 0.08, 3.6, -5.5, 0.07, 0.07, 4, 0x7a5cff);
  // pósters pixel
  function poster(x, y, z, ry, dib, colFondo) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshBasicMaterial({ map: lienzoTex(100, 130, (c, w, h) => { c.fillStyle = colFondo; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; const px = 10; dib.forEach((fila, j) => [...fila].forEach((ch, i) => { if (ch === '#') c.fillRect(10 + i * px, 20 + j * px, px, px); })); c.font = 'bold 12px monospace'; c.fillStyle = '#ffe14a'; c.fillText('INSERT COIN', 10, h - 10); }) })); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); }
  poster(0.9, 2.6, SALA.z0 + 0.07, 0, ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'], '#3a1a6a');
  poster(SALA.x1 - 0.07, 2.7, -6.2, -Math.PI / 2, ['...###...', '..#####..', '.#######.', '.#.###.#.', '.#######.', '..#.#.#..', '.#.....#.'], '#0e4a5a');
  // CRT + consola
  const crt = new THREE.Group(); crt.position.set(9.3, 0, -1.6); crt.rotation.y = -Math.PI / 2 + 0.15; g.add(crt);
  caja(0.9, 0.5, 0.7, M({ color: 0x3a3a3a }), 0, 0.25, 0, crt); caja(0.8, 0.7, 0.7, M({ color: 0xc9c2b0, roughness: .6 }), 0, 0.85, 0, crt);
  const pantCRT = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.46), new THREE.MeshBasicMaterial({ map: lienzoTex(128, 100, (c, w, h) => { c.fillStyle = '#0b1a0b'; c.fillRect(0, 0, w, h); c.fillStyle = '#5cff7a'; c.font = 'bold 18px monospace'; c.fillText('PRESS START', 10, 50); }) })); pantCRT.position.set(-0.05, 0.88, 0.36); crt.add(pantCRT);
  bloquear(9.3, -1.6, 0.9, 1.0, .05);
  // máquina de pinball genérica
  const pin = new THREE.Group(); pin.position.set(9.6, 0, -6.0); pin.rotation.y = -Math.PI / 2; g.add(pin);
  caja(0.8, 0.9, 1.5, M({ color: 0x7a1d5a }), 0, 0.45, 0, pin); const tab = caja(0.8, 0.06, 1.3, M({ color: 0x1a2a6a }), 0, 1.0, 0.0, pin); tab.rotation.x = -0.25;
  caja(0.8, 0.8, 0.12, M({ color: 0x1a1030 }), 0, 1.45, -0.7, pin); const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshBasicMaterial({ color: 0xffe14a })); bp.position.set(0, 1.5, -0.63); pin.add(bp);
  bloquear(9.6, -6.0, 1.0, 1.6, .05);
  // jukebox genérico
  const jb = new THREE.Group(); jb.position.set(10.2, 0, -3.1); jb.rotation.y = -Math.PI / 2; g.add(jb); caja(0.9, 1.5, 0.55, M({ color: 0xb02a4a, roughness: .4 }), 0, 0.75, 0, jb); const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.56, 20, 1, false, 0, Math.PI), M({ color: 0xffd34a, emissive: 0x663300 })); arco.rotation.x = Math.PI / 2; arco.rotation.z = Math.PI / 2; arco.position.y = 1.5; jb.add(arco); bloquear(10.2, -3.1, 0.7, 1.0, .05);
  // puffs de colores retro
  for (const [px, pz, c] of [[5.6, -2.4, 0xff3ea5], [6.9, -1.7, 0x2ee6ff], [4.6, -1.5, 0xffe14a]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), M({ color: c, roughness: .8 })); b.scale.y = .7; b.position.set(px, 0.3, pz); b.castShadow = true; g.add(b); bloquear(px, pz, 0.9, 0.9, 0); }
  // bola disco
  const bd = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: .12, flatShading: true })); bd.position.set(7, 4.2, -2.5); g.add(bd); out.bolaDisco = bd;
  const bdl = new THREE.PointLight(0xff3ea5, 6, 8, 1.5); bdl.position.set(7, 3.9, -2.5); g.add(bdl); out.luzDisco = bdl;

  // ===== TERRAZA =====
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 8.4), M({ map: T.maderaClara([2, 4]), roughness: .7 })); deck.rotation.x = -Math.PI / 2; deck.position.set(SALA.x0 - 2.2, 0.0, 3); deck.receiveShadow = true; g.add(deck);
  const bz0 = SALA.x0 - 4.4;
  const ba = M({ color: 0x2a2a2a, metalness: .6, roughness: .4 });
  const rail = (x, z, w, d) => { caja(w, 0.06, d, ba, x, 1.05, z, g, false); const vv = new THREE.Mesh(new THREE.BoxGeometry(w, 0.95, d), vid); vv.position.set(x, 0.55, z); g.add(vv); };
  rail(bz0, 3, 0.06, 8.4); rail(SALA.x0 - 2.2, -1.2, 4.4, 0.06); rail(SALA.x0 - 2.2, 7.2, 4.4, 0.06);
  // sofás de exterior, mesa, plantas
  caja(1.8, 0.3, 0.8, M({ color: 0xeeeae2, roughness: .9 }), SALA.x0 - 3.2, 0.35, 0.2, g); caja(1.8, 0.45, 0.2, M({ color: 0xeeeae2, roughness: .9 }), SALA.x0 - 3.2, 0.6, -0.15, g); bloquear(SALA.x0 - 3.2, 0.2, 1.8, 0.9, .1);
  caja(0.8, 0.4, 0.8, M({ color: 0x8a5a2a }), SALA.x0 - 3.0, 0.2, 2.2, g); bloquear(SALA.x0 - 3.0, 2.2, 0.8, 0.8, .1);
  for (const z of [3.8, 5.0]) { caja(0.7, 0.14, 0.7, M({ color: 0x4f5d3a }), SALA.x0 - 3.0, 0.45, z, g); caja(0.7, 0.5, 0.1, M({ color: 0x4f5d3a }), SALA.x0 - 3.3, 0.7, z, g); bloquear(SALA.x0 - 3.0, z, .8, .8, .0); }
  planta(SALA.x0 - 4.0, -0.8, 1.4, g); planta(SALA.x0 - 4.0, 6.8, 1.4, g); planta(SALA.x0 - 0.8, -0.8, 1.2, g);
  // Guirnalda de luces
  for (let i = 0; i < 14; i++) { const t = i / 13; const x = SALA.x0 - 0.2 - t * 4.2, z = -1.0 + t * 0.0; const y = 3.2 - Math.sin(t * Math.PI) * 0.25; const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); b.position.set(x, y, 7.0); g.add(b); const b2 = b.clone(); b2.position.set(x, y, -0.9); g.add(b2); }
  const lt = new THREE.PointLight(0xffd08a, 9, 8, 1.6); lt.position.set(SALA.x0 - 2.2, 3.0, 3); g.add(lt);
  out.limites = { x0: SALA.x0 - 4.1, x1: SALA.x1, z0: SALA.z0, z1: SALA.z1 };
  g.visible = false;
  out.g = g; return out;
}
