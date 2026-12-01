import { useMemo, useState, type DragEvent } from 'react';
import { useI18n } from '../i18n';
import { ItemChip, PlatformBadge, StatusBadge } from './ui';
import { addMonths, buildMonthGrid, parseISODate, toISODate } from '../core/dates';
import type { ContentItem, ISODate } from '../core/types';

const MAX_CHIPS = 3;

interface Props {
  items: ContentItem[];
  onOpen: (i: ContentItem) => void;
  onAdd: (date: ISODate) => void;
  onMove: (id: string, date: ISODate | null) => void;
}

export function CalendarView({ items, onOpen, onAdd, onMove }: Props) {
  const { t, locale } = useI18n();
  const today = toISODate(new Date());
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; });
  const [selected, setSelected] = useState<ISODate>(today);
  const [dragOver, setDragOver] = useState<ISODate | 'backlog' | null>(null);

  const grid = useMemo(() => buildMonthGrid(cursor.year, cursor.month, today), [cursor, today]);
  const byDate = useMemo(() => {
    const m = new Map<ISODate, ContentItem[]>();
    for (const it of items) if (it.date) m.set(it.date, [...(m.get(it.date) ?? []), it]);
    return m;
  }, [items]);
  const backlog = useMemo(() => items.filter((i) => !i.date), [items]);

  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(cursor.year, cursor.month, 1));
  const weekdays = grid[0]!.map((c) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(parseISODate(c.date)));
  const fmtLong = (d: ISODate) => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(parseISODate(d));
  const selectedItems = byDate.get(selected) ?? [];

  const go = (delta: number) => setCursor((c) => addMonths(c.year, c.month, delta));
  const goToday = () => { const d = new Date(); setCursor({ year: d.getFullYear(), month: d.getMonth() }); setSelected(today); };

  const drop = (e: DragEvent, target: ISODate | null) => {
    e.preventDefault();
    setDragOver(null);
    const id = e.dataTransfer.getData('text/plain');
    if (id) onMove(id, target);
  };
  const allow = (e: DragEvent, key: ISODate | 'backlog') => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOver(key); };

  return (
    <div className="calendar-layout">
      <section className="calendar" aria-label={monthLabel}>
        <div className="cal-toolbar">
          <h2 className="cal-title" aria-live="polite">{monthLabel}</h2>
          <div className="cal-nav">
            <button type="button" className="btn btn-icon" onClick={() => go(-1)} aria-label={t('action.prev')}>‹</button>
            <button type="button" className="btn" onClick={goToday}>{t('action.today')}</button>
            <button type="button" className="btn btn-icon" onClick={() => go(1)} aria-label={t('action.next')}>›</button>
          </div>
        </div>
        <p className="muted small drop-hint">{t('calendar.dropHint')}</p>

        <div className="cal-grid" role="grid" aria-label={monthLabel}>
          <div className="cal-row cal-head" role="row">
            {weekdays.map((w) => <div key={w} role="columnheader" className="cal-weekday">{w}</div>)}
          </div>
          {grid.map((week) => (
            <div className="cal-row" role="row" key={week[0]!.date}>
              {week.map((cell) => {
                const list = byDate.get(cell.date) ?? [];
                const day = parseISODate(cell.date).getDate();
                return (
                  <div
                    key={cell.date}
                    role="gridcell"
                    className={`cal-cell${cell.inMonth ? '' : ' out'}${cell.isToday ? ' today' : ''}${selected === cell.date ? ' selected' : ''}${dragOver === cell.date ? ' drag-over' : ''}`}
                    data-date={cell.date}
                    onDragOver={(e) => allow(e, cell.date)}
                    onDragLeave={() => setDragOver((d) => (d === cell.date ? null : d))}
                    onDrop={(e) => drop(e, cell.date)}
                  >
                    <div className="cell-head">
                      <button type="button" className="day-num" onClick={() => setSelected(cell.date)} aria-label={fmtLong(cell.date)} aria-pressed={selected === cell.date}>{day}</button>
                      <button type="button" className="add-day" onClick={() => onAdd(cell.date)} aria-label={t('action.addOnDay', { date: fmtLong(cell.date) })}>+</button>
                    </div>
                    <div className="cell-items">
                      {list.slice(0, MAX_CHIPS).map((it) => <ItemChip key={it.id} item={it} onOpen={onOpen} />)}
                      {list.length > MAX_CHIPS && (
                        <button type="button" className="more" onClick={() => setSelected(cell.date)}>{t('calendar.more', { count: list.length - MAX_CHIPS })}</button>
                      )}
                    </div>
                    {list.length > 0 && (
                      <div className="cell-dots" aria-hidden="true">
                        {list.slice(0, 5).map((it) => <span key={it.id} className="dot" data-platform={it.platform} />)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <section className="day-panel" aria-label={fmtLong(selected)}>
          <div className="day-panel-head">
            <h3>{fmtLong(selected)}</h3>
            <button type="button" className="btn btn-sm" onClick={() => onAdd(selected)}>+ {t('action.addToDay')}</button>
          </div>
          {selectedItems.length === 0 ? <p className="muted">{t('calendar.empty')}</p> : (
            <ul className="plain-list">
              {selectedItems.map((it) => (
                <li key={it.id}>
                  <button type="button" className="row-btn" onClick={() => onOpen(it)}>
                    <strong>{it.title}</strong>
                    <span><PlatformBadge platform={it.platform} /> <StatusBadge status={it.status} /></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      <aside
        className={`backlog${dragOver === 'backlog' ? ' drag-over' : ''}`}
        aria-label={t('calendar.unscheduled')}
        onDragOver={(e) => allow(e, 'backlog')}
        onDragLeave={() => setDragOver((d) => (d === 'backlog' ? null : d))}
        onDrop={(e) => drop(e, null)}
      >
        <h3>{t('calendar.unscheduled')} <span className="count">{backlog.length}</span></h3>
        <p className="muted small">{t('calendar.unscheduledHint')}</p>
        <div className="backlog-list">
          {backlog.map((it) => <ItemChip key={it.id} item={it} onOpen={onOpen} />)}
          {backlog.length === 0 && <p className="muted">{t('calendar.empty')}</p>}
        </div>
      </aside>
    </div>
  );
}
