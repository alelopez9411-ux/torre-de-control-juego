import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { construirSala, construirAscensor, obstaculos, setDestino, SALA } from './edificio.js';
import { construirPiso2 } from './piso2.js';
import { crearPersonaje, mirarCamara, animar, resolver, vagar } from './personajes.js';
import { frasesDe, personajes } from './dialogos.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const escena = new THREE.Scene();
escena.background = new THREE.Color(0x1d1a24);
const camara = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
camara.position.set(-3, 8.5, 15.5);
const controles = new OrbitControls(camara, canvas);
controles.target.set(0, 1.4, 0); controles.enableDamping = true; controles.dampingFactor = 0.08;
controles.minDistance = 4; controles.maxDistance = 24; controles.maxPolarAngle = Math.PI / 2.15; controles.enablePan = false;
controles.update();

// Luces
escena.add(new THREE.HemisphereLight(0xfff2dc, 0x6d5a48, 1.2));
const sol = new THREE.DirectionalLight(0xffe6c2, 1.6); sol.position.set(-6, 12, 10);
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.camera.left = -14; sol.shadow.camera.right = 14; sol.shadow.camera.top = 12; sol.shadow.camera.bottom = -12; sol.shadow.camera.far = 45; sol.shadow.bias = -0.0004; sol.shadow.radius = 4;
escena.add(sol);

const piso1g = new THREE.Group(); escena.add(piso1g);
const sala = construirSala(piso1g);
const asc1 = construirAscensor(piso1g);
const obst2 = []; setDestino(obst2);
const piso2g = construirPiso2(escena);
const asc2 = construirAscensor(piso2g, 2); asc2.actualizarIndic('2');
setDestino(obstaculos);
let piso = 1;
const pisos = { 1: { g: piso1g, asc: asc1, obst: obstaculos }, 2: { g: piso2g, asc: asc2, obst: obst2 } };
let asc = asc1, obstActual = obstaculos;
const asc_pos = asc1.pos;
const limites = { x0: SALA.x0, x1: SALA.x1, z0: SALA.z0, z1: SALA.z1 };

// Personajes
const P = 'personajes/';
const tu = crearPersonaje(escena, { id: 'tu', archivo: P + 'tu.png', alto: 2.0, x: -1, z: 5.2 });
const pulpo = crearPersonaje(escena, { id: 'pulpo', archivo: P + 'pulpo.png', alto: 2.7, x: -1, z: -5.4 });
const botones = crearPersonaje(escena, { id: 'botones', archivo: P + 'botones.png', alto: 2.5, x: asc1.pos.x + 1.2, z: asc1.pos.z });
const cabra = crearPersonaje(escena, { id: 'cabra', archivo: P + 'cabra.png', alto: 1.5, x: 4, z: 3 });
const gato = crearPersonaje(escena, { id: 'notion', archivo: P + 'notion.png', alto: 1.7, x: -6, z: -1 });
pulpo.grupo.position.y = 0.0;
const claude = crearPersonaje(escena, { id: 'claude', archivo: P + 'claude.png', alto: 2.1, x: 9.0, z: -5.6 });
const perplexity = crearPersonaje(escena, { id: 'perplexity', archivo: P + 'perplexity.png', alto: 1.9, x: -6.4, z: 1.9 });
const notebooklm = crearPersonaje(escena, { id: 'notebooklm', archivo: P + 'notebooklm.png', alto: 1.7, x: -3.6, z: 1.9 });
for (const n of [pulpo, cabra, gato]) n.piso = 1; for (const n of [claude, perplexity, notebooklm]) n.piso = 2; botones.piso = 0; tu.piso = 0;
const todos = [tu, pulpo, botones, cabra, gato, claude, perplexity, notebooklm];
const hablables = [pulpo, botones, cabra, gato, claude, perplexity, notebooklm];
const aqui = (n) => n.piso === 0 || n.piso === piso;
// el pulpo va detrás del mostrador: se eleva un poco para que se vea
pulpo.plano.renderOrder = 1;
const nombresId = { pulpo: 'pulpo', botones: 'botones', cabra: 'cabra', notion: 'notion', claude: 'claude', perplexity: 'perplexity', notebooklm: 'notebooklm' };

// Entrada: teclas
const teclas = {};
addEventListener('keydown', (e) => { teclas[e.code] = true; if (e.code === 'KeyE') accion(); if (e.code === 'Escape') cerrarTodo(); });
addEventListener('keyup', (e) => { teclas[e.code] = false; });

