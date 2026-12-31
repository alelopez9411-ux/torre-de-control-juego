// ============================================================
//  OFICINA VIRTUAL  -  Hito 3 (Phaser 3)
//  Un edificio de 3 pisos que recorres caminando.
//  Piso 3: portafolio y zona arcade · Piso 2: las IAs y la sala de datos
//  Piso 1: recepción y cafetería · El ascensor une los pisos.
//  (Arte provisional dibujado con código; luego lo cambiamos por el de Gemini)
// ============================================================

// El dibujo de la oficina mide 1100 x 700. Estas funciones lo ajustan a la pantalla.
const K = ALTO / 700;
const OX = (ANCHO - 1100 * K) / 2;
const px = (x) => OX + x * K;
const py = (y) => y * K;

const PISOS = [265, 410, 555];     // altura del suelo de cada piso (0 = piso de arriba)
const X_ASCENSOR = 550;

// ---------- Personas pequeñas (se dibujan una vez y se reutilizan) ----------
function crearPersona(escena, clave, cuerpo, pelo, opc) {
  opc = opc || {};
  const piel = opc.piel || '#e0b99a';
  const tex = escena.textures.createCanvas(clave, 56, 130);
  const x = tex.getContext();
  x.scale(2, 2); x.translate(14, 64);
  const rr = (a, b, w, h, rad, fill) => { x.beginPath(); x.roundRect(a, b, w, h, rad); x.fillStyle = fill; x.fill(); };
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(0, 0, 13, 3.5, 0, 0, 7); x.fill();
  x.fillStyle = opc.pantalon || '#292a28'; x.fillRect(-6, -14, 5, 14); x.fillRect(1, -14, 5, 14);
  x.fillStyle = opc.zapato || '#222'; x.fillRect(-7, -3, 6, 3); x.fillRect(1, -3, 6, 3);
  rr(-9, -38, 18, 26, 6, cuerpo);
  if (opc.acento) { x.fillStyle = opc.acento; x.fillRect(-9, -26, 18, 3); }
  x.fillStyle = piel; x.beginPath(); x.arc(0, -46, 9, 0, 7); x.fill();
  x.fillStyle = pelo; x.beginPath(); x.arc(0, -48, 9.5, Math.PI, 2 * Math.PI); x.fill();
  if (opc.larga) { x.fillRect(-10, -48, 4, 18); x.fillRect(6, -48, 4, 18); }
  if (opc.mono) { x.beginPath(); x.arc(0, -58, 4.5, 0, 7); x.fill(); }
  x.fillStyle = '#222'; x.fillRect(-4, -46, 1.8, 2.2); x.fillRect(2.4, -46, 1.8, 2.2);
  tex.refresh();
}

