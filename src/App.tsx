import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { LaunchSplash } from './components/LaunchSplash';
import { LevelSelect } from './components/LevelSelect';
import { SettingsModal, TutorialModal, VictoryModal } from './components/Overlays';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import { nextFilterColor } from './game/colors';
import {
  initCapacitorImmersive,
  registerAndroidBackHandler,
} from './mobile/capacitorBridge';
import {
  analyzeNearMiss,
  buildEffectiveLevel,
  calculateStars,
  createInitialFilters,
  createInitialMirrors,
  findOneHintTarget,
  getUnplacedTrayItems,
  isPlaceableCell,
  simulateLaser,
} from './game/engine';
import { getLevelById, LEVELS } from './game/levels';
import {
  clearTutorialsSeen,
  countCompletedLevels,
  countTotalStars,
  loadProgress,
  loadSettings,
  markTutorialSeen,
  recordLevelCompletion,
  resetAllProgress,
  saveSettings,
} from './game/storage';
import { TUTORIALS } from './game/tutorials';
import {
  cellKey,
  FilterMap,
  GameSettings,
  HintTarget,
  MirrorMap,
  NearMissInfo,
  oppositeOrientation,
  PlacedItemMap,
  SavedProgress,
  SimulationResult,
  TutorialId,
} from './game/types';

type Screen = 'title' | 'levels' | 'playing';

interface HistoryEntry {
  mirrors: MirrorMap;
  filters: FilterMap;
  placed: PlacedItemMap;
}

