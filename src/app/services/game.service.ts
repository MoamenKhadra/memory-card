import {
  ApplicationRef,
  computed,
  DestroyRef,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { DIFFICULTY_CONFIG } from '../models/difficulty.type';
import { IGameRecord } from '../models/igame-record';
import { IPokemon } from '../models/ipokemon';
import { levelTimeMap, MAX_LEVEL } from '../models/level.type';
import { parseDifficulty, parseLevel } from '../utils/params.util';
import { shuffleArray } from '../utils/shuffle.util';
import { PokeApiService } from './poke-api.service';
import { StorageService } from './storage.service';

export type GameStatus = 'idle' | 'loading' | 'playing' | 'won' | 'lost' | 'error';

const TICK_MS = 100;
const PICK_FEEDBACK_MS = 160;
const IMAGE_PRELOAD_TIMEOUT_MS = 2500;

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

@Injectable()
export class GameService {
  private readonly pokeApi = inject(PokeApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly storage = inject(StorageService);
  private readonly appRef = inject(ApplicationRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly status = signal<GameStatus>('idle');
  readonly board = signal<IPokemon[]>([]);
  readonly score = signal(0);
  readonly budget = signal(0);
  readonly timeLeft = signal(0);
  readonly wrongId = signal<number | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly endMessage = signal('');
  readonly gameRecord = signal<IGameRecord | null>(null);
  readonly isResolvingPick = signal(false);

  readonly target = computed(() => {
    const record = this.gameRecord();
    return record ? DIFFICULTY_CONFIG[record.difficulty].shown : 0;
  });

  readonly timePercent = computed(() => {
    const budget = this.budget();
    if (budget === 0) return 0;
    return Math.max(0, Math.min(100, (this.timeLeft() / budget) * 100));
  });

  readonly isUrgent = computed(() => this.status() === 'playing' && this.timeLeft() <= 5);
  readonly isLastLevel = computed(() => (this.gameRecord()?.level ?? 1) >= MAX_LEVEL);
  readonly canPick = computed(() => this.status() === 'playing' && !this.isResolvingPick());

  private pool: IPokemon[] = [];
  private readonly picked = new Set<number>();
  private deadline = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private pickTimer: ReturnType<typeof setTimeout> | null = null;
  private startedAt = 0;
  private saved = false;
  private runId = 0;
  private destroyed = false;
  private transition: ViewTransition | null = null;

  private readonly onVisibilityChange = (): void => {
    if (!document.hidden && this.status() === 'playing') this.tick();
  };

  constructor() {
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.runId++;
      this.stopTimer();
      this.clearPickTimer();
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    });
  }

  initializeLevel(): void {
    const run = ++this.runId;
    this.stopTimer();
    this.clearPickTimer();
    this.saved = false;
    this.picked.clear();
    this.pool = [];
    this.startedAt = 0;
    this.score.set(0);
    this.timeLeft.set(0);
    this.wrongId.set(null);
    this.errorMessage.set(null);
    this.endMessage.set('');
    this.isResolvingPick.set(false);
    this.board.set([]);
    this.status.set('loading');

    const params = this.route.snapshot.queryParamMap;
    const difficulty = parseDifficulty(params.get('difficulty'));
    const level = parseLevel(params.get('level'));
    const config = DIFFICULTY_CONFIG[difficulty];

    this.gameRecord.set({
      id: createId(),
      difficulty,
      level,
      score: 0,
      totalTime: 0,
      state: null,
      date: new Date().toISOString(),
    });
    this.budget.set(levelTimeMap[level]);
    this.timeLeft.set(this.budget());

    this.pokeApi
      .getPokemons(config.pool, config.pool * level)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (pokemons) => void this.startLevel(pokemons, run),
        error: () => {
          if (run !== this.runId) return;
          this.fail('We could not load this level. Check your connection and try again.');
        },
      });
  }

  retry(): void {
    this.initializeLevel();
  }

  pick(pokemon: IPokemon): void {
    if (!this.canPick()) return;

    this.isResolvingPick.set(true);
    const run = this.runId;
    this.clearPickTimer();
    this.pickTimer = window.setTimeout(() => {
      this.pickTimer = null;
      if (run === this.runId) this.resolvePick(pokemon);
    }, PICK_FEEDBACK_MS);
  }

  quit(): void {
    this.runId++;
    this.stopTimer();
    this.clearPickTimer();
    this.status.set('idle');
    this.board.set([]);
    this.score.set(0);
    this.timeLeft.set(0);
    this.isResolvingPick.set(false);
    this.gameRecord.set(null);
  }

  private async startLevel(pokemons: IPokemon[], run: number): Promise<void> {
    if (run !== this.runId || pokemons.length === 0) {
      if (run === this.runId) this.fail('No Pokémon were returned. Please try again.');
      return;
    }

    this.pool = pokemons;
    await this.preloadSprites(pokemons);
    if (run !== this.runId || this.destroyed) return;

    this.startedAt = Date.now();
    this.status.set('playing');
    this.startTurn();
  }

  private startTurn(): void {
    const record = this.gameRecord();
    if (!record || this.status() !== 'playing') return;

    this.wrongId.set(null);
    this.budget.set(levelTimeMap[record.level]);
    this.timeLeft.set(this.budget());
    this.deadline = Date.now() + this.budget() * 1000;

    this.setBoard(
      shuffleArray(this.pool).slice(0, DIFFICULTY_CONFIG[record.difficulty].shown),
    );
    this.startTimer();
  }

  private resolvePick(pokemon: IPokemon): void {
    if (this.status() !== 'playing') {
      this.isResolvingPick.set(false);
      return;
    }

    this.stopTimer();

    if (this.picked.has(pokemon.id)) {
      this.wrongId.set(pokemon.id);
      this.isResolvingPick.set(false);
      this.lose(`You already picked ${this.displayName(pokemon)}.`);
      return;
    }

    this.picked.add(pokemon.id);
    const nextScore = this.score() + 1;
    this.score.set(nextScore);
    this.isResolvingPick.set(false);

    if (nextScore >= this.target()) {
      this.win();
    } else {
      this.startTurn();
    }
  }

  private win(): void {
    if (this.status() !== 'playing') return;

    this.stopTimer();
    this.wrongId.set(null);
    this.status.set('won');
    this.endMessage.set(
      this.isLastLevel()
        ? 'You cleared all five levels. That is a full run!'
        : 'You found every new Pokémon this level.',
    );
    this.finish();

    const record = this.gameRecord();
    if (record && record.level < MAX_LEVEL) {
      this.pokeApi.prefetch(
        DIFFICULTY_CONFIG[record.difficulty].pool,
        DIFFICULTY_CONFIG[record.difficulty].pool * (record.level + 1),
      );
    }
  }

  private lose(message: string): void {
    if (this.status() !== 'playing') return;

    this.stopTimer();
    this.status.set('lost');
    this.endMessage.set(message);
    this.finish();
  }

  private fail(message: string): void {
    this.stopTimer();
    this.status.set('error');
    this.errorMessage.set(message);
    this.board.set([]);
  }

  private finish(): void {
    if (this.saved) return;
    const record = this.gameRecord();
    if (!record) return;

    this.saved = true;
    const finalRecord: IGameRecord = {
      ...record,
      score: this.score(),
      totalTime: this.startedAt ? Date.now() - this.startedAt : 0,
      state: this.status() === 'won' ? 'win' : 'lose',
      date: record.date ?? new Date().toISOString(),
    };
    this.gameRecord.set(finalRecord);
    this.storage.addRecord(finalRecord);
  }

  private startTimer(): void {
    this.stopTimer();
    this.timerId = setInterval(() => this.tick(), TICK_MS);
  }

  private tick(): void {
    if (this.status() !== 'playing') {
      this.stopTimer();
      return;
    }

    const remaining = this.deadline - Date.now();
    this.timeLeft.set(Math.max(0, Math.ceil(remaining / 1000)));

    if (remaining <= 0) {
      this.stopTimer();
      this.lose('The timer ran out.');
    }
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private clearPickTimer(): void {
    if (this.pickTimer !== null) {
      clearTimeout(this.pickTimer);
      this.pickTimer = null;
    }
  }

  private setBoard(next: IPokemon[]): void {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition !== 'function' || reduceMotion || this.transition) {
      this.board.set(next);
      return;
    }

    const transition = document.startViewTransition(() => {
      this.board.set(next);
      // Flush the DOM update before the browser captures the new state.
      return Promise.resolve().then(() => {
        if (!this.destroyed) this.appRef.tick();
      });
    });
    this.transition = transition;
    void transition.finished.finally(() => {
      if (this.transition === transition) this.transition = null;
    });
  }

  private async preloadSprites(pokemons: IPokemon[]): Promise<void> {
    await Promise.all(
      pokemons.map((pokemon) => {
        const src = pokemon.sprites?.front_default;
        if (!src) return Promise.resolve();

        return new Promise<void>((resolve) => {
          const image = new Image();
          const finish = (): void => resolve();
          image.onload = finish;
          image.onerror = finish;
          image.src = src;
          window.setTimeout(finish, IMAGE_PRELOAD_TIMEOUT_MS);
        });
      }),
    );
  }

  private displayName(pokemon: IPokemon): string {
    const name = pokemon.name.replaceAll('-', ' ');
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}
