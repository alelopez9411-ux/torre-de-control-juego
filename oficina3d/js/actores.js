// Personajes 3D de verdad (estilo "chibi" de videojuego): cuerpo, cabeza, brazos y piernas que se mueven.
import * as THREE from 'three';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, ...o });
const sph = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
const cap = (r, l, mat) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 12), mat); m.castShadow = true; return m; };
const cyl = (r1, r2, h, mat, seg = 18) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.castShadow = true; return m; };
const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; return m; };
const negro = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3 });
const blanco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });

function ojos(cabeza, y, z, sep, r = 0.045, mat = negro) {
  for (const s of [-1, 1]) {
    const o = sph(r, mat); o.position.set(s * sep, y, z); cabeza.add(o);
    const b = sph(r * 0.35, blanco); b.position.set(s * sep + r * 0.3, y + r * 0.35, z + r * 0.8); cabeza.add(b);
  }
}
function sonrisa(cabeza, y, z, w = 0.07, color = 0x7a2a2a) {
  const t = new THREE.Mesh(new THREE.TorusGeometry(w, 0.011, 6, 14, Math.PI), M(color)); t.rotation.z = Math.PI; t.position.set(0, y, z); cabeza.add(t);
}
function mejillas(cabeza, y, z, sep, color = 0xf59a8a) { for (const s of [-1, 1]) { const m = sph(0.045, M(color, { transparent: true, opacity: .55 }), 1, .6, .3); m.position.set(s * sep, y, z); cabeza.add(m); } }

// Estructura humanoide articulada
function humanoide(o) {
  const root = new THREE.Group(); const modelo = new THREE.Group(); root.add(modelo);
  const piel = M(o.piel ?? 0xf3cba9), ropa = M(o.ropa, o.ropaOpts), pant = M(o.pantalon ?? o.ropa), zap = M(o.zapato ?? 0x2a2a2a);
  const caderaY = 0.58;
  const piernas = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 0.11, caderaY, 0); modelo.add(p);
    const l = cap(0.085, 0.28, pant); l.position.y = -0.24; p.add(l);
    const z = box(0.17, 0.1, 0.27, zap); z.position.set(0, -0.5, 0.04); z.castShadow = true; p.add(z);
    piernas.push(p);
  }
  const torso = new THREE.Group(); torso.position.y = caderaY; modelo.add(torso);
  let cuerpo;
  if (o.vestido) { cuerpo = cyl(0.17, 0.27, 0.52, ropa); cuerpo.position.y = 0.2; } else { cuerpo = cap(0.19, 0.22, ropa); cuerpo.position.y = 0.3; cuerpo.scale.z = 0.85; }
  torso.add(cuerpo);
  const brazos = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(s * 0.26, 0.56, 0); torso.add(b);
    const m = cap(0.06, 0.22, o.manga === false ? piel : ropa); m.position.y = -0.18; b.add(m);
    const mano = sph(0.065, piel); mano.position.y = -0.36; mano.castShadow = true; b.add(mano);
    brazos.push(b);
  }
  const cabeza = new THREE.Group(); cabeza.position.y = 0.85; torso.add(cabeza);
  const cr = o.cabezaR ?? 0.3; const craneo = sph(cr, piel, o.cabezaSx ?? 1, o.cabezaSy ?? 0.96, 1); cabeza.add(craneo); cabeza.position.y = 0.52 + cr * 0.75;
  const taza = new THREE.Group(); const tb = cyl(0.045, 0.04, 0.09, M(0xf4efe6)); const asa = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 10), M(0xf4efe6)); asa.position.x = 0.05; taza.add(tb, asa); taza.position.set(0, -0.42, 0.08); taza.visible = false; brazos[1].add(taza);
  return { root, modelo, torso, cabeza, piernas, brazos, piel, ropa, cr, tipo: 'humano', taza };
}

function marca(a, extra) { Object.assign(a, extra); return a; }

// ---------- Personajes ----------
export function construir(id) {
  const fn = { tu, claude, perplexity, notebooklm, notion, pulpo, botones, cabra }[id];
  const a = fn(); a.id = id; a.fase0 = Math.random() * 6; a.fase = a.fase0; a.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } }); return a;
}

