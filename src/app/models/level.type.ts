export type Level = 1 | 2 | 3 | 4 | 5;

export const MAX_LEVEL = 5;
export const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

/** Seconds allowed for each pick, by level. */
export const levelTimeMap: Record<Level, number> = {
  1: 15,
  2: 12,
  3: 9,
  4: 6,
  5: 3,
};
