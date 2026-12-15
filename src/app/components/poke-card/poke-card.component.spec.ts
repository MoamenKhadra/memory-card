import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IPokemon } from '../../models/ipokemon';
import { PokeCardComponent } from './poke-card.component';

const pokemon: IPokemon = {
  id: 25,
  name: 'pikachu',
  sprites: { front_default: 'sprite.png' },
  types: [{ slot: 1, type: { name: 'electric', url: '' } }],
};

describe('PokeCardComponent', () => {
  let fixture: ComponentFixture<PokeCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PokeCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PokeCardComponent);
    fixture.componentRef.setInput('pokemon', pokemon);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('emits the pokemon when clicked', () => {
    let picked: IPokemon | undefined;
    fixture.componentInstance.picked.subscribe((value) => (picked = value));

    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();

    expect(picked).toEqual(pokemon);
  });

  it('does not emit while disabled', () => {
    let picked: IPokemon | undefined;
    fixture.componentInstance.picked.subscribe((value) => (picked = value));
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();

    expect(picked).toBeUndefined();
  });
});
