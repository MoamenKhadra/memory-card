export type Theme = 'pokeday' | 'pokenight';

export const THEME_STORAGE_KEY = 'mc:theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'pokeday' || value === 'pokenight';
}

/** First-visit default: follow the operating system preference. */
export function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'pokenight'
    : 'pokeday';
}
