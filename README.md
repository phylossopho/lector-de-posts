# Lector de posts de Facebook (solo lectura)

Aplicación web de escritorio para **leer** publicaciones públicas de Facebook sin token de API y sin publicar nada. Usa una **lista blanca de autores** editable en JSON o desde la propia app, embeds oficiales de Facebook, vídeo e imágenes a pantalla completa, tema claro/oscuro y una **memoria de lectura** portable que muestra primero las novedades sin leer.

![Vista principal](preview-01-sidebar-expandida.png)

## Stack

- **React 19 + TypeScript + Vite**.
- **CSS Modules** y variables CSS para el tema claro/oscuro.
- **Inter** empaquetada localmente con `@fontsource/inter` (sin CDN).
- Sin backend, sin SDK de Facebook y sin token.

## Puesta en marcha

Requisitos: **Node.js 20.19+ o 22.12+** (probado con Node 26) y npm.

```bash
git clone https://github.com/phylossopho/lector-de-posts.git
cd lector-de-posts
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # comprueba tipos y genera dist/
npm run preview    # sirve la compilación de producción
npm run typecheck  # solo TypeScript
```

Los scripts invocan Node directamente (`node node_modules/...`) para funcionar también en carpetas montadas o unidades de red donde los binarios de `node_modules` no conservan el permiso de ejecución.

### Arranque rápido

También hay lanzadores que comprueban Node, instalan las dependencias si faltan, arrancan el servidor y abren el navegador:

| Sistema | Archivo | Uso |
| --- | --- | --- |
| Windows | `iniciar.bat` | Doble clic. |
| Linux (escritorio) | `iniciar.desktop` | Doble clic. Si el gestor de archivos pide permiso, elige «Permitir ejecutar» / «Marcar como de confianza». |
| Linux (terminal) | `iniciar.sh` | `bash iniciar.sh`. Funciona aunque el archivo no tenga permiso de ejecución. |

Los tres lanzadores viven **dentro de la carpeta del proyecto** y calculan su propia ruta, así que la carpeta se puede mover o copiar a otro equipo sin editar nada. En todos los casos la app queda disponible en `http://127.0.0.1:5173`; para detenerla, pulsa `Ctrl+C` en la ventana de la terminal.

`iniciar.desktop` usa `%k`, que el escritorio sustituye por la ruta del propio lanzador, y llama a `iniciar.sh` con `bash`. Por eso no depende de una ruta fija ni del permiso de ejecución del script.

#### Si Linux abre `iniciar.sh` como un archivo de texto

En Linux, un archivo solo se puede ejecutar con doble clic si tiene el bit de ejecución (`chmod +x`). Ese bit **no existe en FAT/exFAT y no se conserva en NTFS**, así que en una carpeta montada desde Windows ocurre esto:

- El gestor de archivos abre el `.sh` en el editor de texto.
- `chmod +x iniciar.sh` no falla, pero el archivo sigue en `644` (`-rw-r--r--`).

Soluciones, de menos a más invasiva:

1. Usa **`iniciar.desktop`** (doble clic) o ejecuta `bash iniciar.sh` en una terminal. Ninguno necesita el bit de ejecución.
2. Si la carpeta está en una partición **NTFS** y quieres el doble clic, monta la partición con la opción `permissions`, que activa los permisos POSIX reales por archivo:

   ```fstab
   UUID=XXXXXXXX /mnt/datos ntfs-3g defaults,permissions,x-gvfs-show,nofail 0 0
   ```

   Quita `uid=`, `gid=`, `dmask=` y `fmask=` (se ignoran con `permissions`). Después remonta y ajusta el propietario:

   ```bash
   sudo umount /mnt/datos && sudo mount -a
   sudo chown -R "$USER":"$USER" /mnt/datos
   chmod +x iniciar.sh iniciar.desktop
   ```

   Con `permissions`, los archivos que crea Windows aparecen en Linux como de `root` hasta que se ejecuta el `chown`. El contenido no cambia y se puede revertir restaurando la línea anterior de `/etc/fstab`.

## Qué incluye

