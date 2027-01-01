// Nombre de la canción que suena en la radio. Llega del servidor (Icecast) tal como lo manda
// el programa de la emisora, casi siempre "Artista - Título" o el nombre del archivo.

const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// "Ã±" -> "ñ": pasa cuando el servidor lee como Latin-1 un texto que venía en UTF-8
function arreglarLetras(t) {
  if (!/[ÃÂ][\u0080-\u00bf]/.test(t)) return t;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(t, (c) => {
      if (c.charCodeAt(0) > 255) throw new Error();
      return c.charCodeAt(0);
    }));
  } catch (e) { return t; }
}

// Devuelve { texto, artista, titulo } o null si no hay canción que mostrar (publicidad, cuñas, vacío).
// `ocultar`: palabras que, si aparecen, significan que no es una canción (sitio.json -> reproductor.ocultar).
export function leerCancion(crudo, ocultar = []) {
  const sinSobras = arreglarLetras(String(crudo ?? ''))
    .replace(/^.*[\\/](?=[^\\/]+\.(mp3|wav|flac|m4a|ogg|wma|aac)$)/i, '') // ruta del archivo
    .replace(/\.(mp3|wav|flac|m4a|ogg|wma|aac)$/i, '')
    .replace(/_+/g, ' ')
    .replace(/^\s*\d{1,3}\s*[-.)]+\s*/, '') // número de pista
    .replace(/[\s-]*\bAUD-\d{6,8}-WA\d+\b/gi, '') // audio guardado de WhatsApp
    // "(Video Oficial)", "[Official Audio]", "(320 kbps)": sobras de la descarga
    .replace(/\s*[([](?=[^)\]]*(?:\boficial\b|\bofficial\b|\bkbps\b|\blyrics?\b|\bletra\b|\bvideo ?clip\b))[^)\]]*[)\]]/gi, '')
    .replace(/\?{2,}/g, ' ');
  // "sandro-silva-innocente": todo pegado con guiones, sin espacios
  const texto = (/^[^\s-]+(-[^\s-]+){2,}$/.test(sinSobras.trim()) ? sinSobras.replace(/-/g, ' ') : sinSobras)
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—]+|[\s\-–—]+$/g, '');
  if (!/\p{L}/u.test(texto) || /^(unknown|untitled|sin t[ií]tulo|live broadcast)$/i.test(texto)) return null;
  const palabras = ` ${sinTildes(texto).replace(/[^a-z0-9]+/g, ' ')} `;
  if (ocultar.some((o) => palabras.includes(` ${sinTildes(o).replace(/[^a-z0-9]+/g, ' ').trim()} `))) return null;
  const corte = texto.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  return corte ? { texto, artista: corte[1], titulo: corte[2] } : { texto, artista: '', titulo: texto };
}

// Para comparar nombres: sin tildes, signos ni palabras como "Los" u "Orquesta".
export const claveArtista = (nombre) => sinTildes(nombre)
  .replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  .split(' ').filter((p, i, t) => t.length === 1 || !['el', 'la', 'los', 'las', 'orquesta', 'grupo', 'banda'].includes(p))
  .join('');

// Un nombre puede traer a varios: "Guaco feat. Oscar D'León", "Jessi Uribe & El Carteluo".
// Se compara el nombre exacto de cada uno, para no confundir a "Luis Miguel" con "Luis Miguel Silva".
export const clavesArtista = (nombre) => [...new Set([nombre, ...nombre.split(/\s*(?:&|,|;|\/|\+|\bfeat\b\.?|\bft\b\.?|\bcon\b|\by\b|\bx\b)\s*/i)]
  .map(claveArtista).filter((c) => c.length > 2))];
