// Personajes 2D "de cartón" en un mundo 3D: planos que giran solo en vertical (billboard cilíndrico).
import * as THREE from 'three';
import * as T from './texturas.js';

const cargador = new THREE.TextureLoader();
const sombraTex = T.sombraBlob();

export function crearPersonaje(escena, { id, archivo, alto, x, z, giroFlotante = 0 }) {
  const grupo = new THREE.Group(); grupo.position.set(x, 0, z); escena.add(grupo);
  // Muñeco con volumen: material que recibe luz + capas traseras (grosor) + sombra propia con la silueta
  const mat = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, emissive: 0x2a2018, emissiveIntensity: 0.35 });
  const matGrosor = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x6e6258 });
  const plano = new THREE.Group(); grupo.add(plano);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); frente.castShadow = true; plano.add(frente);
  const capas = [];
  for (let k = 1; k <= 6; k++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matGrosor); c.position.z = -0.014 * k; plano.add(c); capas.push(c); }
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  frente.customDepthMaterial = depth;
  cargador.load(archivo, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.map = t; matGrosor.map = t; depth.map = t; mat.needsUpdate = matGrosor.needsUpdate = depth.needsUpdate = true;
    const a = t.image.width / t.image.height; plano.scale.set(alto * a, alto, 1); plano.position.y = alto / 2;
    p.ancho = alto * a;
  });
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.02; sombra.scale.set(alto * 0.45, alto * 0.25, 1); grupo.add(sombra);
  const p = { id, grupo, plano, alto, ancho: alto * 0.5, vel: 0, fase: Math.random() * 6, destino: null, radio: 0.45, tiempoEspera: 0 };
  return p;
}

// Gira hacia la cámara solo sobre el eje Y
export function mirarCamara(p, camara) {
  const dx = camara.position.x - p.grupo.position.x, dz = camara.position.z - p.grupo.position.z;
  p.plano.rotation.y = Math.atan2(dx, dz);
}

// Animación suave: rebote al caminar, balanceo al estar quieto
export function animar(p, t, caminando, dt, sway = 0.03) {
  const base = p.alto / 2;
  if (caminando) { p.plano.position.y = base + Math.abs(Math.sin(t * 9 + p.fase)) * 0.09; p.plano.rotation.z = Math.sin(t * 9 + p.fase) * 0.05; }
  else { p.plano.position.y += (base + Math.sin(t * 1.6 + p.fase) * 0.015 - p.plano.position.y) * Math.min(1, dt * 10); p.plano.rotation.z = Math.sin(t * 1.3 + p.fase) * sway; }
}

// Colisión simple contra cajas
export function resolver(p, obst, bounds) {
  const g = p.grupo.position;
  g.x = Math.min(Math.max(g.x, bounds.x0 + 0.5), bounds.x1 - 0.5); g.z = Math.min(Math.max(g.z, bounds.z0 + 0.6), bounds.z1 - 0.5);
  for (const o of obst) {
    if (g.x > o.x0 && g.x < o.x1 && g.z > o.z0 && g.z < o.z1) {
      const dl = g.x - o.x0, dr = o.x1 - g.x, dt = g.z - o.z0, db = o.z1 - g.z, m = Math.min(dl, dr, dt, db);
      if (m === dl) g.x = o.x0; else if (m === dr) g.x = o.x1; else if (m === dt) g.z = o.z0; else g.z = o.z1;
    }
  }
}
export function dentro(x, z, obst) { return obst.some(o => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1); }

// Vagabundeo tranquilo (gato, cabra): elige puntos libres, camina, espera
export function vagar(p, dt, obst, bounds, velocidad = 1.2) {
  const g = p.grupo.position;
  if (p.esperando > 0) { p.esperando -= dt; return false; }
  if (!p.destino) {
    for (let i = 0; i < 20; i++) {
      const x = bounds.x0 + 1.5 + Math.random() * (bounds.x1 - bounds.x0 - 3.5), z = bounds.z0 + 1.5 + Math.random() * (bounds.z1 - bounds.z0 - 3);
      if (!dentro(x, z, obst)) { p.destino = new THREE.Vector2(x, z); break; }
    }
    if (!p.destino) { p.esperando = 1; return false; }
  }
  const dx = p.destino.x - g.x, dz = p.destino.y - g.z, d = Math.hypot(dx, dz);
  if (d < 0.25) { p.destino = null; p.esperando = 2 + Math.random() * 4; return false; }
  const a = g.x, b = g.z;
  g.x += (dx / d) * velocidad * dt; g.z += (dz / d) * velocidad * dt;
  resolver(p, obst, bounds);
  if (Math.hypot(g.x - a, g.z - b) < velocidad * dt * 0.2) { p.destino = null; p.esperando = 0.5; } // atascado
  return true;
}
