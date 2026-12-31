// Texturas dibujadas con código (madera, mármol, ciudad de noche, letreros...)
import * as THREE from 'three';

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, repetir, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir[0], repetir[1]); }
  t.anisotropy = 4;
  return t;
}
let sem = 7; const azar = () => { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; };

export function maderaClara(rep) {
  const [c, x] = lienzo(512, 512);
  const tablones = 8, h = 512 / tablones;
  for (let i = 0; i < tablones; i++) {
    const base = 205 + azar() * 22;
    x.fillStyle = `rgb(${base},${base - 22},${base - 62})`; x.fillRect(0, i * h, 512, h);
    for (let k = 0; k < 40; k++) {
      x.strokeStyle = `rgba(150,105,60,${0.05 + azar() * 0.08})`; x.lineWidth = 1 + azar() * 1.5;
      x.beginPath(); const y = i * h + azar() * h; x.moveTo(0, y); x.bezierCurveTo(170, y + (azar() - .5) * 6, 340, y + (azar() - .5) * 6, 512, y + (azar() - .5) * 4); x.stroke();
    }
    x.fillStyle = 'rgba(90,60,30,.35)'; x.fillRect(0, i * h, 512, 1.5);
    const corte = azar() * 512; x.fillRect(corte, i * h, 1.5, h);
  }
  return tex(c, rep);
}
export function listones(rep, oscuro) {
  const [c, x] = lienzo(256, 256);
  x.fillStyle = oscuro ? '#7a5434' : '#c79a64'; x.fillRect(0, 0, 256, 256);
  const n = 16, w = 256 / n;
  for (let i = 0; i < n; i++) {
    const g = x.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    const b = (oscuro ? 120 : 190) + azar() * 25;
    g.addColorStop(0, `rgb(${b},${b * 0.7},${b * 0.42})`); g.addColorStop(0.5, `rgb(${b + 25},${(b + 25) * 0.72},${(b + 25) * 0.45})`); g.addColorStop(1, `rgb(${b - 25},${(b - 25) * 0.66},${(b - 25) * 0.4})`);
    x.fillStyle = g; x.fillRect(i * w, 0, w - 1, 256);
    x.fillStyle = 'rgba(40,25,10,.5)'; x.fillRect(i * w + w - 1.5, 0, 1.5, 256);
  }
  return tex(c, rep);
}
export function marmol(rep, tono = 245) {
  const [c, x] = lienzo(512, 512);
  x.fillStyle = `rgb(${tono},${tono - 3},${tono - 8})`; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) {
    x.strokeStyle = `rgba(150,125,105,${0.08 + azar() * 0.18})`; x.lineWidth = 0.6 + azar() * 1.8;
    x.beginPath(); let px = azar() * 512, py = 0; x.moveTo(px, py);
    for (let k = 0; k < 8; k++) { px += (azar() - 0.5) * 120; py += 64; x.lineTo(px, py); } x.stroke();
  }
  return tex(c, rep);
}
export function ceramica(color) { const [c, x] = lienzo(64, 64); x.fillStyle = color; x.fillRect(0, 0, 64, 64); return tex(c); }

