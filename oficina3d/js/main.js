import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { construirSala, construirAscensor, obstaculos, setDestino, SALA } from './edificio.js';
import { construirPiso2 } from './piso2.js';
import { construirPiso3 } from './piso3.js';
import { construir, actualizarActor } from './actores.js';
import { resolver, dentro } from './personajes.js';
import { frasesDe, personajes, murmullos, saludos, charlas } from './dialogos.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const escena = new THREE.Scene(); escena.background = new THREE.Color(0x1d1a24);
const camara = new THREE.PerspectiveCamera(48, 1, 0.1, 100); camara.position.set(-3, 8.5, 15.5);
const controles = new OrbitControls(camara, canvas);
controles.target.set(0, 1.4, 0); controles.enableDamping = true; controles.dampingFactor = 0.08;
controles.minDistance = 3.5; controles.maxDistance = 26; controles.maxPolarAngle = Math.PI / 2.15; controles.enablePan = false; controles.update();

escena.add(new THREE.HemisphereLight(0xfff2dc, 0x6d5a48, 1.25));
const sol = new THREE.DirectionalLight(0xffe6c2, 1.7); sol.position.set(-6, 12, 10);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 13, bottom: -13, far: 45 }); sol.shadow.bias = -0.0004; sol.shadow.radius = 3;
escena.add(sol);

// ---- Pisos ----
const limBase = { x0: SALA.x0, x1: SALA.x1, z0: SALA.z0, z1: SALA.z1 };
const g1 = new THREE.Group(); escena.add(g1);
construirSala(g1); const asc1 = construirAscensor(g1);
const obst2 = [], obst3 = [];
setDestino(obst2); const g2 = construirPiso2(escena); const asc2 = construirAscensor(g2, 2); asc2.actualizarIndic('2');
setDestino(obst3); const p3 = construirPiso3(escena); const g3 = p3.g; const asc3 = construirAscensor(g3, 3); asc3.actualizarIndic('3');
setDestino(obstaculos);
const pisos = { 1: { g: g1, asc: asc1, obst: obstaculos, lim: limBase, titulo: 'Piso 1 · Recepción' }, 2: { g: g2, asc: asc2, obst: obst2, lim: limBase, titulo: 'Piso 2 · Oficinas y sala de juntas' }, 3: { g: g3, asc: asc3, obst: obst3, lim: p3.limites, titulo: 'Piso 3 · Café, juegos y terraza' } };
let piso = 1; const aqui = (n) => n.piso === 0 || n.piso === piso;
const EX = asc1.pos.x, EZ = asc1.pos.z; // posición del ascensor
const SALIDA = { x: EX - 2.2, z: EZ };

// ---- Personajes 3D ----
const act = {}; const lista = [];
function nuevo(id, piso, x, z, esc = 1) { const a = construir(id); a.root.position.set(x, 0, z); a.root.scale.setScalar(esc); a.piso = piso; a.x0 = x; escena.add(a.root); act[id] = a; lista.push(a); a.vel = 1.3; a.ruta = null; a.paso = 0; a.espera = 0; return a; }
const tu = nuevo('tu', 0, -1, 5.2); tu.sosteniendo = true;
const pulpo = nuevo('pulpo', 1, -1, -5.5); pulpo.root.rotation.y = 0;
const botones = nuevo('botones', 0, EX + 1.25, EZ); botones.root.rotation.y = -Math.PI / 2;
const cabra = nuevo('cabra', 1, 4, 3); cabra.vel = 1.0;
const gato = nuevo('notion', 3, -6.5, -0.5); gato.vel = 0.9;
const claude = nuevo('claude', 2, 8.0, -5.05); const perplexity = nuevo('perplexity', 2, -6.4, 1.42); const notebooklm = nuevo('notebooklm', 2, -3.6, 1.42); notebooklm.vel = 0.8;
claude.sosteniendo = perplexity.sosteniendo = notebooklm.sosteniendo = gato.sosteniendo = true;
const hablables = [pulpo, botones, cabra, gato, claude, perplexity, notebooklm];

