// Cerebro de Artie, el asistente de la página.
// No usa inteligencia artificial: busca palabras clave en la pregunta y responde solo con lo que
// está publicado en el sitio (datos de /artie.json). Lo que no sabe lo manda al WhatsApp de la emisora,
// con la pregunta ya escrita. Para enseñarle algo nuevo: agregar palabras a INTENCIONES o una
// respuesta en RESPUESTAS.

/** Minúsculas, sin acentos ni signos: "¿Dónde está Óscar D'León?" -> "donde esta oscar d leon" */
export const normalizar = (s = '') =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9.@ ]+/g, ' ').replace(/\s+/g, ' ').trim();

// ¿La pregunta tiene alguna de estas claves? Cada clave debe empezar una palabra ("anunci" sirve para
// anunciar/anuncio). Con un espacio al final ("pop ") tiene que ser la palabra completa.
const tiene = (q, claves) => claves.some((c) => ` ${q} `.includes(` ${c}`));
// Palabra completa
const palabra = (q, p) => ` ${q} `.includes(` ${p} `);

// Palabras que no sirven para reconocer a un artista o negocio por sí solas
const COMUNES = new Set(['los', 'las', 'el', 'la', 'de', 'del', 'y', 'con', 'grupo', 'orquesta', 'banda', 'oficial', 'reencuentro', 'calle',
  'luis', 'carlos', 'juan', 'miguel', 'maria', 'jose', 'frank', 'manuel', 'cristian', 'antonio', 'radio', 'cafe', 'salud', 'alimentos']);

const GENEROS = [
  { genero: 'Salsa', claves: ['salsa', 'salsero'] },
  { genero: 'Merengue', claves: ['merengue'] },
  { genero: 'Llanera y criolla', claves: ['llaner', 'criolla', 'joropo', 'musica criolla'] },
  { genero: 'Rock', claves: ['rock ', 'rockero', 'rockera'] },
  { genero: 'Pop y balada', claves: ['pop ', 'balada'] },
  { genero: 'Urbano', claves: ['urbano', 'reggaeton', 'regueton', 'trap '] },
  { genero: 'Tropical', claves: ['tropical', 'vallenato', 'cumbia'] },
  { genero: 'Flamenco', claves: ['flamenco'] },
];

// El orden importa: gana la primera intención que coincida.
const INTENCIONES = [
  { id: 'escuchar', claves: ['escuchar', 'escucho', 'escucharlos', 'oir', 'oigo', 'en vivo', 'envivo', 'sintoniz', 'senal', 'stream', 'transmision', 'no suena', 'no se escucha', 'no carga', 'frecuencia', 'dial ', '89.7', 'online', 'en linea'] },
  { id: 'anunciarse', claves: ['anunci', 'publicidad', 'publicitar', 'patrocinar', 'patrocinio', 'mi negocio', 'mi empresa', 'mi marca', 'mi emprendimiento', 'mi tienda', 'paquete', 'tarifa', 'precio', 'cuanto cuesta', 'cuanto vale', 'cuanto cobran', 'costo', 'cotiz', 'kit '] },
  { id: 'saludo', claves: ['saludo', 'saludar', 'dedicar', 'dedicatoria', 'complacencia', 'pedir una cancion', 'pedir un tema', 'pedir cancion', 'pido una', 'cumpleanos', 'felicitar'] },
  { id: 'soyArtista', claves: ['soy artista', 'soy cantante', 'soy musico', 'mi musica', 'mi cancion', 'mi tema', 'mi sencillo', 'mi banda', 'mi grupo', 'mi disco', 'que suene mi', 'sonar en la radio', 'entrevista'] },
  { id: 'programacion', claves: ['programacion', 'programa', 'horario', 'a que hora', 'que hora', 'parrilla', 'que pasan', 'que ponen', 'cabina', 'retro sonoro', 'rockero bar', 'ladies'] },
  { id: 'noticias', claves: ['noticia', 'que paso', 'que esta pasando', 'clima', 'lluvia', 'vias', 'carretera', 'cortes de luz', 'deporte', 'beisbol', 'futbol', 'actualidad'] },
  { id: 'vitrina', claves: ['vitrina', 'video', 'emprendedor', 'emprendimiento', 'reel'] },
  { id: 'agenda', claves: ['agenda', 'evento', 'concierto', 'toque', 'show ', 'fiesta', 'presentacion'] },
  { id: 'contacto', claves: ['contact', 'whatsapp', 'wasap', 'guasap', 'whats', 'telefono', 'numero', 'llamar', 'correo', 'email', 'mail', 'instagram', 'redes', 'facebook', 'tiktok', 'youtube', 'hablar con', 'escribirles', 'frank', 'locutor'] },
  { id: 'nosotros', claves: ['quienes son', 'quienes somos', 'quien eres', 'que es interactiva', 'que eres', 'nosotros', 'de donde son', 'donde estan', 'ubicacion', 'donde queda'] },
  { id: 'genero', claves: [] }, // se resuelve con GENEROS
  { id: 'artistas', claves: ['artista', 'cantante', 'musico', 'quien suena', 'quienes suenan', 'de la semana'] },
  { id: 'negocios', claves: ['negocio', 'empresa', 'patrocinante', 'comercio', 'tienda', 'donde comprar', 'directorio'] },
];

