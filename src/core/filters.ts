import type { ContentItem, Filters } from './types';

export function hasActiveFilters(f: Filters): boolean {
  return Boolean(f.query.trim() || f.platforms.length || f.statuses.length || f.from || f.to);
}

export function matchesFilters(item: ContentItem, f: Filters): boolean {
  if (f.platforms.length && !f.platforms.includes(item.platform)) return false;
  if (f.statuses.length && !f.statuses.includes(item.status)) return false;
  if (f.from || f.to) {
    if (!item.date) return false;
    if (f.from && item.date < f.from) return false;
    if (f.to && item.date > f.to) return false;
  }
  const q = f.query.trim().toLowerCase();
  if (q) {
    const hay = [item.title, item.notes, item.script, item.copy, item.tags.join(' ')].join('\n').toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export const filterItems = (items: ContentItem[], f: Filters): ContentItem[] =>
  hasActiveFilters(f) ? items.filter((i) => matchesFilters(i, f)) : items;
