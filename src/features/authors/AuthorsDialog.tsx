import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Avatar } from '../../components/Avatar';
import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import {
  parseAuthorList,
  slugifyAuthorId,
  validateAuthorDraft,
  type AuthorDraft,
  type AuthorOverrides,
} from '../../lib/authors';
import { copyText } from '../../lib/clipboard';
import { formatNumber } from '../../lib/format';
import type { Author, Post } from '../../lib/types';
import styles from './authors.module.css';

interface AuthorsDialogProps {
  baseAuthors: Author[];
  authors: Author[];
  posts: Post[];
  overrides: AuthorOverrides;
  onAdd: (author: Author) => void;
  onRemove: (id: string) => void;
  onRestore: (id: string) => void;
  onReplace: (authors: Author[]) => void;
  onReset: () => void;
  onClose: () => void;
  notify: (message: string) => void;
}

const EMPTY_DRAFT: AuthorDraft = {
  id: '',
  name: '',
  color: '',
  url: '',
  verified: false,
};

export function AuthorsDialog({
  baseAuthors,
  authors,
  posts,
  overrides,
  onAdd,
  onRemove,
  onRestore,
  onReplace,
  onReset,
  onClose,
  notify,
}: AuthorsDialogProps) {
  const [draft, setDraft] = useState<AuthorDraft>(EMPTY_DRAFT);
  const [idEdited, setIdEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const visibleIds = useMemo(() => new Set(authors.map((author) => author.id)), [authors]);
  const baseIds = useMemo(() => new Set(baseAuthors.map((author) => author.id)), [baseAuthors]);
  const postCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) counts.set(post.authorId, (counts.get(post.authorId) ?? 0) + 1);
    return counts;
  }, [posts]);

  const removedAuthors = useMemo(
    () =>
      baseAuthors.filter(
        (author) => overrides.removed.includes(author.id) && !visibleIds.has(author.id),
      ),
    [baseAuthors, overrides.removed, visibleIds],
  );

  const detected = useMemo(() => {
    const byId = new Map<string, number>();
    for (const post of posts) {
      if (baseIds.has(post.authorId) || visibleIds.has(post.authorId)) continue;
      byId.set(post.authorId, (byId.get(post.authorId) ?? 0) + 1);
    }
    return [...byId.entries()].sort((a, b) => b[1] - a[1]);
  }, [posts, baseIds, visibleIds]);

  const hiddenPosts = posts.filter((post) => !visibleIds.has(post.authorId)).length;
  const isCustom = (id: string) => !baseIds.has(id) || overrides.added.some((a) => a.id === id);

  const update = (patch: Partial<AuthorDraft>) => {
    setDraft((previous) => ({ ...previous, ...patch }));
    setError(null);
  };

  const handleName = (value: string) => {
    setDraft((previous) => ({
      ...previous,
      name: value,
      id: idEdited ? previous.id : slugifyAuthorId(value),
    }));
    setError(null);
  };

  const handleId = (value: string) => {
    setIdEdited(true);
    update({ id: value });
  };

  const prefill = (id: string) => {
    setDraft({ ...EMPTY_DRAFT, id });
    setIdEdited(true);
    setError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => nameRef.current?.focus(), 50);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validateAuthorDraft(draft, visibleIds);
    if (message) {
      setError(message);
      return;
    }

    onAdd({
      id: draft.id.trim(),
      name: draft.name.trim(),
      color: draft.color.trim() || undefined,
      url: draft.url.trim() || undefined,
      verified: draft.verified || undefined,
    });
    setDraft(EMPTY_DRAFT);
    setIdEdited(false);
    setError(null);
  };

  const exportList = () => {
    const blob = new Blob([`${JSON.stringify(authors, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `autores-lector-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('Lista de autores exportada');
  };

  const copyList = async () => {
    const copied = await copyText(JSON.stringify(authors, null, 2));
    notify(copied ? 'Lista copiada al portapapeles' : 'No se pudo copiar la lista');
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = parseAuthorList(JSON.parse(await file.text()));
      if (!parsed) throw new Error('El archivo no contiene una lista de autores válida.');
      onReplace(parsed);
      notify('Lista de autores importada');
      setConfirmReset(false);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : 'No se pudo importar la lista');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Dialog onClose={onClose} label="Autores de la lista blanca" className={styles.authors}>
      <header className={styles.head}>
        <div>
          <span className={styles.eyebrow}>Lista blanca</span>
          <h2 className={styles.title}>Autores permitidos</h2>
        </div>
        <IconButton label="Cerrar" variant="ghost" onClick={onClose}>
          <Icon name="close" size={18} />
        </IconButton>
      </header>

      <div className={styles.body}>
        <p className={styles.lead}>
          Solo se muestran los posts cuyos autores están en esta lista. Los cambios se guardan en
          este navegador; exporta el JSON para llevarlos a <code>public/data/authors.json</code>.
        </p>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(authors.length)}</span>
            <span className={styles.statLabel}>Autores</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(posts.length - hiddenPosts)}</span>
            <span className={styles.statLabel}>Posts visibles</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatNumber(hiddenPosts)}</span>
            <span className={styles.statLabel}>Posts ocultos</span>
          </div>
        </div>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Lista actual</h3>
          {authors.length === 0 ? (
            <p className={styles.empty}>No hay autores en la lista. Añade uno para ver sus posts.</p>
          ) : (
            <ul className={styles.list}>
              {authors.map((author) => {
                const count = postCounts.get(author.id) ?? 0;
                const confirming = confirmRemove === author.id;
                return (
                  <li key={author.id} className={styles.row}>
                    <Avatar
                      name={author.name}
                      initials={author.initials}
                      color={author.color}
                      size={34}
                    />
                    <span className={styles.info}>
                      <span className={styles.name}>
                        {author.name}
                        {author.verified && (
                          <span className={styles.verified} title="Cuenta verificada">
                            <Icon name="check" size={10} strokeWidth={2.4} />
                          </span>
                        )}
                      </span>
                      <span className={styles.meta}>
                        @{author.id} · {formatNumber(count)} {count === 1 ? 'post' : 'posts'}
                        {isCustom(author.id) && <span className={styles.tag}>Añadido</span>}
                      </span>
                    </span>
                    {confirming ? (
                      <span className={styles.inlineConfirm}>
                        <span>¿Quitar?</span>
                        <button
                          type="button"
                          className={styles.confirmYes}
                          onClick={() => {
                            onRemove(author.id);
                            setConfirmRemove(null);
                          }}
                        >
                          Sí
                        </button>
                        <button
                          type="button"
                          className={styles.confirmNo}
                          onClick={() => setConfirmRemove(null)}
                        >
                          No
                        </button>
                      </span>
                    ) : (
                      <IconButton
                        label={`Quitar a ${author.name} de la lista`}
                        variant="ghost"
                        size={28}
                        className={styles.remove}
                        onClick={() => setConfirmRemove(author.id)}
                      >
                        <Icon name="trash" size={15} />
                      </IconButton>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className={styles.hint}>
            Quitar un autor no borra sus posts: solo deja de mostrarlos hasta que lo vuelvas a
            añadir.
          </p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Añadir autor</h3>
          <form className={styles.form} onSubmit={submit} ref={formRef}>
            <div className={styles.formGrid}>
              <label className={styles.field}>
                <span>Nombre</span>
                <input
                  ref={nameRef}
                  value={draft.name}
                  onChange={(event) => handleName(event.target.value)}
                  placeholder="María Fernández"
                  autoComplete="off"
                />
              </label>
              <label className={styles.field}>
                <span>Identificador</span>
                <input
                  value={draft.id}
                  onChange={(event) => handleId(event.target.value)}
                  placeholder="maria"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
              <label className={styles.field}>
                <span>Color (opcional)</span>
                <input
                  value={draft.color}
                  onChange={(event) => update({ color: event.target.value })}
                  placeholder="#7A5AF8"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
              <label className={styles.field}>
                <span>URL de Facebook (opcional)</span>
                <input
                  value={draft.url}
                  onChange={(event) => update({ url: event.target.value })}
                  placeholder="https://www.facebook.com/maria"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
            </div>
            <div className={styles.formFoot}>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={draft.verified}
                  onChange={(event) => update({ verified: event.target.checked })}
                />
                Cuenta verificada
              </label>
              <button type="submit" className={styles.primary}>
                <Icon name="plus" size={14} />
                Añadir autor
              </button>
            </div>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </form>
          <p className={styles.hint}>
            El identificador debe coincidir exactamente con el <code>authorId</code> de sus posts.
            Si ya existe en <code>posts.json</code>, sus publicaciones aparecerán al añadirlo.
          </p>
        </section>

        {removedAuthors.length > 0 && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Autores retirados de authors.json</h3>
            <ul className={styles.list}>
              {removedAuthors.map((author) => (
                <li key={author.id} className={styles.row}>
                  <Avatar
                    name={author.name}
                    initials={author.initials}
                    color={author.color}
                    size={30}
                  />
                  <span className={styles.info}>
                    <span className={styles.name}>{author.name}</span>
                    <span className={styles.meta}>@{author.id}</span>
                  </span>
                  <button
                    type="button"
                    className={styles.smallAction}
                    onClick={() => onRestore(author.id)}
                  >
                    Restaurar
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {detected.length > 0 && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Detectados en posts.json</h3>
            <p className={styles.sectionText}>
              Estos autores tienen posts, pero no están en la lista blanca. Añádelos para verlos.
            </p>
            <ul className={styles.list}>
              {detected.map(([id, count]) => (
                <li key={id} className={styles.row}>
                  <Avatar name={id} size={30} />
                  <span className={styles.info}>
                    <span className={styles.name}>@{id}</span>
                    <span className={styles.meta}>
                      {formatNumber(count)} {count === 1 ? 'post oculto' : 'posts ocultos'}
                    </span>
                  </span>
                  <button type="button" className={styles.smallAction} onClick={() => prefill(id)}>
                    <Icon name="plus" size={12} />
                    Añadir
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Copia de seguridad</h3>
          <div className={styles.actions}>
            <button type="button" className={styles.action} onClick={exportList}>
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
            <button type="button" className={styles.action} onClick={() => void copyList()}>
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
            Importar reemplaza la lista local. El archivo exportado se puede colocar como{' '}
            <code>public/data/authors.json</code>.
          </p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Acciones</h3>
          <button
            type="button"
            className={`${styles.action} ${styles.danger}`}
            onClick={() => setConfirmReset(true)}
          >
            <Icon name="refresh" size={15} />
            Restablecer lista del archivo
          </button>
          {confirmReset && (
            <div className={styles.confirm} role="alert">
              <span>Se descartarán los autores añadidos y se restaurarán los retirados.</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
              >
                Sí, restablecer
              </button>
              <button type="button" onClick={() => setConfirmReset(false)}>
                Cancelar
              </button>
            </div>
          )}
        </section>

        <section className={styles.note}>
          <Icon name="lock" size={16} />
          <p>
            La app no escribe sola en <code>public/data</code>. La lista local vive en este
            navegador; exporta el JSON cuando quieras conservarla o compartirla.
          </p>
        </section>
      </div>
    </Dialog>
  );
}