- **Tres columnas en una sola ventana:** panel de estadísticas y autores, lista de posts y detalle.
- **Panel ocultable:** la lista pasa al borde izquierdo y el detalle gana ancho. El estado se recuerda.
- **Tema claro/oscuro** con botón en la cabecera de la lista; se guarda en el navegador.
- **Lista blanca:** solo aparecen los posts cuyos autores están en `public/data/authors.json`.
- **Gestión de autores:** desde «Gestionar», junto a Autores, puedes añadir o quitar autores sin editar JSON. Los cambios se guardan en el navegador y se pueden exportar/importar.
- **Novedades primero:** por defecto muestra los posts **sin leer de los últimos 7 días**. Se puede cambiar a «Todos» o «Leídos» y ampliar el periodo a 30 días o a todo el historial.
- **Memoria de lectura:** cada post guarda cuándo lo abriste. El historial se puede exportar, importar o reiniciar desde el panel lateral.
- **Filtros:** pestañas por tipo, autores, búsqueda sin acentos, orden recientes/antiguos y paginación.
- **Guardados y leídos:** seguimiento local, con pestaña «Guardados», puntos de «sin leer», contadores por autor y acción «Marcar como leído/no leído» en el detalle.
- **Vídeo en la página:** los vídeos con `media.videoUrl` se reproducen dentro del detalle; la portada actúa como botón de reproducción. El botón de expandir abre el reproductor en un modal.
- **Imágenes ampliables:** al pulsar una imagen se abre a pantalla completa en un modal, con Esc o clic en el fondo para cerrar.
- **Detalle adaptado:** texto con consejo destacado, imagen nativa o vídeo embebido.
- **Pantalla completa:** modales nativos `<dialog>` para imágenes y vídeos embebidos (Esc, fondo o botón de cierre).
- **Enlaces salientes:** «Abrir en Facebook», «Ver perfil» y las acciones de interacción abren la publicación original en otra pestaña.
- **Adaptación:** en ventanas estrechas el panel pasa a superponerse; por debajo de 760 px la lista y el detalle se alternan.

## Datos: lista blanca y publicaciones

Los datos se leen en tiempo de ejecución desde `public/data/`. Se pueden editar sin recompilar: después de guardar los JSON, pulsa el botón de **recarga** del pie del panel lateral (o recarga la página).

### `public/data/authors.json`

```json
[
  {
    "id": "maria",
    "name": "María Fernández",
    "initials": "MF",
    "color": "#7A5AF8",
    "url": "https://www.facebook.com/maria",
    "verified": true
  }
]
```

| Campo | Obligatorio | Uso |
| --- | --- | --- |
| `id` | Sí | Debe coincidir con `authorId` de los posts. |
| `name` | Sí | Nombre visible. |
| `initials` | No | Iniciales del avatar; si faltan se calculan. |
| `color` | No | Color de fondo del avatar. |
| `url` | No | Enlace de «Ver perfil». Si falta, se enlaza a la búsqueda de Facebook del nombre. |
| `verified` | No | Muestra la insignia azul de verificación. |

**Lista blanca:** al cargar, solo se muestran los posts cuyo `authorId` exista en la lista efectiva. Los posts de autores no incluidos quedan ocultos, pero no se borran: si añades ese autor, reaparecen.

### Gestionar autores desde la app

En el panel lateral, junto al título **Autores**, pulsa **Gestionar**:

- **Añadir:** rellena nombre e identificador (`id`). El identificador debe coincidir con el `authorId` de sus posts. Color, URL y verificación son opcionales.
- **Quitar:** el autor deja de mostrarse y sus posts se ocultan. Puedes restaurarlo desde la sección de autores retirados.
- **Detectados en `posts.json`:** la app lista ids que tienen posts pero no están en la lista blanca, con un botón para añadirlos.
- **Exportar / Importar / Copiar:** la lista efectiva se puede guardar como JSON y volver a cargar. Para que el cambio sea permanente en el proyecto, coloca el archivo exportado como `public/data/authors.json`.
- **Restablecer lista del archivo:** descarta los cambios locales y vuelve a la lista de `authors.json`.

Los cambios se guardan en `localStorage` (`lp.authors`). La app estática no puede escribir sola en `public/data`; la exportación es manual.

### `public/data/posts.json`

```json
[
  {
    "id": "ramen",
    "authorId": "maria",
    "type": "video",
    "createdAt": "2026-11-26T10:48:00",
    "title": "Cómo preparar un ramen casero en 20 minutos",
    "text": "El secreto no está en el caldo express…",
    "tags": ["recetas", "ramen"],
    "media": {
      "videoUrl": "/media/ramen.mp4",
      "embedUrl": "https://www.facebook.com/plugins/video.php?href=…",
      "posterImage": "/media/ramen.jpg",
      "poster": "ember",
      "caption": "Ramen casero en 20 minutos",
      "duration": "0:06"
    },
    "stats": { "likes": 1200, "comments": 128, "shares": 42 },
    "comments": [
      {
        "id": "c1",
        "author": "Ana López",
        "initials": "AL",
        "color": "#F79009",
        "text": "Me guardo la receta para el finde.",
        "timeLabel": "Hace 5 min"
      }
    ],
    "url": "https://www.facebook.com/maria/posts/123456"
  }
]
```

