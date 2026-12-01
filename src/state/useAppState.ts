import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { compareItems, createItem } from '../core/items';
import { filterItems } from '../core/filters';
import { buildDemoItems } from '../core/demo';
import { loadItems, loadPrefs, saveItems, savePrefs, type Prefs } from '../core/storage';
import { STATUSES, EMPTY_FILTERS, type ContentItem, type Filters, type ISODate, type ItemDraft, type Status } from '../core/types';

type Action =
  | { type: 'add'; item: ContentItem }
  | { type: 'update'; id: string; patch: Partial<ItemDraft> }
  | { type: 'delete'; id: string }
  | { type: 'set'; items: ContentItem[] };

export function itemsReducer(state: ContentItem[], action: Action): ContentItem[] {
  switch (action.type) {
    case 'add':
      return [...state, action.item];
    case 'update':
      return state.map((i) => (i.id === action.id ? { ...i, ...action.patch, updatedAt: new Date().toISOString() } : i));
    case 'delete':
      return state.filter((i) => i.id !== action.id);
    case 'set':
      return action.items;
  }
}

/** Single source of truth: items (persisted), filters, preferences. */
export function useAppState() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [items, dispatch] = useReducer(itemsReducer, undefined, loadItems);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [storageError, setStorageError] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setStorageError(!saveItems(items));
  }, [items]);
  useEffect(() => { savePrefs(prefs); }, [prefs]);

  const sorted = useMemo(() => [...items].sort(compareItems), [items]);
  const visible = useMemo(() => filterItems(sorted, filters), [sorted, filters]);

  const add = useCallback((draft: ItemDraft) => {
    const item = createItem(draft);
    dispatch({ type: 'add', item });
    return item;
  }, []);
  const update = useCallback((id: string, patch: Partial<ItemDraft>) => dispatch({ type: 'update', id, patch }), []);
  const remove = useCallback((id: string) => dispatch({ type: 'delete', id }), []);
  const replaceAll = useCallback((next: ContentItem[]) => dispatch({ type: 'set', items: next }), []);
  const move = useCallback((id: string, date: ISODate | null) => dispatch({ type: 'update', id, patch: { date } }), []);
  const setStatus = useCallback((id: string, status: Status) => dispatch({ type: 'update', id, patch: { status } }), []);
  const advance = useCallback((item: ContentItem) => {
    const next = STATUSES[Math.min(STATUSES.indexOf(item.status) + 1, STATUSES.length - 1)]!;
    dispatch({ type: 'update', id: item.id, patch: { status: next } });
  }, []);
  const loadDemo = useCallback(() => {
    dispatch({ type: 'set', items: buildDemoItems() });
    setPrefs((p) => ({ ...p, seeded: true }));
  }, []);
  const dismissWelcome = useCallback(() => setPrefs((p) => ({ ...p, seeded: true })), []);

  return { items, sorted, visible, filters, setFilters, prefs, setPrefs, storageError, add, update, remove, replaceAll, move, setStatus, advance, loadDemo, dismissWelcome };
}
export type AppState = ReturnType<typeof useAppState>;
