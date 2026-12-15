import { inject, Injectable } from '@angular/core';
import { StorageService } from './storage.service';

export type Sfx = 'pick' | 'error' | 'win' | 'lose' | 'levelup' | 'click';

type AudioContextCtor = new () => AudioContext;

/**
 * Tiny synthesized sound effects. No audio assets are shipped, and the
 * AudioContext is only created after a user gesture (autoplay policy).
 */
@Injectable({
  providedIn: 'root',
})
export class SoundService {
  private readonly storage = inject(StorageService);
  private context: AudioContext | null = null;
  private master: GainNode | null = null;

  readonly enabled = this.storage.soundEnabled;

  /** Call from a user gesture before playing a sound for the first time. */
  unlock(): void {
    const context = this.ensureContext();
    if (context?.state === 'suspended') void context.resume();
  }

  toggle(): void {
    this.storage.toggleSound();
    if (this.enabled()) {
      this.unlock();
      this.play('click');
    }
  }

  play(name: Sfx): void {
    if (!this.enabled()) return;
    const context = this.ensureContext();
    if (!context) return;
    if (context.state === 'suspended') void context.resume();

    switch (name) {
      case 'pick':
        this.tone(880, 0.09, 'triangle', 0, 1320, 0.07);
        break;
      case 'error':
        this.tone(240, 0.28, 'sawtooth', 0, 110, 0.05);
        this.tone(180, 0.3, 'square', 0.04, 90, 0.03);
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
          this.tone(frequency, 0.14, 'triangle', index * 0.09, undefined, 0.08);
        });
        break;
      case 'lose':
        this.tone(320, 0.5, 'sine', 0, 120, 0.08);
        break;
      case 'levelup':
        this.tone(587.33, 0.12, 'triangle', 0, undefined, 0.07);
        this.tone(880, 0.18, 'triangle', 0.1, undefined, 0.07);
        break;
      case 'click':
        this.tone(660, 0.05, 'square', 0, undefined, 0.025);
        break;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context;
    if (typeof window === 'undefined') return null;

    const Ctor = (window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext) as
      | AudioContextCtor
      | undefined;
    if (!Ctor) return null;

    this.context = new Ctor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.context.destination);
    return this.context;
  }

  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    delay = 0,
    endFrequency?: number,
    gainValue = 0.06,
  ): void {
    const context = this.context;
    if (!context || !this.master) return;

    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }
}