// UI
const $ = (id) => document.getElementById(id);
const promptEl = $('prompt'), dlg = $('dialogo'), panel = $('panel'), nota = $('nota');
let dialogoActivo = null, cola = [], enViaje = false, objetivo = null;

function mostrarDialogo(id) {
  const lista = frasesDe(nombresId[id]);
  cola = lista.slice(); siguiente(personajes[nombresId[id]].nombre);
  dialogoActivo = personajes[nombresId[id]].nombre;
}
function siguiente(nombre) {
  if (!cola.length) { dlg.style.display = 'none'; dialogoActivo = null; return; }
  $('dn').textContent = nombre; $('dt').textContent = cola.shift(); dlg.style.display = 'block';
}
function cerrarTodo() { dlg.style.display = 'none'; dialogoActivo = null; cola = []; panel.style.display = 'none'; }
function mensaje(txt, ms = 2200) { nota.textContent = txt; nota.style.display = 'block'; clearTimeout(mensaje.t); mensaje.t = setTimeout(() => nota.style.display = 'none', ms); }

let cercano = null, cercaAscensor = false;
function accion() {
  if (enViaje) return;
  if (dialogoActivo) { siguiente(dialogoActivo); return; }
  if (panel.style.display === 'flex') return;
  if (cercano) mostrarDialogo(cercano.id);
  else if (cercaAscensor) { panel.style.display = 'flex'; }
}
promptEl.style.pointerEvents = 'auto'; promptEl.style.cursor = 'pointer'; promptEl.addEventListener('click', accion);
dlg.addEventListener('click', accion);
panel.querySelector('.cerrar').addEventListener('click', () => panel.style.display = 'none');
panel.querySelectorAll('button[data-p]').forEach(b => b.addEventListener('click', () => { panel.style.display = 'none'; viajar(+b.dataset.p); }));

function esperar(ms) { return new Promise(r => setTimeout(r, ms)); }
async function viajar(destino) {
  if (destino === piso) { mensaje(`Ya estás en el piso ${piso}`); return; }
  enViaje = true; asc.est.destino = 0; await esperar(900);
  const cur = piso; asc.actualizarIndic(String(cur));
  const paso = destino > cur ? 1 : -1;
  if (destino === 3) {
    for (let p = cur + paso; p <= 3; p++) { await esperar(700); asc.actualizarIndic(String(p)); }
    mensaje('Piso 3: todavía en construcción 🛠️ (café y zona de juegos)', 2600); await esperar(2600);
    for (let p = 2; p >= cur; p--) { await esperar(500); asc.actualizarIndic(String(p)); }
    await esperar(300); asc.est.destino = 1; enViaje = false; return;
  }
  for (let p = cur + paso; p !== destino + paso; p += paso) { await esperar(700); asc.actualizarIndic(String(p)); }
  // cambia de piso
  pisos[piso].g.visible = false; piso = destino; pisos[piso].g.visible = true; asc = pisos[piso].asc; obstActual = pisos[piso].obst;
  asc.actualizarIndic(String(piso)); asc.est.abierta = 0;
  tu.grupo.position.set(asc.pos.x - 2.2, 0, asc.pos.z); objetivo = null;
  // la cabra pasea por todos los pisos
  if (Math.random() < 0.6) { cabra.piso = piso; cabra.grupo.position.set(asc.pos.x - 4, 0, asc.pos.z + 2); cabra.destino = null; }
  document.getElementById('titulo').firstChild.textContent = piso === 1 ? 'Oficina Virtual · Piso 1 · Recepción' : 'Oficina Virtual · Piso 2 · Oficinas y sala de juntas';
  await esperar(500); asc.est.destino = 1; enViaje = false;
}