| Campo | Obligatorio | Uso |
| --- | --- | --- |
| `id` | Sí | Identificador único. |
| `authorId` | Sí | Autor de la lista blanca. |
| `type` | Sí | `video`, `image` o `text`. |
| `text` | Sí | Cuerpo; los saltos de línea dobles crean párrafos. |
| `url` | Sí | Publicación original en Facebook. |
| `title` | No | Titular del detalle y extracto de la tarjeta. |
| `createdAt` | Recomendado | Fecha ISO; se usa para ordenar, calcular el tiempo relativo y aplicar los filtros de 7/30 días. Sin fecha, el post solo aparece con el periodo «Todo». |
| `timeLabel` | No | Texto de tiempo ya formateado; tiene prioridad sobre `createdAt` al mostrarlo. |
| `tags` | No | Etiquetas mostradas como `#etiqueta`. |
| `highlight` | No | Bloque destacado: `{ "label": "…", "text": "…" }`. |
| `stats` | Sí | `{ "likes": n, "comments": n, "shares": n }`. |
| `comments` | No | Comentarios de ejemplo para el detalle. |
| `media` | No | Reproductor, vídeo nativo, imagen, portada, pie y duración. |

### `public/data/memory.json`

La memoria de lectura es un archivo opcional que la app **lee antes de mostrar los posts**. Si existe, se usa como semilla la primera vez que se abre en un navegador; después, el historial vive en `localStorage`.

```json
{
  "version": 1,
  "updatedAt": "2026-11-27T20:00:00.000Z",
  "read": {
    "ramen": "2026-11-27T19:40:00.000Z",
    "cadiz": "2026-11-27T19:45:00.000Z"
  },
  "saved": ["pan"],
  "lastVisit": "2026-11-27T19:30:00.000Z"
}
```

| Campo | Uso |
| --- | --- |
| `version` | Versión del formato; actualmente `1`. |
| `updatedAt` | Fecha de la última exportación. |
| `read` | Objeto `id de post → fecha ISO` en la que se abrió. |
| `saved` | Array de ids guardados. |
| `lastVisit` | Última visita registrada; se muestra en el diálogo de memoria. |

**Cómo se combina con el navegador:**

1. Si `localStorage` todavía no tiene `lp.read` ni `lp.saved`, la app usa los valores de `memory.json`.
2. Si ya hay historial local, ese historial manda y el archivo no lo sobrescribe.
3. Al marcar un post como leído se guarda la fecha; al desmarcarlo se elimina la entrada.
4. El diálogo **Memoria de lectura** (icono de base de datos en el pie del panel) permite:
   - **Exportar JSON**: descarga un archivo `memoria-lector-AAAA-MM-DD.json`.
   - **Importar JSON**: reemplaza el historial y los guardados actuales.
   - **Copiar**: copia el JSON al portapapeles.
   - **Marcar todo como leído** y **Reiniciar memoria**, con confirmación.

Para llevar la memoria a otro equipo, exporta el archivo y colócalo como `public/data/memory.json` antes de abrir la app. En un sitio estático la app no puede escribir sola en `public/data`; la exportación es manual. Si necesitas escritura automática, haría falta un pequeño servidor local.

### Medios y embeds

- **`media.videoUrl`**: vídeo nativo (MP4 o WebM) que se reproduce **dentro de la app**. En el detalle se muestra la portada con un botón de reproducción; al pulsarlo aparece el reproductor. El botón de expandir abre el vídeo en un modal a pantalla completa. La demo usa archivos locales en `public/media/`.
- **`media.embedUrl`**: URL del plugin de Facebook que se incrusta tal cual. Útil si ya la tienes. Al pulsar la portada se carga el iframe con `autoplay` y, si el navegador lo permite, empieza la reproducción.
- **Deducción automática**: si no hay `videoUrl` ni `embedUrl` y `post.url` es un enlace de Facebook con ruta, se construye el plugin público:
  - `type: "video"` → `facebook.com/plugins/video.php?href=…`
  - `type: "image"` o `"text"` → `facebook.com/plugins/post.php?href=…`
- **`media.imageUrl`**: imagen nativa que se muestra en el detalle y se amplía en el modal al pulsarla.
- **`media.posterImage`**: portada del vídeo y fondo del botón de reproducción.
- **`media.poster`**: degradado de reserva (`ember`, `night`, `ocean`, `sunset`, `forest`, `slate`).
- **`media.caption` y `media.duration`**: pie y duración del vídeo.