// ---------- El edificio completo (fondo) ----------
function dibujarOficina(escena) {
  const tex = escena.textures.createCanvas('oficinaFondo', 2200, 1400);
  const x = tex.getContext();
  x.scale(2, 2);
  const W = 1100, H = 700;
  let s = 5; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const CH = '#A88D70', TE = '#B4573C', BO = '#26352F', GR = '#292A28';

  const rr = (a, b, w, h, rad, fill, stroke, lw) => {
    x.beginPath(); x.roundRect(a, b, w, h, rad);
    if (fill) { x.fillStyle = fill; x.fill(); }
    if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 1.5; x.stroke(); }
  };
  const glow = (cx, cy, rad, col, a) => {
    const q = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
    q.addColorStop(0, 'rgba(' + col + ',' + a + ')'); q.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = q; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  };
  const txt = (t, a, b, size, col) => { x.fillStyle = col; x.font = size + 'px Georgia'; x.textAlign = 'center'; x.fillText(t, a, b); };

  // Cielo nocturno
  let g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#050914'); g.addColorStop(0.6, '#13233a'); g.addColorStop(1, '#26352f');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  glow(200, 120, 260, '90,70,140', 0.22); glow(900, 150, 240, '60,90,150', 0.2);
  for (let i = 0; i < 220; i++) {
    x.fillStyle = 'rgba(255,255,255,' + (0.2 + r() * 0.7) + ')';
    x.beginPath(); x.arc(r() * W, r() * H * 0.7, 0.4 + r() * 1.2, 0, 7); x.fill();
  }
  glow(1010, 70, 70, '242,238,229', 0.2);
  let lg = x.createRadialGradient(1005, 66, 3, 1010, 70, 24);
  lg.addColorStop(0, '#fbf8f0'); lg.addColorStop(1, '#cfc6b4');
  x.fillStyle = lg; x.beginPath(); x.arc(1010, 70, 24, 0, 7); x.fill();
  x.fillStyle = 'rgba(15,26,46,.8)'; x.save(); x.beginPath(); x.arc(1010, 70, 24, 0, 7); x.clip();
  x.beginPath(); x.arc(1020, 66, 22, 0, 7); x.fill(); x.restore();
  // Suelo y arbolitos
  x.fillStyle = '#1b2a26'; x.fillRect(0, 610, W, 90); x.fillStyle = '#26352F'; x.fillRect(0, 610, W, 6);
  const arbol = (a, b, k) => {
    x.fillStyle = '#3b2d22'; x.fillRect(a - 3 * k, b - 18 * k, 6 * k, 18 * k);
    glow(a, b - 34 * k, 40 * k, '232,200,114', 0.12);
    x.fillStyle = '#2f5a48'; x.beginPath(); x.arc(a, b - 34 * k, 17 * k, 0, 7);
    x.arc(a - 10 * k, b - 26 * k, 12 * k, 0, 7); x.arc(a + 10 * k, b - 26 * k, 12 * k, 0, 7); x.fill();
    for (let i = 0; i < 6; i++) { x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(a + (r() - 0.5) * 34 * k, b - (24 + r() * 20) * k, 1.4, 0, 7); x.fill(); }
  };
  arbol(50, 615, 1.5); arbol(1050, 615, 1.5); arbol(25, 615, 1);

  // Edificio
  const BX = 90, BW = 920, F = 145, TOP = 130, ax = BX + 480;
  rr(BX - 12, TOP - 14, BW + 24, F * 3 + 22, 10, '#1a1d1b', '#ff8fc4', 3);
  rr(BX + 250, TOP - 62, 420, 40, 10, '#2a1250', '#ff5fa2', 3); glow(BX + 460, TOP - 42, 260, '255,95,162', 0.3);
  txt('OFICINA VIRTUAL', BX + 460, TOP - 34, 24, '#ffe27a');
  x.strokeStyle = CH; x.lineWidth = 2; x.beginPath();
  x.moveTo(BX + 300, TOP - 22); x.lineTo(BX + 300, TOP - 14); x.moveTo(BX + 620, TOP - 22); x.lineTo(BX + 620, TOP - 14); x.stroke();

  const Y = [TOP, TOP + F, TOP + 2 * F];
  const PAL = [
    [['#efe2ff', '#cdb4f7', '#8e6bd6', '255,220,255'], ['#2e1458', '#170a33', '#ff3fa4', '255,90,200']],
    [['#d9f8e8', '#abe9cb', '#2fae7c', '220,255,235'], ['#11566a', '#0a3341', '#19c3c3', '120,240,240']],
    [['#ffe4d2', '#ffc5a3', '#ff7a4d', '255,230,200'], ['#ffe390', '#f6c24d', '#c4591d', '255,240,170']],
  ];
  const sala = (a, b, w, h, c) => {
    const q = x.createLinearGradient(0, b, 0, b + h); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]);
    x.fillStyle = q; x.fillRect(a, b, w, h); glow(a + w / 2, b + 10, w * 0.6, c[3], 0.28);
    for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.arc(a + 10 + r() * (w - 20), b + 10 + r() * (h - 50), 2 + r() * 3, 0, 7); x.fill(); }
    x.fillStyle = c[2]; x.globalAlpha = 0.38; x.fillRect(a, b + h - 34, w, 34); x.globalAlpha = 1;
    x.fillStyle = c[2]; x.fillRect(a, b + h - 34, w, 3);
  };
  const piso = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b + h - 10, w, 10); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(a, b + h - 10, w, 2); };
  for (let f = 0; f < 3; f++) {
    sala(BX, Y[f], 440, F, PAL[f][0]); sala(BX + 480, Y[f], 440, F, PAL[f][1]);
    piso(BX, Y[f], 440, F, PAL[f][0][2]); piso(BX + 480, Y[f], 440, F, PAL[f][1][2]);
  }
  // Luces de neón en la zona arcade
  x.strokeStyle = '#ff3fa4'; x.lineWidth = 3; x.beginPath(); x.moveTo(ax, TOP + 8); x.lineTo(ax + 440, TOP + 8); x.stroke();
  x.strokeStyle = '#3fe0ff'; x.beginPath(); x.moveTo(ax, TOP + 12); x.lineTo(ax + 440, TOP + 12); x.stroke();
  glow(ax + 220, TOP + 10, 250, '255,63,164', 0.15);

  // Hueco del ascensor
  x.fillStyle = '#22262a'; x.fillRect(BX + 440, TOP, 40, F * 3);
  x.strokeStyle = 'rgba(168,141,112,.4)'; x.lineWidth = 1;
  for (let i = 0; i < F * 3; i += 10) { x.beginPath(); x.moveTo(BX + 460, TOP + i); x.lineTo(BX + 460, TOP + i + 4); x.stroke(); }
  for (let f = 0; f < 3; f++) { rr(BX + 442, Y[f] + F - 62, 36, 52, 2, '#3b3f42', CH, 1); txt('' + (3 - f), BX + 460, Y[f] + F - 68, 11, CH); }

  const ventana = (a, b, w, h) => {
    rr(a, b, w, h, w / 2, '#13233a', CH, 2.5);
    x.save(); x.beginPath(); x.roundRect(a, b, w, h, w / 2); x.clip();
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'; x.beginPath(); x.arc(a + r() * w, b + r() * h, 0.8, 0, 7); x.fill(); }
    x.restore();
    x.strokeStyle = CH; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a + w / 2, b); x.lineTo(a + w / 2, b + h); x.stroke();
  };
  const planta = (a, b, k) => {
    rr(a - 7 * k, b - 14 * k, 14 * k, 14 * k, 3, TE); x.fillStyle = '#3e7a5a';
    for (let i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(a + i * 6 * k, b - 24 * k + Math.abs(i) * 2, 4 * k, 13 * k, i * 0.4, 0, 7); x.fill(); }
  };
  const pantalla = (a, b, w, h, col) => {
    rr(a, b, w, h, 3, '#101418', CH, 1.5); glow(a + w / 2, b + h / 2, w, col, 0.35);
    x.fillStyle = 'rgba(' + col + ',.85)';
    for (let i = 0; i < 4; i++) { const bh = 3 + r() * (h - 8); x.fillRect(a + 4 + i * (w - 8) / 4, b + h - 3 - bh, (w - 8) / 4 - 2, bh); }
  };
  const escritorio = (a, b, w) => { rr(a, b - 28, w, 6, 2, '#8a6a4a'); x.fillStyle = '#6b523a'; x.fillRect(a + 4, b - 22, 4, 22); x.fillRect(a + w - 8, b - 22, 4, 22); };

  // ===== PISO 3: portafolio + arcade =====
  const y3 = Y[0], fl3 = y3 + F - 10;
  ventana(BX + 360, y3 + 22, 40, 62);
  rr(BX + 20, y3 + 12, 170, 22, 6, '#1a1d1b', CH, 1.5); txt('PORTAFOLIO', BX + 105, y3 + 28, 13, '#f2eee5');
  [[BX + 30, 'bar'], [BX + 120, 'line'], [BX + 210, 'pie']].forEach((p) => {
    const a = p[0], b = y3 + 46, w = 70, h = 56;
    rr(a, b, w, h, 3, '#fbf8f0', CH, 3);
    if (p[1] === 'bar') [0.5, 0.8, 0.35, 0.9, 0.6].forEach((v, j) => { x.fillStyle = j % 2 ? TE : BO; x.fillRect(a + 8 + j * 11, b + h - 8 - v * 38, 8, v * 38); });
    if (p[1] === 'line') { x.strokeStyle = TE; x.lineWidth = 2; x.beginPath(); x.moveTo(a + 8, b + 44); x.lineTo(a + 24, b + 30); x.lineTo(a + 38, b + 36); x.lineTo(a + 52, b + 16); x.lineTo(a + 62, b + 22); x.stroke(); }
    if (p[1] === 'pie') { let an = 0; [[0.4, TE], [0.3, BO], [0.3, CH]].forEach((q) => { x.fillStyle = q[1]; x.beginPath(); x.moveTo(a + 35, b + 28); x.arc(a + 35, b + 28, 20, an, an + q[0] * 6.283); x.fill(); an += q[0] * 6.283; }); }
  });
  txt('Dashboards · SQL · Python', BX + 130, y3 + F - 18, 11, '#5b3aa6');
  ventana(ax + 20, y3 + 24, 36, 58);
  const arcade = (a, b, col, icono) => {
    rr(a, b, 56, 86, 6, '#2b2f3a', CH, 2); rr(a + 6, b + 8, 44, 34, 3, '#0b1220'); glow(a + 28, b + 25, 50, col, 0.5);
    if (icono === 'avion') {
      x.fillStyle = '#f2eee5'; x.beginPath(); x.moveTo(a + 28, b + 16); x.lineTo(a + 36, b + 36); x.lineTo(a + 28, b + 31); x.lineTo(a + 20, b + 36); x.closePath(); x.fill();
      x.fillStyle = '#e8c872'; x.fillRect(a + 27, b + 9, 2, 6);
      for (let i = 0; i < 4; i++) { x.fillStyle = TE; x.beginPath(); x.arc(a + 14 + i * 9, b + 14, 2.4, 0, 7); x.fill(); }
    } else {
      x.strokeStyle = '#7ed6a0'; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath();
      x.moveTo(a + 12, b + 34); x.lineTo(a + 12, b + 20); x.lineTo(a + 30, b + 20); x.lineTo(a + 30, b + 32); x.lineTo(a + 42, b + 32); x.stroke();
      x.fillStyle = '#e07a5f'; x.beginPath(); x.arc(a + 40, b + 14, 3, 0, 7); x.fill();
    }
    x.fillStyle = CH; x.fillRect(a + 8, b + 52, 40, 6); x.fillStyle = TE; x.beginPath(); x.arc(a + 18, b + 66, 4, 0, 7); x.fill();
    x.fillStyle = '#e8c872'; x.beginPath(); x.arc(a + 32, b + 66, 3, 0, 7); x.arc(a + 42, b + 66, 3, 0, 7); x.fill();
    rr(a + 4, b - 12, 48, 12, 3, '#1a1d1b');
  };
  arcade(ax + 120, fl3 - 86, '232,200,114', 'avion'); arcade(ax + 190, fl3 - 86, '126,214,160', 'snake');
  txt('GALAGA', ax + 148, fl3 - 90, 8, '#e8c872'); txt('CULEBRITA', ax + 218, fl3 - 90, 8, '#7ed6a0');
  rr(ax + 90, fl3 - 8, 240, 6, 3, '#ff3fa4'); rr(ax + 100, fl3 - 12, 220, 8, 4, '#3fe0ff');
  rr(ax + 290, y3 + 14, 110, 30, 6, '#1a0a2e', '#ff3fa4', 2); glow(ax + 345, y3 + 30, 90, '255,63,164', 0.35); txt('ZONA ARCADE', ax + 345, y3 + 34, 12, '#ff9ad5');
  planta(ax + 410, fl3, 1);

  // ===== PISO 2: las IAs + sala de datos =====
  const y2 = Y[1], fl2 = y2 + F - 10;
  ventana(BX + 20, y2 + 22, 36, 60);
  const puesto = (a, nombre, cargo, col) => {
    escritorio(a, fl2 - 2, 100); pantalla(a + 22, fl2 - 70, 50, 32, col); rr(a + 44, fl2 - 38, 6, 10, 1, '#555');
    rr(a + 8, y2 + 22, 84, 20, 5, '#1a1d1b', CH, 1.2); txt(nombre, a + 50, y2 + 36, 11, '#f2eee5'); txt(cargo, a + 50, y2 + 52, 9, '#1d6a4a');
  };
  puesto(BX + 70, 'Claude', 'Analista jefa', '232,150,100');
  puesto(BX + 185, 'Gemini', 'Creativa', '120,170,240');
  puesto(BX + 300, 'ChatGPT', 'Asistente', '126,214,160');
  rr(ax + 30, y2 + 26, 200, 70, 4, '#101418', CH, 3); glow(ax + 130, y2 + 60, 140, '120,170,240', 0.25);
  x.fillStyle = 'rgba(232,200,114,.9)'; [0.4, 0.7, 0.5, 0.9, 0.6, 0.8].forEach((v, i) => x.fillRect(ax + 44 + i * 16, y2 + 86 - v * 48, 10, v * 48));
  x.strokeStyle = '#e07a5f'; x.lineWidth = 2; x.beginPath(); x.moveTo(ax + 130, y2 + 86); x.lineTo(ax + 150, y2 + 60); x.lineTo(ax + 172, y2 + 70); x.lineTo(ax + 210, y2 + 38); x.stroke();
  txt('SALA DE DATOS', ax + 130, y2 + 20, 11, '#8ff0f0');
  rr(ax + 250, fl2 - 50, 100, 6, 2, '#8a6a4a'); x.fillStyle = '#6b523a'; x.fillRect(ax + 256, fl2 - 44, 4, 34); x.fillRect(ax + 340, fl2 - 44, 4, 34);
  x.fillStyle = '#fff'; x.fillRect(ax + 270, fl2 - 62, 18, 12); rr(ax + 296, fl2 - 58, 12, 8, 2, TE);
  planta(ax + 395, fl2, 1.1);

  // ===== PISO 1: recepción + cafetería =====
  const y1 = Y[2], fl1 = y1 + F - 10;
  ventana(BX + 350, y1 + 22, 40, 62);
  rr(BX + 20, y1 + 14, 150, 24, 6, '#1a1d1b', CH, 1.5); txt('RECEPCIÓN', BX + 95, y1 + 31, 14, '#f2eee5');
  rr(BX + 40, fl1 - 48, 170, 40, 6, '#9b7a55'); rr(BX + 40, fl1 - 52, 170, 8, 4, CH); rr(BX + 50, fl1 - 60, 36, 10, 2, '#2b2f3a');
  rr(BX + 30, y1 + 50, 50, 36, 3, '#fbf8f0', CH, 3); x.fillStyle = TE; x.fillRect(BX + 38, y1 + 66, 34, 3); x.fillStyle = BO; x.fillRect(BX + 38, y1 + 72, 22, 3);
  rr(BX + 290, fl1 - 40, 80, 32, 10, '#0f9d97'); rr(BX + 290, fl1 - 54, 80, 20, 8, '#14b8b0');
  planta(BX + 250, fl1, 1.2); planta(BX + 420, fl1, 0.9);
  ventana(ax + 360, y1 + 22, 40, 62);
  rr(ax + 20, y1 + 12, 120, 24, 6, '#1a1d1b', CH, 1.5); txt('CAFETERÍA', ax + 80, y1 + 29, 14, '#f2eee5');
  rr(ax + 20, fl1 - 44, 170, 36, 5, '#6b4a33'); rr(ax + 20, fl1 - 48, 170, 6, 3, '#caa27a');
  rr(ax + 34, fl1 - 86, 40, 40, 5, '#2b2f3a', CH, 2); glow(ax + 54, fl1 - 70, 40, '255,170,90', 0.35); rr(ax + 42, fl1 - 64, 24, 18, 2, '#101418');
  x.fillStyle = '#e8c872'; x.fillRect(ax + 46, fl1 - 72, 16, 3);
  for (let i = 0; i < 3; i++) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(ax + 50 + i * 5, fl1 - 90); x.quadraticCurveTo(ax + 46 + i * 5, fl1 - 100, ax + 52 + i * 5, fl1 - 108); x.stroke(); }
  [0, 1, 2].forEach((i) => { rr(ax + 100 + i * 22, fl1 - 60, 14, 14, 3, '#fbf8f0', CH, 1.2); x.strokeStyle = CH; x.beginPath(); x.arc(ax + 116 + i * 22, fl1 - 53, 4, -1.4, 1.4); x.stroke(); });
  rr(ax + 98, fl1 - 84, 76, 24, 4, 'rgba(251,248,240,.9)', CH, 1.5); x.fillStyle = '#d9a066'; x.beginPath(); x.arc(ax + 112, fl1 - 72, 6, 0, 7); x.arc(ax + 130, fl1 - 72, 6, 0, 7); x.arc(ax + 148, fl1 - 72, 6, 0, 7); x.fill();
  const mesa = (a) => { rr(a - 24, fl1 - 34, 48, 6, 3, '#caa27a'); x.fillStyle = '#6b523a'; x.fillRect(a - 2, fl1 - 28, 4, 22); rr(a - 34, fl1 - 18, 12, 10, 2, '#8f3d27'); rr(a + 22, fl1 - 18, 12, 10, 2, '#8f3d27'); rr(a - 6, fl1 - 40, 10, 7, 2, '#fbf8f0', CH, 1); };
  mesa(ax + 250); mesa(ax + 330);
  planta(ax + 410, fl1, 1);


  // ===== Decoración con picante =====
  const bunting = (a1, a2, yy) => {
    const cols = ['#ff5fa2', '#ffd54a', '#3fe0ff', '#7cf5a0', '#ff8a3d', '#b28cff'];
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(a1, yy); x.quadraticCurveTo((a1 + a2) / 2, yy + 14, a2, yy); x.stroke();
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12, px_ = a1 + (a2 - a1) * t, py_ = yy + 14 * 2 * t * (1 - t);
      x.fillStyle = cols[i % 6]; x.beginPath(); x.moveTo(px_ - 6, py_); x.lineTo(px_ + 6, py_); x.lineTo(px_, py_ + 12); x.closePath(); x.fill();
    }
  };
  bunting(BX + 10, BX + 430, Y[0] + 6);
  bunting(ax + 10, ax + 430, Y[2] + 6);
  const patito = (a, b) => {
    x.fillStyle = '#ffd93d'; x.beginPath(); x.ellipse(a, b - 4, 6.5, 4.5, 0, 0, 7); x.fill();
    x.beginPath(); x.arc(a + 4.5, b - 9, 3.8, 0, 7); x.fill();
    x.fillStyle = '#ff7a1a'; x.beginPath(); x.moveTo(a + 7.5, b - 9.5); x.lineTo(a + 11.5, b - 8.3); x.lineTo(a + 7.5, b - 7); x.fill();
    x.fillStyle = '#222'; x.fillRect(a + 4.2, b - 10.5, 1.3, 1.3);
  };
  [BX + 70, BX + 185, BX + 300].forEach((a) => patito(a + 88, fl2 - 30));
  const poster = (a, b, w, h, l1, l2, col, tc) => {
    rr(a, b, w, h, 3, col, 'rgba(0,0,0,.35)', 1.5); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(a + w / 2 - 2, b - 3, 4, 4);
    txt(l1, a + w / 2, b + h / 2 - (l2 ? 1 : -4), 11, tc); if (l2) txt(l2, a + w / 2, b + h / 2 + 12, 9, tc);
  };
  poster(BX + 205, y1 + 42, 92, 36, 'PROHIBIDO ANALIZAR', 'SIN CAFÉ', '#fff3b0', '#8f2d56');
  poster(ax + 250, y2 + 28, 84, 34, 'NULL ≠ 0', '(ya lo sabíamos)', '#fff8e0', '#0f4c5c');
  poster(ax + 210, y1 + 40, 100, 30, 'CAFÉ = COMBUSTIBLE', '', '#ff7a4d', '#fff8e0');
  poster(ax + 330, y2 + 74, 70, 28, 'Hoy toca', 'limpiar datos', '#ffe27a', '#6b3d00');
  // neón INSERT COIN
  rr(ax + 66, y3 + 52, 48, 28, 5, '#1a0a2e', '#3fe0ff', 2); glow(ax + 90, y3 + 66, 50, '63,224,255', 0.4);
  txt('INSERT', ax + 90, y3 + 64, 9, '#9ef3ff'); txt('COIN', ax + 90, y3 + 76, 9, '#ff9ad5');
  // bola disco + rayos
  const dbx = ax + 255, dby = y3 + 40;
  x.strokeStyle = '#ccc'; x.lineWidth = 1; x.beginPath(); x.moveTo(dbx, y3 + 2); x.lineTo(dbx, dby - 14); x.stroke();
  [['255,63,164', -60], ['63,224,255', -15], ['255,213,74', 30], ['124,245,160', 70]].forEach((c) => {
    x.fillStyle = 'rgba(' + c[0] + ',.10)'; x.beginPath(); x.moveTo(dbx, dby); x.lineTo(dbx + c[1] - 18, fl3); x.lineTo(dbx + c[1] + 18, fl3); x.closePath(); x.fill();
  });
  const bq = x.createRadialGradient(dbx - 4, dby - 4, 2, dbx, dby, 15); bq.addColorStop(0, '#ffffff'); bq.addColorStop(1, '#8a8fa8');
  x.fillStyle = bq; x.beginPath(); x.arc(dbx, dby, 14, 0, 7); x.fill();
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 0.8;
  for (let i = -12; i <= 12; i += 6) { x.beginPath(); x.moveTo(dbx + i, dby - 14); x.lineTo(dbx + i, dby + 14); x.stroke(); x.beginPath(); x.moveTo(dbx - 14, dby + i); x.lineTo(dbx + 14, dby + i); x.stroke(); }
  // gato en el sofá
  const gx = BX + 330, gy = fl1 - 40;
  x.strokeStyle = '#f09a3e'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(gx - 8, gy - 2); x.quadraticCurveTo(gx - 20, gy - 4, gx - 17, gy - 16); x.stroke();
  x.fillStyle = '#f09a3e'; x.beginPath(); x.ellipse(gx, gy - 6, 10, 8, 0, 0, 7); x.fill();
  x.beginPath(); x.arc(gx + 6, gy - 17, 6.5, 0, 7); x.fill();
  x.beginPath(); x.moveTo(gx + 1, gy - 21); x.lineTo(gx + 2, gy - 28); x.lineTo(gx + 6, gy - 22); x.fill(); x.beginPath(); x.moveTo(gx + 7, gy - 22); x.lineTo(gx + 11, gy - 28); x.lineTo(gx + 12, gy - 20); x.fill();
  x.strokeStyle = '#c4701c'; x.lineWidth = 1.2; [-4, 0, 4].forEach((d) => { x.beginPath(); x.moveTo(gx + d, gy - 13); x.lineTo(gx + d + 1, gy - 8); x.stroke(); });
  x.fillStyle = '#222'; x.fillRect(gx + 4, gy - 18, 1.5, 2); x.fillRect(gx + 8, gy - 18, 1.5, 2);
  x.fillStyle = '#ff7aa0'; x.fillRect(gx + 6, gy - 15, 1.6, 1.4);
  // serpiente Python con lentes
  const sx = ax + 70, sy = fl2;
  [0, 1, 2].forEach((i) => { x.fillStyle = '#3cb371'; x.strokeStyle = '#1f8a55'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(sx, sy - 4 - i * 7, 16 - i * 3, 5, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(sx - 6 + i * 2, sy - 4 - i * 7, 1.6, 0, 7); x.arc(sx + 5 - i, sy - 4 - i * 7, 1.6, 0, 7); x.fill(); });
  x.strokeStyle = '#3cb371'; x.lineWidth = 6; x.beginPath(); x.moveTo(sx, sy - 20); x.quadraticCurveTo(sx + 2, sy - 26, sx + 5, sy - 30); x.stroke();
  x.fillStyle = '#3cb371'; x.beginPath(); x.ellipse(sx + 7, sy - 32, 7, 5.5, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(sx + 5, sy - 34, 2.4, 0, 7); x.arc(sx + 10, sy - 34, 2.4, 0, 7); x.fill();
  x.fillStyle = '#222'; x.fillRect(sx + 5, sy - 34.5, 1.3, 1.6); x.fillRect(sx + 10, sy - 34.5, 1.3, 1.6);
  x.strokeStyle = '#222'; x.lineWidth = 1; x.beginPath(); x.arc(sx + 5, sy - 34, 3.2, 0, 7); x.stroke(); x.beginPath(); x.arc(sx + 10, sy - 34, 3.2, 0, 7); x.stroke();
  x.strokeStyle = '#ff3b5c'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(sx + 14, sy - 31); x.lineTo(sx + 19, sy - 31); x.lineTo(sx + 21, sy - 33); x.moveTo(sx + 19, sy - 31); x.lineTo(sx + 21, sy - 29); x.stroke();

  // Luces del techo y puerta
  for (let f = 0; f < 3; f++) [BX + 120, BX + 330, ax + 120, ax + 330].forEach((a) => { rr(a - 30, Y[f] + 2, 60, 4, 2, '#fff8e0'); glow(a, Y[f] + 6, 70, '255,226,160', 0.25); });
  rr(BX + BW / 2 - 24, 610 - 58, 48, 58, 3, '#3a2a1c', CH, 2); glow(BX + BW / 2, 590, 60, '232,200,114', 0.25);
  const v = x.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  tex.refresh();
}

// ---------- Se llama una sola vez, desde Arranque ----------
function crearTexturasOficina(escena) {
  dibujarOficina(escena);
  crearPersona(escena, 'yo',         '#14b8b0', '#2b1b12', { larga: true, acento: '#ff6fa8', pantalon: '#3b3f9c', zapato: '#ff6fa8' });
  crearPersona(escena, 'claude',     '#ff7f50', '#3a2418', { mono: true, pantalon: '#5a3a8a', acento: '#ffe27a' });
  crearPersona(escena, 'gemini',     '#6a7cff', '#ffd54a', { pantalon: '#2a2f6a', acento: '#ff6fa8' });
  crearPersona(escena, 'chatgpt',    '#22c58b', '#ff5fa2', { pantalon: '#1f3a5a', acento: '#ffffff' });
  crearPersona(escena, 'barista',    '#ff4d8d', '#ffd54a', { pantalon: '#3a2a20', acento: '#ffffff' });
  crearPersona(escena, 'visitante',  '#ffb020', '#3a2a20', { pantalon: '#2c4a8a' });
  crearPersona(escena, 'jugadora',   '#7c4dff', '#ff5fa2', { larga: true, pantalon: '#222', acento: '#3fe0ff' });
  crearPersona(escena, 'analista1',  '#00a6a6', '#5a3a22', { piel: '#d6a37d', pantalon: '#3a3a3a', acento: '#ffe27a' });
  crearPersona(escena, 'analista2',  '#ff8a3d', '#1f1a16', { larga: true, pantalon: '#4a2a6a', acento: '#ffffff' });
  crearPulpo(escena);
  crearCabra(escena);

  // Cabina del ascensor (dorada, con luz)
  const p = escena.make.graphics({ x: 0, y: 0, add: false });
  p.fillStyle(0xffd54a, 1); p.fillRoundedRect(0, 0, 38, 66, 5);
  p.lineStyle(2, 0xffffff, 1); p.strokeRoundedRect(1, 1, 36, 64, 5);
  p.fillStyle(0xfff3b0, 0.6); p.fillRect(5, 6, 28, 54);
  p.generateTexture('cabina', 38, 66); p.destroy();
}

// ---------- La secretaria pulpo (8 brazos, cero excusas) ----------
function crearPulpo(escena) {
  const tex = escena.textures.createCanvas('pulpo', 140, 130);
  const x = tex.getContext();
  x.scale(2, 2); x.translate(35, 64);
  const MOR = '#a24bd8', OSC = '#7b2fb0', ROSA = '#ff5fa2';
  x.lineCap = 'round'; x.lineJoin = 'round';
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(0, 0, 28, 4, 0, 0, 7); x.fill();
  const bez = (t, p0, p1, p2, p3) => { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };
  const brazo = (sx, sy, c1x, c1y, c2x, c2y, ex, ey, gr) => {
    x.strokeStyle = MOR; x.lineWidth = gr; x.beginPath(); x.moveTo(sx, sy); x.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey); x.stroke();
    x.fillStyle = ROSA; [0.35, 0.55, 0.75].forEach((t) => { x.beginPath(); x.arc(bez(t, sx, c1x, c2x, ex), bez(t, sy, c1y, c2y, ey), gr * 0.2, 0, 7); x.fill(); });
  };
  // 6 tentáculos en el suelo
  [-15, -9, -3, 3, 9, 15].forEach((sx, i) => {
    const ex = sx * 1.9 + (i % 2 ? 3 : -3);
    brazo(sx, -26, sx * 1.1, -14, sx * 1.9, -8, ex, -2 - (i % 2) * 1, 5.5);
  });
  // brazo izquierdo con teléfono
  brazo(-12, -32, -26, -34, -32, -44, -30, -56, 5);
  x.fillStyle = '#1b1b22'; x.beginPath(); x.roundRect(-35, -70, 9, 16, 2); x.fill();
  x.fillStyle = '#7fe3ff'; x.fillRect(-33.5, -68, 6, 10);
  // brazo derecho con tintico
  brazo(12, -32, 26, -34, 32, -42, 30, -52, 5);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(25, -64, 11, 12, 2); x.fill();
  x.fillStyle = '#6b3d1a'; x.fillRect(26, -63, 9, 3);
  x.strokeStyle = '#fff'; x.lineWidth = 1.4; x.beginPath(); x.arc(37, -58, 3.2, -1.5, 1.5); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.2;
  [28, 32].forEach((a) => { x.beginPath(); x.moveTo(a, -66); x.quadraticCurveTo(a - 3, -70, a, -74); x.stroke(); });
  // cabeza
  const g = x.createRadialGradient(-6, -54, 2, 0, -44, 24); g.addColorStop(0, '#c77af0'); g.addColorStop(1, MOR);
  x.fillStyle = g; x.beginPath(); x.ellipse(0, -44, 18, 21, 0, 0, 7); x.fill();
  x.fillStyle = OSC; [[-9, -56, 2.4], [8, -58, 2], [11, -50, 1.6], [-12, -48, 1.6]].forEach((q) => { x.beginPath(); x.arc(q[0], q[1], q[2], 0, 7); x.fill(); });
  // moño rosa
  x.fillStyle = ROSA; x.beginPath(); x.moveTo(0, -64); x.lineTo(-8, -70); x.lineTo(-8, -58); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(0, -64); x.lineTo(8, -70); x.lineTo(8, -58); x.closePath(); x.fill(); x.beginPath(); x.arc(0, -64, 2.4, 0, 7); x.fill();
  // diadema con micrófono
  x.strokeStyle = '#222'; x.lineWidth = 2.4; x.beginPath(); x.arc(0, -44, 18.5, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
  x.fillStyle = '#222'; x.beginPath(); x.arc(-18, -44, 3.6, 0, 7); x.arc(18, -44, 3.6, 0, 7); x.fill();
  x.strokeStyle = '#222'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-18, -42); x.quadraticCurveTo(-18, -32, -9, -33); x.stroke();
  x.fillStyle = ROSA; x.beginPath(); x.arc(-9, -33, 2, 0, 7); x.fill();
  // ojos + lentes + sonrisa
  x.fillStyle = '#fff'; x.beginPath(); x.arc(-6.5, -44, 5, 0, 7); x.arc(6.5, -44, 5, 0, 7); x.fill();
  x.fillStyle = '#222'; x.beginPath(); x.arc(-5.5, -43.5, 2.4, 0, 7); x.arc(7.5, -43.5, 2.4, 0, 7); x.fill();
  x.strokeStyle = '#ff2f8a'; x.lineWidth = 1.6; x.beginPath(); x.arc(-6.5, -44, 6.4, 0, 7); x.stroke(); x.beginPath(); x.arc(6.5, -44, 6.4, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(-0.3, -44.5); x.lineTo(0.3, -44.5); x.stroke();
  x.strokeStyle = '#4a1466'; x.lineWidth = 1.6; x.beginPath(); x.arc(0, -36, 5.5, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
  x.fillStyle = 'rgba(255,95,162,.55)'; x.beginPath(); x.arc(-12, -38, 3, 0, 7); x.arc(12, -38, 3, 0, 7); x.fill();
  tex.refresh();
}

// ---------- La cabra ascensorista ----------
function crearCabra(escena) {
  const tex = escena.textures.createCanvas('cabra', 80, 130);
  const x = tex.getContext();
  x.scale(2, 2); x.translate(20, 64);
  const rr = (a, b, w, h, rad, fill) => { x.beginPath(); x.roundRect(a, b, w, h, rad); x.fillStyle = fill; x.fill(); };
  x.lineCap = 'round';
  x.fillStyle = '#d9d2c3'; x.fillRect(-6, -14, 5, 11); x.fillRect(1, -14, 5, 11);
  x.fillStyle = '#4a3320'; x.fillRect(-6.5, -3, 6, 3); x.fillRect(0.5, -3, 6, 3);
  rr(-10, -34, 20, 22, 6, '#f7f3ea');
  rr(-9, -32, 18, 15, 4, '#d63f5c');
  x.fillStyle = '#ffd54a'; x.beginPath(); x.arc(-3, -26, 1.2, 0, 7); x.arc(-3, -21, 1.2, 0, 7); x.fill();
  rr(-12, -32, 4, 14, 2, '#f7f3ea'); rr(8, -32, 4, 14, 2, '#f7f3ea');
  x.fillStyle = '#4a3320'; x.fillRect(-12, -19, 4, 3); x.fillRect(8, -19, 4, 3);
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, -34); x.lineTo(-5, -38); x.lineTo(-5, -31); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(0, -34); x.lineTo(5, -38); x.lineTo(5, -31); x.closePath(); x.fill();
  x.fillStyle = '#3fe0ff'; x.beginPath(); x.arc(0, -34.5, 1.8, 0, 7); x.fill();
  x.fillStyle = '#e9e2d2'; x.beginPath(); x.moveTo(-2.4, -33); x.lineTo(2.4, -33); x.lineTo(0, -25); x.closePath(); x.fill();
  x.strokeStyle = '#9a8a6a'; x.lineWidth = 2.6;
  x.beginPath(); x.moveTo(-4, -54); x.quadraticCurveTo(-13, -60, -9, -69); x.stroke();
  x.beginPath(); x.moveTo(4, -54); x.quadraticCurveTo(13, -60, 9, -69); x.stroke();
  x.fillStyle = '#f7f3ea';
  x.save(); x.translate(-10, -46); x.rotate(0.5); x.beginPath(); x.ellipse(0, 0, 6, 2.6, 0, 0, 7); x.fill(); x.restore();
  x.save(); x.translate(10, -46); x.rotate(-0.5); x.beginPath(); x.ellipse(0, 0, 6, 2.6, 0, 0, 7); x.fill(); x.restore();
  x.beginPath(); x.ellipse(0, -44, 8, 10, 0, 0, 7); x.fill();
  x.fillStyle = '#eadfc9'; x.beginPath(); x.ellipse(0, -38, 5.4, 4.2, 0, 0, 7); x.fill();
  x.fillStyle = '#6b4a3a'; x.beginPath(); x.arc(-1.8, -38.5, 0.9, 0, 7); x.arc(1.8, -38.5, 0.9, 0, 7); x.fill();
  x.strokeStyle = '#6b4a3a'; x.lineWidth = 0.9; x.beginPath(); x.arc(0, -37, 2.2, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
  x.fillStyle = '#ffe14d'; x.beginPath(); x.ellipse(-3.8, -46, 2.3, 2.1, 0, 0, 7); x.ellipse(3.8, -46, 2.3, 2.1, 0, 0, 7); x.fill();
  x.fillStyle = '#222'; x.fillRect(-5.8, -46.6, 4, 1.2); x.fillRect(1.8, -46.6, 4, 1.2);
  x.fillStyle = '#d63f5c'; x.beginPath(); x.moveTo(-8, -52); x.lineTo(8, -52); x.lineTo(6.5, -57); x.lineTo(-6.5, -57); x.closePath(); x.fill();
  x.fillStyle = '#ffd54a'; x.fillRect(-1.5, -56, 3, 3); x.fillStyle = '#b02a47'; x.fillRect(-9, -52.6, 18, 1.8);
  tex.refresh();
}

const FRASES_CABRA = [
  '¡Mee! Subiendo, jefa 🐐', '¡Meeeee! Cuidado con el escalón de datos.', 'Soy la única cabra del edificio que sube pisos sin cansarse.',
  '¿Un dashboard? Eso está por allá… ¡mee!', 'Prometo no comerme su CSV 🐐', '¡Llegamos! Propina: una zanahoria, por favor.',
];

// ---------- ESCENA: OFICINA ----------
class Oficina extends Phaser.Scene {
  constructor() { super('Oficina'); }

  create() {
    this.cameras.main.setBackgroundColor('#070b14');
    this.add.image(ANCHO / 2, ALTO / 2, 'oficinaFondo').setScale(K / 2).setDepth(-10);

    this.piso = 2;               // empiezas en el piso de abajo (recepción)
    this.viajando = false;
    this.panelAbierto = false;
    this.burbuja = null;

    // Ascensor
    this.cabina = this.add.image(px(X_ASCENSOR), py(PISOS[this.piso]) - 31 * K, 'cabina').setScale(K).setDepth(1);
    this.cabra = this.add.image(px(X_ASCENSOR) + 9 * K, py(PISOS[this.piso]) - 1, 'cabra').setScale(K / 2 * 0.85).setOrigin(0.5, 128 / 130).setDepth(4);

    // Personajes que están en la oficina: [textura, x, piso, ajuste de altura]
    const gente = [
      ['pulpo', 205, 2, -6], ['barista', 690, 2, -6],
      ['gemini', 802, 2, 0], ['chatgpt', 838, 2, 0], ['claude', 900, 2, 0],
      ['claude', 210, 1, 0], ['gemini', 325, 1, 0], ['chatgpt', 440, 1, 0],
      ['analista2', 840, 1, 0], ['analista1', 870, 1, 0],
      ['visitante', 440, 0, 0], ['jugadora', 850, 0, 0],
    ];
    gente.forEach(([clave, x, p, dy], i) => {
      const n = this.add.image(px(x), py(PISOS[p] + dy), clave).setScale(K / 2).setOrigin(0.5, 128 / 130).setDepth(3);
      this.tweens.add({ targets: n, y: n.y - 1.5, duration: 900 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (clave === 'pulpo') this.tweens.add({ targets: n, angle: { from: -3, to: 3 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    // Tú
    this.yo = this.add.image(px(330), py(PISOS[this.piso]), 'yo').setScale(K / 2).setOrigin(0.5, 128 / 130).setDepth(5);

    // Cosas con las que puedes interactuar: piso, desde-hasta (en x del dibujo), mensaje, qué pasa
    this.zonas = [
      { piso: 2, x1: 160, x2: 260, aviso: 'Hablar con la secretaria pulpo', hacer: () => this.hablar(205, 2, '¡Bienvenida! Tengo 8 brazos y cero excusas 🐙 Los proyectos están en el piso de arriba.') },
      { piso: 2, x1: 395, x2: 450, aviso: 'Acariciar al gato', hacer: () => this.hablar(420, 2, 'Miau… (traducción: «más café y menos Excel») 🐱') },
      { piso: 1, x1: 618, x2: 668, aviso: 'Saludar a Python', hacer: () => this.hablar(640, 1, '¡Sssssoy Python! Ssssi hay un dato sssucio, yo lo ssssaco 🐍') },
      { piso: 2, x1: 640, x2: 745, aviso: 'Pedir un tintico', hacer: () => this.hablar(690, 2, 'Un tintico bien cargado para seguir aprendiendo ☕') },
      { piso: 1, x1: 170, x2: 255, aviso: 'Saludar a Claude', hacer: () => this.hablar(210, 1, 'Soy Claude, la analista jefa: reviso datos y código contigo.') },
      { piso: 1, x1: 285, x2: 370, aviso: 'Saludar a Gemini', hacer: () => this.hablar(325, 1, 'Soy Gemini, la creativa: yo dibujé las naves del juego 🎨') },
      { piso: 1, x1: 400, x2: 485, aviso: 'Saludar a ChatGPT', hacer: () => this.hablar(440, 1, 'Soy ChatGPT, la asistente: siempre lista para ayudar.') },
      { piso: 1, x1: 600, x2: 800, aviso: 'Ver la sala de datos', hacer: () => this.hablar(700, 1, 'Aquí vivirán tus dashboards. ¡Pronto!') },
      { piso: 0, x1: 115, x2: 375, aviso: 'Ver el portafolio', hacer: () => this.abrirPortafolio() },
      { piso: 0, x1: 690, x2: 745, aviso: 'Jugar GALAGA', hacer: () => this.scene.start('Carga', { nivel: 0, puntos: 0, vidas: 3 }) },
      { piso: 0, x1: 760, x2: 815, aviso: 'Culebrita', hacer: () => this.hablar(788, 0, 'La culebrita llega en el próximo hito 🐍') },
    ];

    // Teclas
    this.flechas = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('A,D,W,S');
    this.teclaE = this.input.keyboard.addKey('E');
    this.teclaEsp = this.input.keyboard.addKey('SPACE');
    this.teclaEsc = this.input.keyboard.addKey('ESC');
    this.input.keyboard.once('keydown-M', () => this.scene.start('Menu'));

    // Textos fijos
    this.add.text(ANCHO / 2, ALTO - 14, '← → caminar     ↑ ↓ ascensor     E interactuar     M menú', fuente(13, '#a88d70'))
      .setOrigin(0.5).setDepth(20);
    this.indicacion = this.add.text(0, 0, '', fuente(15, '#e8c872')).setOrigin(0.5).setDepth(20).setVisible(false);
    this.indicacion.setShadow(0, 2, '#000000', 4, false, true);
  }

  // ----- Globo de texto sobre un personaje -----
  hablar(x, piso, texto) {
    if (this.burbuja) this.burbuja.destroy();
    const t = this.add.text(0, 0, texto, { ...fuente(15, '#292a28'), wordWrap: { width: 250 }, align: 'center' }).setOrigin(0.5);
    const w = t.width + 26, h = t.height + 18;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    g.lineStyle(2, COLOR.champan, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    const c = this.add.container(px(x), py(PISOS[piso]) - 92 * K - h / 2, [g, t]).setDepth(25);
    c.x = Phaser.Math.Clamp(c.x, w / 2 + 8, ANCHO - w / 2 - 8);
    this.burbuja = c;
    this.time.delayedCall(3600, () => { if (this.burbuja === c) { c.destroy(); this.burbuja = null; } });
  }

  // ----- Ventana del portafolio -----
  abrirPortafolio() {
    this.panelAbierto = true;
    const g = this.add.graphics().setDepth(30);
    g.fillStyle(0x000000, 0.55); g.fillRect(0, 0, ANCHO, ALTO);
    g.fillStyle(COLOR.grafito, 0.96); g.fillRoundedRect(ANCHO / 2 - 330, 110, 660, 380, 16);
    g.lineStyle(2, COLOR.champan, 1); g.strokeRoundedRect(ANCHO / 2 - 330, 110, 660, 380, 16);
    const items = [
      this.add.text(ANCHO / 2, 150, 'PORTAFOLIO', fuente(34)).setOrigin(0.5),
      this.add.text(ANCHO / 2 - 290, 205, '1 · Dashboard de vuelos 2015\n     SQL + HTML y JavaScript', fuente(20, '#e8c872')),
      this.add.text(ANCHO / 2 - 290, 280, '2 · Tienda en línea en Power BI\n     con datos sintéticos', fuente(20, '#e8c872')),
      this.add.text(ANCHO / 2 - 290, 355, '3 · Torre de control\n     este juego, hecho con Phaser', fuente(20, '#e8c872')),
      this.add.text(ANCHO / 2, 450, 'Presiona E para cerrar', fuente(16, '#a88d70')).setOrigin(0.5),
    ];
    items.forEach((i) => i.setDepth(31));
    this.cerrarPanel = () => { g.destroy(); items.forEach((i) => i.destroy()); this.panelAbierto = false; };
  }

  // ----- Ascensor -----
  viajar(delta) {
    const nuevo = Phaser.Math.Clamp(this.piso + delta, 0, 2);
    if (nuevo === this.piso) return;
    this.viajando = true;
    this.yo.x = px(X_ASCENSOR - 9);
    if (this.burbuja) { this.burbuja.destroy(); this.burbuja = null; }
    const dur = 700 + Math.abs(nuevo - this.piso) * 300;
    this.tweens.add({ targets: this.cabina, y: py(PISOS[nuevo]) - 31 * K, duration: dur, ease: 'Sine.easeInOut' });
    this.tweens.add({
      targets: this.yo, y: py(PISOS[nuevo]), duration: dur, ease: 'Sine.easeInOut',
      onComplete: () => { this.piso = nuevo; this.viajando = false; this.hablar(X_ASCENSOR, nuevo, FRASES_CABRA[Math.floor(Math.random() * FRASES_CABRA.length)]); },
    });
  }

  update(t, delta) {
    const s = Math.min(delta / 1000, 0.05);
    this.cabra.setPosition(this.cabina.x + 9 * K, this.cabina.y + 31 * K - 1);

    if (this.panelAbierto) {
      if (Phaser.Input.Keyboard.JustDown(this.teclaE) || Phaser.Input.Keyboard.JustDown(this.teclaEsc) || Phaser.Input.Keyboard.JustDown(this.teclaEsp)) this.cerrarPanel();
      return;
    }
    if (this.viajando) { this.indicacion.setVisible(false); return; }

    // Caminar
    const izq = this.flechas.left.isDown || this.wasd.A.isDown;
    const der = this.flechas.right.isDown || this.wasd.D.isDown;
    const dir = der - izq;
    const xDibujo = (this.yo.x - OX) / K;
    const nuevaX = Phaser.Math.Clamp(xDibujo + dir * 210 * s, 108, 992);
    this.yo.x = px(nuevaX);
    if (dir !== 0) { this.yo.setFlipX(dir < 0); this.yo.rotation = Math.sin(t * 0.02) * 0.07; } else { this.yo.rotation = 0; }

    // ¿Estoy cerca de algo?
    let aviso = null, accion = null;
    if (Math.abs(nuevaX - X_ASCENSOR) < 26) {
      const sube = this.piso > 0, baja = this.piso < 2;
      aviso = (sube ? '↑ subir' : '') + (sube && baja ? '    ' : '') + (baja ? '↓ bajar' : '') + '    E · hablar con la cabra';
      accion = () => this.hablar(X_ASCENSOR, this.piso, FRASES_CABRA[Math.floor(Math.random() * FRASES_CABRA.length)]);
      if (sube && Phaser.Input.Keyboard.JustDown(this.flechas.up)) this.viajar(-1);
      if (baja && Phaser.Input.Keyboard.JustDown(this.flechas.down)) this.viajar(1);
    } else {
      const z = this.zonas.find((q) => q.piso === this.piso && nuevaX >= q.x1 && nuevaX <= q.x2);
      if (z) { aviso = 'E · ' + z.aviso; accion = z.hacer; }
    }
    if (aviso) {
      this.indicacion.setText(aviso).setPosition(this.yo.x, this.yo.y - 78 * K - 8).setVisible(true);
    } else {
      this.indicacion.setVisible(false);
    }
    if (accion && (Phaser.Input.Keyboard.JustDown(this.teclaE) || Phaser.Input.Keyboard.JustDown(this.teclaEsp))) accion();
  }
}
