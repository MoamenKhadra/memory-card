export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Fires the win celebration. The confetti library is loaded lazily so it never
 * lands in the initial bundle.
 */
export async function celebrate(finale = false): Promise<void> {
  if (prefersReducedMotion()) return;
  try {
    const { default: confetti } = await import('canvas-confetti');
    const colors = ['#FFCB05', '#3B4CCA', '#E3350D', '#FFFFFF', '#1E8E54'];
    const base = { colors, disableForReducedMotion: true, zIndex: 60 };

    confetti({ ...base, particleCount: 70, spread: 70, angle: 60, origin: { x: 0.12, y: 0.9 } });
    confetti({ ...base, particleCount: 70, spread: 70, angle: 120, origin: { x: 0.88, y: 0.9 } });

    if (finale) {
      window.setTimeout(() => {
        confetti({
          ...base,
          particleCount: 160,
          spread: 110,
          startVelocity: 45,
          origin: { x: 0.5, y: 0.45 },
        });
      }, 250);
    }
  } catch {
    // Decoration only: a failed chunk load must never break the result screen.
  }
}
