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
  chapter: 'chain',
  chapterTitle: 'Showcase',
  size: 5,
  parMoves: 0,
  cells: [
    { x: 0, y: 1, kind: 'emitter', dir: 'E' },
    { x: 2, y: 1, kind: 'mirror', initial: '\\', fixed: true },
    { x: 2, y: 3, kind: 'absorber', emitDirs: ['E'] },
    { x: 4, y: 3, kind: 'mirror', initial: '/', fixed: true },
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
  const [simTime, setSimTime] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setSimTime(showcaseSim.totalDuration + 0.5);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    const holdDuration = 2.1;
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
    <main className="min-h-full w-full flex flex-col items-center justify-center px-6 py-10 bg-[#141517]">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-[1fr_minmax(320px,380px)] gap-10 lg:gap-16 items-center">
        {/* Left / Top Brand & Actions */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-1">
          {/* Bespoke minimal SVG lockup */}
          <div className="mb-4" aria-label="LASER">
            <svg
              viewBox="0 0 280 58"
              className="w-[210px] sm:w-[252px] h-auto"
              role="img"
              aria-label="LASER"
            >
              <line x1="2" y1="53" x2="72" y2="53" stroke="#FF3B4E" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="2" y1="53" x2="26" y2="53" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.9" />
              <text
                x="0"
                y="40"
                fill="#F4F5F7"
                fontFamily="Inter, sans-serif"
                fontSize="44"
                fontWeight="700"
                letterSpacing="0.2em"
              >
                LASER
              </text>
            </svg>
          </div>

          <p className="text-[15px] leading-relaxed text-[#9AA1AD] max-w-[30ch] mb-8">
            Redirect light with mirrors. Charge absorbers to spark chain reactions.
          </p>

          {/* Primary Menu Actions */}
          <div className="w-full max-w-[260px] flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onPlay}
              className="w-full h-12 rounded-xl bg-[#F4F5F7] text-[#141517] font-semibold text-[15px] tracking-tight hover:bg-white active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
            >
              {completedLevels > 0 ? `Play Level ${nextLevelId}` : 'Play'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenLevels}
                className="h-11 rounded-xl bg-[#1E2126] border border-[#2C313A] text-[#F2F3F5] font-medium text-[14px] hover:bg-[#252930] hover:border-[#3A404C] active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
              >
                Levels
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="h-11 rounded-xl bg-[#1E2126] border border-[#2C313A] text-[#F2F3F5] font-medium text-[14px] hover:bg-[#252930] hover:border-[#3A404C] active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
              >
                Settings
              </button>
            </div>
          </div>

          {/* Unboxed minimal progress summary */}
          <div className="mt-7 flex items-center gap-2.5 text-[13px] text-[#7D8492] tabular-nums">
            <span>{completedLevels} / {TOTAL_LEVELS} levels</span>
            <span aria-hidden="true">·</span>
            <span>{totalStars} / {TOTAL_POSSIBLE_STARS} stars</span>
          </div>
        </div>

        {/* Right / Bottom Live Optical Centerpiece */}
        <div className="w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[380px] mx-auto order-2 pointer-events-none">
          <BoardView
            level={SHOWCASE_LEVEL}
            mirrors={showcaseMirrors}
            simulation={showcaseSim}
            simTime={simTime}
            interactive={false}
          />
        </div>
      </div>

      {/* Subtle flat control hint */}
      <p className="mt-10 text-[12px] text-[#5B6270] tracking-wide hidden sm:block">
        Enter to play · Space to fire laser · Z to undo · R to reset
      </p>
    </main>
  );
}
