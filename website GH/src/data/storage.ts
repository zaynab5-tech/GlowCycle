import { createSeedState } from './demoSeed';
import type { GlowCycleState } from './types';

export const STORAGE_KEY = 'glowcycle_v1';

export function loadState(): GlowCycleState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<GlowCycleState>;
    if (
      parsed &&
      parsed.schemaVersion === 1 &&
      parsed.auth &&
      parsed.profile &&
      parsed.garden &&
      parsed.dailyLogs &&
      Array.isArray(parsed.skincareSteps)
    ) {
      return parsed as GlowCycleState;
    }
  } catch {
    // Graceful recovery from corrupted or unavailable localStorage (Nielsen H9)
  }
  const fallback = createSeedState();
  saveState(fallback);
  return fallback;
}

export function saveState(state: GlowCycleState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
