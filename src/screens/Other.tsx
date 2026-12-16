import { useState } from 'react';
import { DEFAULTS, exportBackup, importBackup, resetAll, setKV, type KVMap, type Session, type WeighIn } from '../db';
import { EXERCISES, type Lang } from '../exercises';
import { useLang, useT } from '../i18n';
import { dateKey, type ExState } from '../logic';
import { Screen, Stepper, fmtNum } from '../ui';
import { WeighList } from './Home';

const Back = ({ onBack }: { onBack: () => void }) => {
  const t = useT();
  return <button className="link" onClick={onBack}>{t('common.back')}</button>;
};
const fmtDate = (key: string) => key.split('-').reverse().join('/');

export function LanguagePick({ onPick }: { onPick: (l: Lang) => void }) {
  return (
    <Screen title="Lingua · Gjuha">
      <p className="lead">Scegli la lingua<br />Zgjidh gjuhën</p>
      <button className="btn primary" onClick={() => onPick('it')}>Italiano</button>
      <button className="btn primary" onClick={() => onPick('sq')}>Shqip</button>
    </Screen>
  );
}

// Android/Chrome install prompt, captured in main.tsx
export const installPrompt: { event?: any } = {};

export function InstallGuide({ onBack }: { onBack: () => void }) {
  const t = useT();
  const steps = (k: 'install.iSteps' | 'install.aSteps') => <ol>{t(k).split('\n').map((x) => <li key={x}>{x}</li>)}</ol>;
  return (
    <Screen top={<Back onBack={onBack} />} title={t('install.title')} bottom={<button className="btn primary" onClick={onBack}>{t('common.close')}</button>}>
      <h2>{t('install.iphone')}</h2>
      {steps('install.iSteps')}
      <h2>{t('install.android')}</h2>
      {installPrompt.event && <button className="btn secondary" onClick={() => installPrompt.event.prompt()}>{t('install.now')}</button>}
      {steps('install.aSteps')}
    </Screen>
  );
}

export function History({ sessions, states, weighIns, onBack }: { sessions: Session[]; states: Record<string, ExState>; weighIns: WeighIn[]; onBack: () => void }) {
  const t = useT();
  const lang = useLang();
  const [open, setOpen] = useState<Session>();
  const done = sessions.filter((s) => s.finishedAt).sort((a, b) => b.startedAt - a.startedAt);

  if (open) {
    const ids = [...new Set(open.sets.map((x) => x.exerciseId))];
    return (
      <Screen top={<Back onBack={() => setOpen(undefined)} />} title={`${t(`w.${open.workout}`)} · ${fmtDate(open.date)}`}>
        {ids.map((id) => (
          <div className="card" key={id}>
            <b>{EXERCISES[id].name[lang]}</b>
            <ul className="list compact">
              {open.sets.filter((x) => x.exerciseId === id).map((x) => (
                <li key={x.setIndex}>{x.setIndex + 1}. {EXERCISES[id].type === 'weighted' ? `${fmtNum(x.weight)} kg × ` : ''}{x.reps}{x.feel ? ` · ${t(`feel.${x.feel}`)}` : ''}</li>
              ))}
            </ul>
          </div>
        ))}
        {open.cardio && <p>{t('summary.cardio', { min: open.cardio.minutes })} · {fmtNum(open.cardio.speed)} km/h · {fmtNum(open.cardio.incline)}%</p>}
      </Screen>
    );
  }

  // first weight ever logged per exercise → current weight
  const first: Record<string, number> = {};
  for (const s of [...done].reverse()) for (const x of s.sets) if (!(x.exerciseId in first) && x.weight) first[x.exerciseId] = x.weight;

  return (
    <Screen top={<Back onBack={onBack} />} title={t('history.title')}>
      {!done.length && <p>{t('history.empty')}</p>}
      {done.length > 0 && <h2>{t('history.sessions')}</h2>}
      {done.map((s) => (
        <button key={s.id} className="card row-btn" onClick={() => setOpen(s)}>
          <span>{fmtDate(s.date)}</span>
          <b>{t(`w.${s.workout}`)}</b>
          <span className="muted">{Math.round((s.finishedAt! - s.startedAt) / 60e3)} min ›</span>
        </button>
      ))}
      {Object.keys(first).length > 0 && (
        <>
          <h2>{t('history.progress')}</h2>
          <ul className="list">
            {Object.entries(first).map(([id, w]) => (
              <li key={id}>{EXERCISES[id].name[lang]}: {fmtNum(w)} → <b>{fmtNum(states[id]?.currentWeight ?? w)} kg</b></li>
            ))}
          </ul>
        </>
      )}
      {weighIns.length > 0 && <><h2>{t('history.weighins')}</h2><WeighList weighIns={weighIns} /></>}
    </Screen>
  );
}

