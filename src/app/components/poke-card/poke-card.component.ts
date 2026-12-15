import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { IPokemon } from '../../models/ipokemon';
import { typeColor, typeGlow } from '../../utils/type-color.util';

@Component({
  selector: 'app-poke-card',
  imports: [],
  templateUrl: './poke-card.component.html',
  styleUrl: './poke-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PokeCardComponent {
  readonly pokemon = input.required<IPokemon>();
  readonly disabled = input(false);
  readonly wrong = input(false);
  readonly picked = output<IPokemon>();

  protected readonly isFlipping = signal(false);
  protected readonly sprite = computed(() => this.pokemon().sprites?.front_default ?? null);
  protected readonly accent = computed(
    () => typeColor(this.pokemon().types?.[0]?.type?.name),
  );
  protected readonly glow = computed(() =>
    typeGlow(this.pokemon().types?.[0]?.type?.name),
  );
  protected readonly dexNumber = computed(
    () => `#${String(this.pokemon().id).padStart(3, '0')}`,
  );
  protected readonly displayName = computed(() =>
    this.pokemon().name.replaceAll('-', ' '),
  );

  private flipTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.flipTimer !== null) clearTimeout(this.flipTimer);
    });
  }

  protected onClick(): void {
    if (this.disabled() || this.isFlipping()) return;

    this.isFlipping.set(true);
    this.picked.emit(this.pokemon());

    if (this.flipTimer !== null) clearTimeout(this.flipTimer);
    this.flipTimer = setTimeout(() => {
      this.flipTimer = null;
      this.isFlipping.set(false);
    }, 260);
  }
}
