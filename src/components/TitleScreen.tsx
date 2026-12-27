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
    { x: 2, y: 1, kind: 'mirror', initial: '\\', fixed: false },
    { x: 2, y: 3, kind: 'absorber', emitDirs: ['E'] },
    { x: 4, y: 3, kind: 'mirror', initial: '/', fixed: false },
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
    <main className="relative min-h-full w-full flex flex-col items-center justify-center px-6 py-10 optical-room overflow-hidden">
      {/* Subtle fading engineering grid backdrop */}
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_minmax(340px,430px)] gap-10 lg:gap-16 items-center">
        {/* Brand & Actions */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-1">
          {/* Bespoke LASER lockup with electric cyan plasma line */}
          <div className="mb-4" aria-label="LASER">
            <svg
              viewBox="0 0 296 64"
              className="w-[228px] sm:w-[274px] h-auto"
              role="img"
              aria-label="LASER"
            >
              <defs>
                <filter id="title-beam-glow" x="-30%" y="-80%" width="160%" height="260%">
                  <feGaussianBlur stdDeviation="3.2" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id="title-word-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#C8D9EE" />
                </linearGradient>
              </defs>
              {/* Luminous cyan underline beam */}
              <line x1="2" y1="54" x2="112" y2="54" stroke="#00E5FF" strokeWidth="4.5" strokeOpacity="0.28" strokeLinecap="round" />
              <line x1="2" y1="54" x2="112" y2="54" stroke="#00E5FF" strokeWidth="2.2" strokeLinecap="round" filter="url(#title-beam-glow)" />
              <line x1="2" y1="54" x2="48" y2="54" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
              <circle cx="114" cy="54" r="2.6" fill="#FFFFFF" filter="url(#title-beam-glow)" />
              <text
                x="0"
                y="40"
                fill="url(#title-word-grad)"
                fontFamily="Inter, sans-serif"
                fontSize="46"
                fontWeight="700"
                letterSpacing="0.2em"
              >
                LASER
              </text>
            </svg>
          </div>

          <p className="text-[15px] leading-relaxed text-[#98A6BD] max-w-[32ch] mb-8">
            Bend electric light across optical mirrors. Charge fusion absorbers to spark chain reactions.
          </p>

          {/* Machined Menu Actions */}
          <div className="w-full max-w-[276px] flex flex-col gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onPlay}
              className="w-full h-12 rounded-xl btn-optical-primary font-semibold text-[15px] tracking-tight active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              {completedLevels > 0 ? `Play Level ${nextLevelId}` : 'Play'}
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenLevels}
                className="h-11 rounded-xl btn-optical-secondary font-medium text-[14px] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                Levels
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="h-11 rounded-xl btn-optical-secondary font-medium text-[14px] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                Settings
              </button>
            </div>
          </div>

          {/* Unboxed minimal progress summary */}
          <div className="mt-7 flex items-center gap-2.5 text-[13px] text-[#73839E] tabular-nums">
            <span>{completedLevels} / {TOTAL_LEVELS} levels</span>
            <span aria-hidden="true">·</span>
            <span>{totalStars} / {TOTAL_POSSIBLE_STARS} stars</span>
          </div>
        </div>

        {/* Live Animated Optical Plasma Centerpiece */}
        <div className="w-full max-w-[320px] sm:max-w-[370px] lg:max-w-[430px] mx-auto order-2 pointer-events-none">
          <BoardView
            level={SHOWCASE_LEVEL}
            mirrors={showcaseMirrors}
            simulation={showcaseSim}
            simTime={simTime}
            interactive={false}
          />
        </div>
      </div>

      <p className="relative z-10 mt-10 text-[12px] text-[#4E5C75] tracking-wide hidden sm:block">
        Enter to play · Space to fire laser · Z to undo · R to reset
      </p>
    </main>
  );
}
