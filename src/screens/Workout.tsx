import { useCallback, useState } from 'react';
import * as A from '../actions';
import { DEFAULTS, type KVMap, type Session } from '../db';
import { EXERCISES, videoUrl, type ExerciseDef } from '../exercises';
import { useLang, useT } from '../i18n';
import { nextWorkout, type ExState, type Feel } from '../logic';
import { Modal, Screen, Stepper, fmtNum, fmtTime, useCountdown, useWakeLock } from '../ui';

interface Props { session: Session; kv: KVMap; states: Record<string, ExState>; onHome: () => void }

export function WorkoutScreen(props: Props) {
  useWakeLock();
  const s = props.session;
  if (s.phase === 'warmup') return <WarmupTimer {...props} />;
  if (s.phase === 'weights') {
    if (s.restEndsAt) return <Rest {...props} />;
    if (s.exIdx >= s.slots.length) return <FinishWeights {...props} />;
    return <Exercise {...props} />;
  }
  if (s.phase === 'cardio') return <CardioTimer {...props} />;
  if (s.phase === 'cardioLog') return <CardioLog {...props} />;
  return <Summary {...props} />;
}

function HomeLink({ onHome }: { onHome: () => void }) {
  const t = useT();
  return <button className="link" onClick={onHome}>{t('common.back')}</button>;
}

function useTimerBlock(s: Session, onZero: () => void) {
  const t = useT();
  const left = useCountdown(s.timer.endsAt, s.timer.remaining, onZero);
  const running = s.timer.endsAt !== null;
  const started = running || s.timer.remaining < (s.phase === 'warmup' ? 5 : 30) * 60e3;
  const toggle = () =>
    A.setTimer(s, running ? { endsAt: null, remaining: left } : { endsAt: Date.now() + s.timer.remaining, remaining: s.timer.remaining });
  return {
    started,
    clock: <div className={`big-timer${running ? '' : ' paused'}`}>{fmtTime(left)}</div>,
    button: <button className="btn primary" onClick={toggle}>{t(running ? 'timer.pause' : started ? 'timer.resume' : 'timer.start')}</button>,
  };
}

function WarmupTimer({ session: s, onHome }: Props) {
  const t = useT();
  const onZero = useCallback(() => void A.endWarmup(s, true), [s.id]);
  const timer = useTimerBlock(s, onZero);
  return (
    <Screen
      top={<HomeLink onHome={onHome} />}
      title={t('warmup.title')}
      bottom={<>{timer.button}<button className="link center" onClick={() => A.endWarmup(s, false)}>{t('warmup.skip')}</button></>}
    >
      <p className="lead">{t('warmup.machine')}</p>
      {timer.clock}
      <p>{t('warmup.text')}</p>
    </Screen>
  );
}

function CardioTimer({ session: s, kv, onHome }: Props) {
  const t = useT();
  const cardio = kv.cardio ?? DEFAULTS.cardio;
  const onZero = useCallback(() => void A.endCardio(s), [s.id]);
  const timer = useTimerBlock(s, onZero);
  return (
    <Screen
      top={<HomeLink onHome={onHome} />}
      title={t('cardio.title')}
      bottom={<>{timer.button}
        {timer.started
          ? <button className="link center" onClick={() => A.endCardio(s)}>{t('cardio.stop')}</button>
          : <button className="link center" onClick={() => A.skipCardio(s)}>{t('cardio.skip')}</button>}</>}
    >
      <p className="lead">{t('cardio.machine')}</p>
      {timer.clock}
      <p className="callout">{t('cardio.talk')}</p>
      <p>{t('cardio.suggest', { speed: fmtNum(cardio.speed), incline: fmtNum(cardio.incline) })}</p>
      {cardio.bumped && <p className="good">{t('cardio.bumped')}</p>}
      <p className="muted">{t('cardio.text')} {t('cardio.hr')}</p>
    </Screen>
  );
}

function FeelButtons({ onFeel }: { onFeel: (f: Feel) => void }) {
  const t = useT();
  return (
    <>
      <div className="feel-q">{t('feel.question')}</div>
      <div className="feel-row">
        <button className="btn feel easy" onClick={() => onFeel('easy')}>{t('feel.easy')}</button>
        <button className="btn feel ok" onClick={() => onFeel('ok')}>{t('feel.ok')}</button>
        <button className="btn feel hard" onClick={() => onFeel('hard')}>{t('feel.hard')}</button>
      </div>
    </>
  );
}

