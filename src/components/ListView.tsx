import { useI18n } from '../i18n';
import { PlatformBadge, StatusBadge } from './ui';
import type { ContentItem } from '../core/types';

export function ListView({ items, onOpen }: { items: ContentItem[]; onOpen: (i: ContentItem) => void }) {
  const { t, locale } = useI18n();
  if (items.length === 0) return <p className="muted empty">{t('list.empty')}</p>;
  const fmt = (d: string) => new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${d}T00:00:00`));
  return (
    <div className="table-wrap">
      <table className="list-table">
        <thead>
          <tr>
            <th scope="col">{t('field.date')}</th>
            <th scope="col">{t('field.title')}</th>
            <th scope="col">{t('field.platform')}</th>
            <th scope="col">{t('field.format')}</th>
            <th scope="col">{t('field.status')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <td data-label={t('field.date')}>{it.date ? fmt(it.date) : <span className="muted">{t('list.unscheduled')}</span>}</td>
              <th scope="row" data-label={t('field.title')}>
                <button type="button" className="link-btn" onClick={() => onOpen(it)}>{it.title}</button>
              </th>
              <td data-label={t('field.platform')}><PlatformBadge platform={it.platform} /></td>
              <td data-label={t('field.format')}>{t(`format.${it.format}`)}</td>
              <td data-label={t('field.status')}><StatusBadge status={it.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
