import { useI18n } from '../i18n';
import type { Lang, Prefs, ThemePref } from '../core/storage';

export type View = Prefs['view'];
const VIEWS: View[] = ['calendar', 'board', 'list'];

interface Props {
  view: View;
  onView: (v: View) => void;
  onNew: () => void;
  onData: () => void;
  theme: ThemePref;
  onTheme: (t: ThemePref) => void;
  lang: Lang;
  onLang: (l: Lang) => void;
}

export function Header({ view, onView, onNew, onData, theme, onTheme, lang, onLang }: Props) {
  const { t } = useI18n();
  return (
    <header className="app-header">
      <div className="brand">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={32} height={32} />
        <div>
          <h1>{t('appName')}</h1>
          <p className="muted small">{t('tagline')}</p>
        </div>
      </div>

      <nav aria-label={t('nav.views')} className="tabs" role="tablist">
        {VIEWS.map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} className="tab" onClick={() => onView(v)}>
            {t(`nav.${v}`)}
          </button>
        ))}
      </nav>

      <div className="header-actions">
        <label className="sr-only" htmlFor="lang-select">{t('settings.language')}</label>
        <select id="lang-select" className="select-sm" value={lang} onChange={(e) => onLang(e.target.value as Lang)}>
          <option value="en">English</option>
          <option value="es">Español</option>
        </select>
        <label className="sr-only" htmlFor="theme-select">{t('settings.theme')}</label>
        <select id="theme-select" className="select-sm" value={theme} onChange={(e) => onTheme(e.target.value as ThemePref)}>
          <option value="system">{t('settings.themeSystem')}</option>
          <option value="light">{t('settings.themeLight')}</option>
          <option value="dark">{t('settings.themeDark')}</option>
        </select>
        <button type="button" className="btn" onClick={onData}>{t('io.title')}</button>
        <button type="button" className="btn btn-primary" onClick={onNew}>+ {t('action.new')}</button>
      </div>
    </header>
  );
}
