import { describe, expect, it } from 'vitest';
import { addDays, addMonths, buildMonthGrid, isISODate, toISODate } from './dates';
import { csvToItems, escapeCell, itemsToCsv, parseCsv } from './csv';
import { itemsToJson, jsonToItems, mergeItems } from './json';
import { filterItems, hasActiveFilters } from './filters';
import { compareItems, createItem, emptyDraft, normalizeItem, parseTags } from './items';
import { buildDemoItems } from './demo';
import { EMPTY_FILTERS, type ContentItem } from './types';
import { loadItems, loadPrefs, saveItems, savePrefs } from './storage';

const mk = (over: Partial<ContentItem> = {}): ContentItem => ({
  ...createItem({ ...emptyDraft('2026-03-10'), title: 'Hello' }, new Date('2026-01-01T00:00:00Z')),
  id: 'a',
  ...over,
});

describe('dates', () => {
  it('validates strict ISO dates', () => {
    expect(isISODate('2026-02-28')).toBe(true);
    expect(isISODate('2026-02-31')).toBe(false);
    expect(isISODate('2026-2-3')).toBe(false);
    expect(isISODate(null)).toBe(false);
  });
  it('adds days across month/year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('adds months with wrap-around', () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });
  it('builds a Monday-first month grid', () => {
    const grid = buildMonthGrid(2026, 1, '2026-02-10'); // Feb 2026 starts on Sunday
    expect(grid[0]![0]!.date).toBe('2026-01-26');
    expect(grid[0]![6]!.date).toBe('2026-02-01');
    expect(grid.flat().filter((c) => c.isToday)).toHaveLength(1);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    expect(grid.flat().filter((c) => c.inMonth)).toHaveLength(28);
  });
  it('builds a Sunday-first grid', () => {
    expect(buildMonthGrid(2026, 1, '2026-02-10', 0)[0]![0]!.date).toBe('2026-02-01');
  });
  it('formats local dates', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('items', () => {
  it('parses tags', () => {
    expect(parseTags('#one, two;two\n three ')).toEqual(['one', 'two', 'three']);
  });
  it('normalizes untrusted input with safe fallbacks', () => {
    const it = normalizeItem({ title: ' T ', platform: 'INSTAGRAM', status: 'nope', date: '2026-13-01', tags: 'a, b' })!;
    expect(it.title).toBe('T');
    expect(it.platform).toBe('instagram');
    expect(it.status).toBe('idea');
    expect(it.date).toBeNull();
    expect(it.tags).toEqual(['a', 'b']);
    expect(it.id).toBeTruthy();
  });
  it('rejects items without title or non-objects', () => {
    expect(normalizeItem({ title: '  ' })).toBeNull();
    expect(normalizeItem('x')).toBeNull();
    expect(normalizeItem(null)).toBeNull();
  });
  it('sorts scheduled before unscheduled', () => {
    const list = [mk({ id: 'u', date: null }), mk({ id: 'b', date: '2026-03-12' }), mk({ id: 'a', date: '2026-03-10' })];
    expect(list.sort(compareItems).map((i) => i.id)).toEqual(['a', 'b', 'u']);
  });
});

describe('filters', () => {
  const items = [
    mk({ id: '1', platform: 'instagram', status: 'idea', date: '2026-03-01', title: 'Alpha', tags: ['x'] }),
    mk({ id: '2', platform: 'tiktok', status: 'published', date: '2026-03-15', title: 'Beta' }),
    mk({ id: '3', platform: 'tiktok', status: 'idea', date: null, title: 'Gamma', notes: 'secret sauce' }),
  ];
  const ids = (f: Partial<typeof EMPTY_FILTERS>) => filterItems(items, { ...EMPTY_FILTERS, ...f }).map((i) => i.id);
  it('returns everything with empty filters', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(ids({})).toEqual(['1', '2', '3']);
  });
  it('filters by platform, status and text (case-insensitive, incl. notes/tags)', () => {
    expect(ids({ platforms: ['tiktok'] })).toEqual(['2', '3']);
    expect(ids({ statuses: ['idea'] })).toEqual(['1', '3']);
    expect(ids({ query: 'SECRET' })).toEqual(['3']);
    expect(ids({ query: 'x' })).toContain('1');
  });
  it('filters by date range and excludes unscheduled when a bound is set', () => {
    expect(ids({ from: '2026-03-10' })).toEqual(['2']);
    expect(ids({ to: '2026-03-10' })).toEqual(['1']);
    expect(ids({ from: '2026-03-01', to: '2026-03-31' })).toEqual(['1', '2']);
  });
  it('combines filters with AND', () => {
    expect(ids({ platforms: ['tiktok'], statuses: ['idea'] })).toEqual(['3']);
  });
});

describe('csv', () => {
  it('parses quotes, embedded commas, newlines and BOM', () => {
    const rows = parseCsv('﻿a,b\r\n"x, y","line1\nline2"\r\n"he said ""hi""",z\r\n');
    expect(rows).toEqual([['a', 'b'], ['x, y', 'line1\nline2'], ['he said "hi"', 'z']]);
  });
  it('detects semicolon delimiter (Spanish Excel)', () => {
    expect(parseCsv('title;platform\nHola;tiktok')).toEqual([['title', 'platform'], ['Hola', 'tiktok']]);
  });
  it('escapes formula-injection cells', () => {
    expect(escapeCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(escapeCell('+1')).toBe("'+1");
    expect(escapeCell('plain')).toBe('plain');
    expect(escapeCell('a,b')).toBe('"a,b"');
  });
  it('round-trips items including tricky text', () => {
    const original = [
      mk({ id: 'r1', title: '=cmd|calc', notes: 'multi\nline, "quoted"', tags: ['a', 'b'], copy: '- bullet' }),
      mk({ id: 'r2', title: 'Ñandú ☕', date: null, status: 'review', platform: 'linkedin' }),
    ];
    const back = csvToItems(itemsToCsv(original)).items;
    expect(back).toEqual(original);
  });
  it('reports skipped rows and requires a title column', () => {
    const r = csvToItems('title,platform\nGood,tiktok\n,instagram\n');
    expect(r.items).toHaveLength(1);
    expect(r.skipped).toEqual([2]);
    expect(() => csvToItems('foo,bar\n1,2')).toThrow('CSV_NO_TITLE_COLUMN');
  });
});

describe('json', () => {
  it('round-trips through the envelope', () => {
    const items = buildDemoItems(new Date('2026-05-10T12:00:00'));
    expect(jsonToItems(itemsToJson(items)).items).toEqual(items);
  });
  it('accepts a bare array and skips invalid entries', () => {
    const r = jsonToItems(JSON.stringify([{ title: 'ok' }, { nope: 1 }, 5]));
    expect(r.items).toHaveLength(1);
    expect(r.skipped).toEqual([2, 3]);
  });
  it('throws typed errors', () => {
    expect(() => jsonToItems('not json')).toThrow('JSON_INVALID');
    expect(() => jsonToItems('{"a":1}')).toThrow('JSON_NO_ITEMS');
  });
  it('merges by id or replaces', () => {
    const a = mk({ id: '1', title: 'old' });
    const b = mk({ id: '1', title: 'new' });
    const c = mk({ id: '2' });
    expect(mergeItems([a], [b, c], 'merge').map((i) => i.title + i.id)).toEqual(['new1', 'Hello2']);
    expect(mergeItems([a], [c], 'replace')).toEqual([c]);
  });
});

describe('demo + storage', () => {
  it('demo data is relative to today and has unique ids', () => {
    const items = buildDemoItems(new Date(2026, 5, 15));
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    expect(items.some((i) => i.date === '2026-06-15')).toBe(true);
    expect(items.some((i) => i.date === null)).toBe(true);
  });
  it('persists and reloads items, dropping corrupt entries', () => {
    saveItems([mk({ id: 'p' })]);
    expect(loadItems().map((i) => i.id)).toEqual(['p']);
    localStorage.setItem('tcp:items:v1', '{broken');
    expect(loadItems()).toEqual([]);
  });
  it('persists prefs and validates values', () => {
    savePrefs({ theme: 'dark', lang: 'es', view: 'board', seeded: true });
    expect(loadPrefs()).toEqual({ theme: 'dark', lang: 'es', view: 'board', seeded: true });
    localStorage.setItem('tcp:prefs:v1', JSON.stringify({ theme: 'neon', lang: 'fr', view: 'x' }));
    expect(loadPrefs().theme).toBe('system');
    expect(loadPrefs().view).toBe('calendar');
  });
});