// Rutinas: pasos {x,z,t(espera en seg),piso?}. Un paso con "piso" significa tomar el ascensor.
const E = (p) => ({ x: SALIDA.x, z: SALIDA.z, t: 0.4, piso: p });
const PI = Math.PI;
claude.ruta = [{ x: 8.0, z: -5.05, t: 9, sentar: true, rot: PI }, { x: 8.0, z: -3.2 }, { x: 8.2, z: -1.6 }, { x: 0, z: -1.6 }, { x: -4.1, z: -1.6 }, { x: -4.1, z: -3.2 }, { x: -6.2, z: -3.9, t: 9, rot: PI / 2 }, { x: -4.1, z: -3.2 }, { x: -4.1, z: -1.6 }, { x: 8.2, z: -1.6 }, { x: SALIDA.x, z: SALIDA.z, t: 0.4, piso: 3 }, { x: 5, z: 0.5 }, { x: -1, z: 0 }, { x: -4.5, z: -5.0, t: 12, beber: true, rot: PI }, { x: -1, z: 0 }, { x: 5, z: 0.5 }, { x: SALIDA.x, z: SALIDA.z, t: 0.4, piso: 2 }, { x: 8.2, z: -1.6 }, { x: 8.0, z: -3.2 }];
perplexity.ruta = [{ x: -6.4, z: 1.42, t: 12, sentar: true, rot: PI }, { x: -6.4, z: 2.4 }, { x: -6.4, z: 3.3 }, { x: 3, z: 3.3 }, { x: 3, z: -1.6 }, { x: -8, z: -1.6 }, { x: -9.8, z: -1.6, t: 6, rot: -PI / 2 }, { x: -6.4, z: -1.6 }, { x: -6.4, z: 3.3 }, { x: -6.4, z: 2.4 }];
notebooklm.ruta = [{ x: -3.6, z: 1.42, t: 14, sentar: true, rot: PI }, { x: -3.6, z: 2.4 }, { x: -3.6, z: 3.3 }, { x: -9.5, z: 3.3, t: 8, rot: -PI / 2 }, { x: -3.6, z: 3.3 }, { x: -3.6, z: 2.4 }];
for (const a of [claude, perplexity, notebooklm]) { a.sentado = true; a.mirar = PI; a.espera = 4 + Math.random() * 4; a.paso = 1; }

