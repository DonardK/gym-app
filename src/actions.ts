// Session flow: every step is written to IndexedDB at once so closing the app resumes the same set.
import { db, DEFAULTS, readKV, setKV, type Session } from './db';
import { EXERCISES, primaryIds, type ExerciseDef } from './exercises';
import { dateKey, daysBetween, easier, gapCut, nextSetupWeight, progress, progressCardio, type ExState, type Feel, type Workout } from './logic';

const WARMUP_MS = 5 * 60e3;
const CARDIO_MS = 30 * 60e3;

export const incrementFor = (ex: ExerciseDef, overrides: Record<string, number>) => overrides[ex.id] ?? ex.defaultIncrement;
export const isSetup = (ex: ExerciseDef, st?: ExState) => ex.type === 'weighted' && !st?.setupDone;

export function initialDraft(ex: ExerciseDef, st?: ExState) {
  return {
    weight: ex.type === 'weighted' ? st?.currentWeight || ex.startWeight : 0,
    reps: isSetup(ex, st) ? ex.repMax : st?.targetReps ?? ex.repMin,
  };
}

/** Break cut that would apply if he started today (pct 0 = none). */
export async function pendingGap(today: string) {
  const kv = await readKV();
  const last = kv.rotation?.lastCompletedDate;
  if (!last || kv.gapCutAppliedFor === last) return { pct: 0, resetSetup: false };
  return gapCut(daysBetween(last, today));
}

export async function startSession(workout: Workout) {
  const today = dateKey(new Date());
  const kv = await readKV();
  const overrides = (kv.settings ?? DEFAULTS.settings).incrementOverrides;
  const gap = await pendingGap(today);
  if (gap.pct > 0) {
    const states = await db.exStates.toArray();
    await db.exStates.bulkPut(
      states.map((s) => {
        const ex = EXERCISES[s.exerciseId];
        if (!ex || ex.type !== 'weighted') return s;
        return { ...s, currentWeight: easier(s.currentWeight, gap.pct, incrementFor(ex, overrides), ex.inverse), setupDone: s.setupDone && !gap.resetSetup, missStreak: 0 };
      }),
    );
    await setKV('gapCutAppliedFor', kv.rotation!.lastCompletedDate!);
  }
  const slots = primaryIds(workout).map((id, i) => kv.slotChoice?.[`${workout}${i + 1}`] ?? id);
  const first = EXERCISES[slots[0]];
  const session: Session = {
    workout, date: today, startedAt: Date.now(), phase: 'warmup', slots, exIdx: 0, setIdx: 0, sets: [],
    draft: initialDraft(first, await db.exStates.get(first.id)),
    awaitingFeel: false, restEndsAt: null, timer: { endsAt: null, remaining: WARMUP_MS }, warmupDone: false,
  };
  return db.sessions.add(session);
}

const save = (s: Session, patch: Partial<Session>) => db.sessions.update(s.id!, patch);

export const setTimer = (s: Session, timer: Session['timer']) => save(s, { timer });
export const setDraft = (s: Session, draft: Session['draft']) => save(s, { draft });

export function endWarmup(s: Session, done: boolean) {
  return save(s, { phase: 'weights', warmupDone: done, timer: { endsAt: null, remaining: CARDIO_MS } });
}

export async function confirmSet(s: Session) {
  const ex = EXERCISES[s.slots[s.exIdx]];
  const st = await db.exStates.get(ex.id);
  const sets = [...s.sets, { exerciseId: ex.id, setIndex: s.setIdx, weight: s.draft.weight, reps: s.draft.reps }];
  if (isSetup(ex, st) || s.setIdx === ex.sets - 1) return save(s, { sets, awaitingFeel: true });
  return advance({ ...s, sets });
}

export async function giveFeel(s: Session, feel: Feel) {
  const sets = [...s.sets];
  const last = (sets[sets.length - 1] = { ...sets[sets.length - 1], feel });
  const ex = EXERCISES[last.exerciseId];
  const st = await db.exStates.get(ex.id);
  const overrides = ((await readKV()).settings ?? DEFAULTS.settings).incrementOverrides;
  const nextWeight = isSetup(ex, st) ? nextSetupWeight(ex, last.weight, last.reps, feel, incrementFor(ex, overrides)) : undefined;
  return advance({ ...s, sets, awaitingFeel: false }, nextWeight);
}