// Tocar el piso para caminar (tablet)
const rayo = new THREE.Raycaster(), ptr = new THREE.Vector2();
const planoPiso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 400) return;
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  rayo.setFromCamera(ptr, camara); const pt = new THREE.Vector3();
  if (rayo.ray.intersectPlane(planoPiso, pt)) objetivo = new THREE.Vector2(pt.x, pt.z);
});

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// Bucle
const reloj = new THREE.Clock(); let t = 0;
const dirCam = new THREE.Vector3();
function bucle() {
  const dt = Math.min(reloj.getDelta(), 0.05); t += dt;
  // mover jugador
  let ix = (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0);
  let iz = (teclas.KeyS || teclas.ArrowDown ? 1 : 0) - (teclas.KeyW || teclas.ArrowUp ? 1 : 0);
  let mueve = false;
  if (!enViaje && !dialogoActivo && panel.style.display !== 'flex') {
    if (ix || iz) { objetivo = null; camara.getWorldDirection(dirCam); dirCam.y = 0; dirCam.normalize();
      const der = new THREE.Vector3().crossVectors(dirCam, new THREE.Vector3(0, 1, 0));
      const v = dirCam.clone().multiplyScalar(-iz).add(der.multiplyScalar(ix)).normalize().multiplyScalar(3.4 * dt);
      tu.grupo.position.add(v); mueve = true;
    } else if (objetivo) {
      const dx = objetivo.x - tu.grupo.position.x, dz = objetivo.y - tu.grupo.position.z, d = Math.hypot(dx, dz);
      if (d < 0.15) objetivo = null; else { tu.grupo.position.x += dx / d * 3.4 * dt; tu.grupo.position.z += dz / d * 3.4 * dt; mueve = true; }
    }
    resolver(tu, obstActual, limites);
  }
  // NPCs
  const gc = vagar(cabra, dt, pisos[cabra.piso].obst, limites, 1.0); const gt = vagar(gato, dt, obstaculos, limites, 0.8);
  for (const n of [cabra, gato]) { const g = n.grupo.position; for (const o of todos) { if (o === n || o === pulpo || o === botones || o.piso !== n.piso && o !== tu) continue; const d = Math.hypot(g.x - o.grupo.position.x, g.z - o.grupo.position.z); if (d < 0.8 && d > 0.001) { g.x += (g.x - o.grupo.position.x) / d * 0.02; g.z += (g.z - o.grupo.position.z) / d * 0.02; } } }

  // Ascensor: se abre al acercarte
  const pa = new THREE.Vector2(asc.pos.x - 2, asc.pos.z);
  for (const n of todos) n.grupo.visible = aqui(n);
  const dA = Math.hypot(tu.grupo.position.x - pa.x, tu.grupo.position.z - pa.y);
  cercaAscensor = dA < 3.6;
  if (!enViaje) asc.est.destino = dA < 6 ? 1 : 0;
  asc.actualizar(dt);
  botones.plano.visible = true;

  // Cercanía a NPCs
  cercano = null; let mejor = 2.6;
  for (const n of hablables) { if (!aqui(n)) continue; const d = Math.hypot(tu.grupo.position.x - n.grupo.position.x, tu.grupo.position.z - n.grupo.position.z); if (d < mejor) { mejor = d; cercano = n; } }
  if (cercano && cercaAscensor && cercano.id !== 'botones') { /* prioriza el más cercano */ }
  if (cercano && cercano.id === 'botones') { cercano = null; }
  if (dialogoActivo || enViaje || panel.style.display === 'flex') promptEl.style.display = 'none';
  else if (cercano) { promptEl.style.display = 'block'; promptEl.textContent = `E · hablar con ${personajes[nombresId[cercano.id]].nombre}`; }
  else if (cercaAscensor) { promptEl.style.display = 'block'; promptEl.textContent = 'E · usar el ascensor (Botones)'; }
  else promptEl.style.display = 'none';

  // Animación personajes
  for (const p of todos) if (aqui(p)) mirarCamara(p, camara);
  animar(tu, t, mueve, dt); animar(pulpo, t, false, dt, 0.045); animar(botones, t, false, dt, 0.02);
  animar(cabra, t, gc, dt); animar(gato, t, gt, dt);
  pulpo.plano.position.y = pulpo.alto / 2 + Math.sin(t * 2) * 0.03;
  // gotas de la fuente
  sala.fuente.gotas.forEach((d, i) => { const k = (t * 0.9 + i / 10) % 1; const a = (i / 10) * Math.PI * 2; d.position.set(Math.cos(a) * k * 0.7, 1.5 - (k - 0.35) * (k - 0.35) * 3 + 0.0, Math.sin(a) * k * 0.7); });

  // Cámara sigue al jugador suavemente
  const obj = new THREE.Vector3(tu.grupo.position.x, 1.3, tu.grupo.position.z);
  const delta = obj.clone().sub(controles.target).multiplyScalar(Math.min(1, dt * 2.5));
  controles.target.add(delta); camara.position.add(delta);
  controles.update();
  renderer.render(escena, camara);
  requestAnimationFrame(bucle);
}
window.__oficina = { tu, camara, controles, get asc() { return asc; }, accion, viajar, teclas, renderer, cabra, claude };
bucle();
