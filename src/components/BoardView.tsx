import { useState, type DragEvent } from 'react';
import { useI18n } from '../i18n';
import { PlatformBadge } from './ui';
import { STATUSES, type ContentItem, type Status } from '../core/types';

interface Props {
  items: ContentItem[];
  onOpen: (i: ContentItem) => void;
  onStatus: (id: string, s: Status) => void;
  onAdvance: (i: ContentItem) => void;
}

export function BoardView({ items, onOpen, onStatus, onAdvance }: Props) {
  const { t, locale } = useI18n();
  const [over, setOver] = useState<Status | null>(null);
  const fmt = (d: string) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(`${d}T00:00:00`));

  const drop = (e: DragEvent, s: Status) => {
    e.preventDefault();
    setOver(null);
    const id = e.dataTransfer.getData('text/plain');
    if (id) onStatus(id, s);
  };

  return (
    <div className="board" aria-label={t('nav.board')}>
      {STATUSES.map((s) => {
        const col = items.filter((i) => i.status === s);
        return (
          <section
            key={s}
            className={`column${over === s ? ' drag-over' : ''}`}
            data-status={s}
            aria-label={t(`status.${s}`)}
            onDragOver={(e) => { e.preventDefault(); setOver(s); }}
            onDragLeave={() => setOver((o) => (o === s ? null : o))}
            onDrop={(e) => drop(e, s)}
          >
            <h3 className="column-head">{t(`status.${s}`)} <span className="count">{col.length}</span></h3>
            <div className="column-body">
              {col.map((it) => (
                <article key={it.id} className="card" draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', it.id); e.dataTransfer.effectAllowed = 'move'; }}>
                  <button type="button" className="card-title" onClick={() => onOpen(it)}>{it.title}</button>
                  <div className="card-meta">
                    <PlatformBadge platform={it.platform} />
                    <span className="muted small">{it.date ? fmt(it.date) : t('list.unscheduled')}</span>
                  </div>
                  {s !== 'published' && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdvance(it)} aria-label={`${t('action.moveNext')}: ${it.title}`}>→</button>
                  )}
                </article>
              ))}
              {col.length === 0 && <p className="muted small">{t('board.empty')}</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
