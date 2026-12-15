import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('adds records without mutating the previous array', () => {
    const before = service.records();
    service.addRecord({
      id: '1',
      difficulty: 'easy',
      level: 1,
      score: 8,
      totalTime: 12_000,
      state: 'win',
      date: new Date().toISOString(),
    });

    expect(service.records().length).toBe(before.length + 1);
    expect(before.length).toBe(0);
    expect(service.bestScores().easy).toBe(8);
  });

  it('ignores losses when computing best scores', () => {
    service.addRecord({
      id: '2',
      difficulty: 'hard',
      level: 2,
      score: 5,
      totalTime: 4_000,
      state: 'lose',
      date: new Date().toISOString(),
    });

    expect(service.bestScores().hard).toBe(0);
  });

  it('toggles the theme and persists the choice', () => {
    const before = service.theme();
    service.toggleTheme();

    expect(service.theme()).not.toBe(before);
    expect(localStorage.getItem('mc:theme')).toBe(service.theme());
  });

  it('restores the stored theme on the next visit', () => {
    localStorage.setItem('mc:theme', 'pokenight');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const restored = TestBed.inject(StorageService);

    expect(restored.theme()).toBe('pokenight');
  });
});