// ---- Globos de diálogo ----
const capaB = document.createElement('div'); capaB.id = 'burbujas'; document.body.appendChild(capaB);
const altoB = { pulpo: 2.35, botones: 2.0, cabra: 1.3, notion: 1.95, claude: 2.1, perplexity: 2.1, notebooklm: 2.0 };
function decir(a, texto, seg = 3.5) {
  if (!a.bur) { const el = document.createElement('div'); el.className = 'burbuja'; capaB.appendChild(el); a.bur = { el, ttl: 0 }; }
  a.bur.el.textContent = texto; a.bur.ttl = seg; a.bur.el.style.opacity = 1;
}
const vB = new THREE.Vector3();
function actualizarBurbujas(dt) {
  for (const a of lista) {
    if (!a.bur) continue; a.bur.ttl -= dt;
    if (a.bur.ttl <= 0 || !aqui(a) || a === tu || enViaje) { a.bur.el.style.opacity = 0; continue; }
    vB.set(a.root.position.x, altoB[a.id] ?? 2, a.root.position.z).project(camara);
    if (vB.z > 1) { a.bur.el.style.opacity = 0; continue; }
    a.bur.el.style.opacity = Math.min(1, a.bur.ttl * 2);
    a.bur.el.style.transform = `translate(-50%,-100%) translate(${(vB.x * 0.5 + 0.5) * innerWidth}px,${(-vB.y * 0.5 + 0.5) * innerHeight}px)`;
  }
}
// Murmullos al azar, saludos al acercarte y charlas cuando dos se cruzan
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
for (const a of hablables) { a.proxM = 4 + Math.random() * 8; a.saludado = false; }
let enfriaCharla = 12, charlaAct = null;
function charlar(a, b) {
  const opciones = charlas.filter(c => (c.a === a.id && c.b === b.id) || (c.a === b.id && c.b === a.id)); if (!opciones.length) return false;
  const c = pick(opciones); charlaAct = { c, i: 0, t: 0, a, b };
  for (const x of [a, b]) { x.espera = 3.5 * c.lineas.length + 1; x.charla = true; }
  const dx = b.root.position.x - a.root.position.x, dz = b.root.position.z - a.root.position.z; a.dirN = Math.atan2(dx, dz); b.dirN = Math.atan2(-dx, -dz);
  a.mirar = Math.atan2(dx, dz); b.mirar = Math.atan2(-dx, -dz); return true;
}
function actualizarDialogos(dt) {
  const pt = tu.root.position;
  // charla activa
  if (charlaAct) {
    charlaAct.t -= dt;
    if (charlaAct.t <= 0) {
      if (charlaAct.i >= charlaAct.c.lineas.length) { charlaAct.a.charla = charlaAct.b.charla = false; charlaAct.a.mirar = charlaAct.b.mirar = null; charlaAct = null; enfriaCharla = 45; }
      else { const [quien, txt] = charlaAct.c.lineas[charlaAct.i++]; decir(act[quien], txt, 3.2); charlaAct.t = 3.4; }
    }
    return;
  }
  enfriaCharla -= dt;
  if (enfriaCharla < 0) {
    const gente = [claude, perplexity, notebooklm].filter(aqui);
    for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < gente.length; j++) {
      const A = gente[i], B = gente[j]; if (A.piso !== B.piso) continue;
      if (Math.hypot(A.root.position.x - B.root.position.x, A.root.position.z - B.root.position.z) < 2.8 && charlar(A, B)) return;
    }
  }
  for (const a of hablables) {
    if (!aqui(a) || a === tu) continue;
    const d = Math.hypot(pt.x - a.root.position.x, pt.z - a.root.position.z);
    if (d < 3.4) { if (!a.saludado) { a.saludado = true; decir(a, saludos[a.id](), 3); } } else if (d > 6) a.saludado = false;
    a.proxM -= dt;
    if (a.proxM < 0 && !(a.bur && a.bur.ttl > 0)) { a.proxM = 7 + Math.random() * 12; if (d < 9) decir(a, pick(murmullos[a.id]), 3.2); }
  }
}

// ---- Entrada ----
const teclas = {};
addEventListener('keydown', (e) => { teclas[e.code] = true; if (e.code === 'KeyE') accion(); if (e.code === 'Escape') cerrarTodo(); });
addEventListener('keyup', (e) => { teclas[e.code] = false; });
const $ = (id) => document.getElementById(id);
const promptEl = $('prompt'), dlg = $('dialogo'), panel = $('panel'), nota = $('nota');
let dialogoActivo = null, cola = [], enViaje = false, objetivo = null;
function mostrarDialogo(id) { const p = personajes[id]; cola = frasesDe(id).slice(); dialogoActivo = p.nombre; $('retrato').src = `personajes/${id}.png`; siguiente(); }
function siguiente() { if (!cola.length) { dlg.classList.remove('on'); dialogoActivo = null; return; } $('dn').textContent = dialogoActivo; $('dt').textContent = cola.shift(); dlg.classList.add('on'); }
function cerrarTodo() { dlg.classList.remove('on'); dialogoActivo = null; cola = []; panel.style.display = 'none'; }
function mensaje(txt, ms = 2400) { nota.textContent = txt; nota.style.display = 'block'; clearTimeout(mensaje.t); mensaje.t = setTimeout(() => nota.style.display = 'none', ms); }