const CORTESIA = [
  { id: 'hola', re: /^(hola+|holi|buenas|buen dia|buenos dias|buenas tardes|buenas noches|hey|epa|epale|que tal|saludos|hello|hi)( artie)?$/ },
  { id: 'gracias', re: /^(muchas )?(gracias|grax|thanks|ok gracias|listo gracias|chevere gracias|excelente)( artie)?$/ },
  { id: 'chao', re: /^(chao|chau|adios|bye|hasta luego|nos vemos)( artie)?$/ },
];

/** Botones rápidos que se muestran al abrir el chat y cuando Artie no entiende. */
export const MENU = ['Escuchar en vivo', 'Artistas', 'Programación', 'Noticias', 'Anunciarme', 'Mandar un saludo', 'Contacto'];

const hoyISO = () => new Date().toISOString().slice(0, 10);
const vigente = (x, hoy = hoyISO()) => (!x.desde || x.desde <= hoy) && (!x.hasta || x.hasta >= hoy);

export function whatsapp(datos, mensaje) {
  return `https://wa.me/${datos.sitio.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/** Artista de la semana: el del calendario si hay uno vigente; si no, el turno entre los que tienen foto. */
export function artistaSemana(datos, hoy = new Date()) {
  const dia = hoy.toISOString().slice(0, 10);
  const s = datos.semanas.find((x) => x.artista && vigente(x, dia));
  const fijado = s && datos.artistas.find((a) => a.id === s.artista);
  if (fijado) return fijado;
  const lista = datos.artistas.filter((a) => a.foto);
  if (!lista.length) return null;
  const semana = Math.floor((hoy - Date.UTC(2026, 0, 5)) / (7 * 864e5));
  return lista[((semana % lista.length) + lista.length) % lista.length];
}

const fichaArtista = (a) => ({
  titulo: a.nombre,
  sub: [a.genero, a.tipo ? `Artista ${a.tipo}` : ''].filter(Boolean).join(' · '),
  href: a.pagina,
  extra: a.instagram ? { texto: a.usuario || 'Instagram', href: a.instagram } : null,
});
const fichaNegocio = (p) => ({
  titulo: p.nombre,
  sub: [p.categoria, p.lema, p.direccion].filter(Boolean).join(' · '),
  href: p.enlace,
  externo: true,
});

/** Busca por nombre: devuelve los que mejor coinciden (nombre completo > palabras sueltas). */
function buscarPorNombre(q, lista) {
  let mejor = 0;
  const puntos = lista.map((x) => {
    const nombre = normalizar(x.nombre);
    let p = palabra(q, nombre) ? 10 : 0;
    for (const t of new Set(nombre.split(' '))) {
      if (COMUNES.has(t) || (t.length < 4 && nombre !== t)) continue;
      if (palabra(q, t)) p += 1;
    }
    mejor = Math.max(mejor, p);
    return p;
  });
  return mejor ? lista.filter((_, i) => puntos[i] === mejor) : [];
}

const RESPUESTAS = {
  escuchar: (d) => ({
    texto: `¡Dale play! 🎶 ${d.sitio.nombre} suena aquí mismo, en la barra de abajo.`,
    enlaces: [{ texto: '▶ Escuchar en vivo', accion: 'play' }, { texto: '¿No suena? Ábrela aquí', href: d.sitio.radioAlterna, externo: true }],
  }),
  anunciarse: (d) => ({
    texto: '¡Buenísimo! 🙌 Tu marca puede salir en la página y sonar en la radio. Aquí ves los paquetes y cómo funciona:',
    enlaces: [
      { texto: 'Ver paquetes para anunciantes', href: '/anunciantes/' },
      { texto: 'Cómo anunciarte', href: '/anunciate/' },
      { texto: 'Escribir por WhatsApp', href: whatsapp(d, `Hola, quiero anunciarme en ${d.sitio.nombre}`), externo: true },
    ],
  }),
  saludo: (d) => ({
    texto: 'Los saludos y las canciones se piden por WhatsApp, y salen al aire 🎙️',
    enlaces: [{ texto: 'Mandar saludo o pedir canción', href: whatsapp(d, `Hola, quiero mandar un saludo o pedir una canción en ${d.sitio.nombre}`), externo: true }],
  }),
  soyArtista: (d) => ({
    texto: `¡Esta es ${d.sitio.lema.toLowerCase()}! 🎤 Escríbele a la emisora para que suene tu música o para coordinar una entrevista.`,
    enlaces: [{ texto: 'Escribir por WhatsApp', href: whatsapp(d, `Hola, soy artista y quiero que mi música suene en ${d.sitio.nombre}`), externo: true }],
  }),
  programacion: (d) => ({
    texto: `Esto es lo que suena en ${d.sitio.nombre}:`,
    tarjetas: d.programacion.map((p) => ({ titulo: p.programa, sub: `${p.dias} · ${p.hora}`, href: '/#programacion' })),
  }),
  noticias: (d) => (d.noticias.length
    ? { texto: 'Lo último de Mérida y las regiones 📰', tarjetas: d.noticias.slice(0, 4).map((n) => ({ titulo: n.titulo, sub: n.lugar, href: n.pagina })), enlaces: [{ texto: 'Ver todas las noticias', href: '/noticias/' }] }
    : { texto: 'Las noticias de Mérida y las regiones se publican cada semana.', enlaces: [{ texto: 'Ir a noticias', href: '/noticias/' }] }),
  vitrina: (d) => ({
    texto: 'En la Vitrina presentamos emprendedores y negocios en video 🎬',
    enlaces: [{ texto: 'Ver la Vitrina', href: '/vitrina/' }, { texto: 'Quiero salir en la Vitrina', href: whatsapp(d, `Hola, quiero salir en la Vitrina de ${d.sitio.nombre}`), externo: true }],
  }),
  agenda: (d) => ({
    texto: 'Los eventos y saludos publicados están en la agenda 📅 ¿Tienes un evento? Mándalo y lo publicamos.',
    enlaces: [{ texto: 'Ver la agenda', href: '/#agenda' }, { texto: 'Publicar un evento', href: whatsapp(d, `Hola, quiero publicar un evento en la agenda de ${d.sitio.nombre}`), externo: true }],
  }),
  contacto: (d) => ({
    texto: 'Aquí estamos 👇',
    enlaces: [
      { texto: 'WhatsApp', href: whatsapp(d, 'Hola, vengo de la página'), externo: true },
      ...d.sitio.redes.map((r) => ({ texto: r.red[0].toUpperCase() + r.red.slice(1), href: r.enlace, externo: true })),
      { texto: 'Correo', href: `mailto:${d.sitio.correo}` },
    ],
  }),
  nosotros: (d) => ({
    texto: `${d.sitio.nombre}: ${d.sitio.lema.toLowerCase()}, desde ${d.sitio.ciudad}. ${d.sitio.nosotros}`,
    enlaces: [{ texto: 'Conoce a los artistas', href: '/artistas/' }],
  }),
  artistas: (d) => {
    const s = artistaSemana(d);
    return {
      texto: `Tenemos ${d.artistas.length} artistas en la página 🎤${s ? ` Esta semana el destacado es ${s.nombre}:` : ''}`,
      tarjetas: s ? [fichaArtista(s)] : [],
      enlaces: [{ texto: 'Ver todos los artistas', href: '/artistas/' }],
    };
  },
  negocios: (d) => {
    const lista = d.patrocinantes.filter((p) => vigente(p));
    return {
      texto: lista.length ? 'Estas son las empresas que nos acompañan:' : 'Muy pronto verás aquí a las empresas que nos acompañan.',
      tarjetas: lista.map(fichaNegocio),
      enlaces: [{ texto: 'Ver directorio', href: '/#empresas' }, { texto: 'Pon tu negocio aquí', href: '/anunciate/' }],
    };
  },
  hola: () => ({ texto: '¡Hola! 👋 ¿En qué te ayudo? Pregúntame por un artista, la programación o cómo anunciarte.', chips: MENU }),
  gracias: () => ({ texto: '¡A la orden! 🎧 Aquí estoy si necesitas algo más.' }),
  chao: () => ({ texto: '¡Chao! Sigue sintonizando 🎶' }),
};

/**
 * Responde una pregunta. Devuelve { tipo, texto, tarjetas?, enlaces?, chips? }.
 * tarjetas: [{ titulo, sub, href, externo?, extra? }] · enlaces: [{ texto, href?, externo?, accion? }]
 */
export function responder(pregunta, datos) {
  const q = normalizar(pregunta);
  const r = (tipo, cuerpo) => ({ tipo, ...cuerpo });
  if (!q) return r('hola', RESPUESTAS.hola(datos));

  for (const c of CORTESIA) if (c.re.test(q)) return r(c.id, RESPUESTAS[c.id](datos));

  // 1) Un artista por su nombre. Si además pide un saludo o pregunta por un evento,
  //    responde eso y agrega la ficha del artista (en su página están sus eventos).
  const artistas = buscarPorNombre(q, datos.artistas);
  const accion = INTENCIONES.find((it) => ['saludo', 'agenda'].includes(it.id) && tiene(q, it.claves));
  if (artistas.length && accion) {
    const base = RESPUESTAS[accion.id](datos);
    return r(accion.id, { ...base, tarjetas: artistas.slice(0, 3).map(fichaArtista) });
  }
  if (artistas.length) {
    const uno = artistas.length === 1;
    return r('artista', {
      texto: uno ? `¡Claro! ${artistas[0].nombre} suena en ${datos.sitio.nombre} 🎶 Aquí tienes su página:` : 'Encontré estos artistas:',
      tarjetas: artistas.slice(0, 5).map(fichaArtista),
    });
  }
  // 2) Un patrocinante por su nombre
  const negocios = buscarPorNombre(q, datos.patrocinantes.filter((p) => vigente(p)));
  if (negocios.length) return r('negocio', { texto: 'Te presento 👇', tarjetas: negocios.map(fichaNegocio) });

  // 3) Intenciones, en orden
  for (const it of INTENCIONES) {
    if (it.id === 'genero') {
      const g = GENEROS.find((x) => tiene(q, x.claves));
      if (!g) continue;
      const lista = datos.artistas.filter((a) => a.genero === g.genero);
      if (!lista.length) continue;
      return r('genero', {
        texto: `Artistas de ${g.genero.toLowerCase()} que suenan en la 89.7 🎶`,
        tarjetas: lista.slice(0, 6).map(fichaArtista),
        enlaces: [{ texto: `Ver ${lista.length > 6 ? `los ${lista.length} de ${g.genero.toLowerCase()}` : 'en la galería'}`, href: `/artistas/?genero=${encodeURIComponent(g.genero)}` }],
      });
    }
    if (tiene(q, it.claves)) return r(it.id, RESPUESTAS[it.id](datos));
  }

  // 4) Un negocio por su categoría ("café", "supermercado")
  const porCategoria = datos.patrocinantes.filter((p) => vigente(p) && normalizar(p.categoria).split(' ').some((t) => t.length > 3 && palabra(q, t)));
  if (porCategoria.length) return r('negocio', { texto: 'Esto te puede servir 👇', tarjetas: porCategoria.map(fichaNegocio) });

  // 5) No sabe: lo manda al WhatsApp con la pregunta escrita
  return r('sin-respuesta', {
    texto: 'Uy, eso no lo tengo a la mano 🙈 Pero en la emisora te responden por WhatsApp:',
    enlaces: [{ texto: 'Preguntar por WhatsApp', href: whatsapp(datos, `Hola, vengo de la página de ${datos.sitio.nombre}. Tengo una pregunta: ${pregunta.trim().slice(0, 300)}`), externo: true }],
    chips: MENU,
  });
}
