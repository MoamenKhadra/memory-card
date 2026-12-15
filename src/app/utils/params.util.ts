import { Difficulty } from '../models/difficulty.type';
import { Level, MAX_LEVEL } from '../models/level.type';

const DIFFICULTIES: readonly string[] = ['easy', 'medium', 'hard'];

export function parseDifficulty(value: string | null | undefined): Difficulty {
  return value && DIFFICULTIES.includes(value) ? (value as Difficulty) : 'easy';
}

export function parseLevel(value: string | null | undefined): Level {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_LEVEL) {
    return 1;
  }
  return parsed as Level;
}

/**
 * Reads the level currently shown in the browser address bar.
 * Returns 0 when the URL has no level (e.g. the home screen).
 */
export function readLevelFromUrl(url: string): number {
  try {
    const parsed = Number(new URL(url, window.location.origin).searchParams.get('level'));
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_LEVEL ? parsed : 0;
  } catch {
    return 0;
  }
}
