import {
  ChevronLeft,
  HelpCircle,
  Play,
  RotateCcw,
  Square,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { calculateStars } from '../game/engine';
import { LevelDef, MirrorMap, SimulationResult } from '../game/types';
import { BoardView } from './BoardView';
import { StarRow } from './StarRating';

interface GameHudProps {
  level: LevelDef;
  mirrors: MirrorMap;
  moves: number;
  canUndo: boolean;
  simulation: SimulationResult | null;
  simTime: number;
  isFiring: boolean;
  soundEnabled: boolean;
  feedbackText: string | null;
  onToggleMirror: (x: number, y: number) => void;
  onPlayStop: () => void;
  onUndo: () => void;
  onReset: () => void;
  onOpenLevels: () => void;
  onOpenTutorial: () => void;
  onToggleSound: () => void;
}

export function GameHud({
  level,
  mirrors,
  moves,
  canUndo,
  simulation,
  simTime,
  isFiring,
  soundEnabled,
  feedbackText,
  onToggleMirror,
  onPlayStop,
  onUndo,
  onReset,
  onOpenLevels,
  onOpenTutorial,
  onToggleSound,
}: GameHudProps) {
  const projectedStars = calculateStars(moves, level.parMoves);
  const totalTargets = level.cells.filter((c) => c.kind === 'target').length;
  const litTargets = simulation
    ? Object.values(simulation.targetHitTimes).filter((t) => simTime >= t).length
    : 0;

  return (
    <div className="relative h-[100dvh] w-full flex flex-col optical-room overflow-hidden">
      {/* Subtle fading grid behind playfield */}
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      {/* Top Instrument Bar */}
      <header className="relative z-10 shrink-0 h-14 px-3 sm:px-6 border-b border-white/[0.07] bg-[#0B0F17]/75 flex items-center justify-between">
        <div className="flex items-center">
          <button
            type="button"
            onClick={onOpenLevels}
            aria-label="Back to levels"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#C8D3E6] hover:bg-white/[0.07] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        {/* Center Level & Star Progress Readout */}
        <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className="text-[14px] sm:text-[15px] font-semibold text-[#F4F7FB] tabular-nums whitespace-nowrap"
              data-testid="hud-level"
            >
              Level {String(level.id).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-[#3A4861]">
              ·
            </span>
            <span
              className="text-[12px] sm:text-[13px] text-[#98A6BD] tabular-nums whitespace-nowrap"
              data-testid="hud-moves"
            >
              {moves} / {level.parMoves} moves
            </span>
          </div>
          <div className="flex items-center">
            <StarRow count={projectedStars} size={12} gap="gap-0.5" />
          </div>
        </div>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onOpenTutorial}
            aria-label="How to play"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white transition-colors cursor-pointer"
          >
            <HelpCircle className="w-[18px] h-[18px]" strokeWidth={1.85} />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-[18px] h-[18px]" strokeWidth={1.85} />
            ) : (
              <VolumeX className="w-[18px] h-[18px]" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </header>

      {/* Main Centered Playfield */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-4 py-4 sm:py-6">
        <div className="w-full max-w-[min(92vw,540px,calc(100dvh-180px))] flex flex-col items-center gap-3.5">
          {/* Quiet chapter / live crystal target indicators */}
          <div className="h-5 w-full flex items-center justify-between px-1 text-[13px] tracking-tight">
            {feedbackText ? (
              <span className="text-[#FF7B8E] font-medium animate-fade-in">
                {feedbackText}
              </span>
            ) : (
              <span className="text-[#7888A3]">{level.chapterTitle}</span>
            )}

            {/* Minimal unboxed prism target pips */}
            <div
              className="flex items-center gap-1.5"
              aria-label={`${litTargets} of ${totalTargets} targets activated`}
            >
              {Array.from({ length: totalTargets }, (_, idx) => {
                const lit = idx < litTargets;
                return (
                  <span
                    key={idx}
                    className={`w-2.5 h-2.5 rotate-45 border transition-all duration-200 ${
                      lit
                        ? 'bg-[#00E5FF] border-white shadow-[0_0_8px_rgba(0,229,255,0.8)]'
                        : 'bg-transparent border-[#4B5C7A]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <BoardView
            level={level}
            mirrors={mirrors}
            simulation={simulation}
            simTime={simTime}
            interactive={true}
            onToggleMirror={onToggleMirror}
          />
        </div>
      </main>

      {/* Bottom Machined Thumb-Zone Control Dock */}
      <footer className="relative z-10 shrink-0 h-[76px] px-4 pb-[env(safe-area-inset-bottom)] border-t border-white/[0.07] bg-[#0B0F17]/80 flex items-center justify-center">
        <div className="w-full max-w-[430px] grid grid-cols-[1fr_1.45fr_1fr] gap-3 items-center">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo last move"
            className="h-12 rounded-xl btn-optical-secondary text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.97] transition-all disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Undo2 className="w-4 h-4" strokeWidth={2} />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={onPlayStop}
            data-testid="btn-fire-laser"
            aria-label={isFiring ? 'Stop laser' : 'Play laser'}
            className={`h-12 rounded-xl font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.97] transition-all cursor-pointer ${
              isFiring
                ? 'bg-[#1D283A] border border-[#00E5FF]/50 text-[#E6FAFF] shadow-[0_0_18px_rgba(0,229,255,0.2)] hover:bg-[#233147]'
                : 'btn-optical-primary'
            }`}
          >
            {isFiring ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" strokeWidth={2} />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" strokeWidth={2} />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset level"
            className="h-12 rounded-xl btn-optical-secondary text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.97] transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={2} />
            <span>Reset</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