let cercano = null, cercaAscensor = false, cercaArcade = null;
function accion() {
  if (enViaje) return;
  if (dialogoActivo) { siguiente(); return; }
  if (panel.style.display === 'flex') return;
  if (cercano) mostrarDialogo(cercano.id);
  else if (cercaArcade) { if (cercaArcade.tipo === 'galaga') { mensaje('Abriendo Galaga en otra pestaña 🚀'); window.open('../index.html', '_blank'); } else mensaje('Esta máquina todavía no tiene juego (próximamente) 🐍', 2600); }
  else if (cercaAscensor) panel.style.display = 'flex';
}
promptEl.style.pointerEvents = 'auto'; promptEl.style.cursor = 'pointer'; promptEl.addEventListener('click', accion); dlg.addEventListener('click', accion);
panel.querySelector('.cerrar').addEventListener('click', () => panel.style.display = 'none');
panel.querySelectorAll('button[data-p]').forEach(b => b.addEventListener('click', () => { panel.style.display = 'none'; viajar(+b.dataset.p); }));
const esperar = (ms) => new Promise(r => setTimeout(r, ms));

function irAPiso(n) {
  pisos[piso].g.visible = false; piso = n; pisos[piso].g.visible = true;
  $('tpiso').textContent = 'Oficina Virtual · ' + pisos[piso].titulo;
}
async function viajar(destino) {
  if (destino === piso) { mensaje(`Ya estás en el piso ${piso}`); return; }
  enViaje = true; const A = pisos[piso].asc; A.est.destino = 0; await esperar(900);
  const paso = destino > piso ? 1 : -1;
  for (let p = piso + paso; p !== destino + paso; p += paso) { await esperar(700); A.actualizarIndic(String(p)); }
  A.actualizarIndic(String(piso));
  irAPiso(destino); const B = pisos[piso].asc; B.est.abierta = 0;
  tu.root.position.set(SALIDA.x, 0, SALIDA.z); tu.root.rotation.y = -Math.PI / 2; objetivo = null;
  if (Math.random() < 0.5) enviarCabra(piso);
  await esperar(500); B.est.destino = 1; enViaje = false;
}
function enviarCabra(p) { cabra.piso = p; cabra.root.position.set(SALIDA.x - 1.2, 0, SALIDA.z + 1.5); cabra.dest = null; }

// Tocar el piso para caminar (tablet)
const rayo = new THREE.Raycaster(), ptr = new THREE.Vector2(), planoPiso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 400) return;
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); rayo.setFromCamera(ptr, camara); const pt = new THREE.Vector3();
  if (rayo.ray.intersectPlane(planoPiso, pt)) objetivo = new THREE.Vector2(pt.x, pt.z);
});
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// ---- Movimiento de NPC ----
const fantasma = { grupo: null };
function caminarA(a, x, z, dt, vel) {
  const p = a.root.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
  if (d < 0.12) return { llego: true, dir: null };
  p.x += dx / d * vel * dt; p.z += dz / d * vel * dt; return { llego: false, dir: Math.atan2(dx, dz) };
}
function actualizarRuta(a, dt) {
  if (a.espera > 0) { a.espera -= dt; return { cam: false, dir: null }; }
  if (!a.charla && (a.sentado || a.bebiendo || a.mirar != null)) { a.sentado = false; a.bebiendo = false; a.mirar = null; }
  const s = a.ruta[a.paso]; const r = caminarA(a, s.x, s.z, dt, a.vel);
  if (r.llego) {
    if (s.piso) { a.piso = s.piso; a.root.position.set(SALIDA.x, 0, SALIDA.z); }
    a.root.position.x = s.x; a.root.position.z = s.z;
    if (s.rot !== undefined) a.mirar = s.rot; if (s.sentar) a.sentado = true; if (s.beber) a.bebiendo = true;
    a.espera = s.t || 0; a.paso = (a.paso + 1) % a.ruta.length; return { cam: false, dir: null };
  }
  return { cam: true, dir: r.dir };
}
function vagar(a, dt) {
  const P = pisos[a.piso]; const p = a.root.position;
  if (a.espera > 0) { a.espera -= dt; return { cam: false, dir: null }; }
  if (!a.dest) {
    for (let i = 0; i < 25; i++) { const x = P.lim.x0 + 1.5 + Math.random() * (P.lim.x1 - P.lim.x0 - 3.5), z = P.lim.z0 + 1.5 + Math.random() * (P.lim.z1 - P.lim.z0 - 3); if (!dentro(x, z, P.obst)) { a.dest = { x, z }; break; } }
    if (!a.dest) { a.espera = 1; return { cam: false, dir: null }; }
  }
  const a0 = { x: p.x, z: p.z }; const r = caminarA(a, a.dest.x, a.dest.z, dt, a.vel);
  const fake = { grupo: { position: p } }; resolver(fake, P.obst, P.lim);
  if (r.llego || Math.hypot(p.x - a0.x, p.z - a0.z) < a.vel * dt * 0.2) { a.dest = null; a.espera = 2 + Math.random() * 5; return { cam: false, dir: null }; }
  return { cam: true, dir: r.dir };
}

