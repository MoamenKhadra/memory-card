import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DurationPipe } from '../../pipes/duration.pipe';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-score-board',
  imports: [DatePipe, DurationPipe],
  templateUrl: './score-board.component.html',
  styleUrl: './score-board.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreBoardComponent {
  private readonly storage = inject(StorageService);
  protected readonly records = this.storage.recentRecords;
}
