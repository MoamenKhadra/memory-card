export type Difficulty = 'easy' | 'medium' | 'hard';

export interface IDifficultyConfig {
  label: string;
  /** Number of cards visible on the board. */
  shown: number;
  /** Number of Pokémon fetched for the level; the board is a random subset of this pool. */
  pool: number;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, IDifficultyConfig> = {
  easy: { label: 'Easy', shown: 8, pool: 12 },
  medium: { label: 'Medium', shown: 12, pool: 14 },
  hard: { label: 'Hard', shown: 16, pool: 18 },
};

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];
