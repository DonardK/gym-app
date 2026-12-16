import { describe, expect, it } from 'vitest';
import { nextWorkout, today, toggle, type Day } from './logic';

const day = (workout: Day['workout'], finished: boolean): Day => ({ date: '2026-12-16', workout, ticks: [], finished });

describe('daily checklist', () => {
  it('rotates A → B → C → A', () => {
    expect([nextWorkout(null), nextWorkout('A'), nextWorkout('B'), nextWorkout('C')]).toEqual(['A', 'B', 'C', 'A']);
  });
  it('first ever day is A', () => {
    expect(today({ day: null, lastDone: null }, '2026-12-16').day?.workout).toBe('A');
  });
  it('same day is kept as is', () => {
    const s = { day: day('A', false), lastDone: null };
    expect(today(s, '2026-12-16')).toBe(s);
  });
  it('finished day → next workout tomorrow, with no ticks', () => {
    const s = today({ day: { ...day('A', true), ticks: ['x'] }, lastDone: 'C' }, '2026-12-17');
    expect(s).toEqual({ lastDone: 'A', day: { date: '2026-12-17', workout: 'B', ticks: [], finished: false } });
  });
  it('unfinished day → same workout again (after a skipped week too)', () => {
    expect(today({ day: day('B', false), lastDone: 'A' }, '2026-12-24').day?.workout).toBe('B');
  });
  it('finished only when all ticked; untick un-finishes', () => {
    let d = toggle(day('A', false), 'a', ['a', 'b']);
    expect(d.finished).toBe(false);
    d = toggle(d, 'b', ['a', 'b']);
    expect(d.finished).toBe(true);
    expect(toggle(d, 'b', ['a', 'b'])).toMatchObject({ ticks: ['a'], finished: false });
  });
});
