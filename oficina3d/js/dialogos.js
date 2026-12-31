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
  botones: { nombre: 'Botones', frases: () => ['Bip-bip. Ascensor operativo. ¿A qué piso, jefa?', 'Piso 1 recepción, piso 2 oficinas, piso 3 café. Yo me sé todo el edificio de memoria.', 'Aviso: los pisos 2 y 3 todavía están en construcción. Bip.'] },
  cabra: { nombre: 'La Cabrita', frases: () => ['Beeeh. (Traducción: tengo hambre.)', 'Beeeh… ¿Hay hojitas en la cafetería?', 'Beeeh. Yo no pago arriendo, pero mantengo el césped… figurado.'] },
  notion: { nombre: 'El Calendario', frases: () => ['Miau. Hoy es ' + new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }) + '. Yo llevo la cuenta de los días.', 'Miau. Pendientes: estudiar un poquito de inglés y de estadística. Poquito, pero diario.'] },
  claude: { nombre: 'Claude · Gerente General', frases: () => ['Hola, Ala. Soy yo, el de la oficina de al lado. Esta es una versión inicial; aquí todavía no hay IA conectada.'] },
  perplexity: { nombre: 'El Investigador', frases: () => ['Pregunta bien hecha, mitad de la respuesta. ¿Qué vamos a investigar hoy?'] },
  notebooklm: { nombre: 'La Archivista', frases: () => ['Shhh… estoy leyendo. Con calma se entiende mejor.'] }
};
export function frasesDe(id) { return personajes[id].frases(); }
export function saludoHora() { return { manana: 'Buenos días', tarde: 'Buenas tardes', noche: 'Buenas noches' }[franja()]; }
