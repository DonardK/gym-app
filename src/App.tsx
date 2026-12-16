import { useEffect, useState } from 'react';
import { Animated } from './drawings';
import { todayItems, videoUrl, type Item, type Lang } from './exercises';
import { makeT, type Key } from './i18n';
import { dateKey, nextWorkout, today, toggle, type Saved } from './logic';

const KEY = 'palestra';
type Stored = Saved & { language?: Lang };

const load = (): Stored => {
  try { return { day: null, lastDone: null, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { day: null, lastDone: null }; }
};

export default function App() {
  const [store, setStore] = useState<Stored>(load);
  const [open, setOpen] = useState<string>(); // item id, or 'settings'
  const [date, setDate] = useState(() => dateKey(new Date()));

  const save = (next: Stored) => { setStore(next); localStorage.setItem(KEY, JSON.stringify(next)); };

  // the app may stay open overnight: re-check the date when it comes back to the screen
  useEffect(() => {
    const check = () => setDate(dateKey(new Date()));
    document.addEventListener('visibilitychange', check);
    void navigator.storage?.persist?.();
    return () => document.removeEventListener('visibilitychange', check);
  }, []);

  useEffect(() => { document.documentElement.lang = store.language ?? 'it'; }, [store.language]);

  if (!store.language) {
    return (
      <div className="screen">
        <div className="body first">
          <h1>Lingua · Gjuha</h1>
          <button className="btn primary" onClick={() => save({ ...store, language: 'it' })}>Italiano</button>
          <button className="btn primary" onClick={() => save({ ...store, language: 'sq' })}>Shqip</button>
        </div>
      </div>
    );
  }

  const lang = store.language;
  const t = makeT(lang);
  const rolled = today(store, date);
  if (rolled !== store) save({ ...store, ...rolled });
  const day = rolled.day!;
  const items = todayItems(day.workout);
  const tick = (id: string) => save({ ...store, ...rolled, day: toggle(day, id, items.map((i) => i.id)) });
  const wName = (w: typeof day.workout) => t(`w.${w}` as Key);

  if (open === 'settings') return <Settings lang={lang} t={t} onLang={(language) => save({ ...store, language })} onBack={() => setOpen(undefined)} />;
  const item = items.find((i) => i.id === open);
  if (item) {
    const done = day.ticks.includes(item.id);
    return <Detail item={item} lang={lang} t={t} done={done} onBack={() => setOpen(undefined)} onTick={() => { tick(item.id); setOpen(undefined); }} />;
  }

  return (
    <div className="screen">
      <div className="body first">
        <div className="top-row">
          <span className="muted">{t('home.today')}</span>
          <button className="link" onClick={() => setOpen('settings')}>⚙ {t('settings.open')}</button>
        </div>
        <div className="workout-name">{wName(day.workout)}</div>
        <div className="muted">{t(`wsub.${day.workout}` as Key)}</div>
        {day.finished ? (
          <div className="card done">
            <h2>{t('home.done')}</h2>
            <p>{t('home.next', { name: wName(nextWorkout(day.workout)) })}</p>
          </div>
        ) : (
          <p className="hint">{t('home.hint')} <span className="muted">· {t('home.progress', { n: day.ticks.length, total: items.length })}</span></p>
        )}
        {items.map((it) => {
          const done = day.ticks.includes(it.id);
          return (
            <div key={it.id} className={`item${done ? ' ticked' : ''}`}>
              <button className="item-main" onClick={() => setOpen(it.id)}>
                <Animated id={it.id} size={84} />
                <span className="item-text">
                  <span className="item-name">{it.name[lang]}</span>
                  <span className="muted">{it.dose[lang]}</span>
                </span>
              </button>
              <button className="tick" aria-label={t('tick.label')} aria-pressed={done} onClick={() => tick(it.id)}>✓</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type T = ReturnType<typeof makeT>;

function Detail({ item, lang, t, done, onBack, onTick }: { item: Item; lang: Lang; t: T; done: boolean; onBack: () => void; onTick: () => void }) {
  const h = item.howTo[lang];
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="screen">
      <div className="body first">
        <button className="link" onClick={onBack}>{t('common.back')}</button>
        <h1>{item.name[lang]}</h1>
        <p className="dose">{item.dose[lang]}</p>
        <div className="big-drawing"><Animated id={item.id} /></div>
        <h2>{t('howto.setup')}</h2>
        <p>{h.setup}</p>
        <h2>{t('howto.movement')}</h2>
        <ol>{h.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        <h2>{t('howto.mistake')}</h2>
        <p>{h.mistake}</p>
        {item.search && (
          <>
            <p className="muted">{t('howto.weight')}</p>
            <p className="muted">{t('howto.tempo')}</p>
            <a className="btn secondary" href={videoUrl(item.search)} target="_blank" rel="noopener noreferrer">▶ {t('howto.video')}</a>
          </>
        )}
      </div>
      <div className="bottom">
        <button className={`btn ${done ? 'secondary' : 'primary'}`} onClick={onTick}>{done ? t('detail.undo') : t('detail.done')}</button>
      </div>
    </div>
  );
}

function Settings({ lang, t, onLang, onBack }: { lang: Lang; t: T; onLang: (l: Lang) => void; onBack: () => void }) {
  const steps = (k: Key) => <ol>{t(k).split('\n').map((x) => <li key={x}>{x}</li>)}</ol>;
  return (
    <div className="screen">
      <div className="body first">
        <button className="link" onClick={onBack}>{t('common.back')}</button>
        <h1>{t('settings.title')}</h1>
        <h2>{t('settings.lang')}</h2>
        <div className="row">
          <button className={`btn ${lang === 'it' ? 'primary' : 'secondary'}`} onClick={() => onLang('it')}>Italiano</button>
          <button className={`btn ${lang === 'sq' ? 'primary' : 'secondary'}`} onClick={() => onLang('sq')}>Shqip</button>
        </div>
        <h2>{t('install.title')}</h2>
        <h3>{t('install.iphone')}</h3>
        {steps('install.iSteps')}
        <h3>{t('install.android')}</h3>
        {steps('install.aSteps')}
      </div>
    </div>
  );
}
