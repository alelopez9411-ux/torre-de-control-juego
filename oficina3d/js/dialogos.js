// Frases predefinidas (versión inicial). No hay IA conectada todavía.
const h = () => new Date().getHours();
const franja = () => (h() < 12 ? 'manana' : h() < 19 ? 'tarde' : 'noche');
const pick = a => a[Math.floor(Math.random() * a.length)];

const SALUDOS_PULPO = {
  manana: ['¡Buenos días, Alejandra! Ocho brazos y ningún café… dime que trajiste el tinto.', '¡Buenos días! Ya contesté tres llamadas, agendé dos reuniones y me tomé un cafecito. Con cuatro brazos libres.', 'Buenos días, jefa. La oficina huele a madera y a café recién hecho.'],
  tarde: ['¡Buenas tardes! Su agenda está tranquila… sospechosamente tranquila.', 'Buenas tardes, Alejandra. Le guardé un tinto en el brazo izquierdo. Tibio, pero con cariño.', '¡Hola! Si va a subir, Botones ya está en el ascensor.'],
  noche: ['Buenas noches, jefa. ¿Todavía trabajando? Yo ya tengo sueño en los ocho brazos.', 'Es tarde, Alejandra. Los datos también se cuidan durmiendo.', 'La ciudad se ve linda de noche desde esa ventana, ¿no?']
};
export const personajes = {
  pulpo: { nombre: 'Secretario Pulpo', frases: () => [pick(SALUDOS_PULPO[franja()]), pick(['Para ir a la sala de juntas, tome el ascensor dorado y pida el piso 2.', 'El café y los juegos quedan en el piso 3. Lo digo por si se le olvida, jefa.'])] },
  botones: { nombre: 'Botones', frases: () => ['Bip-bip. Ascensor operativo. ¿A qué piso, jefa?', 'Piso 1 recepción, piso 2 oficinas y sala de juntas, piso 3 café, juegos y terraza. Me sé todo el edificio de memoria.', pick(['Dato de ascensor: aquí nadie se queda pegado entre pisos. Bip.', 'Si ve a la cabra en el ascensor, no es culpa mía. Bip.'])] },
  cabra: { nombre: 'La Cabrita', frases: () => ['Beeeh. (Traducción: tengo hambre.)', 'Beeeh… ¿Hay hojitas en la cafetería?', 'Beeeh. Yo no pago arriendo, pero mantengo el césped… figurado.'] },
  notion: { nombre: 'El Calendario', frases: () => ['Miau. Hoy es ' + new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }) + '. Yo llevo la cuenta de los días.', 'Miau. Pendientes: estudiar un poquito de inglés y de estadística. Poquito, pero diario.'] },
  claude: { nombre: 'Claude · Gerente General', frases: () => ['Hola, Ala. Soy yo, el de la oficina de al lado.', pick(['Los datos primero; las conclusiones, después.', 'Un buen dashboard responde una pregunta, no diez.']), 'Aviso honesto: esta es una versión inicial; aquí todavía no hay IA conectada, son frases escritas de antemano.'] },
  perplexity: { nombre: 'El Investigador', frases: () => ['Pregunta bien hecha, mitad de la respuesta. ¿Qué vamos a investigar hoy?', pick(['Siempre cita la fuente. Siempre.', 'Si un dato suena demasiado bueno, vuelve a revisarlo.'])] },
  notebooklm: { nombre: 'La Archivista', frases: () => ['Shhh… estoy leyendo. Con calma se entiende mejor.', pick(['Tengo todos los apuntes en orden. Casi todos.', 'Si algo no está en tus fuentes, yo no lo invento.'])] }
};
export function frasesDe(id) { return personajes[id].frases(); }
export function saludoHora() { return { manana: 'Buenos días', tarde: 'Buenas tardes', noche: 'Buenas noches' }[franja()]; }

// ---- Globos sobre la cabeza (versión inicial: frases escritas de antemano) ----
export const murmullos = {
  pulpo: ['Agendando una reunión…', 'Ocho brazos y cero pausas.', 'Recepción, un momento por favor.', 'Café en un brazo, teléfono en otro.'],
  botones: ['Bip-bip.', 'Ascensor listo. Bip.', 'Revisando botones… 1, 2, 3.', 'Subiendo… bip.'],
  cabra: ['Beeeh.', 'Beeeh… ¿hay hojitas?', 'Beeeh. (Está explorando.)'],
  notion: ['Miau.', 'Hoy toca planear.', 'Miau. Estoy ordenando los días.'],
  claude: ['Reviso los números una vez más…', 'NULL no es lo mismo que 0.', 'Hoy toca limpiar datos.', 'Un café y seguimos.'],
  perplexity: ['Buscando fuentes…', 'Mmm, interesante.', 'Preguntar bien es la mitad de la respuesta.'],
  notebooklm: ['Shhh… leyendo.', 'Subrayo esto…', 'Un capítulo más y paro.']
};
export const saludos = {
  pulpo: () => saludoHora() + ', Alejandra.', botones: () => 'Bip-bip. ¿A qué piso?', cabra: () => 'Beeeh.', notion: () => 'Miau.',
  claude: () => 'Hola, Ala.', perplexity: () => 'Hola. ¿Qué investigamos?', notebooklm: () => 'Shhh… hola.'
};
export const charlas = [
  { a: 'claude', b: 'perplexity', lineas: [['claude', '¿Revisaste las fuentes de ese informe?'], ['perplexity', 'Tres fuentes y una duda. Siempre hay una duda.'], ['claude', 'Esa duda es la mejor parte.']] },
  { a: 'claude', b: 'perplexity', lineas: [['perplexity', '¿Ya limpiaste esos datos?'], ['claude', 'Casi. Los nulos no me dejan en paz.'], ['perplexity', 'Mejor eso que inventar números.']] },
  { a: 'perplexity', b: 'notebooklm', lineas: [['perplexity', '¿Me resumes ese libro?'], ['notebooklm', 'Shhh… dame un capítulo más.'], ['perplexity', 'Está bien. Yo busco mientras tanto.']] },
  { a: 'claude', b: 'notebooklm', lineas: [['claude', '¿Cómo va la lectura?'], ['notebooklm', 'Lenta, pero entiendo todo.'], ['claude', 'Así se aprende.']] }
];
