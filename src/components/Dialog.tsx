import { useEffect, useRef, type ReactNode } from 'react';
import styles from './dialog.module.css';

interface DialogProps {
  onClose: () => void;
  label: string;
  className?: string;
  /** Permite superar el ancho máximo habitual (visor de medios). */
  full?: boolean;
  children: ReactNode;
}

/**
 * Envoltorio sobre <dialog> nativo: foco atrapado, Esc y clic en el fondo.
 * El padre controla la apertura montando o desmontando el componente.
 */
export function Dialog({ onClose, label, className, full = false, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    const handleCancel = (event: Event) => {
      event.preventDefault();
      closeRef.current();
    };
    dialog.addEventListener('cancel', handleCancel);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={[styles.dialog, full ? styles.dialogFull : '', className]
        .filter(Boolean)
        .join(' ')}
      aria-label={label}
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current();
      }}
    >
      {children}
    </dialog>
  );
}
