import { DurationPipe } from './duration.pipe';

describe('DurationPipe', () => {
  const pipe = new DurationPipe();

  it('formats seconds as mm:ss', () => {
    expect(pipe.transform(0)).toBe('00:00');
    expect(pipe.transform(5_000)).toBe('00:05');
    expect(pipe.transform(65_000)).toBe('01:05');
  });

  it('formats durations over an hour', () => {
    expect(pipe.transform(3_725_000)).toBe('1:02:05');
  });

  it('handles empty and invalid values', () => {
    expect(pipe.transform(null)).toBe('00:00');
    expect(pipe.transform(undefined)).toBe('00:00');
    expect(pipe.transform(Number.NaN)).toBe('00:00');
    expect(pipe.transform(-1)).toBe('00:00');
  });
});