function capPelo(cr, mat, theta, phi0, phiLen, k = 1.07) { const m = new THREE.Mesh(new THREE.SphereGeometry(cr * k, 28, 18, phi0, phiLen, 0, theta), mat); m.castShadow = true; return m; }
function cara(cab, cr, o = {}) {
  const z = Math.sqrt(cr * cr - 0.095 * 0.095) - 0.012;
  ojos(cab, 0.0, z, 0.095, 0.056, M(o.iris ?? 0x3a2a22, { roughness: .2 }));
  for (const s of [-1, 1]) { const ce = box(0.08, 0.014, 0.014, M(o.ceja ?? 0x4a3322)); ce.position.set(s * 0.095, 0.085, z - 0.01); ce.rotation.z = s * -0.12; cab.add(ce); }
  const nar = sph(0.02, M(o.piel ?? 0xe8b896)); nar.position.set(0, -0.045, cr - 0.005); cab.add(nar);
  sonrisa(cab, -0.1, Math.sqrt(cr * cr - 0.0064) - 0.005, 0.06, 0xa83a3a);
  mejillas(cab, -0.065, Math.sqrt(cr * cr - 0.16 * 0.16 - 0.005) + 0.002, 0.16);
}
function tu() {
  const a = humanoide({ ropa: 0x1c1c22, vestido: true, pantalon: 0x26262c, zapato: 0x0e0e12, piel: 0xf6d3b3, manga: true });
  const pelo = M(0xe6bd68, { roughness: .45 }), cab = a.cabeza, cr = a.cr;
  const atras = capPelo(cr, pelo, 2.25, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9); cab.add(atras);
  const flequi = capPelo(cr, pelo, 0.95, Math.PI / 2 - 1.0, 2.0, 1.08); flequi.position.y = 0.01; cab.add(flequi);
  const larga = cap(0.2, 0.62, pelo); larga.position.set(0, -0.36, -0.2); larga.scale.set(1.45, 1, .75); cab.add(larga);
  for (const s of [-1, 1]) { const r = cap(0.065, 0.5, pelo); r.position.set(s * 0.275, -0.28, 0.0); cab.add(r); const pta = sph(0.07, pelo); pta.position.set(s * 0.275, -0.55, 0.01); cab.add(pta); }
  const boina = sph(0.27, M(0x15151a), 1.15, .38, 1.1); boina.position.set(0.03, 0.27, -0.02); boina.rotation.z = -0.15; cab.add(boina);
  const pomp = sph(0.03, M(0x15151a)); pomp.position.set(0.03, 0.37, -0.02); cab.add(pomp);
  cara(cab, cr, { iris: 0x4a3a2a, ceja: 0xb08a40, piel: 0xe8b896 });
  const tab = box(0.22, 0.3, 0.025, M(0xd9dde3, { metalness: .3 })); tab.position.set(0.02, -0.38, 0.12); tab.rotation.x = -0.3; a.brazos[1].add(tab);
  return a;
}
function claude() {
  const a = humanoide({ ropa: 0xff7a59, pantalon: 0x3a3040, zapato: 0x241c2c, piel: 0xf5d2b8 });
  const cab = a.cabeza, pelo = M(0x4a2f2a, { roughness: .5 });
  cab.add(capPelo(a.cr, pelo, 2.0, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6));
  const fl = capPelo(a.cr, pelo, 1.0, Math.PI / 2 - 1.2, 2.4, 1.08); cab.add(fl);
  cara(cab, a.cr, { iris: 0x3a2230, ceja: 0x3a2420 });
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.013, 8, 22), M(0x8a4be0, { metalness: .3 })); g.position.set(s * 0.1, 0.0, 0.29); cab.add(g); }
  const puente = box(0.05, 0.012, 0.012, M(0x8a4be0)); puente.position.set(0, 0.005, 0.292); cab.add(puente);
  const mono = new THREE.Group(); for (const s of [-1, 1]) { const c = cyl(0, 0.06, 0.1, M(0x8a4be0)); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.06; mono.add(c); } mono.add(sph(0.03, M(0x6a30c0))); mono.position.set(0, 0.8, 0.14); a.torso.add(mono);
  const pin = sph(0.035, M(0xfff1cf, { emissive: 0x442200 })); pin.position.set(-0.1, 0.55, 0.17); pin.scale.z = .4; a.torso.add(pin);
  const tab = box(0.22, 0.3, 0.025, M(0xe6dcd0)); tab.position.set(0.02, -0.38, 0.12); tab.rotation.x = -0.3; a.brazos[1].add(tab); a.tablet = tab;
  return a;
}
function perplexity() {
  const a = humanoide({ ropa: 0x2aa6a0, vestido: true, pantalon: 0x7fd9b4, zapato: 0x1a7d78, piel: 0x8fe3c0, cabezaR: 0.33, cabezaSx: 1.0, cabezaSy: 1.1 });
  const cab = a.cabeza;
  for (const s of [-1, 1]) { const an = cyl(0.012, 0.012, 0.26, M(0x6bc9a3)); an.position.set(s * 0.12, 0.42, 0); an.rotation.z = -s * 0.35; cab.add(an); const b = sph(0.04, M(0xffe28a, { emissive: 0x664400 })); b.position.set(s * 0.19, 0.54, 0); cab.add(b); a.antenas = (a.antenas || []).concat(b); }
  for (const s of [-1, 1]) { const o = sph(0.075, negro, .8, 1.25, .5); o.position.set(s * 0.12, 0.03, 0.29); o.rotation.z = s * 0.25; cab.add(o); const br = sph(0.022, blanco); br.position.set(s * 0.12 + 0.02, 0.07, 0.325); cab.add(br); }
  sonrisa(cab, -0.12, 0.3, 0.045, 0x2b6a56);
  const col = cyl(0.2, 0.2, 0.05, M(0x1a7d78)); col.position.y = .84; a.torso.add(col);
  const lupa = new THREE.Group(); const aro = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), M(0xd9a940, { metalness: .8 })); const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), new THREE.MeshStandardMaterial({ color: 0xbfe9f5, transparent: true, opacity: .4 })); const mango = cyl(0.014, 0.014, 0.16, M(0x5a3a1a)); mango.position.y = -0.17; lupa.add(aro, cristal, mango); lupa.position.set(0.03, -0.45, 0.14); lupa.rotation.x = -0.4; a.brazos[1].add(lupa);
  return a;
}
function notebooklm() {
  const a = humanoide({ ropa: 0x9a7552, pantalon: 0x8a6742, zapato: 0x5a4028, piel: 0x9a7552, manga: false, cabezaR: 0.31 });
  const cab = a.cabeza;
  const cara = sph(0.25, M(0xefdfc4), 1.05, .95, .55); cara.position.set(0, -0.02, 0.17); cab.add(cara);
  for (const s of [-1, 1]) { const mk = sph(0.07, M(0x4a3626), .8, 1.5, .4); mk.position.set(s * 0.1, 0.02, 0.3); mk.rotation.z = s * 0.4; cab.add(mk); const o = sph(0.026, negro); o.position.set(s * 0.1, 0.02, 0.33); cab.add(o); }
  const nariz = sph(0.035, M(0x3a2a22)); nariz.position.set(0, -0.06, 0.34); cab.add(nariz); sonrisa(cab, -0.12, 0.33, 0.045, 0x4a3626);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 28, Math.PI), M(0x56c2a4)); band.rotation.z = 0; band.position.y = 0.0; cab.add(band);
  for (const s of [-1, 1]) { const c = cyl(0.09, 0.09, 0.07, M(0x56c2a4)); c.rotation.z = Math.PI / 2; c.position.set(s * 0.31, 0, 0); cab.add(c); }
  for (const b of a.brazos) b.children[0].scale.y = 1.25;
  const libro = box(0.2, 0.26, 0.05, M(0xc8452f)); libro.position.set(0, -0.4, 0.14); libro.rotation.x = -0.4; a.brazos[1].add(libro);
  return a;
}
function notion() {
  const a = humanoide({ ropa: 0xf0dcc0, pantalon: 0xe0a060, zapato: 0xe8e0d6, piel: 0xf0dcc0, manga: false, cabezaR: 0.3 });
  const cab = a.cabeza; const f = M(0xf0dcc0), nar = M(0xe0a060);
  for (const s of [-1, 1]) { const o = cyl(0, 0.11, 0.2, s > 0 ? f : nar, 4); o.position.set(s * 0.18, 0.27, 0); o.rotation.z = -s * 0.3; cab.add(o); const i = cyl(0, 0.06, 0.12, M(0xf2a6a6), 4); i.position.set(s * 0.18, 0.26, 0.03); i.rotation.z = -s * 0.3; cab.add(i); }
  const parche = sph(0.14, nar, 1, 1, .4); parche.position.set(0.12, 0.15, 0.22); cab.add(parche);
  ojos(cab, 0.0, 0.27, 0.095, 0.045, M(0x2a3a2a)); const n = sph(0.025, M(0xf2a6a6)); n.position.set(0, -0.05, 0.3); cab.add(n);
  for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { const b = box(0.1, 0.004, 0.004, M(0x555)); b.position.set(s * 0.17, -0.07 + k * 0.025, 0.28); cab.add(b); }
  sonrisa(cab, -0.1, 0.285, 0.04, 0x8a4a3a);
  const cola = new THREE.Group(); cola.position.set(0, 0.2, -0.16); a.torso.add(cola); a.cola = [];
  let p = cola; for (let i = 0; i < 4; i++) { const s = sph(0.055 - i * 0.004, i % 2 ? nar : f); const g = new THREE.Group(); g.position.set(0, i ? 0.07 : 0, i ? -0.01 : -0.02); g.add(s); p.add(g); a.cola.push(g); p = g; }
  const cal = box(0.24, 0.3, 0.03, M(0xffffff)); cal.position.set(0.02, -0.38, 0.14); cal.rotation.x = -0.3; const top = box(0.24, 0.07, 0.035, M(0xe0453a)); top.position.y = 0.115; cal.add(top);
  for (let i = 0; i < 12; i++) { const d = box(0.03, 0.03, 0.005, M([0xf2c94c, 0x6fcf97, 0x56ccf2, 0xbb6bd9][i % 4])); d.position.set(-0.07 + (i % 4) * 0.047, 0.02 - Math.floor(i / 4) * 0.05, 0.02); cal.add(d); }
  a.brazos[1].add(cal);
  return a;
}
function pulpo() {
  const root = new THREE.Group(), modelo = new THREE.Group(); root.add(modelo);
  const mp = M(0xa65fd0, { roughness: .45 });
  const cab = sph(0.55, mp, 1, 1.1, 1); cab.position.y = 1.1; modelo.add(cab);
  for (let i = 0; i < 14; i++) { const m = sph(0.05 + (i % 3) * .01, M(0xc88ae8)); const a = i * 2.4, e = 0.35 + (i % 5) * 0.2; m.position.set(Math.sin(e) * Math.cos(a) * .53, 1.1 + Math.cos(e) * .6, Math.sin(e) * Math.sin(a) * .53); m.position.z = Math.abs(m.position.z) * -1; cab.parent.add(m); }
  const caraG = new THREE.Group(); caraG.position.set(0, 1.05, 0.5); modelo.add(caraG);
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 22), M(0xff5aa0)); g.position.set(s * 0.22, 0.1, 0.02); caraG.add(g); const w = sph(0.12, blanco, 1, 1, .4); w.position.set(s * .22, .1, 0); caraG.add(w); const p = sph(0.065, negro); p.position.set(s * 0.22, 0.1, 0.07); caraG.add(p); const br = sph(0.02, blanco); br.position.set(s * .22 + .02, .13, .12); caraG.add(br); }
  sonrisa(caraG, -0.15, 0.04, 0.12, 0x5a1a4a); mejillas(caraG, -0.1, 0.0, 0.4, 0xff8fb8);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.03, 8, 30, Math.PI), M(0x222)); aro.position.set(0, 1.15, 0); aro.rotation.y = Math.PI / 2; aro.scale.set(1, 1, 1); modelo.add(aro);
  for (const s of [-1, 1]) { const c = cyl(0.12, 0.12, 0.08, M(0x222)); c.rotation.z = Math.PI / 2; c.position.set(s * 0.58, 1.15, 0); modelo.add(c); }
  const mon = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 14), M(0x222)); mon.position.set(0.55, 0.95, 0.25); modelo.add(mon);
  const mono = sph(0.06, M(0xe0453a)); mono.position.set(0, 0.55, 0.3); modelo.add(mono);
  const tent = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3; const g = new THREE.Group(); g.position.set(Math.cos(a) * 0.32, 0.6, Math.sin(a) * 0.3); g.rotation.y = -a + Math.PI / 2; modelo.add(g);
    let padre = g; const segs = [];
    for (let k = 0; k < 4; k++) { const s = new THREE.Group(); s.position.y = k ? -0.16 : 0; const m = cap(0.1 - k * 0.018, 0.12, mp); m.position.y = -0.1; s.add(m); padre.add(s); segs.push(s); padre = s; }
    tent.push({ g, segs, a, i });
  }
  // dos brazos en alto: teléfono y taza
  const ph = box(0.1, 0.18, 0.02, M(0x111)); ph.position.set(0, -0.62, 0.04); tent[2].segs[3].add(ph);
  const taza = cyl(0.07, 0.06, 0.1, M(0xf4efe6)); taza.position.set(0, -0.62, 0.04); tent[6].segs[3].add(taza);
  return { root, modelo, tipo: 'pulpo', tent, cabeza: cab, caraG };
}
function botones() {
  const a = { root: new THREE.Group(), modelo: new THREE.Group(), tipo: 'robot' }; a.root.add(a.modelo);
  const bl = M(0xf4f6f8, { roughness: .25, metalness: .1 }), az = M(0x3a8fd8, { metalness: .4, roughness: .3 }), ve = M(0x4fd18a, { metalness: .3 }), ng = M(0x1a1d22, { roughness: .4 });
  a.piernas = []; a.brazos = [];
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.14, 0.52, 0); const l = cyl(0.07, 0.06, 0.4, bl); l.position.y = -0.2; const ban = cyl(0.075, 0.075, 0.05, az); ban.position.y = -0.12; const pie = box(0.17, 0.09, 0.26, ng); pie.position.set(0, -0.45, .04); p.add(l, ban, pie); a.modelo.add(p); a.piernas.push(p); }
  a.torso = new THREE.Group(); a.torso.position.y = 0.52; a.modelo.add(a.torso);
  const cuerpo = box(0.5, 0.55, 0.34, bl); cuerpo.position.y = 0.32; a.torso.add(cuerpo);
  const panel = box(0.3, 0.3, 0.02, ng); panel.position.set(0, 0.36, 0.18); a.torso.add(panel);
  [0x4fd18a, 0xf2c94c, 0xeb5757].forEach((c, i) => { const b = sph(0.035, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .8 })); b.position.set(-0.08 + i * 0.08, 0.4, 0.2); a.torso.add(b); });
  const dig = sph(0.03, ve); dig.position.set(0, 0.28, 0.2); a.torso.add(dig);
  const cinta = box(0.52, 0.06, 0.36, az); cinta.position.y = 0.08; a.torso.add(cinta);
  for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(s * 0.32, 0.5, 0); const m = cyl(0.055, 0.05, 0.32, bl); m.position.y = -0.14; const mano = sph(0.07, ve); mano.position.y = -0.32; b.add(m, mano); a.torso.add(b); a.brazos.push(b); }
  a.cabeza = new THREE.Group(); a.cabeza.position.y = 0.98; a.torso.add(a.cabeza);
  const hd = sph(0.26, bl, 1.1, .95, 1); a.cabeza.add(hd);
  for (const s of [-1, 1]) { const o = sph(0.06, new THREE.MeshStandardMaterial({ color: 0x35e0a1, emissive: 0x35e0a1, emissiveIntensity: 1.2 }), 1, 1.3, .5); o.position.set(s * 0.11, 0.02, 0.23); a.cabeza.add(o); }
  const gorra = cyl(0.22, 0.25, 0.14, M(0xd8302a), 22); gorra.position.y = 0.22; a.cabeza.add(gorra); const visera = box(0.28, 0.02, 0.14, M(0xb82320)); visera.position.set(0, 0.17, 0.26); a.cabeza.add(visera);
  const ins = sph(0.03, M(0xffd24a, { metalness: .8 })); ins.position.set(0, 0.22, 0.25); a.cabeza.add(ins);
  const ant = cyl(0.01, 0.01, 0.12, ng); ant.position.y = 0.36; a.cabeza.add(ant); const ab = sph(0.025, ve); ab.position.y = 0.43; a.cabeza.add(ab);
  return a;
}
function cabra() {
  const a = { root: new THREE.Group(), modelo: new THREE.Group(), tipo: 'cuadrupedo' }; a.root.add(a.modelo);
  const bl = M(0xf6f3ee, { roughness: .9 }), gris = M(0xcfc9bf), ng = M(0x2a2420);
  const cuerpo = cap(0.22, 0.4, bl); cuerpo.rotation.x = Math.PI / 2; cuerpo.position.y = 0.5; a.modelo.add(cuerpo);
  a.piernas = [];
  for (const [x, z] of [[-0.12, 0.25], [0.12, 0.25], [-0.12, -0.25], [0.12, -0.25]]) { const p = new THREE.Group(); p.position.set(x, 0.42, z); const l = cap(0.04, 0.22, bl); l.position.y = -0.2; const h = cyl(0.045, 0.05, 0.06, ng); h.position.y = -0.4; p.add(l, h); a.modelo.add(p); a.piernas.push(p); }
  a.cabeza = new THREE.Group(); a.cabeza.position.set(0, 0.75, 0.42); a.modelo.add(a.cabeza);
  const hd = sph(0.17, bl, 1, 1, 1.1); a.cabeza.add(hd); const hz = sph(0.1, bl, .9, .8, 1.2); hz.position.set(0, -0.06, 0.16); a.cabeza.add(hz);
  const nar = sph(0.035, M(0xf2a6a6)); nar.position.set(0, -0.04, 0.3); a.cabeza.add(nar);
  ojos(a.cabeza, 0.04, 0.14, 0.1, 0.03);
  for (const s of [-1, 1]) { const c = cyl(0, 0.04, 0.22, M(0xcfc2a8), 8); c.position.set(s * 0.09, 0.2, -0.02); c.rotation.set(-0.5, 0, s * 0.35); a.cabeza.add(c); const o = sph(0.05, bl, 1.6, .5, .8); o.position.set(s * 0.19, 0.0, -0.02); o.rotation.z = s * 0.4; a.cabeza.add(o); }
  const barba = cyl(0.002, 0.03, 0.12, gris, 8); barba.position.set(0, -0.2, 0.2); a.cabeza.add(barba);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 16), M(0xc0392b)); col.position.set(0, 0.62, 0.34); col.rotation.x = Math.PI / 2 - 0.5; a.modelo.add(col);
  const camp = sph(0.04, M(0xd9a940, { metalness: .8 })); camp.position.set(0, 0.5, 0.45); a.modelo.add(camp);
  const cola = cyl(0, 0.04, 0.12, bl, 8); cola.position.set(0, 0.65, -0.5); cola.rotation.x = -0.6; a.modelo.add(cola);
  a.torso = a.modelo; a.brazos = [];
  return a;
}

