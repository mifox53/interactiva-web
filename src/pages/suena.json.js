// Artistas de la página para reconocer al que está sonando en la radio (lo usa Reproductor.astro).
// Se genera al publicar el sitio: /suena.json
import { getCollection } from 'astro:content';
import { ordenarArtistas, paginaArtista } from '../lib/util.js';
import { claveArtista } from '../lib/cancion.js';

export async function GET() {
  const artistas = ordenarArtistas(await getCollection('artistas')).map((a) => ({
    nombre: a.data.nombre,
    // Un dúo ("Jessi Uribe & El Carteluo") se reconoce también por cada uno
    claves: [...new Set([a.data.nombre, ...a.data.nombre.split('&'), ...a.data.alias].map(claveArtista))],
    foto: a.data.foto ?? '',
    pagina: paginaArtista(a),
  }));
  return new Response(JSON.stringify(artistas), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
