// ============================================================
//  TORRE DE CONTROL  -  Hito 2 (Phaser 3)
//  Estilo Galaga · 2 niveles · jefes · arte propio con Gemini
//  Paleta: crema, champán, terracota, verde bosque
// ============================================================

const ANCHO = 960;
const ALTO = 600;

const COLOR = {
  crema: 0xf2eee5,
  grafito: 0x292a28,
  bosque: 0x26352f,
  champan: 0xa88d70,
  terracota: 0xb4573c,
  oro: 0xe8c872,
};

// Cómo es cada nivel (¡aquí cambias la dificultad!)
const NIVELES = [
  { nombre: 'Despegue',              cols: 8, filas: 3, velForm: 45, velBala: 250, disparos: 0.6, picadas: 0.10, vidaJefe: 20, cielo: 'cielo1' },
  { nombre: 'Tormenta de estrellas', cols: 9, filas: 4, velForm: 60, velBala: 290, disparos: 1.0, picadas: 0.20, vidaJefe: 35, cielo: 'cielo2' },
];

// Phaser no trae "setDisplayWidth" para imágenes, así que lo agregamos:
// cambia el tamaño de una imagen a un ancho en píxeles, sin deformarla.
Phaser.GameObjects.Image.prototype.setDisplayWidth = function (ancho) {
  return this.setScale(ancho / this.width);
};

const fuente = (px, color) => ({ fontFamily: 'Georgia, serif', fontSize: px + 'px', color: color || '#f2eee5' });

