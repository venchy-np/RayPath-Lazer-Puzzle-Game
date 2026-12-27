import { TOTAL_LEVELS } from './levels';
import { GameSettings, SavedProgress, TutorialId } from './types';

const PROGRESS_KEY = 'laser_puzzle_progress_v1';
const SETTINGS_KEY = 'laser_puzzle_settings_v1';

export const DEFAULT_PROGRESS: SavedProgress = {
  unlockedLevel: 1,
  levels: {},
  seenTutorials: [],
};

export const DEFAULT_SETTINGS: GameSettings = {
  sound: true,
  volume: 0.8,
  music: true,
  musicVolume: 0.45,
  buttonSounds: true,
  beamSpeed: 'normal',
  haptics: true,
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number'
          ? Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(parsed.unlockedLevel)))
          : 1,
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
      seenTutorials: Array.isArray(parsed.seenTutorials) ? parsed.seenTutorials : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLevelCompletion(
  progress: SavedProgress,
  levelId: number,
  stars: number,
  moves: number
): SavedProgress {
  const prev = progress.levels[levelId];
  const bestStars = prev ? Math.max(prev.bestStars, stars) : stars;
  const bestMoves = prev ? Math.min(prev.bestMoves, moves) : moves;
  const nextUnlocked = Math.min(TOTAL_LEVELS, Math.max(progress.unlockedLevel, levelId + 1));

  const next: SavedProgress = {
    unlockedLevel: nextUnlocked,
    levels: {
      ...progress.levels,
      [levelId]: { bestStars, bestMoves },
    },
    seenTutorials: progress.seenTutorials,
  };
  saveProgress(next);
  return next;
}

export function markTutorialSeen(progress: SavedProgress, id: TutorialId): SavedProgress {
  if (progress.seenTutorials.includes(id)) return progress;
  const next: SavedProgress = {
    ...progress,
    seenTutorials: [...progress.seenTutorials, id],
  };
  saveProgress(next);
  return next;
}

export function clearTutorialsSeen(progress: SavedProgress): SavedProgress {
  const next: SavedProgress = {
    ...progress,
    seenTutorials: [],
  };
  saveProgress(next);
  return next;
}

export function resetAllProgress(): SavedProgress {
  saveProgress(DEFAULT_PROGRESS);
  return DEFAULT_PROGRESS;
}

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const rawVolume = typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
      ? Math.max(0, Math.min(1, parsed.volume))
      : DEFAULT_SETTINGS.volume;
    const rawMusicVolume = typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
      ? Math.max(0, Math.min(1, parsed.musicVolume))
      : DEFAULT_SETTINGS.musicVolume;
    return {
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : true,
      volume: rawVolume,
      music: typeof parsed.music === 'boolean' ? parsed.music : DEFAULT_SETTINGS.music,
      musicVolume: rawMusicVolume,
      buttonSounds:
        typeof parsed.buttonSounds === 'boolean'
          ? parsed.buttonSounds
          : DEFAULT_SETTINGS.buttonSounds,
      beamSpeed: parsed.beamSpeed === 'fast' ? 'fast' : 'normal',
      haptics: typeof parsed.haptics === 'boolean' ? parsed.haptics : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function countTotalStars(progress: SavedProgress): number {
  return Object.values(progress.levels).reduce((sum, entry) => sum + (entry.bestStars || 0), 0);
}

export function countCompletedLevels(progress: SavedProgress): number {
  return Object.keys(progress.levels).length;
}
