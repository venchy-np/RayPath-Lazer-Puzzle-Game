import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { LevelSelect } from './components/LevelSelect';
import { SettingsModal, TutorialModal, VictoryModal } from './components/Overlays';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import {
  calculateStars,
  createInitialMirrors,
  isValidMove,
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
  GameSettings,
  MirrorMap,
  oppositeOrientation,
  SavedProgress,
  SimulationResult,
  TutorialId,
} from './game/types';

type Screen = 'title' | 'levels' | 'playing';

interface VictorySnapshot {
  levelId: number;
  stars: number;
  moves: number;
  parMoves: number;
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
  const [history, setHistory] = useState<MirrorMap[]>([]);
  const [moves, setMoves] = useState(0);

  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [simTime, setSimTime] = useState(0);
  const [isFiring, setIsFiring] = useState(false);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);

  const [activeTutorial, setActiveTutorial] = useState<TutorialId | null>(null);
  const [victory, setVictory] = useState<VictorySnapshot | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const rafRef = useRef<number | null>(null);
  const firedEventsRef = useRef<Set<number>>(new Set());
  const targetLockCountRef = useRef(0);
  const completionTimerRef = useRef<number | null>(null);

  // Sync audio preferences
  useEffect(() => {
    soundEngine.setEnabled(settings.sound);
    soundEngine.setHaptics(settings.haptics);
  }, [settings.sound, settings.haptics]);

  // Mirror state machine to body dataset for clean state tracking
  useEffect(() => {
    if (victory) {
      document.body.dataset.state = 'gameover';
    } else if (screen === 'playing') {
      document.body.dataset.state = 'playing';
    } else {
      document.body.dataset.state = 'title';
    }
  }, [screen, victory]);

  const stopBeam = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    setIsFiring(false);
    setSimulation(null);
    setSimTime(0);
    setFeedbackText(null);
  }, []);

  const loadLevel = useCallback(
    (id: number, showAutoTutorial = true) => {
      const target = getLevelById(id) ?? LEVELS[0];
      stopBeam();
      setVictory(null);
      setCurrentLevelId(target.id);
      setMirrors(createInitialMirrors(target));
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

  // Show Level 1 tutorial if launched via ?autostart=1? No, skip modal on autostart so direct play works
  const handleStartFromTitle = useCallback(() => {
    const nextUnsolved =
      LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ??
      progress.unlockedLevel;
    loadLevel(nextUnsolved, true);
  }, [loadLevel, progress.levels, progress.unlockedLevel]);

  const handleToggleMirror = useCallback(
    (x: number, y: number) => {
      if (victory || activeTutorial || settingsOpen) return;
      if (!isValidMove(level, x, y)) return;

      // Immediately clear active beam when player adjusts a mirror
      if (simulation) {
        stopBeam();
      }

      const k = cellKey(x, y);
      setHistory((prev) => [...prev, mirrors]);
      setMirrors((prev) => ({
        ...prev,
        [k]: oppositeOrientation(prev[k]),
      }));
      setMoves((m) => m + 1);
      soundEngine.playMirrorRotate();
    },
    [activeTutorial, level, mirrors, settingsOpen, simulation, stopBeam, victory]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || victory) return;
    if (simulation) {
      stopBeam();
    }
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setMirrors(previous);
    setMoves((m) => Math.max(0, m - 1));
    soundEngine.playUndo();
  }, [history, simulation, stopBeam, victory]);

  const handleReset = useCallback(() => {
    if (victory) {
      setVictory(null);
    }
    stopBeam();
    setMirrors(createInitialMirrors(level));
    setHistory([]);
    setMoves(0);
    soundEngine.playReset();
  }, [level, stopBeam, victory]);

  const handleFireLaser = useCallback(() => {
    if (victory || activeTutorial || settingsOpen) return;
    if (isFiring) {
      stopBeam();
      return;
    }

    stopBeam();
    const sim = simulateLaser(level, mirrors);
    setSimulation(sim);
    setSimTime(0);
    setIsFiring(true);
    setFeedbackText(null);
    firedEventsRef.current = new Set();
    targetLockCountRef.current = 0;

    soundEngine.playFireLaser();

    const speedMultiplier = settings.beamSpeed === 'fast' ? 1.85 : 1.0;
    const endTime = sim.totalDuration;
    let lastTs = performance.now();
    let elapsed = 0;

    const step = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05) * speedMultiplier;
      lastTs = now;
      elapsed += dt;
      setSimTime(elapsed);

      // Dispatch synced procedural sound events
      sim.events.forEach((ev, idx) => {
        if (!firedEventsRef.current.has(idx) && elapsed >= ev.time) {
          firedEventsRef.current.add(idx);
          if (ev.kind === 'reflect') {
            soundEngine.playReflect(ev.sourceKind === 'absorber');
          } else if (ev.kind === 'absorber-hit') {
            soundEngine.playAbsorberCharge();
          } else if (ev.kind === 'absorber-fire') {
            soundEngine.playAbsorberFire();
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
          const stars = calculateStars(moves, level.parMoves);
          const updated = recordLevelCompletion(progress, level.id, stars, moves);
          setProgress(updated);
          soundEngine.playLevelComplete();
          completionTimerRef.current = window.setTimeout(() => {
            setVictory({
              levelId: level.id,
              stars,
              moves,
              parMoves: level.parMoves,
            });
          }, 650);
        } else {
          soundEngine.playMiss();
          const remaining = sim.totalTargets - sim.activatedTargets.length;
          setFeedbackText(
            `${remaining} ${remaining === 1 ? 'target' : 'targets'} remaining`
          );
        }
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [
    activeTutorial,
    isFiring,
    level,
    mirrors,
    moves,
    progress,
    settings.beamSpeed,
    settingsOpen,
    stopBeam,
    victory,
  ]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (completionTimerRef.current !== null) clearTimeout(completionTimerRef.current);
    };
  }, []);

  // Keyboard shortcuts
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
          // Only trigger Play/Stop when a mirror button isn't actively focused with Space
          const active = document.activeElement;
          if (active && active.getAttribute('data-testid')?.startsWith('mirror-')) {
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
        } else if (e.key === 'Escape') {
          stopBeam();
          setScreen('levels');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTutorial,
    handleFireLaser,
    handleReset,
    handleStartFromTitle,
    handleUndo,
    loadLevel,
    progress,
    screen,
    settingsOpen,
    stopBeam,
    victory,
  ]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleOpenTutorialForCurrent = useCallback(() => {
    if (level.tutorialId) {
      setActiveTutorial(level.tutorialId);
    } else if (level.id <= 3) {
      setActiveTutorial('mirrors');
    } else if (level.id <= 6) {
      setActiveTutorial('obstacles');
    } else if (level.id <= 10) {
      setActiveTutorial('absorber-charge');
    } else if (level.id <= 15) {
      setActiveTutorial('absorber-source');
    } else if (level.id <= 20) {
      setActiveTutorial('circuits');
    } else {
      setActiveTutorial('fixed-mirrors');
    }
  }, [level.id, level.tutorialId]);

  const handleDismissTutorial = useCallback(() => {
    if (activeTutorial) {
      setProgress((prev) => markTutorialSeen(prev, activeTutorial));
      setActiveTutorial(null);
    }
  }, [activeTutorial]);

  const handleToggleSound = useCallback(() => {
    handleUpdateSettings({ ...settings, sound: !settings.sound });
  }, [handleUpdateSettings, settings]);

  const handleResetTutorials = useCallback(() => {
    setProgress((prev) => clearTutorialsSeen(prev));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetAllProgress();
    setProgress(fresh);
    setCurrentLevelId(1);
  }, []);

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
          moves={moves}
          canUndo={history.length > 0}
          simulation={simulation}
          simTime={simTime}
          isFiring={isFiring}
          soundEnabled={settings.sound}
          feedbackText={feedbackText}
          onToggleMirror={handleToggleMirror}
          onPlayStop={handleFireLaser}
          onUndo={handleUndo}
          onReset={handleReset}
          onOpenLevels={() => {
            stopBeam();
            setScreen('levels');
          }}
          onOpenTutorial={handleOpenTutorialForCurrent}
          onToggleSound={handleToggleSound}
        />
      )}

      {activeTutorial && (
        <TutorialModal
          tutorial={TUTORIALS[activeTutorial]}
          onDismiss={handleDismissTutorial}
        />
      )}

      {victory && (
        <VictoryModal
          levelId={victory.levelId}
          stars={victory.stars}
          moves={victory.moves}
          parMoves={victory.parMoves}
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
          onResetTutorials={handleResetTutorials}
          onResetProgress={handleResetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
