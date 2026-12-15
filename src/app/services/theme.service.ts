import { computed, effect, inject, Injectable } from '@angular/core';
import { Theme } from '../models/theme.type';
import { StorageService } from './storage.service';

const THEME_COLORS: Record<Theme, string> = {
  pokeday: '#FFF8E5',
  pokenight: '#0F1830',
};

/**
 * Keeps the document in sync with the stored theme. The first paint is handled
 * by the inline script in index.html; this service takes over from there.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storage = inject(StorageService);

  readonly theme = this.storage.theme;
  readonly isDark = computed(() => this.theme() === 'pokenight');

  constructor() {
    effect(() => this.apply(this.theme()));
  }

  toggle(): void {
    this.storage.toggleTheme();
  }

  private apply(theme: Theme): void {
    const root = document.documentElement;
    root.dataset['theme'] = theme;
    root.style.colorScheme = theme === 'pokenight' ? 'dark' : 'light';
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme]);
  }
}
