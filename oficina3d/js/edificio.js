// Recepción (piso 1): sala, muebles y ascensor dorado.
import * as THREE from 'three';
import * as T from './texturas.js';

export const SALA = { x0: -11, x1: 11, z0: -8, z1: 8, alto: 5.2 };
export const obstaculos = []; // cajas {x0,x1,z0,z1} donde nadie camina

export const M = (o) => new THREE.MeshStandardMaterial(o);
export function caja(w, h, d, mat, x, y, z, grupo, sombra = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; grupo.add(m); return m;
}
let actual = obstaculos;
export function setDestino(a) { actual = a; }
export function bloquear(x, z, w, d, pad = 0.25) { actual.push({ x0: x - w / 2 - pad, x1: x + w / 2 + pad, z0: z - d / 2 - pad, z1: z + d / 2 + pad }); }

export function planta(x, z, esc = 1, grupo) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(esc * 0.6);
  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.7, 20), M({ color: 0xc8745a, roughness: .8 }));
  maceta.position.y = 0.35; maceta.castShadow = true; g.add(maceta);
  const tierra = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, .05, 16), M({ color: 0x3b2a1a })); tierra.position.y = .7; g.add(tierra);
  const verdes = [0x2f7a45, 0x3f9a5a, 0x256a3a, 0x58b06a];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + i, r = 0.2 + (i % 3) * 0.12;
    const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.3 + (i % 4) * 0.05, 10, 8), M({ color: verdes[i % 4], roughness: .7 }));
    hoja.scale.set(0.7, 1.7, 0.35); hoja.position.set(Math.cos(a) * r, 1.2 + (i % 5) * 0.2, Math.sin(a) * r);
    hoja.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5); hoja.castShadow = true; g.add(hoja);
  }
  grupo.add(g); bloquear(x, z, 0.9 * esc * 0.6, 0.9 * esc * 0.6, 0.05);
  return g;
}

