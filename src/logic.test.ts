import { describe, expect, it } from 'vitest';
import { daysBetween, easier, gapCut, isWeekend, nextSetupWeight, nextWorkout, progress, progressCardio, weekKey, type ExRule, type SetLog } from './logic';

const press: ExRule = { id: 'p', repMin: 10, repMax: 12, sets: 3, type: 'weighted' };
const sets = (w: number, reps: number[], lastFeel?: 'easy' | 'ok' | 'hard'): SetLog[] =>
  reps.map((r, i) => ({ exerciseId: 'p', setIndex: i, weight: w, reps: r, feel: i === reps.length - 1 ? lastFeel : undefined }));
const st = (w: number, missStreak = 0) => ({ exerciseId: 'p', currentWeight: w, setupDone: true, missStreak });

describe('rotation and calendar', () => {
  it('cycles A → B → C → A', () => {
    expect(nextWorkout(null)).toBe('A');
    expect(nextWorkout('A')).toBe('B');
    expect(nextWorkout('C')).toBe('A');
  });
  it('weekend detection uses local day', () => {
    expect(isWeekend(new Date(2026, 11, 19))).toBe(true); // Sat
    expect(isWeekend(new Date(2026, 11, 20))).toBe(true); // Sun
    expect(isWeekend(new Date(2026, 11, 21))).toBe(false); // Mon
  });
  it('Friday A → Monday shows B (days and rotation)', () => {
    expect(nextWorkout('A')).toBe('B');
    expect(daysBetween('2026-12-18', '2026-12-21')).toBe(3);
  });
  it('week key is the Monday', () => {
    expect(weekKey(new Date(2026, 11, 20))).toBe('2026-12-14');
    expect(weekKey(new Date(2026, 11, 21))).toBe('2026-12-21');
  });
});

describe('progression', () => {
  it('all sets at top of range → exactly +1 increment', () => {
    expect(progress(press, st(20), sets(20, [12, 12, 12], 'ok'), 2.5).currentWeight).toBe(22.5);
  });
  it('top reps but last set Hard → no increase', () => {
    expect(progress(press, st(20), sets(20, [12, 12, 12], 'hard'), 2.5).currentWeight).toBe(20);
  });
  it('not all top → same weight, +1 rep target', () => {
    const r = progress(press, st(20), sets(20, [12, 11, 10]), 2.5);
    expect(r.currentWeight).toBe(20);
    expect(r.targetReps).toBe(11);
  });
  it('two sessions below range → −10% rounded down', () => {
    const first = progress(press, st(25), sets(25, [9, 9, 8]), 2.5);
    expect(first.missStreak).toBe(1);
    expect(progress(press, first, sets(25, [9, 8, 8]), 2.5).currentWeight).toBe(22.5);
  });
  it('setup: last set weight becomes starting weight', () => {
    const r = progress(press, undefined, sets(17.5, [12, 12, 12]), 2.5);
    expect(r).toMatchObject({ currentWeight: 17.5, setupDone: true });
  });
  it('setup suggestions', () => {
    expect(nextSetupWeight(press, 20, 12, 'easy', 2.5)).toBe(22.5);
    expect(nextSetupWeight(press, 20, 12, 'ok', 2.5)).toBe(20);
    expect(nextSetupWeight(press, 20, 8, 'ok', 2.5)).toBe(17.5);
  });
  it('assisted machine progresses by removing assistance', () => {
    const assisted = { ...press, inverse: true };
    expect(progress(assisted, st(40), sets(40, [12, 12, 12]), 5).currentWeight).toBe(35);
  });
});

describe('coming back after a break', () => {
  it('gap table', () => {
    expect(gapCut(10).pct).toBe(0);
    expect(gapCut(15).pct).toBe(0.1);
    expect(gapCut(30).pct).toBe(0.2);
    expect(gapCut(43)).toEqual({ pct: 0.3, resetSetup: true });
  });
  it('15-day gap cuts 10% rounded down to increment', () => {
    expect(easier(30, gapCut(15).pct, 2.5)).toBe(25); // 27 rounds down to 25
    expect(easier(50, gapCut(15).pct, 5)).toBe(45);
  });
});

describe('cardio', () => {
  it('two Easy in a row → +1% incline', () => {
    const a = progressCardio({ speed: 5, incline: 1, easyStreak: 0 }, { speed: 5, incline: 1, feel: 'easy' });
    const b = progressCardio(a, { speed: 5, incline: 1, feel: 'easy' });
    expect(b).toMatchObject({ incline: 2, easyStreak: 0, bumped: true });
  });
});
