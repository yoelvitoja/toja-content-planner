import { newId } from './id';
import { isFormat, isPlatform, isStatus, type ContentItem, type ItemDraft } from './types';
import { isISODate } from './dates';

export const MAX_TEXT = 50_000;

export function emptyDraft(date: string | null = null): ItemDraft {
  return { title: '', platform: 'instagram', status: 'idea', format: 'reel', date, notes: '', script: '', copy: '', tags: [] };
}

export function createItem(draft: ItemDraft, now: Date = new Date()): ContentItem {
  const ts = now.toISOString();
  return { ...draft, id: newId(), createdAt: ts, updatedAt: ts };
}

export function parseTags(input: string): string[] {
  const seen = new Set<string>();
  for (const raw of input.split(/[,;\n]/)) {
    const t = raw.trim().replace(/^#+/, '').trim();
    if (t) seen.add(t);
  }
  return [...seen];
}

const str = (v: unknown, max = MAX_TEXT): string => (typeof v === 'string' ? v.slice(0, max) : '');

/**
 * Turn an untrusted value (parsed JSON / CSV row / localStorage) into a valid
 * ContentItem, or `null` if it has no usable title. Unknown enum values fall
 * back to safe defaults so a slightly-off file never crashes the app.
 */
export function normalizeItem(raw: unknown, now: Date = new Date()): ContentItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const title = str(r.title, 300).trim();
  if (!title) return null;
  const iso = now.toISOString();
  const lower = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase() : v);
  const date = typeof r.date === 'string' && isISODate(r.date.trim()) ? r.date.trim() : null;
  const tags = Array.isArray(r.tags)
    ? r.tags.filter((t): t is string => typeof t === 'string').flatMap((t) => parseTags(t))
    : typeof r.tags === 'string'
      ? parseTags(r.tags)
      : [];
  const ts = (v: unknown) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : iso);
  return {
    id: typeof r.id === 'string' && r.id.trim() ? r.id.trim().slice(0, 100) : newId(),
    title,
    platform: isPlatform(lower(r.platform)) ? (lower(r.platform) as ContentItem['platform']) : 'other',
    status: isStatus(lower(r.status)) ? (lower(r.status) as ContentItem['status']) : 'idea',
    format: isFormat(lower(r.format)) ? (lower(r.format) as ContentItem['format']) : 'other',
    date,
    notes: str(r.notes),
    script: str(r.script),
    copy: str(r.copy),
    tags: [...new Set(tags)],
    createdAt: ts(r.createdAt),
    updatedAt: ts(r.updatedAt),
  };
}

/** Sort for list views: scheduled items by date, then unscheduled by recency. */
export function compareItems(a: ContentItem, b: ContentItem): number {
  if (a.date && b.date) return a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? -1 : 1;
  if (a.date) return -1;
  if (b.date) return 1;
  return a.updatedAt < b.updatedAt ? 1 : -1;
}
