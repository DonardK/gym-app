import it from './it.json';
import sq from './sq.json';
import type { Lang } from '../exercises';

export type Key = keyof typeof it;
const STRINGS: Record<Lang, Record<Key, string>> = { it, sq };

export const makeT = (lang: Lang) => (key: Key, vars: Record<string, string | number> = {}) =>
  STRINGS[lang][key].replace(/\{(\w+)\}/g, (_, v) => String(vars[v] ?? ''));