// ---------- Utilidades para dibujar fondos con canvas ----------
function crearCielo(escena, clave, colores, nebulosas) {
  const tex = escena.textures.createCanvas(clave, ANCHO, ALTO);
  const ctx = tex.getContext();
  const g = ctx.createLinearGradient(0, 0, 0, ALTO);
  colores.forEach((c, i) => g.addColorStop(i / (colores.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  nebulosas.forEach(([x, y, r, rgb, a]) => {
    const n = ctx.createRadialGradient(x, y, 0, x, y, r);
    n.addColorStop(0, `rgba(${rgb},${a})`);
    n.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = n;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  });
  tex.refresh();
}

function crearEstrellas(escena, clave, cantidad, tamMax, alfaMin) {
  const tex = escena.textures.createCanvas(clave, ANCHO, ALTO);
  const ctx = tex.getContext();
  const tonos = ['255,255,255', '255,240,215', '200,215,255', '255,215,190'];
  for (let i = 0; i < cantidad; i++) {
    const a = alfaMin + Math.random() * (1 - alfaMin);
    ctx.fillStyle = `rgba(${tonos[Math.floor(Math.random() * 4)]},${a})`;
    ctx.beginPath();
    ctx.arc(Math.random() * ANCHO, Math.random() * ALTO, 0.4 + Math.random() * tamMax, 0, Math.PI * 2);
    ctx.fill();
  }
  tex.refresh();
}

// ---------- ESCENA 1: ARRANQUE (carga las imágenes y crea texturas) ----------
class Arranque extends Phaser.Scene {
  constructor() { super('Arranque'); }

  preload() {
    this.cameras.main.setBackgroundColor('#070b14');
    this.add.text(ANCHO / 2, ALTO / 2 - 40, 'Cargando…', fuente(26, '#d9d0c1')).setOrigin(0.5);
    const marco = this.add.rectangle(ANCHO / 2, ALTO / 2 + 10, 320, 14).setStrokeStyle(2, COLOR.champan);
    const barra = this.add.rectangle(ANCHO / 2 - 158, ALTO / 2 + 10, 4, 8, COLOR.oro).setOrigin(0, 0.5);
    this.load.on('progress', (p) => { barra.width = 4 + 312 * p; });

    ['jugador', 'enemigo1', 'enemigo2', 'jefe', 'estrella', 'explosion', 'luna', 'planeta']
      .forEach((n) => this.load.image(n, 'recursos/' + n + '.png'));
  }

  create() {
    crearCielo(this, 'cielo1', ['#050914', '#0f1a2e', '#1c2e3d', '#26352f'], [
      [200, 140, 300, '90,70,140', 0.22], [330, 220, 220, '60,90,150', 0.2],
      [790, 120, 260, '180,87,60', 0.12], [480, 60, 320, '40,60,110', 0.22],
    ]);
    crearCielo(this, 'cielo2', ['#0a0612', '#1a1030', '#2b1738', '#3a2030'], [
      [760, 140, 320, '170,60,110', 0.25], [220, 260, 280, '80,60,170', 0.22],
      [500, 440, 300, '180,87,60', 0.14], [120, 80, 220, '60,90,150', 0.18],
    ]);
    crearEstrellas(this, 'estrellas1', 90, 1.2, 0.3);
    crearEstrellas(this, 'estrellas2', 160, 0.7, 0.15);

    const p = this.make.graphics({ x: 0, y: 0, add: false });

    // Punto suave (partículas)
    p.fillStyle(0xffffff, 1); p.fillCircle(4, 4, 4);
    p.generateTexture('punto', 8, 8);

    // Bala del jugador: dorada con brillo
    p.clear();
    p.fillStyle(0xe8c872, 0.28); p.fillRoundedRect(0, 0, 14, 36, 7);
    p.fillStyle(0xe8c872, 1);    p.fillRoundedRect(4, 3, 6, 30, 3);
    p.fillStyle(0xffffff, 1);    p.fillRoundedRect(5.5, 5, 3, 24, 1.5);
    p.generateTexture('bala', 14, 36);

    // Bala enemiga: orbe naranja
    p.clear();
    p.fillStyle(0xe07a5f, 0.3); p.fillCircle(11, 11, 11);
    p.fillStyle(0xe8603a, 1);   p.fillCircle(11, 11, 6);
    p.fillStyle(0xfff0d0, 1);   p.fillCircle(11, 11, 3);
    p.generateTexture('balaEnemiga', 22, 22);

    p.destroy();
    crearTexturasOficina(this);      // el edificio y las personas (ver oficina.js)
    this.scene.start('Menu');
  }
}

// ---------- Fondo animado que usan varias escenas ----------
function ponerFondo(escena, claveCielo) {
  escena.add.image(ANCHO / 2, ALTO / 2, claveCielo).setDepth(-10);
  escena.capaLejana = escena.add.tileSprite(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 'estrellas2').setDepth(-9);
  escena.capaCercana = escena.add.tileSprite(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 'estrellas1').setDepth(-8);
}
function moverFondo(escena, s) {
  escena.capaLejana.tilePositionY -= 14 * s;
  escena.capaCercana.tilePositionY -= 40 * s;
}

// ---------- ESCENA 2: MENÚ ----------
class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    ponerFondo(this, 'cielo1');
    this.add.image(150, 250, 'planeta').setDisplayWidth(210).setAlpha(0.9).setDepth(-7);
    const luna = this.add.image(885, 130, 'luna').setDisplayWidth(90).setDepth(-7);
    this.tweens.add({ targets: luna, y: 142, duration: 3500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Enemigos decorativos
    [[250, 300, 'enemigo1'], [710, 300, 'enemigo1'], [160, 400, 'enemigo2'], [800, 400, 'enemigo2']].forEach(([x, y, k], i) => {
      const e = this.add.image(x, y, k).setDisplayWidth(70).setAlpha(0.95);
      this.tweens.add({ targets: e, y: y + 14, duration: 1800 + i * 250, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    // Avión protagonista
    const avion = this.add.image(ANCHO / 2, 400, 'jugador').setDisplayWidth(150);
    this.tweens.add({ targets: avion, y: 382, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.particles(0, 0, 'punto', {
      follow: avion, followOffset: { x: 0, y: 78 },
      speedY: { min: 60, max: 140 }, speedX: { min: -14, max: 14 },
      lifespan: 500, scale: { start: 1.4, end: 0 }, alpha: { start: 0.7, end: 0 },
      tint: 0x7fc8ff, frequency: 20,
    });

    const titulo = this.add.text(ANCHO / 2, 100, 'TORRE DE CONTROL', fuente(62)).setOrigin(0.5);
    titulo.setShadow(0, 0, '#e8c872', 18, false, true);
    this.add.text(ANCHO / 2, 160, 'guía tu avión · destruye la flota · vence a los jefes', fuente(19, '#a88d70')).setOrigin(0.5);

    this.add.text(ANCHO / 2, 510, 'Flechas o WASD: mover      ESPACIO: disparar', fuente(18, '#d9d0c1')).setOrigin(0.5);
    const inicio = this.add.text(ANCHO / 2, 546, 'Presiona ESPACIO o toca la pantalla para despegar', fuente(22, '#e8c872')).setOrigin(0.5);
    this.tweens.add({ targets: inicio, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 });

    const empezar = () => this.scene.start('Carga', { nivel: 0, puntos: 0, vidas: 3 });
    this.input.keyboard.once('keydown-SPACE', empezar);
    this.input.once('pointerdown', empezar);
    this.add.text(ANCHO / 2, 584, 'o presiona O para entrar a la oficina virtual', fuente(15, '#a88d70')).setOrigin(0.5);
    this.input.keyboard.once('keydown-O', () => this.scene.start('Oficina'));
  }

  update(t, delta) { moverFondo(this, delta / 1000); }
}

// ---------- ESCENA 3: PANTALLA DE CARGA ENTRE NIVELES ----------
class Carga extends Phaser.Scene {
  constructor() { super('Carga'); }
  init(datos) { this.datos = datos; }

  create() {
    const nivel = NIVELES[this.datos.nivel];
    ponerFondo(this, nivel.cielo);

    this.add.text(ANCHO / 2, 210, 'NIVEL ' + (this.datos.nivel + 1), fuente(30, '#a88d70')).setOrigin(0.5);
    const nombre = this.add.text(ANCHO / 2, 270, nivel.nombre, fuente(56)).setOrigin(0.5);
    nombre.setShadow(0, 0, '#e8c872', 16, false, true);
    this.add.text(ANCHO / 2, 335, '¡Prepárate!', fuente(20, '#d9d0c1')).setOrigin(0.5);

    this.add.rectangle(ANCHO / 2, 410, 340, 14).setStrokeStyle(2, COLOR.champan);
    const barra = this.add.rectangle(ANCHO / 2 - 168, 410, 4, 8, COLOR.oro).setOrigin(0, 0.5);
    this.tweens.add({
      targets: barra, width: 336, duration: 1700, ease: 'Sine.easeInOut',
      onComplete: () => this.scene.start('Juego', this.datos),
    });
  }

  update(t, delta) { moverFondo(this, delta / 1000); }
}

// ---------- ESCENA 4: EL JUEGO ----------
class Juego extends Phaser.Scene {
  constructor() { super('Juego'); }

  init(datos) {
    this.numNivel = datos.nivel;
    this.nivel = NIVELES[datos.nivel];
    this.puntos = datos.puntos;
    this.vidas = datos.vidas;
  }

  create() {
    const n = this.nivel;
    this.estado = 'oleada';          // 'oleada' → 'jefe' → 'fin'
    this.invulnerable = 0;            // milisegundos de protección tras un golpe
    this.escudo = 0;                  // milisegundos de escudo (estrella)
    this.ultimoDisparo = 0;
    this.balas = [];                  // balas del jugador
    this.balasEnemigas = [];
    this.bonus = [];                  // estrellas que caen
    this.enemigos = [];
    this.jefe = null;

    // --- Fondo ---
    ponerFondo(this, n.cielo);
    const planeta = this.add.image(this.numNivel === 0 ? 140 : 830, 300, 'planeta').setDisplayWidth(220).setAlpha(0.85).setDepth(-7);
    if (this.numNivel === 1) planeta.setFlipX(true);
    this.tweens.add({ targets: planeta, y: 320, duration: 6000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.image(this.numNivel === 0 ? 850 : 110, 120, 'luna').setDisplayWidth(95).setAlpha(0.95).setDepth(-7);

    // --- Jugador ---
    this.jugador = this.add.image(ANCHO / 2, ALTO - 70, 'jugador').setDisplayWidth(76).setDepth(5);
    this.add.particles(0, 0, 'punto', {
      follow: this.jugador, followOffset: { x: 0, y: 32 },
      speedY: { min: 80, max: 150 }, speedX: { min: -10, max: 10 },
      lifespan: 380, scale: { start: 1.2, end: 0 }, alpha: { start: 0.8, end: 0 },
      tint: 0x7fc8ff, frequency: 22,
    }).setDepth(4);
    this.escudoGfx = this.add.graphics().setDepth(6);

    // --- Enemigos en formación ---
    this.formX = 0; this.formY = 0; this.formDir = 1;
    const espacioX = 68, espacioY = 60;
    for (let f = 0; f < n.filas; f++) {
      for (let c = 0; c < n.cols; c++) {
        const baseX = ANCHO / 2 + (c - (n.cols - 1) / 2) * espacioX;
        const baseY = 140 + f * espacioY;
        const clave = f < 2 ? 'enemigo1' : 'enemigo2';
        const img = this.add.image(baseX, -60 - f * 50 - c * 6, clave).setDisplayWidth(62).setDepth(3);
        this.enemigos.push({ img, baseX, baseY, estado: 'formacion', puntos: f === 0 ? 30 : f === 1 ? 20 : 10, t: 0, x0: 0 });
      }
    }
    this.totalEnemigos = this.enemigos.length;

    // --- Controles ---
    this.flechas = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D,SPACE');

    // --- Interfaz ---
    this.crearHUD();
    this.actualizarHUD();
  }

  // ================= INTERFAZ =================
  crearHUD() {
    const g = this.add.graphics().setDepth(20);
    const panel = (x, y, w, h) => {
      g.fillStyle(COLOR.grafito, 0.72); g.fillRoundedRect(x, y, w, h, 10);
      g.lineStyle(1.5, COLOR.champan, 0.8); g.strokeRoundedRect(x, y, w, h, 10);
    };
    panel(16, 14, 200, 62);
    panel(ANCHO - 216, 14, 200, 62);
    panel(ANCHO / 2 - 120, 14, 240, 34);
    this.add.text(32, 22, 'PUNTOS', fuente(11, '#a88d70')).setDepth(21);
    this.txtPuntos = this.add.text(32, 38, '', fuente(28)).setDepth(21);
    this.add.text(ANCHO - 200, 22, 'VIDAS', fuente(11, '#a88d70')).setDepth(21);
    this.iconos = [];
    for (let i = 0; i < 5; i++) {
      this.iconos.push(this.add.image(ANCHO - 192 + i * 36, 56, 'jugador').setDisplayWidth(26).setDepth(21));
    }
    this.add.text(ANCHO / 2, 31, 'NIVEL ' + (this.numNivel + 1) + '  ·  ' + this.nivel.nombre, fuente(15, '#d9d0c1')).setOrigin(0.5).setDepth(21);
    this.barraJefe = this.add.graphics().setDepth(21);
    this.txtAviso = this.add.text(ANCHO / 2, ALTO / 2 - 40, '', fuente(54)).setOrigin(0.5).setDepth(30).setAlpha(0);
    this.txtAviso.setShadow(0, 0, '#e8c872', 16, false, true);
  }

  actualizarHUD() {
    this.txtPuntos.setText(String(this.puntos).padStart(6, '0'));
    this.iconos.forEach((ic, i) => ic.setVisible(i < this.vidas));
  }

  aviso(texto) {
    this.txtAviso.setText(texto).setAlpha(1).setScale(0.8);
    this.tweens.add({ targets: this.txtAviso, scale: 1, duration: 300, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.txtAviso, alpha: 0, delay: 1300, duration: 500 });
  }

  textoFlotante(x, y, texto, color) {
    const t = this.add.text(x, y, texto, fuente(20, color || '#e8c872')).setOrigin(0.5).setDepth(15);
    this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 800, onComplete: () => t.destroy() });
  }

  // ================= EFECTOS =================
  explosion(x, y, tamano) {
    const e = this.add.image(x, y, 'explosion').setDepth(12).setScale((tamano / 512) * 0.35);
    this.tweens.add({
      targets: e, scale: tamano / 512, alpha: 0, duration: 480, ease: 'Quad.easeOut',
      onComplete: () => e.destroy(),
    });
    const chispas = this.add.particles(x, y, 'punto', {
      speed: { min: 80, max: 240 }, lifespan: 550, scale: { start: 1.3, end: 0 },
      tint: [0xffd27a, 0xe07a5f, 0xf2eee5], emitting: false,
    }).setDepth(13);
    chispas.explode(Math.round(tamano / 6));
    this.time.delayedCall(800, () => chispas.destroy());
  }

  // ================= DISPAROS =================
  disparar(tiempo) {
    if (tiempo - this.ultimoDisparo < 210) return;
    this.ultimoDisparo = tiempo;
    [-13, 13].forEach((dx) => {
      const img = this.add.image(this.jugador.x + dx, this.jugador.y - 30, 'bala').setDepth(4);
      this.balas.push({ img, vx: 0, vy: -640 });
    });
  }

  dispararEnemigo(x, y, vx, vy) {
    const img = this.add.image(x, y, 'balaEnemiga').setDepth(4);
    this.balasEnemigas.push({ img, vx, vy });
  }

  // ================= DAÑO Y PUNTOS =================
  destruirEnemigo(e) {
    this.explosion(e.img.x, e.img.y, 78);
    this.textoFlotante(e.img.x, e.img.y - 20, '+' + e.puntos);
    this.puntos += e.puntos;
    if (Math.random() < 0.12) this.soltarBonus(e.img.x, e.img.y);
    e.img.destroy();
    this.enemigos.splice(this.enemigos.indexOf(e), 1);
    this.actualizarHUD();
  }

  soltarBonus(x, y) {
    const img = this.add.image(x, y, 'estrella').setDisplayWidth(38).setDepth(6);
    this.bonus.push({ img });
  }

  golpeJugador() {
    if (this.invulnerable > 0 || this.escudo > 0 || this.estado === 'fin') return;
    this.vidas--;
    this.explosion(this.jugador.x, this.jugador.y, 90);
    this.cameras.main.shake(260, 0.012);
    this.actualizarHUD();
    if (this.vidas <= 0) {
      this.estado = 'fin';
      this.jugador.setVisible(false);
      this.time.delayedCall(1200, () => this.scene.start('Final', { puntos: this.puntos, victoria: false }));
      return;
    }
    this.invulnerable = 2000;
    this.tweens.add({ targets: this.jugador, alpha: 0.25, duration: 120, yoyo: true, repeat: 7,
      onComplete: () => this.jugador.setAlpha(1) });
  }

  // ================= JEFE =================
  aparecerJefe() {
    this.estado = 'jefe';
    this.aviso('¡CUIDADO, JEFE!');
    const img = this.add.image(ANCHO / 2, -100, 'jefe').setDisplayWidth(190).setDepth(3);
    this.jefe = { img, vida: this.nivel.vidaJefe, vidaMax: this.nivel.vidaJefe, t: 0, entrando: true, proxDisparo: 0 };
    this.tweens.add({ targets: img, y: 150, duration: 2000, ease: 'Sine.easeOut',
      onComplete: () => { this.jefe.entrando = false; } });
  }

  golpeJefe() {
    const j = this.jefe;
    j.vida--;
    j.img.setTintFill(0xffffff);
    this.time.delayedCall(60, () => { if (j.img.active) j.img.clearTint(); });
    if (j.vida > 0) return;

    this.estado = 'fin';
    for (let i = 0; i < 6; i++) {
      this.time.delayedCall(i * 160, () => this.explosion(
        j.img.x + Phaser.Math.Between(-70, 70), j.img.y + Phaser.Math.Between(-40, 40), 120));
    }
    this.cameras.main.shake(900, 0.014);
    this.puntos += 1000 * (this.numNivel + 1);
    this.actualizarHUD();
    this.time.delayedCall(1000, () => j.img.destroy());
    this.time.delayedCall(2200, () => {
      if (this.numNivel + 1 < NIVELES.length) {
        this.scene.start('Carga', { nivel: this.numNivel + 1, puntos: this.puntos, vidas: this.vidas });
      } else {
        this.scene.start('Final', { puntos: this.puntos, victoria: true });
      }
    });
  }

  // ================= BUCLE PRINCIPAL =================
  update(tiempo, delta) {
    const s = Math.min(delta / 1000, 0.05);
    moverFondo(this, s);
    if (this.estado === 'fin' && !this.jugador.visible) { this.moverProyectiles(s); return; }

    this.moverJugador(s, tiempo);
    this.moverProyectiles(s);
    this.moverBonus(s);
    if (this.estado === 'oleada') this.moverEnemigos(s);
    if (this.estado === 'jefe') this.moverJefe(s);
    this.colisiones();

    if (this.invulnerable > 0) this.invulnerable -= delta;
    this.dibujarEscudo(delta);

    if (this.estado === 'oleada' && this.enemigos.length === 0) this.aparecerJefe();
  }

  moverJugador(s, tiempo) {
    if (this.estado === 'fin') return;
    const v = 340;
    const izq = this.flechas.left.isDown || this.wasd.A.isDown;
    const der = this.flechas.right.isDown || this.wasd.D.isDown;
    const arr = this.flechas.up.isDown || this.wasd.W.isDown;
    const aba = this.flechas.down.isDown || this.wasd.S.isDown;
    const j = this.jugador;
    j.x = Phaser.Math.Clamp(j.x + (der - izq) * v * s, 36, ANCHO - 36);
    j.y = Phaser.Math.Clamp(j.y + (aba - arr) * v * s, ALTO * 0.55, ALTO - 44);
    j.rotation = Phaser.Math.Linear(j.rotation, (der - izq) * 0.18, 0.15);
    if (this.wasd.SPACE.isDown) this.disparar(tiempo);
  }

  moverProyectiles(s) {
    const mover = (lista, margen) => {
      for (let i = lista.length - 1; i >= 0; i--) {
        const b = lista[i];
        b.img.x += b.vx * s; b.img.y += b.vy * s;
        if (b.img.y < -margen || b.img.y > ALTO + margen || b.img.x < -margen || b.img.x > ANCHO + margen) {
          b.img.destroy(); lista.splice(i, 1);
        }
      }
    };
    mover(this.balas, 40);
    mover(this.balasEnemigas, 40);
  }

  moverBonus(s) {
    for (let i = this.bonus.length - 1; i >= 0; i--) {
      const b = this.bonus[i];
      b.img.y += 130 * s; b.img.angle += 90 * s;
      if (b.img.y > ALTO + 40) { b.img.destroy(); this.bonus.splice(i, 1); }
    }
  }

  moverEnemigos(s) {
    const n = this.nivel;
    const vivos = this.enemigos.length;
    const rapidez = 1 + (1 - vivos / this.totalEnemigos) * 1.4;     // se aceleran al quedar pocos

    // La formación se mueve de lado a lado
    const mitad = ((n.cols - 1) / 2) * 68 + 34;
    const limite = ANCHO / 2 - mitad - 14;
    this.formX += this.formDir * n.velForm * rapidez * s;
    if (Math.abs(this.formX) > limite) {
      this.formX = Math.sign(this.formX) * limite;
      this.formDir *= -1;
      this.formY = Math.min(this.formY + 12, 70);
    }

    let enPicada = 0;
    this.enemigos.forEach((e) => { if (e.estado === 'picada') enPicada++; });

    this.enemigos.forEach((e) => {
      if (e.estado === 'formacion') {
        e.img.x = e.baseX + this.formX;
        e.img.y = Phaser.Math.Linear(e.img.y, e.baseY + this.formY, 0.06);
      } else {            // picada: baja zigzagueando hacia el jugador
        e.t += s;
        e.img.y += 210 * s;
        e.img.x = e.x0 + Math.sin(e.t * 4) * 70 + (this.jugador.x - e.x0) * Math.min(e.t * 0.45, 0.9);
        e.img.rotation = Math.sin(e.t * 4) * 0.25;
        if (e.img.y > ALTO + 50) {            // salió por abajo: vuelve a la formación desde arriba
          e.estado = 'formacion'; e.img.y = -50; e.img.rotation = 0;
        }
      }
    });

    // ¿Algún enemigo se lanza en picada?
    if (enPicada < 2 && Math.random() < n.picadas * s) {
      const candidatos = this.enemigos.filter((e) => e.estado === 'formacion' && e.img.y > 110);
      if (candidatos.length) {
        const e = Phaser.Utils.Array.GetRandom(candidatos);
        e.estado = 'picada'; e.t = 0; e.x0 = e.img.x;
      }
    }

    // ¿Algún enemigo dispara?
    if (Math.random() < n.disparos * rapidez * s && this.enemigos.length) {
      const e = Phaser.Utils.Array.GetRandom(this.enemigos);
      if (e.img.y > 60) {
        const vx = Phaser.Math.Clamp((this.jugador.x - e.img.x) * 0.35, -110, 110);
        this.dispararEnemigo(e.img.x, e.img.y + 26, vx, n.velBala);
      }
    }
  }

  moverJefe(s) {
    const j = this.jefe;
    if (!j || this.estado === 'fin') return;
    this.barraJefe.clear();
    const ancho = 240 * (j.vida / j.vidaMax);
    this.barraJefe.fillStyle(COLOR.grafito, 0.85); this.barraJefe.fillRoundedRect(ANCHO / 2 - 120, 54, 240, 9, 4);
    this.barraJefe.fillStyle(COLOR.terracota, 1);  this.barraJefe.fillRoundedRect(ANCHO / 2 - 120, 54, Math.max(ancho, 0), 9, 4);
    if (j.entrando) return;

    j.t += s;
    j.img.x = ANCHO / 2 + Math.sin(j.t * 0.9) * (ANCHO / 2 - 150);
    j.img.y = 150 + Math.sin(j.t * 1.7) * 14;

    j.proxDisparo -= s;
    if (j.proxDisparo <= 0) {
      j.proxDisparo = this.numNivel === 0 ? 1.5 : 1.0;
      const abanico = this.numNivel === 0 ? [-0.35, 0, 0.35] : [-0.6, -0.3, 0, 0.3, 0.6];
      abanico.forEach((ang) => {
        const v = this.nivel.velBala;
        this.dispararEnemigo(j.img.x, j.img.y + 60, Math.sin(ang) * v, Math.cos(ang) * v);
      });
    }
  }

  dibujarEscudo(delta) {
    const g = this.escudoGfx;
    g.clear();
    if (this.escudo <= 0) return;
    this.escudo -= delta;
    const parpadea = this.escudo < 1500 && Math.floor(this.escudo / 120) % 2 === 0;
    if (parpadea) return;
    g.lineStyle(2, 0x7fc8ff, 0.8);
    g.strokeCircle(this.jugador.x, this.jugador.y, 44);
    g.fillStyle(0x7fc8ff, 0.12);
    g.fillCircle(this.jugador.x, this.jugador.y, 44);
  }

  // ================= COLISIONES (con matemáticas, como en tu primer juego) =================
  colisiones() {
    // Balas del jugador contra enemigos y jefe
    for (let i = this.balas.length - 1; i >= 0; i--) {
      const b = this.balas[i];
      let dio = false;
      for (const e of this.enemigos) {
        if (Math.hypot(b.img.x - e.img.x, b.img.y - e.img.y) < 31) {
          this.destruirEnemigo(e); dio = true; break;
        }
      }
      if (!dio && this.jefe && this.estado === 'jefe' && !this.jefe.entrando) {
        const jf = this.jefe.img;
        if (Math.abs(b.img.x - jf.x) < 86 && Math.abs(b.img.y - jf.y) < 62) {
          this.golpeJefe(); dio = true;
        }
      }
      if (dio) { b.img.destroy(); this.balas.splice(i, 1); }
    }

    if (this.estado === 'fin') return;
    const jug = this.jugador;

    // Balas enemigas contra el jugador
    for (let i = this.balasEnemigas.length - 1; i >= 0; i--) {
      const b = this.balasEnemigas[i];
      if (Math.hypot(b.img.x - jug.x, b.img.y - jug.y) < 20) {
        b.img.destroy(); this.balasEnemigas.splice(i, 1);
        this.golpeJugador();
      }
    }
    // Enemigos en picada contra el jugador
    for (const e of this.enemigos) {
      if (e.estado === 'picada' && Math.hypot(e.img.x - jug.x, e.img.y - jug.y) < 36) {
        this.destruirEnemigo(e);
        this.golpeJugador();
        break;
      }
    }
    // Estrellas bonus
    for (let i = this.bonus.length - 1; i >= 0; i--) {
      const b = this.bonus[i];
      if (Math.hypot(b.img.x - jug.x, b.img.y - jug.y) < 40) {
        b.img.destroy(); this.bonus.splice(i, 1);
        this.escudo = 6000;
        this.puntos += 50;
        this.textoFlotante(jug.x, jug.y - 50, '¡ESCUDO! +50', '#7fc8ff');
        this.actualizarHUD();
      }
    }
  }
}

// ---------- ESCENA 5: FINAL ----------
class Final extends Phaser.Scene {
  constructor() { super('Final'); }
  init(datos) { this.datos = datos; }

  create() {
    ponerFondo(this, this.datos.victoria ? 'cielo1' : 'cielo2');

    // Mejor puntaje guardado en el navegador (si el navegador lo permite)
    let mejor = 0;
    try {
      mejor = Number(localStorage.getItem('torre_mejor') || 0);
      if (this.datos.puntos > mejor) { mejor = this.datos.puntos; localStorage.setItem('torre_mejor', String(mejor)); }
    } catch (e) { mejor = Math.max(mejor, this.datos.puntos); }

    const g = this.add.graphics();
    g.fillStyle(COLOR.grafito, 0.85); g.fillRoundedRect(ANCHO / 2 - 290, 130, 580, 340, 16);
    g.lineStyle(2, COLOR.champan, 1); g.strokeRoundedRect(ANCHO / 2 - 290, 130, 580, 340, 16);

    const titulo = this.datos.victoria ? '¡VICTORIA!' : 'FIN DEL VUELO';
    this.add.text(ANCHO / 2, 195, titulo, fuente(54)).setOrigin(0.5).setShadow(0, 0, '#e8c872', 14, false, true);
    this.add.text(ANCHO / 2, 275, this.datos.puntos + ' puntos', fuente(40, '#e8c872')).setOrigin(0.5);
    this.add.text(ANCHO / 2, 325, 'Mejor puntaje: ' + mejor, fuente(20, '#a88d70')).setOrigin(0.5);
    if (this.datos.victoria) this.add.text(ANCHO / 2, 365, 'Salvaste la torre de control 💛', fuente(20, '#d9d0c1')).setOrigin(0.5);

    const otra = this.add.text(ANCHO / 2, 425, 'ESPACIO o toque para volver a volar', fuente(22, '#d9d0c1')).setOrigin(0.5);
    this.tweens.add({ targets: otra, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 });

    this.time.delayedCall(800, () => {
      const volver = () => this.scene.start('Carga', { nivel: 0, puntos: 0, vidas: 3 });
      this.input.keyboard.once('keydown-SPACE', volver);
      this.input.once('pointerdown', volver);
      this.input.keyboard.once('keydown-O', () => this.scene.start('Oficina'));
    });
    this.add.text(ANCHO / 2, 455, 'o presiona O para volver a la oficina', fuente(16, '#a88d70')).setOrigin(0.5);
  }

  update(t, delta) { moverFondo(this, delta / 1000); }
}
