import { useRef, useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { copyText } from '../../lib/clipboard';
import { formatDateTime, formatNumber } from '../../lib/format';
import { buildMemory, parseMemory } from '../../lib/memory';
import type { MemoryFile } from '../../lib/types';
import styles from './memory.module.css';

interface MemoryDialogProps {
  read: Record<string, string>;
  readCount: number;
  saved: string[];
  totalPosts: number;
  unreadCount: number;
  weekCount: number;
  lastVisit: string | null;
  onReplace: (memory: MemoryFile) => void;
  onMarkAllRead: () => void;
  onReset: () => void;
  onClose: () => void;
  notify: (message: string) => void;
}

type ConfirmAction = 'read' | 'reset' | null;

export function MemoryDialog({
  read,
  readCount,
  saved,
  totalPosts,
  unreadCount,
  weekCount,
  lastVisit,
  onReplace,
  onMarkAllRead,
  onReset,
  onClose,
  notify,
}: MemoryDialogProps) {
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const download = () => {
    const memory = buildMemory(read, saved, lastVisit);
    const blob = new Blob([`${JSON.stringify(memory, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `memoria-lector-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('Memoria exportada');
  };

  const copy = async () => {
    const memory = buildMemory(read, saved, lastVisit);
    const copied = await copyText(JSON.stringify(memory, null, 2));
    notify(copied ? 'Memoria copiada al portapapeles' : 'No se pudo copiar la memoria');
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = parseMemory(JSON.parse(await file.text()));
      if (!parsed) throw new Error('El archivo no tiene el formato de memoria esperado.');
      onReplace(parsed);
      notify('Memoria importada');
      setConfirm(null);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : 'No se pudo importar la memoria');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Dialog onClose={onClose} label="Memoria de lectura" className={styles.memory}>
      <header className={styles.head}>
        <div>
          <span className={styles.eyebrow}>Memoria local</span>
          <h2 className={styles.title}>Tu historial de lectura</h2>
        </div>
        <IconButton label="Cerrar" variant="ghost" onClick={onClose}>
          <Icon name="close" size={18} />
        </IconButton>
      </header>

      <div className={styles.body}>
        <p className={styles.lead}>
          La app lee <code>public/data/memory.json</code> antes de mostrar los posts y guarda tus
          cambios en este navegador. Exporta el archivo para llevarte el historial a otro equipo.
        </p>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(readCount)}</span>
            <span className={styles.statLabel}>Leídos</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(unreadCount)}</span>
            <span className={styles.statLabel}>Sin leer</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(saved.length)}</span>
            <span className={styles.statLabel}>Guardados</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(weekCount)}</span>
            <span className={styles.statLabel}>Últimos 7 días</span>
          </div>
        </div>

        <div className={styles.meta}>
          <div className={styles.metaRow}>
            <span>Última visita</span>
            <strong>{lastVisit ? formatDateTime(lastVisit) : 'Primera visita'}</strong>
          </div>
          <div className={styles.metaRow}>
            <span>Posts en total</span>
            <strong>{formatNumber(totalPosts)}</strong>
          </div>
        </div>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Copia de seguridad</h3>
          <div className={styles.actions}>
            <button type="button" className={styles.action} onClick={download}>
              <Icon name="download" size={15} />
              Exportar JSON
            </button>
            <button
              type="button"
              className={styles.action}
              onClick={() => fileRef.current?.click()}
            >
              <Icon name="upload" size={15} />
              Importar JSON
            </button>
            <button type="button" className={styles.action} onClick={() => void copy()}>
              <Icon name="copy" size={15} />
              Copiar
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className={styles.fileInput}
              onChange={(event) => void importFile(event.target.files?.[0])}
            />
          </div>
          <p className={styles.hint}>
            Para usarlo en otro equipo, coloca el archivo exportado como{' '}
            <code>public/data/memory.json</code> antes de abrir la app.
          </p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Acciones</h3>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.action}
              onClick={() => setConfirm('read')}
              disabled={unreadCount === 0}
            >
              <Icon name="check" size={15} />
              Marcar todo como leído
            </button>
            <button
              type="button"
              className={`${styles.action} ${styles.danger}`}
              onClick={() => setConfirm('reset')}
            >
              <Icon name="trash" size={15} />
              Reiniciar memoria
            </button>
          </div>

          {confirm === 'read' && (
            <div className={styles.confirm} role="alert">
              <span>¿Marcar {formatNumber(unreadCount)} posts como leídos?</span>
              <button
                type="button"
                onClick={() => {
                  onMarkAllRead();
                  setConfirm(null);
                }}
              >
                Sí, marcar
              </button>
              <button type="button" onClick={() => setConfirm(null)}>
                Cancelar
              </button>
            </div>
          )}

          {confirm === 'reset' && (
            <div className={styles.confirm} role="alert">
              <span>Se borrarán el historial de lectura y los guardados.</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirm(null);
                }}
              >
                Sí, borrar
              </button>
              <button type="button" onClick={() => setConfirm(null)}>
                Cancelar
              </button>
            </div>
          )}
        </section>

        <section className={styles.note}>
          <Icon name="lock" size={16} />
          <p>
            La memoria vive en este navegador. El archivo JSON es una copia portable; la app no
            escribe sola en <code>public/data</code>.
          </p>
        </section>
      </div>
    </Dialog>
  );
}