function Exercise({ session: s, kv, states, onHome }: Props) {
  const t = useT();
  const lang = useLang();
  const [howTo, setHowTo] = useState(false);
  const ex = EXERCISES[s.slots[s.exIdx]];
  const st = states[ex.id];
  const setup = A.isSetup(ex, st);
  const inc = A.incrementFor(ex, (kv.settings ?? DEFAULTS.settings).incrementOverrides);
  const alt = EXERCISES[ex.alternativeId];

  if (howTo) return <HowTo ex={ex} onClose={() => setHowTo(false)} />;
  return (
    <Screen
      top={<><HomeLink onHome={onHome} /><span className="muted">{t('ex.exOf', { n: s.exIdx + 1, total: s.slots.length })}</span></>}
      title={ex.name[lang]}
      bottom={s.awaitingFeel
        ? <FeelButtons onFeel={(f) => A.giveFeel(s, f)} />
        : <button className="btn primary" onClick={() => A.confirmSet(s)}>{t('ex.done')}</button>}
    >
      <div className="set-of">{t('ex.setOf', { n: s.setIdx + 1, total: ex.sets })}</div>
      <p className="muted">
        {ex.repMin === ex.repMax ? t('ex.targetOne', { min: ex.repMin }) : t('ex.target', { min: ex.repMin, max: ex.repMax })}
      </p>
      {setup && s.setIdx === 0 && <p className="callout">{t('ex.setupHint')}</p>}
      <div className={s.awaitingFeel ? 'dim' : ''}>
        {ex.type === 'weighted'
          ? <Stepper label={t(ex.inverse ? 'ex.assist' : 'ex.weight')} value={s.draft.weight} step={inc} min={0} onChange={(weight) => A.setDraft(s, { ...s.draft, weight })} />
          : <p className="lead">{t('ex.bodyweight')}</p>}
        <Stepper label={t(ex.perSide ? 'ex.repsPerSide' : 'ex.reps')} value={s.draft.reps} step={1} min={0} max={50} onChange={(reps) => A.setDraft(s, { ...s.draft, reps })} />
      </div>
      {!s.awaitingFeel && (
        <div className="row">
          <button className="btn secondary" onClick={() => setHowTo(true)}>{t('ex.howto')}</button>
          <button className="btn secondary" onClick={() => A.swap(s)} title={alt.name[lang]}>{t('ex.swap')}</button>
        </div>
      )}
    </Screen>
  );
}

export function HowTo({ ex, onClose }: { ex: ExerciseDef; onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const h = ex.howTo[lang];
  return (
    <Modal onClose={onClose} closeLabel={t('common.close')}>
      <h1>{ex.name[lang]}</h1>
      <h2>{t('howto.setup')}</h2>
      <p>{h.setup}</p>
      <h2>{t('howto.movement')}</h2>
      <ol>{h.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      <h2>{t('howto.mistake')}</h2>
      <p>{h.mistake}</p>
      <p className="muted">{t('howto.tempo')}</p>
      <a className="btn secondary" href={videoUrl(ex)} target="_blank" rel="noopener noreferrer">▶ {t('howto.video')}</a>
    </Modal>
  );
}

function Rest({ session: s, onHome }: Props) {
  const t = useT();
  const lang = useLang();
  const onZero = useCallback(() => void A.endRest(s), [s.id, s.restEndsAt]);
  const left = useCountdown(s.restEndsAt, 0, onZero);
  const next = EXERCISES[s.slots[s.exIdx]];
  return (
    <Screen
      top={<HomeLink onHome={onHome} />}
      title={t('rest.title')}
      bottom={<button className="btn primary" onClick={() => A.endRest(s)}>{t('rest.skip')}</button>}
    >
      <div className="big-timer">{fmtTime(left)}</div>
      <p className="muted">{t('rest.next')}</p>
      <p className="lead">{next.name[lang]}</p>
      <p>
        {t('ex.setOf', { n: s.setIdx + 1, total: next.sets })}
        {next.type === 'weighted' && ` · ${fmtNum(s.draft.weight)} kg`}
      </p>
    </Screen>
  );
}

function FinishWeights({ session: s, onHome }: Props) {
  const t = useT();
  return (
    <Screen top={<HomeLink onHome={onHome} />} title={t('weights.title')} bottom={<button className="btn primary" onClick={() => A.finishWeights(s)}>{t('weights.finish')}</button>}>
      <p className="lead">{t('weights.text')}</p>
    </Screen>
  );
}

function CardioLog({ session: s, kv }: Props) {
  const t = useT();
  const c = kv.cardio ?? DEFAULTS.cardio;
  const [speed, setSpeed] = useState(c.speed);
  const [incline, setIncline] = useState(c.incline);
  return (
    <Screen title={t('cardio.logTitle')} bottom={<FeelButtons onFeel={(feel) => A.logCardio(s, { speed, incline, feel })} />}>
      <Stepper label={t('cardio.speed')} value={speed} step={0.1} min={1} max={20} onChange={setSpeed} />
      <Stepper label={t('cardio.incline')} value={incline} step={0.5} min={0} max={15} onChange={setIncline} />
    </Screen>
  );
}

function Summary({ session: s, kv, onHome }: Props) {
  const t = useT();
  const lang = useLang();
  const minutes = Math.round((Date.now() - s.startedAt) / 60e3);
  const next = nextWorkout(kv.rotation?.lastCompletedWorkout ?? s.workout);
  const done = () => { void A.closeSession(s); onHome(); };
  return (
    <Screen title={t('summary.title')} bottom={<button className="btn primary" onClick={done}>{t('summary.home')}</button>}>
      <p className="lead">{t(`w.${s.workout}`)} ✓</p>
      <p>{t('summary.time', { min: minutes })}</p>
      {s.cardio && <p>{t('summary.cardio', { min: s.cardio.minutes })}</p>}
      {s.increases?.length ? (
        <>
          <h2>{t('summary.up')}</h2>
          <ul className="list">
            {s.increases.map((x) => (
              <li key={x.exerciseId}>{EXERCISES[x.exerciseId].name[lang]}: {fmtNum(x.from)} → <b>{fmtNum(x.to)} kg</b></li>
            ))}
          </ul>
        </>
      ) : <p className="muted">{t('summary.none')}</p>}
      {s.goblet && <p className="callout">{t('summary.goblet')}</p>}
      <p className="lead">{t('summary.next', { name: t(`w.${next}`) })}</p>
    </Screen>
  );
}