export function Settings({ kv, onBack, onInstall }: { kv: KVMap; onBack: () => void; onInstall: () => void }) {
  const t = useT();
  const lang = useLang();
  const settings = kv.settings ?? DEFAULTS.settings;
  const save = (patch: Partial<typeof settings>) => setKV('settings', { ...settings, ...patch });
  const [msg, setMsg] = useState('');

  const doExport = async () => {
    const name = `palestra-backup-${dateKey(new Date())}.json`;
    const file = new File([JSON.stringify(await exportBackup())], name, { type: 'application/json' });
    let shared = false;
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); shared = true; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    if (!shared) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    }
    await setKV('lastBackupAt', Date.now());
  };

  const doImport = async (f?: File) => {
    if (!f || !confirm(t('settings.importConfirm'))) return;
    try {
      await importBackup(JSON.parse(await f.text()));
      setMsg(t('settings.importOk'));
    } catch {
      setMsg(t('settings.importBad'));
    }
  };

  const weighted = Object.values(EXERCISES).filter((e) => e.type === 'weighted').sort((a, b) => (a.workout + a.order).localeCompare(b.workout + b.order) || Number(b.primary) - Number(a.primary));

  return (
    <Screen top={<Back onBack={onBack} />} title={t('settings.title')}>
      <h2>{t('settings.lang')}</h2>
      <div className="row">
        <button className={`btn ${lang === 'it' ? 'primary' : 'secondary'}`} onClick={() => save({ language: 'it' })}>Italiano</button>
        <button className={`btn ${lang === 'sq' ? 'primary' : 'secondary'}`} onClick={() => save({ language: 'sq' })}>Shqip</button>
      </div>

      <Stepper label={t('settings.rest')} value={settings.restSeconds} step={15} min={60} max={120} onChange={(restSeconds) => save({ restSeconds })} />

      <h2>{t('settings.backup')}</h2>
      <button className="btn secondary" onClick={doExport}>{t('settings.export')}</button>
      <label className="btn secondary">
        {t('settings.import')}
        <input type="file" accept="application/json,.json" hidden onChange={(e) => { void doImport(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {msg && <p className="callout">{msg}</p>}

      <button className="btn secondary" onClick={onInstall}>{t('settings.install')}</button>

      <h2>{t('settings.inc')}</h2>
      {weighted.map((ex) => (
        <Stepper
          key={ex.id}
          small
          label={`${t(`w.${ex.workout}`)} ${ex.order} · ${ex.name[lang]}`}
          value={settings.incrementOverrides[ex.id] ?? ex.defaultIncrement}
          step={0.5}
          min={0.5}
          max={20}
          onChange={(v) => save({ incrementOverrides: { ...settings.incrementOverrides, [ex.id]: v } })}
        />
      ))}

      <button className="btn danger" onClick={async () => { if (confirm(t('settings.resetConfirm'))) await resetAll(); }}>{t('settings.reset')}</button>
    </Screen>
  );
}
