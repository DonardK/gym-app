export type Workout = 'A' | 'B' | 'C';

export const nextWorkout = (last?: Workout | null): Workout =>
  last === 'A' ? 'B' : last === 'B' ? 'C' : 'A';

const pad = (n: number) => String(n).padStart(2, '0');
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export interface Day { date: string; workout: Workout; ticks: string[]; finished: boolean }
export interface Saved { day: Day | null; lastDone: Workout | null }

/** Roll over to a new day: a finished day advances the rotation, an unfinished one repeats. */
export function today(s: Saved, date: string): Saved {
  if (s.day?.date === date) return s;
  const lastDone = s.day?.finished ? s.day.workout : s.lastDone;
  return { lastDone, day: { date, workout: nextWorkout(lastDone), ticks: [], finished: false } };
}

export function toggle(day: Day, id: string, allIds: string[]): Day {
  const ticks = day.ticks.includes(id) ? day.ticks.filter((x) => x !== id) : [...day.ticks, id];
  return { ...day, ticks, finished: allIds.every((x) => ticks.includes(x)) };
}
