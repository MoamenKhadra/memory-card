import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CanActivateFn } from '@angular/router';
import { levelGuard } from './level.guard';

describe('levelGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => levelGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