// ---------- Animación ----------
export function actualizarActor(a, t, dt, caminando, dir) {
  a.fase = (a.fase ?? Math.random() * 6) + (caminando ? dt * 9.5 : 0);
  const k = a.sua = (a.sua ?? 0) + ((caminando ? 1 : 0) - (a.sua ?? 0)) * Math.min(1, dt * 8);
  const sw = Math.sin(a.fase);
  if (dir !== null && dir !== undefined) { let d = dir - a.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.root.rotation.y += d * Math.min(1, dt * 9); }
  if ((a.tipo === 'humano') && (a.sentado || a.bebiendo)) {
    const L = (o, k, v) => { o.rotation[k] += (v - o.rotation[k]) * Math.min(1, dt * 8); };
    if (a.sentado) { L(a.piernas[0], 'x', -1.45); L(a.piernas[1], 'x', -1.45); a.modelo.position.y += (-0.04 - a.modelo.position.y) * Math.min(1, dt * 8); L(a.brazos[0], 'x', -0.95 + Math.sin(t * 9 + a.fase0) * 0.07); L(a.brazos[1], 'x', -0.95 + Math.cos(t * 8 + a.fase0) * 0.07); a.torso.rotation.x = 0.07; }
    else { L(a.piernas[0], 'x', 0); L(a.piernas[1], 'x', 0); a.modelo.position.y += (0 - a.modelo.position.y) * Math.min(1, dt * 8); L(a.brazos[0], 'x', 0.05); const sorbo = Math.max(0, Math.sin(t * 0.9 + a.fase0)); L(a.brazos[1], 'x', -0.9 - sorbo * 1.0); a.torso.rotation.x = 0.02; }
    if (a.taza) a.taza.visible = !!a.bebiendo; if (a.tablet) a.tablet.visible = false;
    if (a.cabeza) a.cabeza.rotation.y = Math.sin(t * 0.6 + a.fase0) * 0.1;
    return;
  }
  if (a.taza) a.taza.visible = false; if (a.tablet) a.tablet.visible = true;
  if (a.tipo === 'humano' || a.tipo === 'robot') {
    a.piernas[0].rotation.x = sw * 0.75 * k; a.piernas[1].rotation.x = -sw * 0.75 * k;
    a.brazos[0].rotation.x = -sw * 0.6 * k + Math.sin(t * 1.6) * 0.03 * (1 - k); a.brazos[1].rotation.x = sw * 0.6 * k * (a.sosteniendo ? 0.3 : 1);
    a.brazos[0].rotation.z = 0.06; a.brazos[1].rotation.z = -0.06;
    a.modelo.position.y = Math.abs(sw) * 0.06 * k; a.torso.rotation.z = sw * 0.04 * k; a.torso.rotation.x = 0.06 * k + Math.sin(t * 1.8 + a.fase0) * 0.012;
    a.torso.scale.y = 1 + Math.sin(t * 2 + (a.fase0 ?? 0)) * 0.012 * (1 - k);
    if (a.cabeza) a.cabeza.rotation.y = Math.sin(t * 0.7 + (a.fase0 ?? 0)) * 0.18 * (1 - k);
    if (a.antenas) a.antenas.forEach((b, i) => b.position.y = 0.54 + Math.sin(t * 4 + i) * 0.015);
    if (a.cola) a.cola.forEach((g, i) => g.rotation.z = Math.sin(t * 3 - i * 0.7) * 0.45);
  } else if (a.tipo === 'cuadrupedo') {
    a.piernas.forEach((p, i) => p.rotation.x = Math.sin(a.fase + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.7 * k);
    a.modelo.position.y = Math.abs(sw) * 0.04 * k; a.cabeza.rotation.x = Math.sin(t * 0.9 + 1) * 0.12 * (1 - k) + 0.1 * k; a.cabeza.rotation.y = Math.sin(t * 0.5) * 0.3 * (1 - k);
  } else if (a.tipo === 'pulpo') {
    a.tent.forEach(({ segs, i }) => segs.forEach((s, j) => { s.rotation.z = Math.sin(t * 2 + i + j * 0.6) * 0.28; s.rotation.x = Math.cos(t * 1.6 + i * 1.3 + j * .5) * 0.22; }));
    a.cabeza.rotation.z = Math.sin(t * 1.3) * 0.04; a.modelo.position.y = Math.sin(t * 2) * 0.02;
  }
}
