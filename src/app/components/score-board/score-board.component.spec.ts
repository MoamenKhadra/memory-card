import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoreBoardComponent } from './score-board.component';

describe('ScoreBoardComponent', () => {
  let fixture: ComponentFixture<ScoreBoardComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ScoreBoardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoreBoardComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows an empty state without records', () => {
    expect(
      (fixture.nativeElement as HTMLElement).textContent,
    ).toContain('No games yet');
  });
});
