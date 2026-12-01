import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import type { ContentItem, Platform, Status } from '../core/types';

export function PlatformBadge({ platform }: { platform: Platform }) {
  const { t } = useI18n();
  return (
    <span className="badge badge-platform" data-platform={platform}>
      <span className="dot" aria-hidden="true" />
      {t(`platform.${platform}`)}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  const { t } = useI18n();
  return (
    <span className="badge badge-status" data-status={status}>
      {t(`status.${status}`)}
    </span>
  );
}

/** Accessible modal: focus moves in, Esc / backdrop closes, focus returns on close. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    node?.querySelector<HTMLElement>('input, textarea, select, button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onCloseRef.current(); }
      if (e.key === 'Tab' && node) {
        const f = [...node.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea')];
        if (!f.length) return;
        const first = f[0]!, last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
      previous?.focus?.();
    };
  }, []);

  return (
    <div className="backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className={`modal${wide ? ' modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label={t('action.close')}>✕</button>
        </header>
        {children}
      </div>
    </div>
  );
}

/** Draggable chip used in calendar cells and the ideas backlog. */
export function ItemChip({ item, onOpen, draggable = true }: { item: ContentItem; onOpen: (i: ContentItem) => void; draggable?: boolean }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="chip"
      data-platform={item.platform}
      data-status={item.status}
      draggable={draggable}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', item.id); e.dataTransfer.effectAllowed = 'move'; }}
      onClick={() => onOpen(item)}
      title={`${item.title} — ${t(`platform.${item.platform}`)} · ${t(`status.${item.status}`)}`}
    >
      <span className="dot" aria-hidden="true" />
      <span className="chip-title">{item.title}</span>
      <span className="chip-status">{t(`status.${item.status}`)}</span>
    </button>
  );
}
