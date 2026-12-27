import { useEffect, useMemo, useState } from 'react';
import { createInitialMirrors, simulateLaser } from '../game/engine';
import { TOTAL_LEVELS, TOTAL_POSSIBLE_STARS } from '../game/levels';
import { LevelDef } from '../game/types';
import { BoardView } from './BoardView';

interface TitleScreenProps {
  nextLevelId: number;
  completedLevels: number;
  totalStars: number;
  onPlay: () => void;
  onOpenLevels: () => void;
  onOpenSettings: () => void;
}

const SHOWCASE_LEVEL: LevelDef = {
  id: 0,
  chapter: 'absorption',
  chapterTitle: 'Showcase',
  size: 5,
  parMoves: 0,
  cells: [
    { x: 0, y: 1, kind: 'emitter', dir: 'E' },
    { x: 2, y: 1, kind: 'mirror', initial: 'SW', fixed: false },
    { x: 2, y: 3, kind: 'absorber', emitDirs: ['E'] },
    { x: 4, y: 3, kind: 'mirror', initial: 'NW', fixed: false },
    { x: 4, y: 1, kind: 'target' },
    { x: 1, y: 3, kind: 'obstacle' },
    { x: 3, y: 0, kind: 'obstacle' },
  ],
};

export function TitleScreen({
  nextLevelId,
  completedLevels,
  totalStars,
  onPlay,
  onOpenLevels,
  onOpenSettings,
}: TitleScreenProps) {
  const showcaseSim = useMemo(
    () => simulateLaser(SHOWCASE_LEVEL, createInitialMirrors(SHOWCASE_LEVEL)),
    []
  );
  const showcaseMirrors = useMemo(() => createInitialMirrors(SHOWCASE_LEVEL), []);
  const [simTime, setSimTime] = useState(showcaseSim.totalDuration + 0.6);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setSimTime(showcaseSim.totalDuration + 0.6);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    // Start fully lit immediately on first frame so the electricity feels alive right away!
    let elapsed = showcaseSim.totalDuration + 0.2;
    const holdDuration = 3.2;
    const cycleTotal = showcaseSim.totalDuration + holdDuration;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      elapsed = (elapsed + dt) % cycleTotal;
      setSimTime(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [showcaseSim.totalDuration]);

  return (
    <main className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] optical-room overflow-x-hidden overflow-y-auto no-scrollbar">
      {/* Subtle fading engineering grid backdrop */}
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_minmax(340px,430px)] gap-6 sm:gap-10 lg:gap-16 items-center">
        {/* Brand & Actions */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-1">
          {/* Raypath logo & typographic lockup */}
          <div
            className="mb-3.5 sm:mb-5 flex items-center gap-3.5 sm:gap-4 animate-rise-fade"
            style={{ animationDelay: '30ms' }}
            aria-label="Raypath : Laser Puzzle Game"
          >
            <div className="relative w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-[26%] overflow-hidden shrink-0 shadow-[0_12px_28px_rgba(0,0,0,0.6),0_0_24px_rgba(255,48,72,0.12)] transition-transform duration-300 hover:scale-[1.03]">
              <img
                src="/assets/aistudio/file_00000000ba5c921199b7a6cb83eb9f6e_1ba209a0.png"
                alt="Raypath logo"
                className="w-full h-full object-cover scale-[1.20] select-none pointer-events-none"
                draggable={false}
              />
            </div>
            <div className="flex flex-col items-start text-left">
              <h1 className="text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] leading-none text-[#F4F7FB]">
                Raypath
              </h1>
              <span className="mt-1 sm:mt-1.5 text-[11px] sm:text-[13px] font-medium tracking-[0.14em] uppercase text-[#8D9DB8] leading-none">
                Laser Puzzle Game
              </span>
            </div>
          </div>

          <p
            className="text-[14px] sm:text-[15px] leading-relaxed text-[#98A6BD] max-w-[32ch] mb-5 sm:mb-8 animate-rise-fade"
            style={{ animationDelay: '100ms' }}
          >
            Bend electric light across optical mirrors. Charge fusion absorbers to spark chain reactions.
          </p>

          {/* Machined Menu Actions */}
          <div
            className="w-full max-w-[276px] flex flex-col gap-2.5 sm:gap-3 animate-rise-fade"
            style={{ animationDelay: '165ms' }}
          >
            <button
              type="button"
              data-start="true"
              onClick={onPlay}
              className="w-full h-12 rounded-xl btn-optical-primary font-semibold text-[15px] tracking-tight hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
            >
              {completedLevels > 0 ? `Play Level ${nextLevelId}` : 'Play'}
            </button>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onOpenLevels}
                className="h-11 rounded-xl btn-optical-secondary font-medium text-[14px] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
              >
                Levels
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="h-11 rounded-xl btn-optical-secondary font-medium text-[14px] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
              >
                Settings
              </button>
            </div>
          </div>

          {/* Unboxed minimal progress summary */}
          <div
            className="mt-5 sm:mt-7 flex items-center gap-2.5 text-[12px] sm:text-[13px] text-[#73839E] tabular-nums animate-rise-fade"
            style={{ animationDelay: '225ms' }}
          >
            <span>{completedLevels} / {TOTAL_LEVELS} levels</span>
            <span aria-hidden="true">·</span>
            <span>{totalStars} / {TOTAL_POSSIBLE_STARS} stars</span>
          </div>
        </div>

        {/* Live Animated Optical Plasma Centerpiece */}
        <div
          className="w-full max-w-[270px] sm:max-w-[360px] lg:max-w-[430px] mx-auto order-2 pointer-events-none animate-board-enter"
          style={{ animationDelay: '90ms' }}
        >
          <BoardView
            level={SHOWCASE_LEVEL}
            mirrors={showcaseMirrors}
            simulation={showcaseSim}
            simTime={simTime}
            interactive={false}
          />
        </div>
      </div>

      <p
        className="relative z-10 mt-10 text-[12px] text-[#4E5C75] tracking-wide hidden md:block animate-fade-in"
        style={{ animationDelay: '290ms' }}
      >
        Enter to play · Space to fire laser · Z to undo · R to reset
      </p>
    </main>
  );
}
