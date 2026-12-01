import { normalizeItem } from './items';
import type { ContentItem } from './types';

export const CSV_COLUMNS = [
  'id', 'title', 'platform', 'status', 'format', 'date', 'tags', 'notes', 'script', 'copy', 'createdAt', 'updatedAt',
] as const;

const FORMULA_START = /^[=+\-@\t\r]/;

/**
 * Spreadsheet apps execute cells that start with = + - @ as formulas. We prefix
 * such cells with an apostrophe on export (OWASP "CSV injection") and strip it
 * again on import, so data round-trips unchanged.
 */
export function escapeCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function unescapeFormula(value: string): string {
  return /^'[=+\-@\t\r]/.test(value) ? value.slice(1) : value;
}

export function itemsToCsv(items: ContentItem[]): string {
  const rows = items.map((it) =>
    CSV_COLUMNS.map((c) => {
      const v = c === 'tags' ? it.tags.join(', ') : (it[c] ?? '');
      return escapeCell(String(v));
    }).join(','),
  );
  return [CSV_COLUMNS.join(','), ...rows].join('\r\n') + '\r\n';
}

/** RFC 4180 parser: quoted fields, escaped quotes, embedded newlines, CRLF/LF, optional BOM. */
export function parseCsv(text: string, delimiter?: string): string[][] {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const d = delimiter ?? detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"' && field === '') {
      inQuotes = true;
    } else if (ch === d) {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

/** Excel in Spanish locales saves `;`-separated CSV; detect it from the header line. */
function detectDelimiter(text: string): string {
  const header = text.replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0] ?? '';
  const count = (c: string) => header.split(c).length - 1;
  return count(';') > count(',') ? ';' : ',';
}

export interface ImportResult {
  items: ContentItem[];
  /** 1-based data-row numbers that were skipped (missing/invalid title). */
  skipped: number[];
}

export function csvToItems(text: string, now: Date = new Date()): ImportResult {
  const rows = parseCsv(text);
  const canonical = new Map<string, string>(CSV_COLUMNS.map((c) => [c.toLowerCase(), c]));
  const header = rows[0]?.map((h) => canonical.get(h.trim().toLowerCase()) ?? h.trim().toLowerCase()) ?? [];
  if (!header.includes('title')) throw new Error('CSV_NO_TITLE_COLUMN');
  const items: ContentItem[] = [];
  const skipped: number[] = [];
  rows.slice(1).forEach((cells, idx) => {
    const rec: Record<string, string> = {};
    header.forEach((h, i) => { rec[h] = unescapeFormula(cells[i] ?? ''); });
    const item = normalizeItem(rec, now);
    if (item) items.push(item); else skipped.push(idx + 1);
  });
  return { items, skipped };
}