export function dorado(rep) {
  const [c, x] = lienzo(256, 512);
  const g = x.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, '#6b4a14'); g.addColorStop(0.25, '#b8862b'); g.addColorStop(0.5, '#e6bd62'); g.addColorStop(0.75, '#b8862b'); g.addColorStop(1, '#7a5518');
  x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,235,170,${azar() * 0.07})`; x.fillRect(azar() * 256, 0, 1, 512); }
  return tex(c, rep);
}
export function pisoAscensor() {
  const [c, x] = lienzo(512, 512);
  x.fillStyle = '#f2ece2'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 10; i++) { x.strokeStyle = `rgba(160,130,110,${0.1 + azar() * 0.2})`; x.lineWidth = 1 + azar() * 2; x.beginPath(); x.moveTo(azar() * 512, 0); x.lineTo(azar() * 512, 512); x.stroke(); }
  x.strokeStyle = '#a77b2a'; x.lineWidth = 10; x.strokeRect(70, 70, 372, 372);
  x.lineWidth = 5; x.strokeRect(100, 100, 312, 312);
  return tex(c);
}
export function ciudadNoche() {
  const [c, x] = lienzo(1024, 512);
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0a1030'); g.addColorStop(0.55, '#3a2d6a'); g.addColorStop(0.85, '#e08a6a'); g.addColorStop(1, '#f6c07a');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${azar() * 0.9})`; x.fillRect(azar() * 1024, azar() * 260, 1.5, 1.5); }
  for (let capa = 0; capa < 2; capa++) {
    let px = -20;
    while (px < 1024) {
      const w = 40 + azar() * 70, h = (capa ? 120 : 200) + azar() * (capa ? 120 : 220);
      x.fillStyle = capa ? '#1a1838' : '#0d0e24'; x.fillRect(px, 512 - h, w, h);
      for (let wy = 512 - h + 10; wy < 500; wy += 16) for (let wx = px + 6; wx < px + w - 8; wx += 12) if (azar() > 0.55) { x.fillStyle = azar() > 0.5 ? '#ffd88a' : '#fff1c4'; x.fillRect(wx, wy, 5, 8); }
      px += w + 4 + azar() * 10;
    }
  }
  return tex(c);
}
export function letrero(texto, ancho = 1024, alto = 256, fondo = null, color = '#f3d98b', fuente = 'bold 110px Georgia') {
  const [c, x] = lienzo(ancho, alto);
  if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, ancho, alto); }
  x.font = fuente; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(255,214,120,.9)'; x.shadowBlur = 18; x.fillStyle = color; x.fillText(texto, ancho / 2, alto / 2);
  return tex(c);
}
export function cuadroAbstracto() {
  const [c, x] = lienzo(512, 640);
  x.fillStyle = '#f4efe4'; x.fillRect(0, 0, 512, 640);
  const g = x.createLinearGradient(0, 0, 512, 640); g.addColorStop(0, '#dfe9df'); g.addColorStop(1, '#f1e7d4'); x.fillStyle = g; x.fillRect(0, 0, 512, 640);
  x.fillStyle = 'rgba(70,120,90,.55)'; x.beginPath(); x.moveTo(0, 220); x.bezierCurveTo(150, 120, 260, 360, 512, 240); x.lineTo(512, 400); x.bezierCurveTo(300, 520, 160, 300, 0, 420); x.fill();
  x.strokeStyle = '#c9a24a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 330); x.bezierCurveTo(160, 220, 270, 440, 512, 320); x.stroke();
  x.fillStyle = 'rgba(40,80,60,.35)'; x.beginPath(); x.arc(380, 150, 70, 0, 7); x.fill();
  return tex(c);
}
export function digito(texto, color = '#ff3b30') {
  const [c, x] = lienzo(128, 96);
  x.fillStyle = '#080a0c'; x.fillRect(0, 0, 128, 96);
  x.font = 'bold 72px "Courier New", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = color; x.shadowBlur = 14; x.fillStyle = color; x.fillText(texto, 64, 52);
  return [c, x];
}
export function rejaTecho() {
  const [c, x] = lienzo(256, 256);
  x.fillStyle = '#fff1cf'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#7a5518'; x.lineWidth = 8;
  for (let i = 0; i < 4; i++) { const o = i * 28; x.strokeRect(10 + o, 10 + o, 236 - o * 2, 236 - o * 2); }
  return tex(c);
}
export function sombraBlob() {
  const [c, x] = lienzo(128, 128);
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c);
}
export function halo(color = '255,220,150') {
  const [c, x] = lienzo(128, 128);
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, `rgba(${color},.9)`); g.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c);
}
export function alfombra() {
  const [c, x] = lienzo(512, 512);
  x.fillStyle = '#8f9b88'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${150 + azar() * 40},${160 + azar() * 40},${145 + azar() * 40},.35)`; x.fillRect(azar() * 512, azar() * 512, 2, 2); }
  x.strokeStyle = '#c8b27a'; x.lineWidth = 8; x.beginPath(); x.arc(256, 256, 236, 0, 7); x.stroke();
  return tex(c);
}
