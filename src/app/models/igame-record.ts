import { Difficulty } from './difficulty.type';
import { Level } from './level.type';

export interface IGameRecord {
  id: string;
  difficulty: Difficulty;
  level: Level;
  score: number;
  totalTime: number;
  state?: 'win' | 'lose' | null;
  /** ISO date string, so records survive a JSON round-trip through localStorage. */
  date?: string;
}
