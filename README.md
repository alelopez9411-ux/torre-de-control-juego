# 🚀 Torre de control · Oficina virtual

Un proyecto de portafolio que **creció por etapas**: empezó como un juego muy sencillo en JavaScript y hoy es un juego estilo *Galaga* con dos niveles y jefes, dentro de una **oficina virtual** de tres pisos que se recorre caminando.

> **Jugar:** https://alelopez9411-ux.github.io/torre-de-control-juego/
> *(versión 1, la original, en la carpeta [`version-1/`](version-1/))*

---

## 🗺️ La historia del proyecto

| Versión | Qué es | Tecnología |
|---|---|---|
| **1 · Torre de control** | Mi primer juego: un avión (triángulo) que se mueve con las flechas, recoge estrellas, esquiva tormentas y tiene 3 vidas. | HTML, JavaScript, `canvas` |
| **2 · Galaga** | Disparos, oleadas de enemigos, picadas, jefes, estrellas de escudo, 2 niveles, pantallas de carga y mejor puntaje. | Phaser 3 |
| **3 · Oficina virtual** | Un edificio de 3 pisos con ascensor, personajes, portafolio y una zona arcade desde donde se juega el Galaga. | Phaser 3 |

### Versión 1 (la original)
![Primer juego](capturas/torre-1.png)

Programada paso a paso para aprender: bucle del juego con `requestAnimationFrame`, teclado, colisiones con `Math.hypot`, vidas y reinicio. Sigue disponible y funcionando en [`version-1/`](version-1/index.html).

### Versión 2 · Galaga
- Disparas con **ESPACIO** (puedes dejarlo presionado).
- Los enemigos se mueven en formación, **bajan en picada** y disparan; se aceleran cuando quedan pocos.
- **Estrellas bonus** que a veces caen y te dan un **escudo** de 6 segundos.
- **Dos niveles** (*Despegue* y *Tormenta de estrellas*), cada uno con su cielo y un **jefe** con barra de vida.
- Pantalla de carga entre niveles, victoria o fin del vuelo y **mejor puntaje** guardado en el navegador.

### Versión 3 · Oficina virtual
- **Piso 1:** recepción y cafetería.
- **Piso 2:** las IAs con sus cargos (Claude, Gemini y ChatGPT) y la sala de datos.
- **Piso 3:** el portafolio y la **zona arcade** (Galaga y, pronto, la culebrita).
- Caminas con las flechas, tomas el **ascensor** con ↑ ↓ e interactúas con **E**.

---

## 📸 Capturas

| Galaga · nivel 1 | Galaga · jefe | Oficina virtual |
|---|---|---|
| ![Galaga nivel 1](capturas/galaga-nivel-1.png) | ![Jefe](capturas/galaga-jefe.png) | ![Oficina](capturas/oficina-virtual.png) |

---

## 🎮 Controles

| Dónde | Tecla | Qué hace |
|---|---|---|
| Menú | `ESPACIO` / `O` | Jugar Galaga / entrar a la oficina |
| Galaga | `← ↑ ↓ →` o `WASD` | Mover el avión |
| Galaga | `ESPACIO` | Disparar |
| Oficina | `← →` | Caminar |
| Oficina | `↑ ↓` (junto al ascensor) | Subir y bajar de piso |
| Oficina | `E` | Hablar, ver el portafolio o jugar |
| Oficina | `M` | Volver al menú |
| Fin del juego | `ESPACIO` / `O` | Volver a jugar / volver a la oficina |

---

## ▶️ Cómo ejecutarlo en tu computador

Necesitas **Python** (o cualquier servidor local), porque el juego carga imágenes.

```bash
# dentro de la carpeta del proyecto
python -m http.server 8000
```

Luego abre `http://localhost:8000` en el navegador. Para apagar el servidor: `Ctrl + C`.

## 📁 Estructura

```
├── index.html        # página que carga todo
├── main.js           # el Galaga: escenas, niveles, enemigos, jefes
├── oficina.js        # la oficina virtual: edificio, personajes, ascensor
├── iniciar.js        # configuración de Phaser
├── recursos/         # imágenes (naves, planeta, luna, estrella, explosión)
├── capturas/         # imágenes para este README
└── version-1/        # el primer juego, tal como lo hice al empezar
```

Para cambiar la dificultad, edita la lista `NIVELES` al inicio de `main.js` (cantidad de enemigos, velocidad de disparos, vida del jefe).

## 🧰 Tecnologías

HTML · JavaScript · [Phaser 3](https://phaser.io/) (v3.80.1, cargado por CDN) · `canvas`.

## 🎨 Créditos del arte

- **Naves, planeta, luna, estrella y explosión:** imágenes generadas con IA (Gemini) y recortadas y ajustadas por mí.
- **El edificio y los personajes de la oficina:** dibujados con código; son provisionales y se irán reemplazando.
- **Fuente:** Georgia, la del sistema.

## 🤝 Cómo lo hice

<!-- Edita este texto con tus propias palabras: es lo que más valoran quienes lo lean. -->
Empecé este proyecto para aprender JavaScript paso a paso y tener algo con lo que la gente pueda jugar. Usé a Claude como guía de aprendizaje: me explicaba cada parte del código y yo lo probaba, lo cambiaba y lo subía a GitHub. Las imágenes las generé con Gemini. El proyecto lo voy mejorando por etapas.

## 🛣️ Lo que viene

- [ ] La culebrita en la zona arcade
- [ ] Sonidos y música
- [ ] Reemplazar el edificio y los personajes por arte final
- [ ] Más proyectos en la sala de portafolio, con enlaces

---

*Hecho con cariño por María Alejandra López · analista de datos · Bogotá, Colombia*
