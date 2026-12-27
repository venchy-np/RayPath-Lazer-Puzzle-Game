import { ArrowLeft, Lock } from 'lucide-react';
import { CHAPTERS, LEVELS, TOTAL_POSSIBLE_STARS } from '../game/levels';
import { countTotalStars } from '../game/storage';
import { SavedProgress } from '../game/types';
import { StarRow } from './StarRating';

interface LevelSelectProps {
  progress: SavedProgress;
  onSelectLevel: (id: number) => void;
  onBack: () => void;
}

export function LevelSelect({ progress, onSelectLevel, onBack }: LevelSelectProps) {
  const totalStars = countTotalStars(progress);

  return (
    <div className="relative min-h-full w-full flex flex-col optical-room">
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      {/* Sticky Hardware Header */}
      <header className="sticky top-0 z-20 bg-[#0B0F17]/90 border-b border-white/[0.08]">
        <div className="max-w-4xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menu"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#C8D3E6] hover:bg-white/[0.07] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.9} />
          </button>

          <h1 className="text-[16px] font-semibold tracking-tight text-[#F4F7FB]">
            Levels
          </h1>

          <div className="text-[13px] text-[#98A6BD] tabular-nums whitespace-nowrap">
            {totalStars} / {TOTAL_POSSIBLE_STARS} stars
          </div>
        </div>
      </header>

      {/* Chapter-Grouped Machined Tiles */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-9">
        {CHAPTERS.map((chapter) => {
          const levels = LEVELS.filter(
            (l) => l.id >= chapter.range[0] && l.id <= chapter.range[1]
          );
          const chapterStars = levels.reduce(
            (acc, lvl) => acc + (progress.levels[lvl.id]?.bestStars ?? 0),
            0
          );

          return (
            <section key={chapter.id} aria-labelledby={`chapter-${chapter.id}`}>
              <div className="flex items-baseline justify-between mb-3.5 pb-2 border-b border-white/[0.08]">
                <h2
                  id={`chapter-${chapter.id}`}
                  className="text-[15px] font-semibold text-[#EAF0FA] tracking-tight"
                >
                  <span className="text-[#00D8F5]/75 mr-2 tabular-nums font-medium">
                    {chapter.number}.
                  </span>
                  {chapter.title}
                </h2>
                <span className="text-[12px] text-[#7888A3] tabular-nums">
                  {chapterStars} / {levels.length * 3}
                </span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2.5">
                {levels.map((lvl) => {
                  const unlocked = lvl.id <= progress.unlockedLevel;
                  const isCurrent =
                    unlocked && lvl.id === progress.unlockedLevel && !progress.levels[lvl.id];
                  const entry = progress.levels[lvl.id];
                  const stars = entry?.bestStars ?? 0;

                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      disabled={!unlocked}
                      aria-label={
                        unlocked
                          ? `Play Level ${lvl.id}, ${stars} of 3 stars`
                          : `Level ${lvl.id}, locked`
                      }
                      data-testid={`level-tile-${lvl.id}`}
                      onClick={() => onSelectLevel(lvl.id)}
                      className={`relative aspect-square min-h-[56px] rounded-xl flex flex-col items-center justify-center gap-1 transition-all border ${
                        unlocked
                          ? isCurrent
                            ? 'bg-gradient-to-b from-[#1E2E46] to-[#141E2F] border-[#00E5FF]/70 text-white shadow-[0_0_16px_rgba(0,229,255,0.2)] hover:border-[#7BF3FF] active:scale-[0.96] cursor-pointer'
                            : stars > 0
                              ? 'bg-gradient-to-b from-[#1A2232] to-[#121722] border-[#313E56] text-[#F4F7FB] hover:border-[#536B94] active:scale-[0.96] cursor-pointer'
                              : 'bg-gradient-to-b from-[#161C29] to-[#10151F] border-[#263145] text-[#D8E1F0] hover:border-[#00E5FF]/55 active:scale-[0.96] cursor-pointer'
                          : 'bg-[#0E121A]/75 border-white/[0.05] text-[#455166] cursor-not-allowed'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <span className="text-[15px] font-semibold tabular-nums leading-none">
                            {lvl.id}
                          </span>
                          <StarRow count={stars} size={10} gap="gap-0.5" />
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 text-[#3F4A5E]" strokeWidth={1.9} />
                          <span className="text-[11px] tabular-nums text-[#3F4A5E] leading-none">
                            {lvl.id}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
