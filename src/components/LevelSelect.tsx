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
    <div className="min-h-full w-full flex flex-col bg-[#141517]">
      {/* Compact Top Bar */}
      <header className="sticky top-0 z-20 bg-[#141517]/95 border-b border-[#242830]">
        <div className="max-w-4xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menu"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#D0D5DD] hover:bg-[#1E2126] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.9} />
          </button>

          <h1 className="text-[16px] font-semibold tracking-tight text-[#F4F5F7]">
            Levels
          </h1>

          <div className="text-[13px] text-[#9AA1AD] tabular-nums whitespace-nowrap">
            {totalStars} / {TOTAL_POSSIBLE_STARS} stars
          </div>
        </div>
      </header>

      {/* Chapter-Grouped Level Grid */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-9">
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
              <div className="flex items-baseline justify-between mb-3.5 pb-2 border-b border-[#23262E]">
                <h2
                  id={`chapter-${chapter.id}`}
                  className="text-[15px] font-semibold text-[#E6E8EC] tracking-tight"
                >
                  <span className="text-[#6E7583] mr-2 tabular-nums font-medium">
                    {chapter.number}.
                  </span>
                  {chapter.title}
                </h2>
                <span className="text-[12px] text-[#7D8492] tabular-nums">
                  {chapterStars} / {levels.length * 3}
                </span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2.5">
                {levels.map((lvl) => {
                  const unlocked = lvl.id <= progress.unlockedLevel;
                  const isCurrent = unlocked && lvl.id === progress.unlockedLevel && !progress.levels[lvl.id];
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
                            ? 'bg-[#22262E] border-[#F4F5F7]/75 text-[#FFFFFF] hover:bg-[#2A2F39] active:scale-[0.96] cursor-pointer'
                            : stars > 0
                              ? 'bg-[#1E2126] border-[#323844] text-[#F4F5F7] hover:bg-[#252930] hover:border-[#4A5263] active:scale-[0.96] cursor-pointer'
                              : 'bg-[#1B1D22] border-[#2A2F38] text-[#E6E8EC] hover:bg-[#23272F] hover:border-[#F4F5F7]/50 active:scale-[0.96] cursor-pointer'
                          : 'bg-[#16181B] border-[#20232A] text-[#4C5360] cursor-not-allowed'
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
                          <Lock className="w-3.5 h-3.5 text-[#464C57]" strokeWidth={1.9} />
                          <span className="text-[11px] tabular-nums text-[#464C57] leading-none">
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
