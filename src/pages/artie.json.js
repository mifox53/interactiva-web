// Datos que usa Artie para responder (se genera al publicar el sitio: /artie.json).
// Sale todo de los mismos archivos de la página, así Artie se actualiza solo cuando
// se agrega un artista, un patrocinante, una noticia o se cambia la programación.
import { getCollection } from 'astro:content';
import sitio from '../datos/sitio.json';
import patro from '../datos/patrocinantes.json';
import programacion from '../datos/programacion.json';
import semanas from '../datos/artista-semana.json';
import { ordenarArtistas, paginaArtista, instagramUrl, instagramUsuario, lugarNoticia } from '../lib/util.js';

export async function GET() {
  const artistas = ordenarArtistas(await getCollection('artistas')).map((a) => ({
    id: a.id,
    nombre: a.data.nombre,
    genero: a.data.genero ?? '',
    tipo: a.data.tipo ?? '',
    foto: Boolean(a.data.foto),
    pagina: paginaArtista(a),
    instagram: instagramUrl(a.data.instagram),
    usuario: a.data.instagram ? instagramUsuario(a.data.instagram) : '',
  }));

  const noticias = (await getCollection('noticias', (n) => !n.data.borrador))
    .sort((a, b) => b.data.fecha - a.data.fecha)
    .slice(0, 6)
    .map((n) => ({ titulo: n.data.titulo, lugar: lugarNoticia(n.data), pagina: `/noticias/${n.id}/` }));

  const patrocinantes = patro.patrocinantes.filter((p) => p.activo).map((p) => ({
    id: p.id, nombre: p.nombre, categoria: p.categoria ?? '', lema: p.lema ?? '', direccion: p.direccion ?? '',
    enlace: p.enlace, desde: p.desde ?? '', hasta: p.hasta ?? '',
  }));

  const datos = {
    sitio: {
      nombre: sitio.nombre, lema: sitio.lema, ciudad: sitio.ciudad, nosotros: sitio.nosotros[0] ?? '',
      whatsapp: sitio.whatsapp, correo: sitio.correo, radioAlterna: sitio.reproductor.paginaAlterna,
      redes: Object.entries(sitio.redes).filter(([, enlace]) => enlace).map(([red, enlace]) => ({ red, enlace })),
    },
    artistas,
    semanas: semanas.semanas.map((s) => ({ artista: s.artista, desde: s.desde ?? '', hasta: s.hasta ?? '' })),
    patrocinantes,
    programacion,
    noticias,
  };
  return new Response(JSON.stringify(datos), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
