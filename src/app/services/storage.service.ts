import { computed, Injectable, signal } from '@angular/core';
import { Difficulty } from '../models/difficulty.type';
import { IGameRecord } from '../models/igame-record';
import { isTheme, systemTheme, Theme, THEME_STORAGE_KEY } from '../models/theme.type';

const RECORDS_KEY = 'gameRecords';
const SOUND_KEY = 'mc:sound';
const MAX_RECORDS = 50;

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  readonly records = signal<IGameRecord[]>(this.loadRecords());
  readonly soundEnabled = signal<boolean>(this.loadSoundEnabled());
  readonly theme = signal<Theme>(this.loadTheme());

  readonly bestScores = computed<Record<Difficulty, number>>(() => {
    const best: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
    for (const record of this.records()) {
      if (record.state !== 'win') continue;
      const previous = best[record.difficulty] ?? 0;
      if (record.score > previous) best[record.difficulty] = record.score;
    }
    return best;
  });

  readonly recentRecords = computed(() => this.records().slice(-5).reverse());

  addRecord(record: IGameRecord): void {
    this.records.update((records) => [...records, record].slice(-MAX_RECORDS));
    this.persistRecords();
  }

  toggleSound(): void {
    this.soundEnabled.update((enabled) => !enabled);
    try {
      localStorage.setItem(SOUND_KEY, String(this.soundEnabled()));
    } catch {
      // Storage may be unavailable (private mode); the preference simply won't persist.
    }
  }

  toggleTheme(): void {
    this.theme.update((theme) => (theme === 'pokeday' ? 'pokenight' : 'pokeday'));
    try {
      localStorage.setItem(THEME_STORAGE_KEY, this.theme());
    } catch {
      // Storage may be unavailable (private mode); the theme still changes for this visit.
    }
  }

  private loadRecords(): IGameRecord[] {
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as IGameRecord[]).slice(-MAX_RECORDS) : [];
    } catch {
      return [];
    }
  }

  private loadSoundEnabled(): boolean {
    try {
      return localStorage.getItem(SOUND_KEY) !== 'false';
    } catch {
      return true;
    }
  }

  private loadTheme(): Theme {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (isTheme(stored)) return stored;
    } catch {
      // Storage may be unavailable (private mode); fall back to the OS preference.
    }
    return systemTheme();
  }

  private persistRecords(): void {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(this.records()));
    } catch {
      // Ignore quota/permission errors; the in-memory scoreboard still works.
    }
  }
}
