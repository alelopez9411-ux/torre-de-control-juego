// ---------- CONFIGURACIÓN: aquí arranca todo ----------
window.juego = new Phaser.Game({
  type: Phaser.AUTO,
  width: ANCHO,
  height: ALTO,
  backgroundColor: '#070b14',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Arranque, Menu, Carga, Juego, Final, Oficina],
});
