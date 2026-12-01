import { useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import { Modal } from './ui';
import { emptyDraft, parseTags } from '../core/items';
import { isISODate } from '../core/dates';
import { FORMATS, PLATFORMS, STATUSES, type ContentItem, type Format, type ItemDraft, type Platform, type Status } from '../core/types';

interface Props {
  /** Existing item to edit, or `null` to create. */
  item: ContentItem | null;
  /** Prefill date for new items. */
  defaultDate?: string | null;
  onSave: (draft: ItemDraft, id: string | null) => void;
  onDelete: (item: ContentItem) => void;
  onDuplicate: (item: ContentItem) => void;
  onClose: () => void;
}

export function ItemEditor({ item, defaultDate = null, onSave, onDelete, onDuplicate, onClose }: Props) {
  const { t } = useI18n();
  const base: ItemDraft = item ?? emptyDraft(defaultDate);
  const [title, setTitle] = useState(base.title);
  const [platform, setPlatform] = useState<Platform>(base.platform);
  const [status, setStatus] = useState<Status>(base.status);
  const [format, setFormat] = useState<Format>(base.format);
  const [date, setDate] = useState(base.date ?? '');
  const [tags, setTags] = useState(base.tags.join(', '));
  const [notes, setNotes] = useState(base.notes);
  const [script, setScript] = useState(base.script);
  const [copy, setCopy] = useState(base.copy);
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError(t('editor.titleRequired')); return; }
    onSave(
      { title: title.trim(), platform, status, format, date: isISODate(date) ? date : null, tags: parseTags(tags), notes, script, copy },
      item?.id ?? null,
    );
  };

  return (
    <Modal title={item ? t('editor.editTitle') : t('editor.newTitle')} onClose={onClose} wide>
      <form onSubmit={submit} noValidate className="form">
        <div className="field">
          <label htmlFor="e-title">{t('field.title')} *</label>
          <input id="e-title" value={title} maxLength={300} aria-invalid={Boolean(error)} aria-describedby={error ? 'e-title-err' : undefined}
            onChange={(e) => { setTitle(e.target.value); if (error) setError(''); }} />
          {error && <p id="e-title-err" className="error" role="alert">{error}</p>}
        </div>

        <div className="grid-4">
          <div className="field">
            <label htmlFor="e-platform">{t('field.platform')}</label>
            <select id="e-platform" value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
              {PLATFORMS.map((p) => <option key={p} value={p}>{t(`platform.${p}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="e-status">{t('field.status')}</label>
            <select id="e-status" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="e-format">{t('field.format')}</label>
            <select id="e-format" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
              {FORMATS.map((f) => <option key={f} value={f}>{t(`format.${f}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="e-date">{t('field.date')}</label>
            <input id="e-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-describedby="e-date-hint" />
          </div>
        </div>
        <p id="e-date-hint" className="muted small">{t('editor.unscheduled')}</p>

        <div className="field">
          <label htmlFor="e-tags">{t('field.tags')} <span className="muted small">({t('field.tagsHint')})</span></label>
          <input id="e-tags" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="e-notes">{t('field.notes')}</label>
          <textarea id="e-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="e-script">{t('field.script')}</label>
            <textarea id="e-script" rows={7} value={script} onChange={(e) => setScript(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="e-copy">{t('field.copy')}</label>
            <textarea id="e-copy" rows={7} value={copy} onChange={(e) => setCopy(e.target.value)} />
            <span className="muted small">{t('field.chars', { count: copy.length })}</span>
          </div>
        </div>

        <footer className="modal-foot">
          {item && (
            <div className="foot-left">
              <button type="button" className="btn btn-danger" onClick={() => onDelete(item)}>{t('action.delete')}</button>
              <button type="button" className="btn" onClick={() => onDuplicate(item)}>{t('action.duplicate')}</button>
            </div>
          )}
          <button type="button" className="btn" onClick={onClose}>{t('action.cancel')}</button>
          <button type="submit" className="btn btn-primary">{t('action.save')}</button>
        </footer>
      </form>
    </Modal>
  );
}
