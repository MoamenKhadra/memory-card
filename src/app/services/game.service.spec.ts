import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { PokeApiService } from './poke-api.service';
import { GameService } from './game.service';

describe('GameService', () => {
  let service: GameService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GameService,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ difficulty: 'easy', level: '1' }),
            },
          },
        },
        {
          provide: PokeApiService,
          useValue: { getPokemons: () => of([]), prefetch: () => undefined },
        },
      ],
    });
    service = TestBed.inject(GameService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('starts idle with no score', () => {
    expect(service.status()).toBe('idle');
    expect(service.score()).toBe(0);
  });

  it('cannot pick before the level is ready', () => {
    expect(service.canPick()).toBeFalse();
  });
});
