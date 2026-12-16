// Pure program rules (rotation, rest days, progression). No storage, no UI: tested in logic.test.ts.

export type Workout = 'A' | 'B' | 'C';
export type Feel = 'easy' | 'ok' | 'hard';

export interface SetLog {
  exerciseId: string;
  setIndex: number;
  weight: number;
  reps: number;
  feel?: Feel;
}

export interface ExState {
  exerciseId: string;
  currentWeight: number;
  setupDone: boolean;
  missStreak: number;
  targetReps?: number;
}

export interface CardioState {
  speed: number;
  incline: number;
  easyStreak: number;
  bumped?: boolean; // last update raised the suggestion: show a hint
}

export interface ExRule {
  id: string;
  repMin: number;
  repMax: number;
  sets: number;
  type: 'weighted' | 'bodyweight';
  inverse?: boolean; // assisted machine: more weight = easier
}

export const nextWorkout = (last?: Workout | null): Workout =>
  last === 'A' ? 'B' : last === 'B' ? 'C' : 'A';

export const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

const pad = (n: number) => String(n).padStart(2, '0');
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const toUTC = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
export const daysBetween = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / 864e5);

/** Monday of the week, as a date key. */
export const weekKey = (d: Date) => {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return dateKey(m);
};

const round2 = (n: number) => Math.round(n * 100) / 100;
const roundDown = (w: number, inc: number) => Math.max(inc, round2(Math.floor(w / inc + 1e-9) * inc));
const roundUp = (w: number, inc: number) => round2(Math.ceil(w / inc - 1e-9) * inc);

/** Weight cut after a break, by days since the last completed session. */
export function gapCut(days: number): { pct: number; resetSetup: boolean } {
  if (days <= 10) return { pct: 0, resetSetup: false };
  if (days <= 21) return { pct: 0.1, resetSetup: false };
  if (days <= 42) return { pct: 0.2, resetSetup: false };
  return { pct: 0.3, resetSetup: true };
}

/** Make the weight easier by pct, rounded to the increment (assisted machines get more help). */
export const easier = (w: number, pct: number, inc: number, inverse?: boolean) =>
  inverse ? roundUp(w * (1 + pct), inc) : roundDown(w * (1 - pct), inc);

/** Setup mode: suggested weight for the next set after a feel tap. */
export function nextSetupWeight(rule: ExRule, w: number, reps: number, feel: Feel, inc: number): number {
  const sign = rule.inverse ? -1 : 1;
  if (feel === 'hard' || reps < rule.repMin) return Math.max(inc, round2(w - sign * inc));
  if (feel === 'easy') return Math.max(inc, round2(w + sign * inc));
  return w;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Double progression, applied once per exercise when the weights block is finished. */
export function progress(rule: ExRule, state: ExState | undefined, sets: SetLog[], inc: number): ExState {
  const last = sets[sets.length - 1];
  const minReps = Math.min(...sets.map((s) => s.reps));
  const base: ExState = {
    exerciseId: rule.id,
    currentWeight: last.weight,
    setupDone: true,
    missStreak: 0,
    targetReps: rule.repMin,
  };
  if (rule.type === 'bodyweight') return { ...base, currentWeight: 0, targetReps: clamp(minReps + 1, rule.repMin, rule.repMax) };
  if (!state?.setupDone) return base; // setup: last set's weight becomes the starting weight

  const sign = rule.inverse ? -1 : 1;
  const allTop = sets.length >= rule.sets && sets.every((s) => s.reps >= rule.repMax) && !sets.some((s) => s.feel === 'hard');
  if (allTop) return { ...base, currentWeight: Math.max(inc, round2(last.weight + sign * inc)) };

  const missStreak = sets.some((s) => s.reps < rule.repMin) ? state.missStreak + 1 : 0;
  if (missStreak >= 2) return { ...base, currentWeight: easier(last.weight, 0.1, inc, rule.inverse) };
  return { ...base, missStreak, targetReps: clamp(minReps + 1, rule.repMin, rule.repMax) };
}

/** Treadmill: after 2 Easy sessions in a row, suggest +1% incline (up to 8%), then +0.3 km/h. */
export function progressCardio(state: CardioState, log: { speed: number; incline: number; feel: Feel }): CardioState {
  const easyStreak = log.feel === 'easy' ? state.easyStreak + 1 : 0;
  if (easyStreak >= 2) {
    return log.incline < 8
      ? { speed: log.speed, incline: log.incline + 1, easyStreak: 0, bumped: true }
      : { speed: round2(log.speed + 0.3), incline: log.incline, easyStreak: 0, bumped: true };
  }
  return { speed: log.speed, incline: log.incline, easyStreak, bumped: false };
}