export function construirSala(escena) {
  const g = new THREE.Group(); escena.add(g);
  const W = SALA.x1 - SALA.x0, D = SALA.z1 - SALA.z0, cx = (SALA.x0 + SALA.x1) / 2, cz = (SALA.z0 + SALA.z1) / 2;

  // Piso de madera con mármol en el centro
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M({ map: T.maderaClara([W / 4, D / 4]), roughness: .55 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(cx, 0, cz); piso.receiveShadow = true; g.add(piso);
  const marmolPiso = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.5), M({ map: T.marmol([3, 2]), roughness: .25, metalness: .05 }));
  marmolPiso.rotation.x = -Math.PI / 2; marmolPiso.position.set(-1, 0.012, 0.5); marmolPiso.receiveShadow = true; g.add(marmolPiso);
  const alf = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), M({ map: T.alfombra(), roughness: 1 }));
  alf.rotation.x = -Math.PI / 2; alf.position.set(-1, 0.025, 4.2); alf.receiveShadow = true; g.add(alf);

  // Paredes: fondo (listones de madera), izquierda (ventanal), derecha (ascensor)
  const paredMat = M({ color: 0xf1e6d2, roughness: .9 });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(W, SALA.alto), M({ color: 0xefe3cd, roughness: .9 }));
  fondo.position.set(cx, SALA.alto / 2, SALA.z0); fondo.receiveShadow = true; g.add(fondo);
  const listones = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), M({ map: T.listones([5, 2]), roughness: .6 }));
  listones.position.set(-1, 2.3, SALA.z0 + 0.04); listones.receiveShadow = true; g.add(listones);
  caja(10.4, 0.18, 0.12, M({ color: 0xb8862b, metalness: .7, roughness: .3 }), -1, 4.35, SALA.z0 + .08, g);
  caja(10.4, 0.18, 0.12, M({ color: 0xb8862b, metalness: .7, roughness: .3 }), -1, 0.2, SALA.z0 + .08, g);
  // zócalo
  caja(W, 0.35, 0.1, M({ color: 0xcdb78c, roughness: .7 }), cx, 0.18, SALA.z0 + .05, g, false);

  // Letrero de fondo
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: T.letrero('RECEPCIÓN', 1024, 256, '#2b1c06', '#f6dc94', 'bold 120px Georgia'), transparent: true }));
  letrero.position.set(-1, 3.55, SALA.z0 + 0.15); g.add(letrero);
  const luzLetrero = new THREE.PointLight(0xffd88a, 14, 9, 1.6); luzLetrero.position.set(-1, 3.6, SALA.z0 + 1.2); g.add(luzLetrero);

  // Pared derecha con hueco para el ascensor
  const aw = 3.2 + 0.8, ah = 3.8 + 0.35;
  const parDer = (z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, SALA.alto), paredMat); m.rotation.y = -Math.PI / 2; m.position.set(SALA.x1, SALA.alto / 2, (z0 + z1) / 2); g.add(m); };
  parDer(SALA.z0, 0.5 - aw / 2); parDer(0.5 + aw / 2, SALA.z1);
  const dint = new THREE.Mesh(new THREE.PlaneGeometry(aw, SALA.alto - ah), paredMat); dint.rotation.y = -Math.PI / 2; dint.position.set(SALA.x1, ah + (SALA.alto - ah) / 2, 0.5); g.add(dint);

  // Pared izquierda con ventanal a la ciudad
  const izq = new THREE.Mesh(new THREE.PlaneGeometry(D, SALA.alto), paredMat);
  izq.rotation.y = Math.PI / 2; izq.position.set(SALA.x0, SALA.alto / 2, cz); g.add(izq);
  const ciudad = new THREE.Mesh(new THREE.PlaneGeometry(D - 3, 3.6), new THREE.MeshBasicMaterial({ map: T.ciudadNoche() }));
  ciudad.rotation.y = Math.PI / 2; ciudad.position.set(SALA.x0 + 0.03, 2.9, cz); g.add(ciudad);
  const marco = M({ color: 0x8a5a2a, roughness: .5 });
  caja(0.12, 0.14, D - 2.8, marco, SALA.x0 + .08, 4.74, cz, g, false); caja(0.12, 0.14, D - 2.8, marco, SALA.x0 + .08, 1.1, cz, g, false);
  for (let i = 0; i <= 4; i++) caja(0.1, 3.7, 0.12, marco, SALA.x0 + .08, 2.9, SALA.z0 + 1.5 + i * ((D - 3) / 4), g, false);
  const repisa = caja(0.5, 0.12, D - 2.8, M({ color: 0xd8b98a, roughness: .6 }), SALA.x0 + .3, 1.0, cz, g);
  planta(SALA.x0 + 0.9, SALA.z0 + 1.3, 1.1, g); bloquear(SALA.x0 + .3, cz, 0.6, D - 2.8, 0.15);

  // Cuadro
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshStandardMaterial({ map: T.cuadroAbstracto() }));
  cuadro.position.set(-8.2, 2.7, SALA.z0 + 0.06); g.add(cuadro);
  caja(1.65, 2.05, 0.05, M({ color: 0xb8862b, metalness: .6, roughness: .35 }), -8.2, 2.7, SALA.z0 + .03, g, false);
  const cuadro2 = cuadro.clone(); cuadro2.position.x = 6.2; g.add(cuadro2);
  caja(1.65, 2.05, 0.05, M({ color: 0xb8862b, metalness: .6, roughness: .35 }), 6.2, 2.7, SALA.z0 + .03, g, false);

  // Mostrador de recepción (curvo-ish: tres cajas)
  const madera = M({ map: T.listones([2, 1], true), roughness: .5 });
  const tope = M({ map: T.marmol([2, 1], 250), roughness: .2 });
  caja(5.6, 1.2, 1.1, madera, -1, 0.6, -4.2, g);
  caja(5.9, 0.12, 1.5, tope, -1, 1.26, -4.2, g);
  caja(1.1, 1.2, 2.2, madera, -3.7, 0.6, -3.45, g); caja(1.4, 0.12, 2.5, tope, -3.7, 1.26, -3.45, g);
  caja(1.1, 1.2, 2.2, madera, 1.7, 0.6, -3.45, g); caja(1.4, 0.12, 2.5, tope, 1.7, 1.26, -3.45, g);
  bloquear(-1, -4.2, 6.4, 1.6, 0.2); bloquear(-3.7, -3.45, 1.6, 2.6, .2); bloquear(1.7, -3.45, 1.6, 2.6, .2);
  // PC, teléfono, campana, lámpara de escritorio
  caja(0.9, 0.55, 0.06, M({ color: 0x14161c, roughness: .3 }), -0.2, 1.7, -4.55, g);
  caja(0.15, 0.25, 0.15, M({ color: 0x14161c }), -0.2, 1.45, -4.55, g);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.47), new THREE.MeshBasicMaterial({ color: 0x3a8fd8 })); pantalla.position.set(-0.2, 1.7, -4.51); g.add(pantalla);
  caja(0.4, 0.1, 0.3, M({ color: 0x222 }), 1.5, 1.37, -3.2, g);
  const campana = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0xd9a940, metalness: .8, roughness: .25 })); campana.position.set(0.9, 1.32, -3.9); g.add(campana);
  const lampE = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.3, 16, 1, true), M({ color: 0x1f6b4a, side: THREE.DoubleSide, emissive: 0x0a2a1c })); lampE.position.set(-2.2, 1.95, -4.1); g.add(lampE);
  caja(0.04, 0.6, 0.04, M({ color: 0xb8862b, metalness: .8 }), -2.2, 1.6, -4.1, g, false);
  // Placa
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.35), new THREE.MeshBasicMaterial({ map: T.letrero('Secretario Pulpo', 512, 110, '#2b1c06', '#f3d98b', 'bold 46px Georgia') }));
  placa.position.set(-1, 1.0, -3.63); g.add(placa);

  // Sillas de espera + mesa baja (lado izquierdo-frente)
  const cuero = M({ color: 0xe4e1dc, roughness: .85 });
  function sofa(x, z, ry) {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
    caja(2.4, 0.5, 0.95, cuero, 0, 0.45, 0, s); caja(2.4, 0.7, 0.25, cuero, 0, 0.95, -0.42, s);
    caja(0.25, 0.7, 0.95, cuero, -1.12, 0.7, 0, s); caja(0.25, 0.7, 0.95, cuero, 1.12, 0.7, 0, s);
    for (const px of [-0.95, 0.95]) caja(0.08, 0.22, 0.08, M({ color: 0x3b2a1a }), px, 0.11, 0.35, s, false);
    caja(0.5, 0.35, 0.12, M({ color: 0x8c949c }), -0.5, 0.88, -0.3, s);
  }
  sofa(-7.5, 3.6, Math.PI / 2); bloquear(-7.5, 3.6, 1.4, 2.8);
  sofa(-4.5, 6.8, Math.PI); bloquear(-4.5, 6.8, 2.8, 1.4);
  caja(1.3, 0.12, 1.3, M({ color: 0xd8b98a, roughness: .4 }), -5.2, 0.45, 4.1, g); caja(0.12, 0.4, 0.12, M({ color: 0x3b2a1a }), -5.2, 0.22, 4.1, g); bloquear(-5.2, 4.1, 1.3, 1.3, .1);
  caja(0.3, 0.05, 0.3, M({ color: 0xc8745a }), -5.2, 0.54, 4.1, g, false);

  // Plantas
  planta(-10, -7, 1.5, g); planta(8.7, -7, 1.3, g); planta(-9.5, 6.8, 1.2, g); planta(5.6, 6.8, 1.0, g);
  planta(-1, -7.1, 0.9, g);
  // Fuente / pecera decorativa en esquina
  const fuente = new THREE.Group(); fuente.position.set(5.8, 0, 3.5); g.add(fuente);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.5, 28), M({ color: 0xcfc3ae, roughness: .5 })); base.position.y = .25; base.castShadow = true; fuente.add(base);
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.05, 28), M({ color: 0x4fb4c8, roughness: .1, metalness: .2, transparent: true, opacity: .85 })); agua.position.y = .52; fuente.add(agua);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.1, 14), M({ color: 0xcfc3ae })); col.position.y = 1.0; fuente.add(col);
  const tazon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M({ color: 0xcfc3ae, side: THREE.DoubleSide })); tazon.position.y = 1.45; fuente.add(tazon);
  bloquear(5.8, 3.5, 2.2, 2.2, .1);
  const gotas = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), new THREE.MeshBasicMaterial({ color: 0xa9e6f2 })); fuente.add(d); gotas.push(d); }

  // Lámparas colgantes
  for (const [x, z] of [[-4, 1], [2, 1], [-1, -3]]) {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8, 6), M({ color: 0x222 })); cable.position.set(x, SALA.alto - 0.9, z); g.add(cable);
    const pantalla = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), new THREE.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffc972, emissiveIntensity: 1.4, roughness: .6 })); pantalla.position.set(x, SALA.alto - 2.0, z); g.add(pantalla);
    const luz = new THREE.PointLight(0xffd08a, 16, 11, 1.5); luz.position.set(x, SALA.alto - 2.2, z); g.add(luz);
  }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: T.halo(), transparent: true, depthWrite: false })); halo.rotation.x = -Math.PI / 2; halo.position.set(-1, 0.04, 1); g.add(halo);

  return { fuente: { gotas, base: fuente } };
}

