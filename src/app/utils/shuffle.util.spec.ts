import { shuffleArray } from './shuffle.util';
import { parseDifficulty, parseLevel } from './params.util';

describe('shuffleArray', () => {
  it('returns a new array with the same elements', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffleArray(input);

    expect(result).not.toBe(input);
    expect(result).toHaveSize(input.length);
    expect([...result].sort()).toEqual([...input].sort());
  });

  it('does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const copy = [...input];
    shuffleArray(input);
    expect(input).toEqual(copy);
  });
});

describe('parameter parsers', () => {
  it('falls back to easy for unknown difficulties', () => {
    expect(parseDifficulty('nope')).toBe('easy');
    expect(parseDifficulty(null)).toBe('easy');
    expect(parseDifficulty('hard')).toBe('hard');
  });

  it('clamps levels to 1..5', () => {
    expect(parseLevel('3')).toBe(3);
    expect(parseLevel('0')).toBe(1);
    expect(parseLevel('9')).toBe(1);
    expect(parseLevel('abc')).toBe(1);
    expect(parseLevel(null)).toBe(1);
  });
});
