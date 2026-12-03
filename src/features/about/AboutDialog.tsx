import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import styles from './about.module.css';

interface AboutDialogProps {
  onClose: () => void;
}

const AUTHOR_EXAMPLE = `{
  "id": "maria",
  "name": "María Fernández",
  "color": "#7A5AF8",
  "verified": true
}`;

const POST_EXAMPLE = `{
  "id": "ramen",
  "authorId": "maria",
  "type": "video",
  "createdAt": "2026-11-26T10:48:00",
  "title": "Cómo preparar un ramen casero",
  "text": "El secreto está en el caldo…",
  "url": "https://www.facebook.com/maria/posts/123456",
  "media": {
    "videoUrl": "/media/ramen.mp4",
    "posterImage": "/media/ramen.jpg",
    "duration": "0:06"
  },
  "stats": { "likes": 1200, "comments": 128, "shares": 42 }
}`;

const MEMORY_EXAMPLE = `{
  "version": 1,
  "read": { "ramen": "2026-11-27T10:00:00.000Z" },
  "saved": ["pan"]
}`;

export function AboutDialog({ onClose }: AboutDialogProps) {
  return (
    <Dialog onClose={onClose} label="Cómo mantener el lector de posts" className={styles.about}>
      <header className={styles.head}>
        <div>
          <span className={styles.eyebrow}>Guía rápida</span>
          <h2 className={styles.title}>Cómo mantener este lector</h2>
        </div>
        <IconButton label="Cerrar" variant="ghost" onClick={onClose}>
          <Icon name="close" size={18} />
        </IconButton>
      </header>

      <div className={styles.body}>
        <p className={styles.lead}>
          La app es solo lectura y funciona sin token de Facebook. Tú decides qué autores y qué
          publicaciones aparecen editando dos archivos JSON dentro de <code>public/data</code>.
        </p>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span className={styles.step}>1</span>
            Lista blanca de autores
          </h3>
          <p>
            La lista base está en <code>authors.json</code>, pero también puedes añadir o quitar
            autores desde <strong>Gestionar</strong>, junto al título «Autores» del panel. Los
            cambios se guardan en este navegador y se pueden exportar para llevarlos al archivo.
          </p>
          <pre className={styles.code}>{AUTHOR_EXAMPLE}</pre>
          <p>
            Solo se muestran los posts cuyo <code>authorId</code> exista en la lista efectiva. Si
            añades un autor cuyo id ya aparece en <code>posts.json</code>, sus publicaciones
            aparecen al momento; si lo quitas, se ocultan sin borrarse.
          </p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span className={styles.step}>2</span>
            Publicaciones
          </h3>
          <p>
            Cada post de <code>posts.json</code> apunta a un autor, declara su tipo (
            <code>video</code>, <code>image</code> o <code>text</code>) y enlaza a Facebook.
          </p>
          <pre className={styles.code}>{POST_EXAMPLE}</pre>
          <ul className={styles.list}>
            <li>
              <code>media.videoUrl</code> reproduce un vídeo MP4/WebM dentro de la app, con botón
              de reproducción y modal a pantalla completa. Es la opción de la demo.
            </li>
            <li>
              Si el enlace es de Facebook, el video o post se incrusta automáticamente con el
              plugin público. También puedes fijar <code>media.embedUrl</code>. Al pulsar la
              portada se intenta reproducir aquí; el botón de expandir abre el modal.
            </li>
            <li>
              Para imágenes nativas usa <code>media.imageUrl</code>: se abre a pantalla completa
              dentro de la app al pulsarlas.
            </li>
            <li>
              Si no hay reproductor disponible, se muestra la portada y un acceso directo a
              Facebook. Los posts deben ser públicos.
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span className={styles.step}>3</span>
            Novedades y memoria de lectura
          </h3>
          <p>
            La vista inicial muestra los posts <strong>sin leer de los últimos 7 días</strong>.
            Puedes cambiar a «Todos» o «Leídos» y ampliar el periodo a 30 días o a todo el
            historial. La fecha se toma de <code>createdAt</code>.
          </p>
          <p>
            La app lee <code>public/data/memory.json</code> antes de mostrar la lista. Ese archivo
            es la semilla inicial; después, el historial se guarda en el navegador. Desde el botón
            de memoria del panel puedes exportarlo, importarlo o reiniciarlo.
          </p>
          <pre className={styles.code}>{MEMORY_EXAMPLE}</pre>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span className={styles.step}>4</span>
            Aplicar los cambios
          </h3>
          <p>
            Edita los JSON y pulsa el botón de recarga del panel lateral. No hace falta recompilar
            ni reiniciar el servidor. En producción, vuelve a desplegar la carpeta con los datos
            actualizados.
          </p>
        </section>

        <section className={styles.note}>
          <Icon name="lock" size={16} />
          <p>
            No se crea, edita ni publica nada en Facebook. «Me gusta», «Comentar» y «Compartir»
            abren la publicación original en una pestaña nueva. Tus preferencias (tema, panel,
            filtros, guardados, leídos y lista de autores) se guardan solo en este navegador.
          </p>
        </section>
      </div>
    </Dialog>
  );
}
