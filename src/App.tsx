import { useCallback, useEffect, useState } from 'react';
import { I18nProvider, useI18n } from './i18n';
import { useAppState, type AppState } from './state/useAppState';
import { useTheme } from './state/useTheme';
import { Header } from './components/Header';
import { FiltersBar } from './components/FiltersBar';
import { CalendarView } from './components/CalendarView';
import { BoardView } from './components/BoardView';
import { ListView } from './components/ListView';
import { ItemEditor } from './components/ItemEditor';
import { DataDialog } from './components/DataDialog';
import type { ContentItem, ISODate, ItemDraft } from './core/types';

type EditorState = { item: ContentItem | null; date: ISODate | null } | null;

function Shell({ app }: { app: AppState }) {
  const { t } = useI18n();
  const { prefs, setPrefs } = app;
  const [editor, setEditor] = useState<EditorState>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [toast, setToast] = useState('');

  useTheme(prefs.theme);
  useEffect(() => { document.documentElement.lang = prefs.lang; document.title = t('appName'); }, [prefs.lang, t]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 4000); return () => clearTimeout(id); }, [toast]);

  const notify = useCallback((m: string) => setToast(m), []);
  const openNew = (date: ISODate | null = null) => setEditor({ item: null, date });
  const closeEditor = () => setEditor(null);

  const save = (draft: ItemDraft, id: string | null) => {
    if (id) app.update(id, draft); else app.add(draft);
    closeEditor();
  };
  const remove = (item: ContentItem) => {
    if (window.confirm(t('editor.confirmDelete', { title: item.title }))) { app.remove(item.id); closeEditor(); }
  };
  const duplicate = (item: ContentItem) => {
    const { id: _id, createdAt: _c, updatedAt: _u, ...draft } = item;
    void _id; void _c; void _u;
    app.add({ ...draft, title: `${item.title} (copy)`, status: 'idea' });
    closeEditor();
  };

  const showWelcome = !prefs.seeded && app.items.length === 0;

  return (
    <div className="app">
      <Header
        view={prefs.view} onView={(view) => setPrefs({ ...prefs, view })}
        onNew={() => openNew()} onData={() => setDataOpen(true)}
        theme={prefs.theme} onTheme={(theme) => setPrefs({ ...prefs, theme })}
        lang={prefs.lang} onLang={(lang) => setPrefs({ ...prefs, lang })}
      />

      <main id="main">
        {showWelcome && (
          <section className="welcome" aria-labelledby="welcome-title">
            <h2 id="welcome-title">{t('welcome.title')}</h2>
            <p>{t('welcome.body')}</p>
            <div className="btn-row">
              <button type="button" className="btn btn-primary" onClick={app.loadDemo}>{t('welcome.demo')}</button>
              <button type="button" className="btn" onClick={app.dismissWelcome}>{t('welcome.empty')}</button>
            </div>
          </section>
        )}

        {app.storageError && <p className="banner error" role="alert">{t('data.storageError')}</p>}

        <FiltersBar filters={app.filters} onChange={app.setFilters} shown={app.visible.length} total={app.items.length} />

        {prefs.view === 'calendar' && <CalendarView items={app.visible} onOpen={(item) => setEditor({ item, date: null })} onAdd={openNew} onMove={app.move} />}
        {prefs.view === 'board' && <BoardView items={app.visible} onOpen={(item) => setEditor({ item, date: null })} onStatus={app.setStatus} onAdvance={app.advance} />}
        {prefs.view === 'list' && <ListView items={app.visible} onOpen={(item) => setEditor({ item, date: null })} />}
      </main>

      <footer className="app-footer">
        <span>{t('localOnly')}</span>
        <span>
          {t('footer.license')} · <a href="https://github.com/yoelvitoja/toja-content-planner" target="_blank" rel="noopener noreferrer">{t('footer.source')}</a>
        </span>
      </footer>

      <div className="toast" role="status" aria-live="polite">{toast}</div>

      {editor && <ItemEditor key={editor.item?.id ?? 'new'} item={editor.item} defaultDate={editor.date} onSave={save} onDelete={remove} onDuplicate={duplicate} onClose={closeEditor} />}
      {dataOpen && (
        <DataDialog items={app.items} onReplace={app.replaceAll} onLoadDemo={app.loadDemo} onClear={() => app.replaceAll([])} onClose={() => setDataOpen(false)} notify={notify} />
      )}
    </div>
  );
}

export default function App() {
  const app = useAppState();
  return (
    <I18nProvider lang={app.prefs.lang}>
      <Shell app={app} />
    </I18nProvider>
  );
}