Si un vídeo no tiene reproductor disponible (URL no válida, post privado o sin ruta), se muestra la portada con un acceso directo a Facebook. Los embeds requieren que la publicación sea **pública** y que el navegador tenga conexión.

La demo usa URLs genéricas `https://www.facebook.com/` para no depender de publicaciones ajenas. Para que los vídeos de ejemplo se reproduzcan aquí se incluyen cuatro MP4 cortos generados a partir de las portadas (`ramen.mp4`, `gafas.mp4`, `fotos.mp4`, `almeria.mp4`). Al sustituir `url` por enlaces reales de posts públicos, o al añadir `media.videoUrl`, el reproductor cambia al contenido real.

## Persistencia

Todo se guarda en `localStorage`; no hay cuentas ni servidor.

| Clave | Contenido |
| --- | --- |
| `lp.theme` | `"light"` o `"dark"`. |
| `lp.sidebar` | Panel lateral visible u oculto. |
| `lp.selected` | Id del último post abierto. |
| `lp.saved` | Array de ids guardados. |
| `lp.read` | Objeto `id → fecha ISO` con el momento en que se leyó cada post. Los arrays del formato antiguo se migran solos. |
| `lp.scope` | Filtros de novedades: `{ "read": "unread", "date": "week", "sort": "recent" }`. |
| `lp.lastVisit` | Fecha ISO de la última visita; se muestra en el diálogo de memoria. |
| `lp.authors` | Cambios locales sobre la lista blanca: `{ "added": [...], "removed": ["id"] }`. |

El filtro de lectura acepta `unread`, `all` o `read`; el de fecha, `week`, `month` o `all`. Si una clave falta o está corrupta se usan los valores por defecto: **sin leer + últimos 7 días + más recientes**.

## Estructura

```text
iniciar.bat             # lanzador para Windows
iniciar.desktop         # lanzador portable para Linux (doble clic)
iniciar.sh              # lanzador para MX Linux / Linux
public/
  data/authors.json      # lista blanca base
  data/posts.json        # publicaciones
  data/memory.json       # semilla opcional de memoria
  media/*.jpg            # imágenes de la demo
  media/*.mp4            # vídeos de la demo
  favicon.svg
src/
  App.tsx                # estado, filtros, persistencia y composición
  main.tsx               # arranque y fuentes
  components/            # Avatar, Badge, Dialog, Icon, IconButton
  features/
    sidebar/Sidebar.tsx
    posts/PostList.tsx · PostCard.tsx
    detail/PostDetail.tsx
    media/MediaBlock.tsx · MediaModal.tsx
    memory/MemoryDialog.tsx
    authors/AuthorsDialog.tsx
    about/AboutDialog.tsx
  hooks/useTheme.ts
  lib/                   # data, authors, embed, format, memory, clipboard, storage, types
  styles/                # tokens.css (temas) y global.css
```

## Diseño

El diseño original está en `lector-de-posts.figcraft` (1440 × 900) y en las vistas previas `preview-01-sidebar-expandida.png`, `preview-02-sidebar-oculta.png` y `preview-03-post-texto.png`.

- Medidas de referencia: panel 280 px, lista 400 px, detalle 760 px (1040 px sin panel).
- Tipografía Inter; acento `#1877F2`.
- Los tokens de color, sombras y radios están en `src/styles/tokens.css`. El tema se aplica con `data-theme="light|dark"` en `<html>`.

## Solo lectura

- No hay formularios de creación, edición, borrado ni moderación.
- No se llama a la API de Facebook ni se envía ninguna escritura.
- «Me gusta», «Comentar» y «Compartir» son enlaces que abren la publicación original; la app no reacciona por ti.
- El estado (tema, guardados, leídos, filtros, lista de autores y última visita) es local al navegador.

## Despliegue y limitaciones

- `npm run build` genera `dist/`; sírvelo con cualquier servidor estático. La carpeta `public/` se copia automáticamente.
- Para publicar en un subdirectorio, ajusta `base` en `vite.config.ts` y prefija las rutas de `public/media` en los JSON (por defecto son absolutas, `/media/...`).
- Los embeds de Facebook pueden mostrar avisos de cookies o inicio de sesión según el navegador y la privacidad del post.
- Los vídeos nativos (`media.videoUrl`) se sirven como archivos estáticos; usa MP4 H.264 o WebM para la mejor compatibilidad.
- La lista de autores editada desde la app vive en `localStorage`. Para que un cambio forme parte del proyecto, expórtala y sustituye `public/data/authors.json`.
- No hay sincronización automática: los JSON son la fuente de verdad y se actualizan a mano.
- Respeta las condiciones de Facebook y los derechos del contenido que pongas en la lista blanca.
