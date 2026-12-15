import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  OnInit,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Difficulty } from '../../models/difficulty.type';
import { IPokemon } from '../../models/ipokemon';
import { Level, LEVELS, MAX_LEVEL } from '../../models/level.type';
import { DurationPipe } from '../../pipes/duration.pipe';
import { SoundService } from '../../services/sound.service';
import { StorageService } from '../../services/storage.service';
import { celebrate } from '../../utils/confetti.util';
import { PokeCardComponent } from '../poke-card/poke-card.component';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-game',
  imports: [PokeCardComponent, RouterLink, DurationPipe],
  providers: [GameService],
  templateUrl: './game.component.html',
  styleUrl: './game.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameComponent implements OnInit {
  private readonly gameService = inject(GameService);
  private readonly router = inject(Router);
  private readonly storage = inject(StorageService);
  private readonly sound = inject(SoundService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly levels = LEVELS;
  protected readonly status = this.gameService.status;
  protected readonly board = this.gameService.board;
  protected readonly score = this.gameService.score;
  protected readonly target = this.gameService.target;
  protected readonly timeLeft = this.gameService.timeLeft;
  protected readonly timePercent = this.gameService.timePercent;
  protected readonly isUrgent = this.gameService.isUrgent;
  protected readonly isResolvingPick = this.gameService.isResolvingPick;
  protected readonly wrongId = this.gameService.wrongId;
  protected readonly endMessage = this.gameService.endMessage;
  protected readonly errorMessage = this.gameService.errorMessage;
  protected readonly isLastLevel = this.gameService.isLastLevel;

  protected readonly resultDialog =
    viewChild<ElementRef<HTMLDialogElement>>('resultDialog');

  protected readonly gainVisible = signal(false);
  protected readonly isBusy = computed(() => !this.gameService.canPick());
  protected readonly currentLevel = computed(
    () => this.gameService.gameRecord()?.level ?? 1,
  );
  protected readonly difficulty = computed(
    () => this.gameService.gameRecord()?.difficulty ?? 'easy',
  );
  protected readonly skeletonItems = computed(() =>
    Array.from({ length: this.gameService.target() }, (_, index) => index),
  );
  /** Cards per row is fixed at 4; used to keep the board inside the viewport height. */
  protected readonly boardRows = computed(() => {
    const count = this.gameService.board().length || this.gameService.target();
    return Math.max(1, Math.ceil(count / 4));
  });
  protected readonly totalTime = computed(
    () => this.gameService.gameRecord()?.totalTime ?? 0,
  );
  protected readonly bestScore = computed(() => {
    const record = this.gameService.gameRecord();
    return record ? this.storage.bestScores()[record.difficulty] : 0;
  });
  protected readonly liveMessage = computed(
    () => `Score ${this.gameService.score()} of ${this.gameService.target()}`,
  );
  protected readonly title = computed(() => {
    if (this.gameService.status() === 'won') {
      return this.gameService.isLastLevel() ? 'Run complete!' : 'Level cleared!';
    }
    if (this.gameService.status() === 'lost') return 'Game over';
    return '';
  });
  protected readonly timerTone = computed(() => {
    const percent = this.gameService.timePercent();
    if (percent <= 25) return 'danger';
    if (percent <= 50) return 'warning';
    return 'safe';
  });

  private previousScore = 0;
  private dialogTimer: ReturnType<typeof setTimeout> | null = null;
  private gainTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const status = this.gameService.status();
      const wrong = this.gameService.wrongId();

      if (status === 'won') {
        this.sound.play('win');
        void celebrate(untracked(() => this.gameService.isLastLevel()));
        this.scheduleResultDialog(false);
      } else if (status === 'lost') {
        this.sound.play(wrong === null ? 'lose' : 'error');
        this.scheduleResultDialog(wrong !== null);
      }
    });

    effect(() => {
      const score = this.gameService.score();
      if (score > this.previousScore && this.gameService.status() === 'playing') {
        this.showGain();
      }
      this.previousScore = score;
    });

    this.destroyRef.onDestroy(() => {
      if (this.dialogTimer !== null) clearTimeout(this.dialogTimer);
      if (this.gainTimer !== null) clearTimeout(this.gainTimer);
    });
  }

  ngOnInit(): void {
    this.gameService.initializeLevel();
  }

  protected onPick(pokemon: IPokemon): void {
    if (!this.gameService.canPick()) return;
    this.sound.unlock();
    this.sound.play('pick');
    this.gameService.pick(pokemon);
  }

  protected retryLevel(): void {
    this.gameService.retry();
  }

  protected nextLevel(): void {
    const record = this.gameService.gameRecord();
    if (!record || record.level >= MAX_LEVEL) return;
    this.goToLevel((record.level + 1) as Level, record.difficulty);
  }

  protected retry(): void {
    const record = this.gameService.gameRecord();
    if (!record) return;
    const level = this.gameService.status() === 'won' ? 1 : record.level;
    this.goToLevel(level as Level, record.difficulty);
  }

  protected goHome(): void {
    this.closeDialog();
    this.gameService.quit();
    void this.router.navigateByUrl('/');
  }

  protected quitGame(): void {
    this.goHome();
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.goHome();
  }

  private goToLevel(level: Level, difficulty: Difficulty): void {
    this.closeDialog();
    this.gameService.quit();
    void this.router
      .navigateByUrl('/', { skipLocationChange: true, replaceUrl: true })
      .then(() =>
        this.router.navigate(['/game'], {
          queryParams: { difficulty, level },
        }),
      );
  }

  private closeDialog(): void {
    const dialog = this.resultDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  private scheduleResultDialog(hasWrongPick: boolean): void {
    if (this.dialogTimer !== null) clearTimeout(this.dialogTimer);
    // Give the win confetti a moment to read before the dialog covers the board.
    const delay = hasWrongPick ? 500 : 700;

    this.dialogTimer = setTimeout(() => {
      this.dialogTimer = null;
      const dialog = this.resultDialog()?.nativeElement;
      if (dialog && !dialog.open) {
        dialog.showModal();
        // Focus the dialog itself so the primary button does not start with a focus ring.
        dialog.focus();
      }
    }, delay);
  }

  private showGain(): void {
    if (this.gainTimer !== null) clearTimeout(this.gainTimer);
    this.gainVisible.set(true);
    this.gainTimer = setTimeout(() => {
      this.gainTimer = null;
      this.gainVisible.set(false);
    }, 520);
  }
}