async function advance(s: Session, nextWeight?: number) {
  const restSeconds = ((await readKV()).settings ?? DEFAULTS.settings).restSeconds;
  const restEndsAt = Date.now() + restSeconds * 1000;
  const ex = EXERCISES[s.slots[s.exIdx]];
  const last = s.sets[s.sets.length - 1];
  if (s.setIdx < ex.sets - 1) {
    const reps = initialDraft(ex, await db.exStates.get(ex.id)).reps;
    return save(s, { sets: s.sets, awaitingFeel: false, setIdx: s.setIdx + 1, draft: { weight: nextWeight ?? last.weight, reps }, restEndsAt });
  }
  if (s.exIdx < s.slots.length - 1) {
    const next = EXERCISES[s.slots[s.exIdx + 1]];
    return save(s, { sets: s.sets, awaitingFeel: false, exIdx: s.exIdx + 1, setIdx: 0, draft: initialDraft(next, await db.exStates.get(next.id)), restEndsAt });
  }
  return save(s, { sets: s.sets, awaitingFeel: false, exIdx: s.slots.length, restEndsAt: null });
}

export const endRest = (s: Session) => save(s, { restEndsAt: null });

export async function swap(s: Session) {
  const alt = EXERCISES[EXERCISES[s.slots[s.exIdx]].alternativeId];
  const slots = [...s.slots];
  slots[s.exIdx] = alt.id;
  const kv = await readKV();
  await setKV('slotChoice', { ...kv.slotChoice, [`${s.workout}${s.exIdx + 1}`]: alt.id });
  return save(s, { slots, draft: initialDraft(alt, await db.exStates.get(alt.id)) });
}

/** "Finish" at the end of the weights block: progression + rotation. */
export async function finishWeights(s: Session) {
  const kv = await readKV();
  const overrides = (kv.settings ?? DEFAULTS.settings).incrementOverrides;
  const increases: NonNullable<Session['increases']> = [];
  let goblet = false;
  for (const id of new Set(s.sets.map((x) => x.exerciseId))) {
    const ex = EXERCISES[id];
    const sets = s.sets.filter((x) => x.exerciseId === id);
    const before = await db.exStates.get(id);
    const after = progress(ex, before, sets, incrementFor(ex, overrides));
    await db.exStates.put(after);
    const harder = ex.inverse ? after.currentWeight < (before?.currentWeight ?? Infinity) : after.currentWeight > (before?.currentWeight ?? Infinity);
    if (before?.setupDone && harder) increases.push({ exerciseId: id, from: before.currentWeight, to: after.currentWeight });
    if (id === 'box_squat' && sets.length >= ex.sets && sets.every((x) => x.reps >= 12) && !sets.some((x) => x.feel === 'hard')) goblet = true;
  }
  await setKV('rotation', { lastCompletedWorkout: s.workout, lastCompletedDate: dateKey(new Date()) });
  return save(s, { finishedAt: Date.now(), phase: 'cardio', increases, goblet, timer: { endsAt: null, remaining: CARDIO_MS } });
}

export const endCardio = (s: Session) => save(s, { phase: 'cardioLog' });
export const skipCardio = (s: Session) => save(s, { phase: 'summary' });

export async function logCardio(s: Session, log: { speed: number; incline: number; feel: Feel }) {
  const kv = await readKV();
  await setKV('cardio', progressCardio(kv.cardio ?? DEFAULTS.cardio, log));
  const t = s.timer;
  const left = t.endsAt ? Math.max(0, t.endsAt - Date.now()) : t.remaining;
  const minutes = Math.round((CARDIO_MS - left) / 60e3);
  return save(s, { phase: 'summary', cardio: { ...log, minutes } });
}

export const closeSession = (s: Session) => save(s, { phase: 'closed' });

/** Unfinished session from an earlier day: continue it today, or start the same workout fresh. */
export const continueSession = (s: Session) => save(s, { date: dateKey(new Date()), restEndsAt: null, timer: { ...s.timer, endsAt: null } });
export async function startFresh(s: Session) {
  await db.sessions.delete(s.id!);
  return startSession(s.workout);
}
