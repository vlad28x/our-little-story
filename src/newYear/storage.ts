import type { ClueIndex } from './content';

export interface NewYearState {
  dials: [number, number, number, number];
  solved: [boolean, boolean, boolean, boolean];
  unlocked: boolean;
  sound: boolean;
}

const STORAGE_KEY = 'ny2027-box-v1';

export function initialNewYearState(): NewYearState {
  return {
    dials: [0, 0, 0, 0],
    solved: [false, false, false, false],
    unlocked: false,
    sound: true,
  };
}

export function loadNewYearState(): NewYearState {
  const fallback = initialNewYearState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<NewYearState>;
    const dials =
      Array.isArray(parsed.dials) &&
      parsed.dials.length === 4 &&
      parsed.dials.every((d) => typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 9)
        ? (parsed.dials as [number, number, number, number])
        : fallback.dials;
    const solved =
      Array.isArray(parsed.solved) &&
      parsed.solved.length === 4 &&
      parsed.solved.every((v) => typeof v === 'boolean')
        ? (parsed.solved as [boolean, boolean, boolean, boolean])
        : fallback.solved;
    return {
      dials,
      solved,
      unlocked: parsed.unlocked === true,
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : true,
    };
  } catch {
    return fallback;
  }
}

export function saveNewYearState(state: NewYearState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures in private browsing modes.
  }
}

export function markClueSolved(
  solved: [boolean, boolean, boolean, boolean],
  index: ClueIndex,
): [boolean, boolean, boolean, boolean] {
  if (solved[index]) return solved;
  const next: [boolean, boolean, boolean, boolean] = [...solved];
  next[index] = true;
  return next;
}
