import { useEffect, useState } from 'react';
import * as A from '../actions';
import { db, setKV, type KVMap, type Session, type WeighIn } from '../db';
import { EXERCISES, primaryIds } from '../exercises';
import { useLang, useT } from '../i18n';
import { dateKey, isWeekend, nextWorkout, weekKey, type Workout } from '../logic';
import { Screen, Stepper, fmtNum } from '../ui';

export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;

interface Props {
  kv: KVMap;
  active?: Session;
  weighIns: WeighIn[]; // oldest first
  sessionCount: number;
  onWorkout: () => void;
  go: (v: 'history' | 'settings' | 'install') => void;
}

export function Home({ kv, active, weighIns, sessionCount, onWorkout, go }: Props) {
  const t = useT();
  const lang = useLang();
  const now = new Date();
  const today = dateKey(now);
  const next = nextWorkout(kv.rotation?.lastCompletedWorkout);
  const [gap, setGap] = useState({ pct: 0, resetSetup: false });
  useEffect(() => { void A.pendingGap(today).then(setGap); }, [today, kv.rotation?.lastCompletedDate, kv.gapCutAppliedFor]);

  const names = (w: Workout) => primaryIds(w).map((id, i) => EXERCISES[kv.slotChoice?.[`${w}${i + 1}`] ?? id].name[lang]);
  const preview = (w: Workout) => (
    <div className="card">
      <div className="muted">{t('home.next')}</div>
      <div className="workout-name">{t(`w.${w}`)}</div>
      <div className="muted">{t(`wsub.${w}`)}</div>
      <ol className="list">{names(w).map((n) => <li key={n}>{n}</li>)}</ol>
    </div>
  );

  let main: React.ReactNode;
  let action: React.ReactNode = null;
  if (active && active.date !== today && !active.finishedAt) {
    main = (
      <div className="card">
        <h2>{t('home.unfinishedTitle')}</h2>
        <p>{t('home.unfinishedText', { name: t(`w.${active.workout}`), date: active.date.split('-').reverse().join('/') })}</p>
      </div>
    );
    action = (
      <>
        <button className="btn primary" onClick={async () => { await A.continueSession(active); onWorkout(); }}>{t('home.continue')}</button>
        <button className="btn secondary" onClick={async () => { await A.startFresh(active); onWorkout(); }}>{t('home.fresh')}</button>
      </>
    );
  } else if (active) {
    main = preview(active.workout);
    action = <button className="btn primary" onClick={onWorkout}>{t('home.resume')}</button>;
  } else if (isWeekend(now)) {
    main = <><div className="card rest"><h2>{t('home.rest')}</h2><p>{t('home.restText')}</p></div>{preview(next)}</>;
  } else if (kv.rotation?.lastCompletedDate === today) {
    main = <><div className="card rest"><h2>{t('home.doneToday')}</h2><p>{t('home.doneText')}</p></div>{preview(next)}</>;
  } else {
    main = (
      <>
        {gap.pct > 0 && <p className="callout">{gap.resetSetup ? t('home.gapReset') : t('home.gap', { pct: gap.pct * 100 })}</p>}
        {preview(next)}
      </>
    );
    action = <button className="btn primary" onClick={async () => { await A.startSession(next); onWorkout(); }}>{t('home.start', { name: t(`w.${next}`) })}</button>;
  }

  const week = weekKey(now);
  const showWeigh = !weighIns.some((w) => weekKey(new Date(w.date + 'T12:00')) === week) && kv.weighSkipWeek !== week;
  const lastPrompt = Math.max(kv.lastBackupAt ?? 0, kv.backupPromptAt ?? 0, kv.firstUseAt ?? 0);
  const showBackup = sessionCount > 0 && Date.now() - lastPrompt > 30 * 864e5;

  return (
    <Screen
      bottom={<>
        {action}
        <nav className="nav">
          <button className="link" onClick={() => go('history')}>{t('nav.history')}</button>
          <button className="link" onClick={() => go('settings')}>{t('nav.settings')}</button>
        </nav>
      </>}
    >
      {!isStandalone() && <button className="banner" onClick={() => go('install')}>📲 {t('install.banner')}</button>}
      {showBackup && (
        <div className="card">
          <p>{t('backup.prompt')}</p>
          <div className="row">
            <button className="btn secondary" onClick={() => go('settings')}>{t('backup.do')}</button>
            <button className="btn secondary" onClick={() => setKV('backupPromptAt', Date.now())}>{t('backup.later')}</button>
          </div>
        </div>
      )}
      {showWeigh && <WeighCard weighIns={weighIns} week={week} today={today} />}
      {main}
    </Screen>
  );
}

function WeighCard({ weighIns, week, today }: { weighIns: WeighIn[]; week: string; today: string }) {
  const t = useT();
  const [kg, setKg] = useState(weighIns.at(-1)?.kg ?? 100);
  return (
    <div className="card">
      <h2>{t('weigh.title')}</h2>
      <Stepper label="kg" value={kg} step={0.1} min={30} max={300} onChange={setKg} />
      <div className="row">
        <button className="btn primary" onClick={() => db.weighIns.put({ date: today, kg })}>{t('weigh.save')}</button>
        <button className="link" onClick={() => setKV('weighSkipWeek', week)}>{t('common.skip')}</button>
      </div>
      <WeighList weighIns={weighIns} />
    </div>
  );
}

export function WeighList({ weighIns }: { weighIns: WeighIn[] }) {
  const t = useT();
  if (!weighIns.length) return null;
  const change = weighIns.at(-1)!.kg - weighIns[0].kg;
  return (
    <>
      <div className="muted">{t('weigh.last')}</div>
      <ul className="list compact">
        {weighIns.slice(-8).reverse().map((w) => <li key={w.date}>{w.date.split('-').reverse().join('/')}: <b>{fmtNum(w.kg)} kg</b></li>)}
      </ul>
      <p>{t('weigh.change', { kg: (change > 0 ? '+' : '') + fmtNum(Math.round(change * 10) / 10) })}</p>
    </>
  );
}