// ---- Bucle ----
const reloj = new THREE.Clock(); let t = 0, relojCabra = 40;
const dirCam = new THREE.Vector3();
function bucle() {
  const dt = Math.min(reloj.getDelta(), 0.05); t += dt;
  const P = pisos[piso], asc = P.asc;
  // jugador
  const ix = (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0);
  const iz = (teclas.KeyS || teclas.ArrowDown ? 1 : 0) - (teclas.KeyW || teclas.ArrowUp ? 1 : 0);
  let mueve = false, dirTu = null; const pt = tu.root.position;
  if (!enViaje && !dialogoActivo && panel.style.display !== 'flex') {
    let vx = 0, vz = 0;
    if (ix || iz) { objetivo = null; camara.getWorldDirection(dirCam); dirCam.y = 0; dirCam.normalize(); const der = new THREE.Vector3().crossVectors(dirCam, new THREE.Vector3(0, 1, 0)); const v = dirCam.clone().multiplyScalar(-iz).add(der.multiplyScalar(ix)).normalize(); vx = v.x; vz = v.z; }
    else if (objetivo) { const dx = objetivo.x - pt.x, dz = objetivo.y - pt.z, d = Math.hypot(dx, dz); if (d < 0.15) objetivo = null; else { vx = dx / d; vz = dz / d; } }
    if (vx || vz) { pt.x += vx * 3.4 * dt; pt.z += vz * 3.4 * dt; mueve = true; dirTu = Math.atan2(vx, vz); }
    resolver({ grupo: { position: pt } }, P.obst, P.lim);
  }
  // NPC
  for (const a of lista) {
    if (a === tu || a === pulpo || a === botones) continue;
    let r = { cam: false, dir: null };
    if (a.ruta) r = actualizarRuta(a, dt); else if (a === cabra || a === gato) r = vagar(a, dt);
    a.cam = r.cam; a.dirN = r.dir;
  }
  // la cabra viaja de piso a veces
  relojCabra -= dt; if (relojCabra < 0) { relojCabra = 45 + Math.random() * 40; const n = [1, 2, 3].filter(x => x !== cabra.piso)[Math.floor(Math.random() * 2)]; enviarCabra(n); }
  // separar actores cercanos (que no se atraviesen)
  for (const a of lista) { if (!aqui(a) || a === pulpo || a === botones || a.sentado || a.bebiendo) continue; for (const b of lista) { if (b === a || b.sentado || b.bebiendo || !aqui(b) || b === pulpo || b === botones || (a.piso !== b.piso && a.piso !== 0 && b.piso !== 0)) continue; const dx = a.root.position.x - b.root.position.x, dz = a.root.position.z - b.root.position.z, d = Math.hypot(dx, dz); const lim = (a === cabra || b === cabra || a === gato || b === gato) ? 0.5 : 0.65; if (d < lim && d > 0.001) { const f = (lim - d) * 0.5; if (a !== claude && a !== perplexity && a !== notebooklm || true) { a.root.position.x += dx / d * f * Math.min(1, dt * 6); a.root.position.z += dz / d * f * Math.min(1, dt * 6); } } } }
  // ascensor
  const pa = { x: EX - 2.2, z: EZ }; const dA = Math.hypot(pt.x - pa.x, pt.z - pa.z); cercaAscensor = dA < 3.4;
  if (!enViaje) asc.est.destino = dA < 6 ? 1 : 0;
  for (const k of [1, 2, 3]) pisos[k].asc.actualizar(dt);
  // cercanías
  cercano = null; let mejor = 2.6;
  for (const n of hablables) { if (!aqui(n) || n === botones) continue; const d = Math.hypot(pt.x - n.root.position.x, pt.z - n.root.position.z); if (d < mejor) { mejor = d; cercano = n; } }
  cercaArcade = null; if (piso === 3) for (const ar of p3.arcades) if (Math.hypot(pt.x - ar.x, pt.z - ar.z) < 1.5) cercaArcade = ar;
  if (dialogoActivo || enViaje || panel.style.display === 'flex') promptEl.style.display = 'none';
  else if (cercano) { promptEl.style.display = 'block'; promptEl.textContent = `E · hablar con ${personajes[cercano.id].nombre}`; }
  else if (cercaArcade) { promptEl.style.display = 'block'; promptEl.textContent = cercaArcade.tipo === 'galaga' ? 'E · jugar Galaga' : 'E · máquina (próximamente)'; }
  else if (cercaAscensor) { promptEl.style.display = 'block'; promptEl.textContent = 'E · usar el ascensor (Botones)'; }
  else promptEl.style.display = 'none';
  // animar y mostrar
  for (const a of lista) {
    a.root.visible = aqui(a);
    if (a === tu) actualizarActor(a, t, dt, mueve, dirTu);
    else if (a === pulpo || a === botones) actualizarActor(a, t, dt, false, null);
    else actualizarActor(a, t, dt, !!a.cam, a.mirar != null ? a.mirar : a.dirN);
  }
  // hacer que los que están quietos y cerca del jugador lo miren
  for (const a of hablables) if (aqui(a) && !a.cam && a !== botones && a !== pulpo) { const d = Math.hypot(pt.x - a.root.position.x, pt.z - a.root.position.z); if (d < 3.2 && !a.ruta) { const dir = Math.atan2(pt.x - a.root.position.x, pt.z - a.root.position.z); let q = dir - a.root.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); a.root.rotation.y += q * Math.min(1, dt * 4); } }
  actualizarDialogos(dt); actualizarBurbujas(dt);
  if (piso === 3) { p3.disco.rotation.y += dt * 3.5; p3.bolaDisco.rotation.y += dt * 0.8; p3.luzDisco.color.setHSL((t * 0.25) % 1, 1, 0.55); const ah = new Date(); p3.reloj.manoM.rotation.z = -(ah.getMinutes() / 60) * Math.PI * 2; p3.reloj.manoH.rotation.z = -((ah.getHours() % 12) / 12 + ah.getMinutes() / 720) * Math.PI * 2; }
  // cámara sigue al jugador
  const obj = new THREE.Vector3(pt.x, 1.3, pt.z); const delta = obj.clone().sub(controles.target).multiplyScalar(Math.min(1, dt * 2.5)); controles.target.add(delta); camara.position.add(delta); controles.update();
  renderer.render(escena, camara);
  requestAnimationFrame(bucle);
}
// precarga de luces/sombras de cada piso para evitar tirones al viajar
for (const n of [3, 2, 1]) { irAPiso(n); renderer.render(escena, camara); }
window.__oficina = { tu, camara, controles, get piso() { return piso; }, accion, viajar, irAPiso, teclas, renderer, act, pisos };
bucle();
