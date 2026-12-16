import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { closeSession } from './actions';
import { db, DEFAULTS, readKV, setKV } from './db';
import { LangContext } from './i18n';
import { dateKey } from './logic';
import { Home } from './screens/Home';
import { History, InstallGuide, LanguagePick, Settings } from './screens/Other';
import { WorkoutScreen } from './screens/Workout';

type View = 'home' | 'workout' | 'history' | 'settings' | 'install';

export default function App() {
  const data = useLiveQuery(async () => {
    const sessions = await db.sessions.toArray();
    return {
      kv: await readKV(),
      sessions,
      active: sessions.filter((s) => s.phase !== 'closed').sort((a, b) => b.startedAt - a.startedAt)[0],
      states: Object.fromEntries((await db.exStates.toArray()).map((s) => [s.exerciseId, s])),
      weighIns: await db.weighIns.orderBy('date').toArray(),
    };
  });
  const [view, setView] = useState<View>();
  const today = dateKey(new Date());

  useEffect(() => {
    if (!data || view) return;
    const { active } = data;
    // weights already finished on an earlier day: nothing left to resume
    if (active && active.date !== today && active.finishedAt) void closeSession(active);
    setView(active && active.date === today ? 'workout' : 'home');
  }, [data, view, today]);

  useEffect(() => { void navigator.storage?.persist?.(); }, []);

  if (!data || !view) return null;
  const { kv, active } = data;
  if (!kv.settings) {
    return <LanguagePick onPick={async (language) => {
      await setKV('firstUseAt', Date.now());
      await setKV('settings', { ...DEFAULTS.settings, language });
    }} />;
  }

  const home = () => setView('home');
  let screen;
  if (view === 'workout' && active) screen = <WorkoutScreen session={active} kv={kv} states={data.states} onHome={home} />;
  else if (view === 'history') screen = <History sessions={data.sessions} states={data.states} weighIns={data.weighIns} onBack={home} />;
  else if (view === 'settings') screen = <Settings kv={kv} onBack={home} onInstall={() => setView('install')} />;
  else if (view === 'install') screen = <InstallGuide onBack={home} />;
  else screen = <Home kv={kv} active={active} weighIns={data.weighIns} sessionCount={data.sessions.length} onWorkout={() => setView('workout')} go={setView} />;

  return <LangContext.Provider value={kv.settings.language}>{screen}</LangContext.Provider>;
}
