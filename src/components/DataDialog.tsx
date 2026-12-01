import { useRef, useState } from 'react';
import { useI18n, type TranslationKey } from '../i18n';
import { Modal } from './ui';
import { csvToItems, itemsToCsv, type ImportResult } from '../core/csv';
import { itemsToJson, jsonToItems, mergeItems } from '../core/json';
import { toISODate } from '../core/dates';
import type { ContentItem } from '../core/types';

export function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content.startsWith('{') || mime.includes('csv') ? (mime.includes('csv') ? '﻿' : '') + content : content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const ERRORS: Record<string, TranslationKey> = {
  CSV_NO_TITLE_COLUMN: 'io.errorCsv',
  JSON_INVALID: 'io.errorJson',
  JSON_NO_ITEMS: 'io.errorJsonItems',
  BAD_TYPE: 'io.errorType',
};

interface Props {
  items: ContentItem[];
  onReplace: (items: ContentItem[]) => void;
  onLoadDemo: () => void;
  onClear: () => void;
  onClose: () => void;
  notify: (msg: string) => void;
}

export function DataDialog({ items, onReplace, onLoadDemo, onClear, onClose, notify }: Props) {
  const { t } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [parsed, setParsed] = useState<ImportResult | null>(null);
  const [error, setError] = useState('');
  const stamp = toISODate(new Date());

  const exportJson = () => { download(`content-planner-${stamp}.json`, itemsToJson(items), 'application/json'); notify(t('io.exported', { count: items.length })); };
  const exportCsv = () => { download(`content-planner-${stamp}.csv`, itemsToCsv(items), 'text/csv'); notify(t('io.exported', { count: items.length })); };

  const onFile = async (file: File | undefined) => {
    setParsed(null); setError('');
    if (!file) return;
    try {
      const text = await file.text();
      const name = file.name.toLowerCase();
      if (name.endsWith('.json')) setParsed(jsonToItems(text));
      else if (name.endsWith('.csv')) setParsed(csvToItems(text));
      else throw new Error('BAD_TYPE');
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      setError(t(ERRORS[code] ?? 'io.errorGeneric'));
    }
  };

  const doImport = () => {
    if (!parsed) return;
    if (mode === 'replace' && items.length > 0 && !window.confirm(t('io.confirmReplace', { count: items.length }))) return;
    onReplace(mergeItems(items, parsed.items, mode));
    notify(t('io.done', { count: parsed.items.length }));
    onClose();
  };

  return (
    <Modal title={t('io.title')} onClose={onClose} wide>
      <div className="data-grid">
        <section>
          <h3>{t('action.export')}</h3>
          <p className="muted">{t('io.exportIntro')}</p>
          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={exportJson} disabled={!items.length}>{t('io.exportJson')}</button>
            <button type="button" className="btn" onClick={exportCsv} disabled={!items.length}>{t('io.exportCsv')}</button>
          </div>
        </section>

        <section>
          <h3>{t('action.import')}</h3>
          <p className="muted">{t('io.importIntro')}</p>
          <div className="field">
            <label htmlFor="import-file">{t('io.chooseFile')}</label>
            <input id="import-file" ref={fileRef} type="file" accept=".json,.csv,application/json,text/csv" onChange={(e) => void onFile(e.target.files?.[0])} />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {parsed && (
            <div className="import-preview" role="status">
              <p><strong>{t('io.preview', { count: parsed.items.length })}</strong></p>
              {parsed.skipped.length > 0 && <p className="muted">{t('io.skipped', { count: parsed.skipped.length })}</p>}
              <fieldset className="radio-group">
                <legend>{t('io.mode')}</legend>
                <label><input type="radio" name="mode" checked={mode === 'merge'} onChange={() => setMode('merge')} /> {t('io.modeMerge')}</label>
                <label><input type="radio" name="mode" checked={mode === 'replace'} onChange={() => setMode('replace')} /> {t('io.modeReplace')}</label>
              </fieldset>
              <button type="button" className="btn btn-primary" onClick={doImport} disabled={parsed.items.length === 0}>{t('io.confirm')}</button>
            </div>
          )}
        </section>

        <section className="data-danger">
          <h3>{t('data.title')}</h3>
          <p className="muted">{t('data.items', { count: items.length })} · {t('localOnly')}</p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => { onLoadDemo(); notify(t('data.demoLoaded')); onClose(); }}>{t('action.loadDemo')}</button>
            <button type="button" className="btn btn-danger" disabled={!items.length}
              onClick={() => { if (window.confirm(t('data.confirmClear'))) { onClear(); notify(t('data.cleared')); onClose(); } }}>
              {t('action.clearAll')}
            </button>
          </div>
        </section>
      </div>
    </Modal>
  );
}
