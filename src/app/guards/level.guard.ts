import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MAX_LEVEL } from '../models/level.type';
import { parseLevel, readLevelFromUrl } from '../utils/params.util';

/**
 * Allows entering a level from the home screen, retrying the current level, or
 * moving one level forward. Anything else goes back home.
 */
export const levelGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const nextLevel = parseLevel(route.queryParamMap.get('level'));
  const currentLevel = readLevelFromUrl(window.location.href);

  const allowed =
    nextLevel >= 1 &&
    nextLevel <= MAX_LEVEL &&
    (nextLevel === currentLevel || nextLevel === currentLevel + 1);

  return allowed ? true : router.createUrlTree(['/']);
};
