# iNteractiva 89.7 FM — sitio web

Sitio de la emisora, hecho con [Astro](https://astro.build). El diseño está separado del contenido:
para cambiar algo casi siempre se toca **un solo archivo pequeño**.

## Dónde se cambia cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Nombre, lema, slogan, logo, WhatsApp, correo, redes, reproductor | `src/datos/sitio.json` |
| El archivo del logo | `public/img/logo.webp` (o cambiar la ruta en `sitio.json`) |
| Patrocinantes: agregar, quitar, rotar, fechas, espacio que ocupan | `src/datos/patrocinantes.json` |
| Artie, la mascota que da la bienvenida (foto, saludo, apagarla) | `src/datos/sitio.json` → `mascota` (foto en `public/img/artie.webp`) |
| Lo que Artie entiende y responde en el chat | `src/lib/artie.js` |
| Íconos de redes "Totalmente conectados" alrededor de los artistas de la portada | `src/componentes/Conectados.astro` |
| Programación | `src/datos/programacion.json` |
| Noticias | un archivo `.md` por noticia en `src/contenido/noticias/` |
| Alianza iNformativa de NotiNteractiva (podcasts aliados, debajo de las noticias) | `src/datos/alianza.json` |
| Artistas | un archivo `.md` por artista en `src/contenido/artistas/` (ver sección Artistas) |
| Artista de la semana | `src/datos/artista-semana.json` |
| Eventos y saludos | un archivo `.md` por evento en `src/contenido/eventos/` |
| Vitrina (videos de emprendedores) | se llena sola desde Instagram; ver sección Vitrina |
| Texto de "Nosotros" | `src/datos/sitio.json` → `nosotros` |
| Marca de agua de la portada (dibujo de fondo, letrero con logo, título, nombre y frase, foto opcional, fechas) | `src/datos/marca-agua.json` |
| Planes y formulario de anunciantes | `src/pages/anunciate.astro` |
| Kit para anunciantes: cifras, paquetes y precios (página `/anunciantes/`) | `src/datos/kit.json` |
| Analítica (visitas y clics) | `src/datos/sitio.json` → `analitica.goatcounter` |
| Colores y estilos | `src/estilos/global.css` |

Los archivos `_plantilla.md` son modelos para copiar; no se publican.

## Reglas del contenido

- El nombre se escribe siempre **iNteractiva 89.7 FM**.
- Noticias («Venezuela ahora»): Mérida primero y lo mejor de las regiones. Temas: agricultura, café,
  cultura, música, turismo, eventos, deportes, ciudad y clima y vías. **Nada de política ni de
  religión.** Resumen con palabras propias y enlace a la fuente. Fotos propias o con permiso.
  Titulares automáticos de las regiones: `vps/noticias-feed/README.md` (bloquear uno:
  `src/datos/titulares.json`). Destacadas semanales, fuentes y criterios: `docs/noticias.md`.
- Una noticia o evento con `borrador: true` no aparece en el sitio. Se publica al cambiarlo a `false`.
- Lo pagado lleva `patrocinado: true` y sale con la etiqueta "Patrocinado".

## Artistas

Cada artista es un archivo `.md` en `src/contenido/artistas/` (modelo: `_plantilla.md`). Campos:
`nombre`, `tipo` (local/internacional), `genero`, `foto`, `saludo` (enlace a su video de saludo),
`instagram` (usuario sin @), `seguidores` (número), `orden` (solo para forzar a alguien arriba) y
`destacado`. El texto debajo del `---` es una biografía corta opcional.

- **Orden**: por `orden` si se fijó; luego los que tienen foto; luego de más a menos `seguidores`;
  luego por nombre. Hoy tienen `orden` fijo los 11 primeros, en este orden: Liz, Reynaldo Armas,
  Jessi Uribe & El Carteluo, Oscar D'León, Grupo Niche, Guaco, Rummy Olivo, Magic Juan, Miguel Moly,
  Scarlett Linares y Los Melódicos. Para mover a alguien arriba, dale un `orden` menor; para sacarlo
  de la lista fija, bórrale la línea `orden`. Los artistas sin foto quedan siempre de últimos.
- **Portada (arriba)**: 4 artistas con foto, al azar, cambian cada 10 minutos (`MINUTOS` en `src/pages/index.astro`).
- **Artista de la semana**: bloque grande en la sección Artistas de la portada. Se fija en
  `src/datos/artista-semana.json` (artista, desde, hasta, motivo). Si no hay ninguno vigente, rota solo
  cada semana por turnos entre los artistas con foto.
- **Sección Artistas de la portada**: muestra como máximo 8 (`EN_PORTADA`), primero los que tienen foto.
- **Galería completa** `/artistas/`: todos, con filtros por tipo y género. Géneros usados:
  Salsa, Merengue, Llanera y criolla, Rock, Pop y balada, Urbano, Tropical, Flamenco.
- **Página por artista** `/artistas/<archivo>/`: foto, saludo, Instagram, seguidores, biografía y sus
  eventos de la agenda (los eventos se enlazan por el campo `artista` con el mismo nombre). Ese enlace
  es el que cada artista puede compartir en sus redes.

Las fotos van en `public/img/artistas/`, verticales y de menos de 200 KB. Un artista sin foto aparece en
la galería con un fondo de color, pero no entra en la portada hasta tener foto.

## Vitrina

Videos de emprendedores y empresas que la emisora publica en Instagram. **No se edita en la web**:
el VPS lee el Instagram cada 30 minutos y deja la lista en `sitio.json` → `vitrina.feed`
(`https://interactiva.duckdns.org/feed/vitrina.json`). La portada muestra `vitrina.enPortada`
videos y `/vitrina/` muestra todos. Si la lista no está disponible, sale "Muy pronto".
Instalación, token y filtro por hashtag: `vps/instagram-feed/README.md`.

## Patrocinantes

Cada patrocinante tiene:

- `espacios`: dónde aparece (`menu`, `vip`, `premium`, `franja`, `directorio`, `cintillo`,
  `animado`). `menu` es la
  tira de mini logos debajo del menú, en todas las páginas; su título y la casilla "Tu logo aquí" están
  en `espacios.menu`. `cintillo` es la franja que pasa en la portada y
  `animado`, el logo que entra por arriba y sale por abajo (ver abajo).
- `color` (opcional): color del brillo y del lema en el logo animado, por ejemplo `#fdc93b`.
- `desde` / `hasta` (formato `2026-12-31`): entra y sale solo en esas fechas. Vacío = sin límite.
- `lema`, `direccion`, `video` (opcionales): se muestran en la ficha del directorio.
- `activo`: `false` lo saca sin borrarlo.

Si un espacio `vip` o `premium` tiene varios patrocinantes, rotan cada `rotacionSegundos`.
Si no tiene ninguno vigente, muestra "Espacio disponible".

Cuántas personas hicieron clic en cada patrocinante se ve en la analítica (ver abajo), como
`clic-patrocinante-<id>`. Sirve para mandarle a cada anunciante su informe del mes.

## Cintillo (franja tipo noticiero)

Franja de la portada que pasa de derecha a izquierda, debajo de los logos. Mezcla:

- **Titulares automáticos** del VPS, los mismos de «Venezuela ahora»: Mérida primero y solo los de las
  últimas `maxHoras`. Al tocar uno se abre la nota en el medio.
- **Anunciantes** que tengan `cintillo` en `espacios`: logo, nombre y `lema` (o la categoría si no hay
  lema), con la marca «Publicidad». Cada visita empieza por uno distinto, y los clics cuentan en
  `clic-patrocinante-<id>`.
- **Avisos** propios de la emisora, en `avisos`, con fechas opcionales.

Se cambia en `src/datos/cintillo.json`: `etiqueta` (el letrero), `velocidad`, cantidades, `avisos` y
`activo: false` para quitarlo. Si los titulares no cargan, pasan solo anunciantes y avisos. Se detiene
con el mouse encima o con el botón de pausa. A quien tiene apagadas las animaciones en su equipo (en
Windows, «Efectos de animación») le avanza por pasos, sin deslizarse, y con el botón ▶ lo pone a andar.

## Logo animado

Al abrir la portada, el logo de un patrocinante entra por arriba, se queda bailando unos segundos con su
`lema` y sale por abajo. **Sale una vez al día a cada persona**: queda anotado en su navegador
(`logo-animado`), así que el mismo día volvería a salirle solo en otro equipo o navegador, en modo
incógnito o si borra los datos del sitio. Para probarlo, abrir la portada en una ventana de incógnito.

**Espera a que se cierre el saludo de Artie.** Si la persona no lo cierra, sale igual, en un sitio donde el
saludo no lo tape. Salen los que tengan `animado` en `espacios`; si hay varios, se turnan: uno cada día.
El lugar, la entrada y el baile son al azar. Los tiempos están en `espacios.animado`: `primeroSegundos`
(lo mínimo que espera para salir), `esperaArtieSegundos` (cuánto más espera a Artie) y `duraSegundos`.

Pasa por detrás del menú, la radio y Artie, y esquiva los botones de la portada. Con el mouse encima se
detiene, al tocarlo abre el enlace y con la × se quita hasta el otro día. A quien tiene apagadas las
animaciones en su equipo le aparece quieto, salvo que haya puesto a andar el cintillo con ▶.

## Artie (mascota y asistente)

- **Saludo**: una vez al día a cada visitante, con los botones **Escuchar en vivo** (usa el mismo
  reproductor de la barra) y **Pregúntame**. Al cerrarlo queda pequeñito en la esquina.
- **Chat**: al tocar a Artie se abre un chat con botones rápidos (Escuchar, Artistas, Programación,
  Noticias, Anunciarme, Saludo, Contacto) y una caja para escribir.
  - **No usa inteligencia artificial ni cuesta nada**: busca palabras clave y responde solo con lo
    que está publicado en la página, así que no puede inventar artistas, precios ni horarios.
  - Sus datos salen solos de los mismos archivos del sitio, en `/artie.json`
    (`src/pages/artie.json.js`): artistas, artista de la semana, patrocinantes, programación,
    noticias, redes y WhatsApp. Se actualiza cada vez que se publica el sitio.
  - Lo que no sabe lo manda al WhatsApp de la emisora con la pregunta ya escrita.
  - Para enseñarle palabras o respuestas nuevas: `src/lib/artie.js` (`INTENCIONES` y `RESPUESTAS`).
  - En la analítica aparece como `artie-<tipo>` (por ejemplo `artie-anunciarse`); `artie-sin-respuesta`
    cuenta las veces que no supo. Nunca se guarda lo que escribe la persona.
- Se configura en `sitio.json` → `mascota` (`saludo`, `texto`, `segundos` antes de aparecer) y se
  quita con `activo: false`. La foto es un recorte cuadrado de la imagen original, en webp.
- `/artistas/?genero=Salsa` abre la galería ya filtrada (Artie usa esos enlaces).

## Redes ("Totalmente conectados")

- Las redes de la emisora salen en el pie, con su ícono, desde `sitio.json` → `redes`. Las que
  estén vacías no aparecen.
- La barra del reproductor dice «Suena ahora» con la canción cuando la emisora la manda junto con el
  audio (BUTT la lee del archivo de texto del programa de música). Si el artista está en la página,
  sale su foto y el nombre abre su ficha. Las palabras de `reproductor.ocultar` en `sitio.json`
  (publicidad, cuña, jingle…) evitan que se muestren los anuncios. Si un artista viene con otro nombre
  en las canciones, se agrega en `alias` en su ficha: `alias: [Alquimia]`.
- En la portada, alrededor de los artistas, hay íconos de redes unidos con líneas que se encienden
  al cargar la página y al pasar el mouse por los artistas. Cada ícono abre su red, con los mismos
  enlaces de `sitio.json`. Si una red está vacía (hoy Facebook), su ícono lleva al Instagram;
  al llenarla, el ícono pasa a la red correcta y la red aparece también en el pie. Los íconos vienen de Simple Icons (licencia CC0), en
  `src/lib/iconos.js`.

## Kit para anunciantes

La página `/anunciantes/` es la que Frank comparte con los negocios: cifras de alcance, artistas,
dónde aparece la marca y paquetes (VIP, Premium, Emprendedor, Evento), con botón de WhatsApp por
paquete y botón **Guardar en PDF** (sale en 2 páginas A4, en fondo blanco).

Todo se cambia en `src/datos/kit.json`:

- `cifras`: cada una con `valor`, `texto`, `fuente` y `fecha`. Si `valor` está vacío, no se muestra.
  Al actualizar una cifra, cambiar también su `fecha`. Las visitas salen de la analítica y los
  oyentes de `https://interactiva.duckdns.org/feed/oyentes.json` (ver `vps/oyentes/README.md`).
- `paquetes`: qué incluye cada uno, duración y `precio`. Sin precio dice "Consultar".
- Los artistas que salen son los 8 primeros con foto, en el mismo orden de la portada.

## Analítica

Con [GoatCounter](https://www.goatcounter.com) (gratis, sin cookies, no hace falta aviso de cookies).
Se activa poniendo el código de la cuenta en `sitio.json` → `analitica.goatcounter`
(si la cuenta es `interactiva.goatcounter.com`, el código es `interactiva`). Cuenta:

- Visitas a cada página.
- `clic-patrocinante-<id>`: clics en el logo o la ficha de cada patrocinante.
- `clic-whatsapp`: clics en botones de WhatsApp (incluye el formulario de Anúnciate).
- `escuchar-en-vivo`: personas que empezaron a escuchar la radio desde la página (una vez por visita).

Mientras el código esté vacío no se carga nada. La radio por internet tiene su propio conteo de
oyentes en el VPS: `vps/oyentes/README.md`.

## Publicación (Render, sitio estático)

- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

## Trabajar en local

```
npm install
npm run dev
```

`respaldo/index-anterior.html` es la página anterior, guardada como referencia.