interface VictorySnapshot {
  levelId: number;
  stars: number;
  moves: number;
  parMoves: number;
  streak: number;
  isNewBest: boolean;
  nextChapterTitle?: string;
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });

  const [currentLevelId, setCurrentLevelId] = useState<number>(() => {
    const p = loadProgress();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const lvlParam = Number(params.get('level'));
      if (lvlParam >= 1 && lvlParam <= LEVELS.length) {
        return lvlParam;
      }
      if (params.get('autostart') === '1') {
        return 1;
      }
    }
    return p.unlockedLevel;
  });

  const level = useMemo(
    () => getLevelById(currentLevelId) ?? LEVELS[0],
    [currentLevelId]
  );

  const [mirrors, setMirrors] = useState<MirrorMap>(() => createInitialMirrors(level));
  const [filters, setFilters] = useState<FilterMap>(() => createInitialFilters(level));
  const [placed, setPlaced] = useState<PlacedItemMap>({});
  const [selectedTrayItemId, setSelectedTrayItemId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [moves, setMoves] = useState(0);

  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [simTime, setSimTime] = useState(0);
  const [isFiring, setIsFiring] = useState(false);
  const [liveEditTick, setLiveEditTick] = useState(0);
  const [nearMiss, setNearMiss] = useState<NearMissInfo | null>(null);
  const [hintTarget, setHintTarget] = useState<HintTarget | null>(null);
  const [missesOnLevel, setMissesOnLevel] = useState(0);
  const [victoryBurst, setVictoryBurst] = useState(false);
  const [sessionStreak, setSessionStreak] = useState(0);

  const [activeTutorial, setActiveTutorial] = useState<TutorialId | null>(null);
  const [victory, setVictory] = useState<VictorySnapshot | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' || params.get('skipSplash') === '1') {
        return false;
      }
    }
    return true;
  });

  const rafRef = useRef<number | null>(null);
  const firedEventsRef = useRef<Set<number>>(new Set());
  const targetLockCountRef = useRef(0);
  const completionTimerRef = useRef<number | null>(null);
  const starTimersRef = useRef<number[]>([]);

  useEffect(() => {
    soundEngine.setEnabled(settings.sound);
    soundEngine.setVolume(settings.volume);
    soundEngine.setButtonSounds(settings.buttonSounds);
    soundEngine.setMusicEnabled(settings.music);
    soundEngine.setMusicVolume(settings.musicVolume);
    soundEngine.setHaptics(settings.haptics);
  }, [
    settings.sound,
    settings.volume,
    settings.buttonSounds,
    settings.music,
    settings.musicVolume,
    settings.haptics,
  ]);

  useEffect(() => {
    void initCapacitorImmersive();
    const unlock = () => soundEngine.unlockAndStartMusic();
    const onVisibility = () => soundEngine.setTabHidden(document.hidden);
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
      soundEngine.stopMusicLoop(false);
    };
  }, []);

  useEffect(() => {
    const onPointerClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button');
      if (!btn || btn.disabled) return;
      if (btn.getAttribute('data-sound') === 'custom') return;
      if (btn.getAttribute('data-testid')?.startsWith('mirror-')) return;
      if (btn.getAttribute('data-testid')?.startsWith('filter-')) return;
      soundEngine.playButtonTap();
    };
    document.addEventListener('click', onPointerClick, true);
    return () => document.removeEventListener('click', onPointerClick, true);
  }, []);

  useEffect(() => {
    if (victory) document.body.dataset.state = 'gameover';
    else if (screen === 'playing') document.body.dataset.state = 'playing';
    else document.body.dataset.state = 'title';
  }, [screen, victory]);

  const clearStarTimers = useCallback(() => {
    for (const id of starTimersRef.current) window.clearTimeout(id);
    starTimersRef.current = [];
  }, []);

  const clearCompletionTimer = useCallback(() => {
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
  }, []);

  const stopBeam = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    clearCompletionTimer();
    clearStarTimers();
    setIsFiring(false);
    setSimulation(null);
    setSimTime(0);
    setNearMiss(null);
    setVictoryBurst(false);
  }, [clearCompletionTimer, clearStarTimers]);

  const triggerVictory = useCallback(
    (finalMoves: number) => {
      clearCompletionTimer();
      clearStarTimers();
      const stars = calculateStars(finalMoves, level.parMoves);
      const prevEntry = progress.levels[level.id];
      const isNewBest =
        !prevEntry ||
        stars > prevEntry.bestStars ||
        (stars === prevEntry.bestStars && finalMoves < prevEntry.bestMoves);
      const nextStreak = sessionStreak + 1;
      const nextLevel = getLevelById(level.id + 1);

      setSessionStreak(nextStreak);
      setVictoryBurst(true);
      setHintTarget(null);
      setNearMiss(null);
      const updated = recordLevelCompletion(progress, level.id, stars, finalMoves);
      setProgress(updated);
      soundEngine.playLevelComplete(nextStreak >= 2);

      completionTimerRef.current = window.setTimeout(() => {
        setVictory({
          levelId: level.id,
          stars,
          moves: finalMoves,
          parMoves: level.parMoves,
          streak: nextStreak,
          isNewBest,
          nextChapterTitle: nextLevel?.chapterTitle,
        });
        for (let s = 0; s < stars; s++) {
          const t = window.setTimeout(() => soundEngine.playStarPop(s), (s + 1) * 115);
          starTimersRef.current.push(t);
        }
      }, 640);
    },
    [clearCompletionTimer, clearStarTimers, level.id, level.parMoves, progress, sessionStreak]
  );

  /**
   * Live beam rerouting: keeps the beam lit and immediately updates the optical path
   * whenever a mirror rotates, filter cycles, or tray item is placed/moved/returned!
   */
  const rerouteLiveBeam = useCallback(
    (
      nextMirrors: MirrorMap,
      nextFilters: FilterMap,
      nextPlaced: PlacedItemMap,
      nextMoves: number
    ) => {
      if (!isFiring) return;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      clearCompletionTimer();
      setVictoryBurst(false);

      const eff = buildEffectiveLevel(level, nextPlaced);
      const nextSim = simulateLaser(eff, nextMirrors, nextFilters);
      const unplaced = getUnplacedTrayItems(level, nextPlaced).length;
      setSimulation(nextSim);
      setSimTime(nextSim.totalDuration + 0.01);
      setLiveEditTick((t) => t + 1);

      if (nextSim.solved) {
        triggerVictory(nextMoves);
      } else {
        setNearMiss(analyzeNearMiss(eff, nextSim, unplaced));
      }
    },
    [clearCompletionTimer, isFiring, level, triggerVictory]
  );

  const loadLevel = useCallback(
    (id: number, showAutoTutorial = true) => {
      const target = getLevelById(id) ?? LEVELS[0];
      stopBeam();
      setVictory(null);
      setHintTarget(null);
      setMissesOnLevel(0);
      setSelectedTrayItemId(null);
      setCurrentLevelId(target.id);
      setMirrors(createInitialMirrors(target));
      setFilters(createInitialFilters(target));
      setPlaced({});
      setHistory([]);
      setMoves(0);
      setScreen('playing');

      if (
        showAutoTutorial &&
        target.tutorialId &&
        !progress.seenTutorials.includes(target.tutorialId)
      ) {
        setActiveTutorial(target.tutorialId);
      } else {
        setActiveTutorial(null);
      }
    },
    [progress.seenTutorials, stopBeam]
  );

  const handleStartFromTitle = useCallback(() => {
    const nextUnsolved =
      LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ??
      progress.unlockedLevel;
    loadLevel(nextUnsolved, true);
  }, [loadLevel, progress.levels, progress.unlockedLevel]);

  const handleToggleMirror = useCallback(
    (x: number, y: number) => {
      if (victory || activeTutorial || settingsOpen) return;
      const k = cellKey(x, y);
      if (!mirrors[k]) return;
      const preCell = level.cells.find((c) => c.x === x && c.y === y);
      if (preCell?.kind === 'mirror' && preCell.fixed) return;

      const nextMirrors: MirrorMap = { ...mirrors, [k]: oppositeOrientation(mirrors[k]) };
      const nextMoves = moves + 1;
      if (hintTarget?.key === k) setHintTarget(null);

      setHistory((prev) => [...prev, { mirrors, filters, placed }]);
      setMirrors(nextMirrors);
      setMoves(nextMoves);
      soundEngine.playMirrorRotate();
      rerouteLiveBeam(nextMirrors, filters, placed, nextMoves);
    },
    [activeTutorial, filters, hintTarget, level.cells, mirrors, moves, placed, rerouteLiveBeam, settingsOpen, victory]
  );

  const handleCycleFilter = useCallback(
    (x: number, y: number) => {
      if (victory || activeTutorial || settingsOpen) return;
      const k = cellKey(x, y);
      if (!filters[k]) return;
      const preCell = level.cells.find((c) => c.x === x && c.y === y);
      if (preCell?.kind === 'filter' && preCell.fixed) return;

      const nextFilters: FilterMap = { ...filters, [k]: nextFilterColor(filters[k]) };
      const nextMoves = moves + 1;
      if (hintTarget?.key === k) setHintTarget(null);

      setHistory((prev) => [...prev, { mirrors, filters, placed }]);
      setFilters(nextFilters);
      setMoves(nextMoves);
      soundEngine.playFilterCycle();
      rerouteLiveBeam(mirrors, nextFilters, placed, nextMoves);
    },
    [activeTutorial, filters, hintTarget, level.cells, mirrors, moves, placed, rerouteLiveBeam, settingsOpen, victory]
  );

  const handlePlaceItem = useCallback(
    (itemId: string, x: number, y: number) => {
      if (victory || activeTutorial || settingsOpen) return;
      const def = level.tray?.find((t) => t.id === itemId);
      if (!def) return;
      if (!isPlaceableCell(level, placed, x, y)) return;
      if (Object.values(placed).some((p) => p.itemId === itemId)) return;

      const k = cellKey(x, y);
      const nextPlaced: PlacedItemMap = { ...placed, [k]: { itemId, x, y } };
      const nextMirrors: MirrorMap =
        def.kind === 'mirror' ? { ...mirrors, [k]: def.initial } : mirrors;
      const nextFilters: FilterMap =
        def.kind === 'filter' ? { ...filters, [k]: def.initialColor } : filters;
      const nextMoves = moves + 1;

      if (hintTarget?.kind === 'place' && hintTarget.itemId === itemId) {
        setHintTarget(null);
      }

      setHistory((prev) => [...prev, { mirrors, filters, placed }]);
      setPlaced(nextPlaced);
      setMirrors(nextMirrors);
      setFilters(nextFilters);
      setMoves(nextMoves);
      setSelectedTrayItemId(null);
      soundEngine.playItemPlace();
      rerouteLiveBeam(nextMirrors, nextFilters, nextPlaced, nextMoves);
    },
    [activeTutorial, filters, hintTarget, level, mirrors, moves, placed, rerouteLiveBeam, settingsOpen, victory]
  );

  const handleMovePlacedItem = useCallback(
    (fromX: number, fromY: number, toX: number, toY: number) => {
      if (victory || activeTutorial || settingsOpen) return;
      const fromKey = cellKey(fromX, fromY);
      const existing = placed[fromKey];
      if (!existing) return;
      if (!isPlaceableCell(level, placed, toX, toY)) return;

      const toKey = cellKey(toX, toY);
      const nextPlaced: PlacedItemMap = { ...placed };
      delete nextPlaced[fromKey];
      nextPlaced[toKey] = { itemId: existing.itemId, x: toX, y: toY };

      const nextMirrors: MirrorMap = { ...mirrors };
      if (nextMirrors[fromKey]) {
        nextMirrors[toKey] = nextMirrors[fromKey];
        delete nextMirrors[fromKey];
      }
      const nextFilters: FilterMap = { ...filters };
      if (nextFilters[fromKey]) {
        nextFilters[toKey] = nextFilters[fromKey];
        delete nextFilters[fromKey];
      }

      setHistory((prev) => [...prev, { mirrors, filters, placed }]);
      setPlaced(nextPlaced);
      setMirrors(nextMirrors);
      setFilters(nextFilters);
      soundEngine.playItemPlace();
      rerouteLiveBeam(nextMirrors, nextFilters, nextPlaced, moves);
    },
    [activeTutorial, filters, level, mirrors, moves, placed, rerouteLiveBeam, settingsOpen, victory]
  );

  const handleReturnPlacedItem = useCallback(
    (x: number, y: number) => {
      if (victory || activeTutorial || settingsOpen) return;
      const k = cellKey(x, y);
      if (!placed[k]) return;

      const nextPlaced: PlacedItemMap = { ...placed };
      delete nextPlaced[k];
      const nextMirrors: MirrorMap = { ...mirrors };
      delete nextMirrors[k];
      const nextFilters: FilterMap = { ...filters };
      delete nextFilters[k];

      setHistory((prev) => [...prev, { mirrors, filters, placed }]);
      setPlaced(nextPlaced);
      setMirrors(nextMirrors);
      setFilters(nextFilters);
      soundEngine.playItemReturn();
      rerouteLiveBeam(nextMirrors, nextFilters, nextPlaced, moves);
    },
    [activeTutorial, filters, mirrors, moves, placed, rerouteLiveBeam, settingsOpen, victory]
  );

  const handleReturnItemById = useCallback(
    (itemId: string) => {
      const found = Object.values(placed).find((p) => p.itemId === itemId);
      if (found) handleReturnPlacedItem(found.x, found.y);
    },
    [handleReturnPlacedItem, placed]
  );

  const handleReturnAllPlaced = useCallback(() => {
    if (victory || activeTutorial || settingsOpen) return;
    if (Object.keys(placed).length === 0) return;

    const nextMirrors = createInitialMirrors(level);
    const nextFilters = createInitialFilters(level);
    for (const [k, m] of Object.entries(mirrors)) {
      if (!placed[k]) nextMirrors[k] = m;
    }
    for (const [k, f] of Object.entries(filters)) {
      if (!placed[k]) nextFilters[k] = f;
    }
    setHistory((prev) => [...prev, { mirrors, filters, placed }]);
    setPlaced({});
    setMirrors(nextMirrors);
    setFilters(nextFilters);
    setSelectedTrayItemId(null);
    soundEngine.playItemReturn();
    rerouteLiveBeam(nextMirrors, nextFilters, {}, moves);
  }, [activeTutorial, filters, level, mirrors, moves, placed, rerouteLiveBeam, settingsOpen, victory]);

  const handleUndo = useCallback(() => {
    if (history.length === 0 || victory) return;
    const previous = history[history.length - 1];
    const nextMoves = Math.max(0, moves - 1);
    setHistory((prev) => prev.slice(0, -1));
    setMirrors(previous.mirrors);
    setFilters(previous.filters);
    setPlaced(previous.placed);
    setMoves(nextMoves);
    setHintTarget(null);
    setSelectedTrayItemId(null);
    soundEngine.playUndo();
    rerouteLiveBeam(previous.mirrors, previous.filters, previous.placed, nextMoves);
  }, [history, moves, rerouteLiveBeam, victory]);

  const handleReset = useCallback(() => {
    if (victory) setVictory(null);
    stopBeam();
    setHintTarget(null);
    setMissesOnLevel(0);
    setSelectedTrayItemId(null);
    setMirrors(createInitialMirrors(level));
    setFilters(createInitialFilters(level));
    setPlaced({});
    setHistory([]);
    setMoves(0);
    soundEngine.playReset();
  }, [level, stopBeam, victory]);

  const handleRequestHint = useCallback(() => {
    if (victory || activeTutorial || settingsOpen) return;
    const found = findOneHintTarget(level, mirrors, filters, placed);
    if (found) {
      setHintTarget(found);
      setNearMiss(null);
      if (found.kind === 'place' && found.itemId) {
        setSelectedTrayItemId(found.itemId);
      }
      soundEngine.playHintPulse();
    } else {
      soundEngine.playButtonTap();
    }
  }, [activeTutorial, filters, level, mirrors, placed, settingsOpen, victory]);

  const handleFireLaser = useCallback(() => {
    if (victory || activeTutorial || settingsOpen) return;
    if (isFiring) {
      stopBeam();
      soundEngine.playLaserOff();
      return;
    }

    stopBeam();
    const eff = buildEffectiveLevel(level, placed);
    const sim = simulateLaser(eff, mirrors, filters);
    const unplaced = getUnplacedTrayItems(level, placed).length;
    setSimulation(sim);
    setSimTime(0);
    setIsFiring(true);
    setNearMiss(null);
    firedEventsRef.current = new Set();
    targetLockCountRef.current = 0;

    soundEngine.playFireLaser();

    const speedMultiplier = settings.beamSpeed === 'fast' ? 1.85 : 1.0;
    const endTime = sim.totalDuration;
    let lastTs: number | null = null;
    let elapsed = 0.008;
    setSimTime(elapsed);

    const step = (now: number) => {
      const dt =
        lastTs === null
          ? 0.016 * speedMultiplier
          : Math.max(0, Math.min((now - lastTs) / 1000, 0.05)) * speedMultiplier;
      lastTs = now;
      elapsed += dt;
      setSimTime(elapsed);

      sim.events.forEach((ev, idx) => {
        if (!firedEventsRef.current.has(idx) && elapsed >= ev.time) {
          firedEventsRef.current.add(idx);
          if (ev.kind === 'reflect') {
            soundEngine.playReflect(ev.sourceKind === 'absorber');
          } else if (ev.kind === 'absorber-hit') {
            soundEngine.playAbsorberCharge();
          } else if (ev.kind === 'absorber-fire') {
            soundEngine.playAbsorberFire();
          } else if (ev.kind === 'combiner-fire') {
            soundEngine.playCombinerFire();
          } else if (ev.kind === 'portal') {
            soundEngine.playPortalWarp();
          } else if (ev.kind === 'target-wrong-color') {
            soundEngine.playWrongColor();
          } else if (ev.kind === 'target') {
            soundEngine.playTargetLock(targetLockCountRef.current);
            targetLockCountRef.current += 1;
          }
        }
      });

      if (elapsed >= endTime) {
        setSimTime(endTime + 0.01);
        rafRef.current = null;

        if (sim.solved) {
          triggerVictory(moves);
        } else {
          soundEngine.playMiss();
          setMissesOnLevel((c) => c + 1);
          setNearMiss(analyzeNearMiss(eff, sim, unplaced));
        }
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [
    activeTutorial,
    filters,
    isFiring,
    level,
    mirrors,
    moves,
    placed,
    settings.beamSpeed,
    settingsOpen,
    stopBeam,
    triggerVictory,
    victory,
  ]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      clearCompletionTimer();
      clearStarTimers();
    };
  }, [clearCompletionTimer, clearStarTimers]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (settingsOpen) {
        if (e.key === 'Escape') setSettingsOpen(false);
        return;
      }
      if (activeTutorial) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          const updated = markTutorialSeen(progress, activeTutorial);
          setProgress(updated);
          setActiveTutorial(null);
        }
        return;
      }
      if (screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }
      if (victory) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (victory.levelId < LEVELS.length) {
            loadLevel(victory.levelId + 1, true);
          } else {
            setVictory(null);
            setScreen('levels');
          }
        }
        return;
      }
      if (screen === 'playing') {
        if (e.key === ' ') {
          const active = document.activeElement;
          const tid = active?.getAttribute('data-testid') ?? '';
          if (tid.startsWith('mirror-') || tid.startsWith('filter-') || tid.startsWith('tray-')) {
            return;
          }
          e.preventDefault();
          handleFireLaser();
        } else if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          handleReset();
        } else if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          handleRequestHint();
        } else if (e.key === 'Escape') {
          if (selectedTrayItemId) {
            setSelectedTrayItemId(null);
          } else {
            stopBeam();
            setScreen('levels');
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTutorial,
    handleFireLaser,
    handleRequestHint,
    handleReset,
    handleStartFromTitle,
    handleUndo,
    loadLevel,
    progress,
    screen,
    selectedTrayItemId,
    settingsOpen,
    stopBeam,
    victory,
  ]);

  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (activeTutorial) {
        setProgress((prev) => markTutorialSeen(prev, activeTutorial));
        setActiveTutorial(null);
        return true;
      }
      if (victory) {
        stopBeam();
        setVictory(null);
        setScreen('levels');
        return true;
      }
      if (screen === 'playing') {
        if (selectedTrayItemId) {
          setSelectedTrayItemId(null);
          return true;
        }
        stopBeam();
        setScreen('levels');
        return true;
      }
      if (screen === 'levels') {
        setScreen('title');
        return true;
      }
      return false;
    });
  }, [activeTutorial, screen, selectedTrayItemId, settingsOpen, stopBeam, victory]);

  const handleUpdateSettings = useCallback(
    (next: GameSettings) => {
      const turningSoundOn = !settings.sound && next.sound;
      setSettings(next);
      saveSettings(next);
      soundEngine.setEnabled(next.sound);
      soundEngine.setVolume(next.volume);
      soundEngine.setButtonSounds(next.buttonSounds);
      soundEngine.setMusicEnabled(next.music);
      soundEngine.setMusicVolume(next.musicVolume);
      soundEngine.setHaptics(next.haptics);
      if (turningSoundOn) soundEngine.playPreview();
    },
    [settings.sound]
  );

  const handleOpenTutorialForCurrent = useCallback(() => {
    if (level.tutorialId) {
      setActiveTutorial(level.tutorialId);
    } else if (level.id <= 10) {
      setActiveTutorial(level.tray?.length ? 'placement' : 'mirrors');
    } else if (level.id <= 20) {
      setActiveTutorial('obstacles');
    } else if (level.id <= 30) {
      setActiveTutorial('absorber-charge');
    } else if (level.id <= 42) {
      setActiveTutorial('filters');
    } else if (level.id <= 54) {
      setActiveTutorial('portals');
    } else if (level.id <= 66) {
      setActiveTutorial('overcharge');
    } else {
      setActiveTutorial('combiner');
    }
  }, [level.id, level.tray, level.tutorialId]);

  const nextLevelId =
    LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ??
    progress.unlockedLevel;

  return (
    <>
      {screen === 'title' && (
        <TitleScreen
          nextLevelId={nextLevelId}
          completedLevels={countCompletedLevels(progress)}
          totalStars={countTotalStars(progress)}
          onPlay={handleStartFromTitle}
          onOpenLevels={() => setScreen('levels')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {screen === 'levels' && (
        <LevelSelect
          progress={progress}
          onSelectLevel={(id) => loadLevel(id, true)}
          onBack={() => setScreen('title')}
        />
      )}

      {screen === 'playing' && (
        <GameHud
          level={level}
          mirrors={mirrors}
          filters={filters}
          placed={placed}
          selectedTrayItemId={selectedTrayItemId}
          moves={moves}
          canUndo={history.length > 0}
          simulation={simulation}
          simTime={simTime}
          isFiring={isFiring}
          soundEnabled={settings.sound}
          musicEnabled={settings.music}
          nearMiss={nearMiss}
          hintTarget={hintTarget}
          hintSuggested={missesOnLevel >= 2 && !hintTarget}
          victoryBurst={victoryBurst}
          liveEditTick={liveEditTick}
          onToggleMirror={handleToggleMirror}
          onCycleFilter={handleCycleFilter}
          onSelectTrayItem={setSelectedTrayItemId}
          onPlaceItem={handlePlaceItem}
          onMovePlacedItem={handleMovePlacedItem}
          onReturnPlacedItem={handleReturnPlacedItem}
          onReturnItemById={handleReturnItemById}
          onReturnAllPlaced={handleReturnAllPlaced}
          onPlayStop={handleFireLaser}
          onUndo={handleUndo}
          onReset={handleReset}
          onOpenLevels={() => {
            stopBeam();
            setScreen('levels');
          }}
          onOpenTutorial={handleOpenTutorialForCurrent}
          onRequestHint={handleRequestHint}
          onToggleSound={() => handleUpdateSettings({ ...settings, sound: !settings.sound })}
          onToggleMusic={() => handleUpdateSettings({ ...settings, music: !settings.music })}
        />
      )}

      {activeTutorial && (
        <TutorialModal
          tutorial={TUTORIALS[activeTutorial]}
          onDismiss={() => {
            setProgress((prev) => markTutorialSeen(prev, activeTutorial));
            setActiveTutorial(null);
          }}
        />
      )}

      {victory && (
        <VictoryModal
          levelId={victory.levelId}
          stars={victory.stars}
          moves={victory.moves}
          parMoves={victory.parMoves}
          streak={victory.streak}
          isNewBest={victory.isNewBest}
          nextChapterTitle={victory.nextChapterTitle}
          onNext={() => loadLevel(victory.levelId + 1, true)}
          onReplay={() => loadLevel(victory.levelId, false)}
          onLevels={() => {
            stopBeam();
            setVictory(null);
            setScreen('levels');
          }}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onTestSound={() => soundEngine.playPreview()}
          onResetTutorials={() => setProgress((prev) => clearTutorialsSeen(prev))}
          onResetProgress={() => {
            const fresh = resetAllProgress();
            setProgress(fresh);
            setSessionStreak(0);
            setCurrentLevelId(1);
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {showSplash && (
        <LaunchSplash skip={!showSplash} onDone={() => setShowSplash(false)} />
      )}
    </>
  );
}
