import { normalizeItem } from './items';
import type { ContentItem } from './types';
import type { ImportResult } from './csv';

export const EXPORT_FORMAT = 'toja-content-planner';
export const EXPORT_VERSION = 1;

export interface ExportFile {
  format: typeof EXPORT_FORMAT;
  version: number;
  exportedAt: string;
  items: ContentItem[];
}

export function itemsToJson(items: ContentItem[], now: Date = new Date()): string {
  const file: ExportFile = { format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: now.toISOString(), items };
  return JSON.stringify(file, null, 2) + '\n';
}

/** Accepts our envelope or a bare array of items. Throws `JSON_INVALID` / `JSON_NO_ITEMS`. */
export function jsonToItems(text: string, now: Date = new Date()): ImportResult {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('JSON_INVALID'); }
  const list = Array.isArray(data) ? data : (data as { items?: unknown } | null)?.items;
  if (!Array.isArray(list)) throw new Error('JSON_NO_ITEMS');
  const items: ContentItem[] = [];
  const skipped: number[] = [];
  list.forEach((raw, idx) => {
    const item = normalizeItem(raw, now);
    if (item) items.push(item); else skipped.push(idx + 1);
  });
  return { items, skipped };
}

/**
 * Merge imported items into existing ones. Same id → the imported version wins;
 * new ids are appended. `replace` discards everything that was there.
 */
export function mergeItems(existing: ContentItem[], incoming: ContentItem[], mode: 'merge' | 'replace'): ContentItem[] {
  if (mode === 'replace') return incoming;
  const map = new Map(existing.map((i) => [i.id, i]));
  for (const it of incoming) map.set(it.id, it);
  return [...map.values()];
}