// ---------- Ascensor dorado en la pared derecha ----------
export function construirAscensor(escena, nivel = 1) {
  const g = new THREE.Group(); escena.add(g);
  const x = SALA.x1; const z = 0.5; // centro del ascensor sobre la pared derecha
  const oro = M({ map: T.dorado([1, 1]), metalness: .85, roughness: .28 });
  const oroOscuro = M({ color: 0x7a5518, metalness: .8, roughness: .35 });
  // Marco (rodea la puerta)
  const w = 3.2, h = 3.8;
  caja(0.5, 0.35, w + 0.8, oro, x - 0.25, h + 0.17, z, g); // dintel
  caja(0.5, h, 0.4, oro, x - 0.25, h / 2, z - w / 2 - 0.2, g); caja(0.5, h, 0.4, oro, x - 0.25, h / 2, z + w / 2 + 0.2, g);
  // Interior (cabina) hacia el muro
  const fondoCab = M({ map: T.dorado([1, 1]), metalness: .7, roughness: .4, side: THREE.DoubleSide });
  caja(2.6, h, 0.1, fondoCab, x + 1.1, h / 2, z - 1.4, g); // (la pared del lado de la cámara se omite: maqueta abierta)
  caja(0.1, h, 2.9, fondoCab, x + 2.3, h / 2, z, g);
  const pisoCab = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8), M({ map: T.pisoAscensor(), roughness: .2 })); pisoCab.rotation.x = -Math.PI / 2; pisoCab.rotation.z = Math.PI / 2; pisoCab.position.set(x + 1.1, 0.02, z); pisoCab.receiveShadow = true; g.add(pisoCab);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8), M({ map: T.rejaTecho(), emissive: 0xffe2a0, emissiveIntensity: .6 })); techo.rotation.x = Math.PI / 2; techo.rotation.z = Math.PI / 2; techo.position.set(x + 1.1, h - 0.02, z); g.add(techo);
  const luzCab = new THREE.PointLight(0xffe0a0, 12, 7, 1.6); luzCab.position.set(x + 0.9, h - 0.5, z); g.add(luzCab);
  // Barandas internas
  caja(0.06, 0.06, 2.5, oro, x + 2.2, 1.2, z, g, false);
  // Puertas corredizas
  const puertaMat = M({ map: T.dorado([1, 1]), metalness: .85, roughness: .25 });
  const pl = caja(0.12, h - 0.15, w / 2, puertaMat, x - 0.06, (h - 0.15) / 2, z - w / 4, g);
  const pr = caja(0.12, h - 0.15, w / 2, puertaMat, x - 0.06, (h - 0.15) / 2, z + w / 4, g);
  for (const p of [pl, pr]) { // relieve en la puerta
    const rel = new THREE.Mesh(new THREE.BoxGeometry(0.03, h * 0.7, w / 2 - 0.5), oroOscuro); rel.position.set(-0.07, 0, 0); p.add(rel);
    const rel2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, h * 0.5, w / 2 - 0.9), oro); rel2.position.set(-0.09, 0, 0); p.add(rel2);
  }
  // Indicador de piso sobre la puerta
  const [cv, cx2] = T.digito('1');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const indic = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.52), new THREE.MeshBasicMaterial({ map: tex })); indic.rotation.y = -Math.PI / 2; indic.position.set(x - 0.52, h + 0.5, z); g.add(indic);
  caja(0.1, 0.62, 0.8, oroOscuro, x - 0.46, h + 0.5, z, g, false);
  // Botonera exterior
  caja(0.1, 0.9, 0.35, oroOscuro, x - 0.06, 1.5, z - w / 2 - 0.65, g, false);
  const botonLuz = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5040 })); botonLuz.position.set(x - 0.13, 1.7, z - w / 2 - 0.65); g.add(botonLuz);
  // Cartel
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: T.letrero('ASCENSOR', 512, 128, null, '#f6dc94', 'bold 64px Georgia'), transparent: true })); cartel.rotation.y = -Math.PI / 2; cartel.position.set(x - 0.1, h + 1.15, z); g.add(cartel);
  actual.push({ x0: x - 0.9, x1: x + 3, z0: z - w / 2 - 0.3, z1: z + w / 2 + 0.3 }); // se puede "entrar" solo con el truco del viaje; mientras tanto bloquea
  // Alfombra de entrada
  const al = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), M({ color: 0x7a2f2f, roughness: 1 })); al.rotation.x = -Math.PI / 2; al.rotation.z = Math.PI / 2; al.position.set(x - 1.8, 0.03, z); al.receiveShadow = true; g.add(al);

  const est = { abierta: 0, destino: 0, piso: 1, indic: { cv, cx2, tex } };
  function actualizarIndic(txt) { const [c2, c3] = [cv, cx2]; c3.fillStyle = '#080a0c'; c3.fillRect(0, 0, 128, 96); c3.font = 'bold 72px "Courier New",monospace'; c3.textAlign = 'center'; c3.textBaseline = 'middle'; c3.shadowColor = '#ff3b30'; c3.shadowBlur = 14; c3.fillStyle = '#ff3b30'; c3.fillText(txt, 64, 52); tex.needsUpdate = true; }
  function actualizar(dt) {
    est.abierta += (est.destino - est.abierta) * Math.min(1, dt * 3.2);
    const d = est.abierta * (w / 2 - 0.1);
    pl.position.z = z - w / 4 - d; pr.position.z = z + w / 4 + d;
  }
  return { grupo: g, est, actualizar, actualizarIndic, pos: { x, z }, puertas: { pl, pr } };
}
