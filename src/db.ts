import Dexie, { type Table } from 'dexie';
import type { CardioState, ExState, Feel, SetLog, Workout } from './logic';
import type { Lang } from './exercises';

export type Phase = 'warmup' | 'weights' | 'cardio' | 'cardioLog' | 'summary' | 'closed';
export interface Timer { endsAt: number | null; remaining: number } // ms; endsAt set while running

export interface Session {
  id?: number;
  workout: Workout;
  date: string; // local date key
  startedAt: number;
  finishedAt?: number; // set when weights are finished: counts for the rotation
  phase: Phase;
  slots: string[]; // exercise ids in order (swaps applied)
  exIdx: number; // slots.length = all sets done, waiting for Finish
  setIdx: number;
  sets: SetLog[];
  draft: { weight: number; reps: number };
  awaitingFeel: boolean;
  restEndsAt: number | null;
  timer: Timer;
  warmupDone: boolean;
  cardio?: { speed: number; incline: number; minutes: number; feel: Feel };
  increases?: { exerciseId: string; from: number; to: number }[];
  goblet?: boolean;
}

export interface Settings { language: Lang; restSeconds: number; incrementOverrides: Record<string, number> }
export interface Rotation { lastCompletedWorkout: Workout | null; lastCompletedDate: string | null }
export interface WeighIn { date: string; kg: number }
interface KV { key: string; value: unknown }

class GymDB extends Dexie {
  kv!: Table<KV, string>;
  exStates!: Table<ExState, string>;
  sessions!: Table<Session, number>;
  weighIns!: Table<WeighIn, string>;
  constructor() {
    super('gym');
    this.version(1).stores({ kv: 'key', exStates: 'exerciseId', sessions: '++id, date', weighIns: 'date' });
  }
}
export const db = new GymDB();

export const DEFAULTS = {
  settings: { language: 'it', restSeconds: 75, incrementOverrides: {} } as Settings,
  rotation: { lastCompletedWorkout: null, lastCompletedDate: null } as Rotation,
  cardio: { speed: 5, incline: 1, easyStreak: 0 } as CardioState,
};

export interface KVMap {
  settings?: Settings;
  rotation?: Rotation;
  cardio?: CardioState;
  slotChoice?: Record<string, string>; // "A1" -> exercise id last used in that slot
  gapCutAppliedFor?: string; // lastCompletedDate the break cut was applied for
  weighSkipWeek?: string;
  firstUseAt?: number;
  lastBackupAt?: number;
  backupPromptAt?: number;
}

export const setKV = <K extends keyof KVMap>(key: K, value: KVMap[K]) => db.kv.put({ key, value });
export const readKV = async (): Promise<KVMap> =>
  Object.fromEntries((await db.kv.toArray()).map((r) => [r.key, r.value])) as KVMap;

// ---- backup ----
const TABLES = ['kv', 'exStates', 'sessions', 'weighIns'] as const;

export async function exportBackup() {
  const data: Record<string, unknown> = { app: 'gym-app', version: 1, exportedAt: new Date().toISOString() };
  for (const t of TABLES) data[t] = await db[t].toArray();
  return data;
}

export async function importBackup(data: any) {
  if (data?.app !== 'gym-app' || !TABLES.every((t) => Array.isArray(data[t]))) throw new Error('invalid');
  await db.transaction('rw', TABLES.map((t) => db[t]), async () => {
    for (const t of TABLES) {
      await db[t].clear();
      await (db[t] as Table<any, any>).bulkPut(data[t]);
    }
  });
}

export const resetAll = () => db.transaction('rw', TABLES.map((t) => db[t]), () => Promise.all(TABLES.map((t) => db[t].clear())));
