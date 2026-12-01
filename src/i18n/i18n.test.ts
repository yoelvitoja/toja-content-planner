import { describe, expect, it } from 'vitest';
import { en } from './en';
import { es } from './es';
import { translate } from './index';

describe('i18n', () => {
  it('Spanish defines exactly the same keys as English', () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });
  it('has no empty translations', () => {
    for (const [k, v] of Object.entries(es)) expect(v.trim(), k).not.toBe('');
  });
  it('keeps placeholders identical across languages', () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const k of Object.keys(en) as (keyof typeof en)[]) expect(ph(es[k]), k).toBe(ph(en[k]));
  });
  it('interpolates variables and leaves unknown ones', () => {
    expect(translate('en', 'filters.results', { count: 2, total: 5 })).toBe('2 of 5 items');
    expect(translate('es', 'filters.results', { count: 2, total: 5 })).toBe('2 de 5 piezas');
    expect(translate('en', 'filters.results', { count: 2 })).toBe('2 of {total} items');
  });
});
