import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  DIFFICULTIES,
  DIFFICULTY_CONFIG,
  Difficulty,
} from '../../models/difficulty.type';
import { levelTimeMap } from '../../models/level.type';
import { SoundService } from '../../services/sound.service';
import { StorageService } from '../../services/storage.service';
import { ScoreBoardComponent } from '../score-board/score-board.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-home',
  imports: [ScoreBoardComponent, ThemeToggleComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);
  private readonly storage = inject(StorageService);

  protected readonly difficulties = DIFFICULTIES;
  protected readonly config = DIFFICULTY_CONFIG;
  protected readonly levelTimeMap = levelTimeMap;
  protected readonly bestScores = this.storage.bestScores;
  protected readonly soundEnabled = this.storage.soundEnabled;
  protected readonly totalGames = computed(() => this.storage.records().length);

  private readonly howToDialog =
    viewChild<ElementRef<HTMLDialogElement>>('howToDialog');

  protected navigate(difficulty: Difficulty): void {
    this.sound.unlock();
    this.sound.play('click');
    void this.router.navigate(['/game'], {
      queryParams: { difficulty, level: 1 },
    });
  }

  protected toggleSound(): void {
    this.sound.toggle();
  }

  protected openHowTo(): void {
    const dialog = this.howToDialog()?.nativeElement;
    if (dialog && !dialog.open) {
      dialog.showModal();
      dialog.focus();
    }
  }

  protected closeHowTo(): void {
    const dialog = this.howToDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  protected onHowToClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closeHowTo();
  }
}
