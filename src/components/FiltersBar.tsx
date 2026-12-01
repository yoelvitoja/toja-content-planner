import { useI18n } from '../i18n';
import { hasActiveFilters } from '../core/filters';
import { PLATFORMS, STATUSES, EMPTY_FILTERS, type Filters, type Platform, type Status } from '../core/types';

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  shown: number;
  total: number;
}

export function FiltersBar({ filters, onChange, shown, total }: Props) {
  const { t } = useI18n();
  const activeCount = filters.platforms.length + filters.statuses.length;
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  return (
    <section className="filters" aria-label={t('filters.title')}>
      <div className="filters-row">
        <div className="field grow">
          <label htmlFor="f-q">{t('filters.search')}</label>
          <input id="f-q" type="search" value={filters.query} placeholder={t('filters.searchPlaceholder')} onChange={(e) => set({ query: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="f-from">{t('filters.from')}</label>
          <input id="f-from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="f-to">{t('filters.to')}</label>
          <input id="f-to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} />
        </div>
      </div>

      <details className="more-filters" open={filters.platforms.length > 0 || filters.statuses.length > 0 ? true : undefined}>
        <summary>{t('filters.platform')} · {t('filters.status')}{activeCount > 0 ? ` (${activeCount})` : ''}</summary>
      <fieldset className="pills">
        <legend>{t('filters.platform')}</legend>
        {PLATFORMS.map((p: Platform) => (
          <label key={p} className="pill" data-platform={p}>
            <input type="checkbox" checked={filters.platforms.includes(p)} onChange={() => set({ platforms: toggle(filters.platforms, p) })} />
            <span>{t(`platform.${p}`)}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="pills">
        <legend>{t('filters.status')}</legend>
        {STATUSES.map((s: Status) => (
          <label key={s} className="pill" data-status={s}>
            <input type="checkbox" checked={filters.statuses.includes(s)} onChange={() => set({ statuses: toggle(filters.statuses, s) })} />
            <span>{t(`status.${s}`)}</span>
          </label>
        ))}
      </fieldset>
      </details>

      <div className="filters-foot">
        <span className="muted small" role="status">{t('filters.results', { count: shown, total })}</span>
        {hasActiveFilters(filters) && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(EMPTY_FILTERS)}>{t('action.clearFilters')}</button>
        )}
      </div>
    </section>
  );
}
