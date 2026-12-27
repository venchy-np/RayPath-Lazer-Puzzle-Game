import { ArrowLeft, Check, Lock, Play, Sparkles } from 'lucide-react';
import { CHAPTERS, LEVELS, TOTAL_LEVELS, TOTAL_POSSIBLE_STARS } from '../game/levels';
import { countCompletedLevels, countTotalStars } from '../game/storage';
import { SavedProgress } from '../game/types';
import { StarRow } from './StarRating';

interface LevelSelectProps {
  progress: SavedProgress;
  onSelectLevel: (id: number) => void;
  onBack: () => void;
}

export function LevelSelect({ progress, onSelectLevel, onBack }: LevelSelectProps) {
  const totalStars = countTotalStars(progress);
  const completedTotal = countCompletedLevels(progress);
  const overallPct = Math.round((completedTotal / TOTAL_LEVELS) * 100);
  const starPct = Math.round((totalStars / TOTAL_POSSIBLE_STARS) * 100);

  const nextLevelId =
    LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ??
    progress.unlockedLevel;

  return (
    <div className="relative min-h-full w-full flex flex-col optical-room">
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      {/* Sticky Minimal Header */}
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
            Journey Map
          </h1>

          <div className="text-[13px] text-[#98A6BD] tabular-nums whitespace-nowrap">
            {totalStars} / {TOTAL_POSSIBLE_STARS} stars
          </div>
        </div>
      </header>

      {/* Overall Progress & Quick Resume Strip */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-8">
        <section className="rounded-2xl hardware-panel px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-rise-fade">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <span className="text-[14px] font-semibold text-[#F4F7FB]">
                Optical Progress
              </span>
              <span className="text-[12px] text-[#8D9DB8] tabular-nums">
                {completedTotal} / {TOTAL_LEVELS} cleared · {starPct}% stars
              </span>
            </div>
            {/* Luminous dual-tone progress track */}
            <div className="h-2 w-full rounded-full bg-[#090D15] border border-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(overallPct, completedTotal > 0 ? 4 : 0)}%`,
                  background:
                    starPct === 100
                      ? 'linear-gradient(90deg, #FFD166 0%, #FFF2B2 100%)'
                      : 'linear-gradient(90deg, #0088FF 0%, #00E5FF 65%, #9CF8FF 100%)',
                  boxShadow:
                    starPct === 100
                      ? '0 0 12px rgba(255, 209, 102, 0.5)'
                      : '0 0 12px rgba(0, 229, 255, 0.45)',
                }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectLevel(nextLevelId)}
            className="shrink-0 h-10 px-4 rounded-xl btn-optical-primary text-[13px] font-semibold flex items-center justify-center gap-2 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" strokeWidth={2} />
            <span>Continue · {String(nextLevelId).padStart(2, '0')}</span>
          </button>
        </section>

        {/* Chapter-Grouped Connected Optical Pathway Map */}
        <div className="flex flex-col gap-7">
          {CHAPTERS.map((chapter, chapterIdx) => {
            const levels = LEVELS.filter(
              (l) => l.id >= chapter.range[0] && l.id <= chapter.range[1]
            );
            const chapterCleared = levels.filter((l) => Boolean(progress.levels[l.id])).length;
            const chapterStars = levels.reduce(
              (acc, lvl) => acc + (progress.levels[lvl.id]?.bestStars ?? 0),
              0
            );
            const maxStars = levels.length * 3;
            const mastered = chapterStars === maxStars;
            const chapterPct = Math.round((chapterCleared / levels.length) * 100);
            const chapterUnlocked = levels.some((l) => l.id <= progress.unlockedLevel);

            return (
              <section
                key={chapter.id}
                aria-labelledby={`chapter-${chapter.id}`}
                className={`flex flex-col gap-3.5 animate-rise-fade ${chapterUnlocked ? '' : 'opacity-65'}`}
                style={{ animationDelay: `${Math.min(chapterIdx * 55 + 60, 420)}ms` }}
              >
                {/* Chapter Header + Mini Progress Line */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <h2
                      id={`chapter-${chapter.id}`}
                      className="text-[15px] font-semibold text-[#EAF0FA] tracking-tight flex items-center gap-2"
                    >
                      <span
                        className={`tabular-nums font-medium ${
                          mastered ? 'text-[#FFD166]' : 'text-[#00D8F5]/80'
                        }`}
                      >
                        {chapter.number}.
                      </span>
                      <span>{chapter.title}</span>
                      {mastered && (
                        <Sparkles
                          className="w-3.5 h-3.5 text-[#FFD166]"
                          strokeWidth={2}
                          aria-label="Chapter mastered"
                        />
                      )}
                    </h2>
                    <span className="text-[12px] text-[#7D8DA8] tabular-nums whitespace-nowrap">
                      {chapterStars} / {maxStars} stars
                    </span>
                  </div>

                  {/* Thin hairline chapter progress track */}
                  <div className="h-[2px] w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${chapterPct}%`,
                        background: mastered
                          ? '#FFD166'
                          : 'linear-gradient(90deg, #0088FF 0%, #00E5FF 100%)',
                      }}
                    />
                  </div>
                </div>

                {/* Connected Pathway Nodes */}
                <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-x-2.5 gap-y-3 relative">
                  {levels.map((lvl, idx) => {
                    const unlocked = lvl.id <= progress.unlockedLevel;
                    const isCurrent =
                      unlocked && lvl.id === nextLevelId && !progress.levels[lvl.id];
                    const entry = progress.levels[lvl.id];
                    const stars = entry?.bestStars ?? 0;
                    const isMastered = stars === 3;
                    const isCleared = stars > 0;
                    const hasNextInRow = idx < levels.length - 1;
                    const nextCleared =
                      hasNextInRow && Boolean(progress.levels[levels[idx + 1].id]);

                    return (
                      <div key={lvl.id} className="relative flex items-center justify-center">
                        {/* Subtle horizontal optical link connecting adjacent nodes */}
                        {hasNextInRow && (
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none hidden sm:block absolute left-1/2 -right-2.5 top-1/2 -translate-y-1/2 h-[2px] z-0 transition-colors ${
                              isMastered && nextCleared
                                ? 'bg-[#FFD166]/45'
                                : isCleared
                                  ? 'bg-[#00E5FF]/38'
                                  : 'bg-white/[0.06]'
                            }`}
                          />
                        )}

                        <button
                          type="button"
                          disabled={!unlocked}
                          aria-label={
                            unlocked
                              ? `Play Level ${lvl.id}, ${stars} of 3 stars`
                              : `Level ${lvl.id}, locked`
                          }
                          data-testid={`level-tile-${lvl.id}`}
                          onClick={() => onSelectLevel(lvl.id)}
                          className={`relative z-10 w-full aspect-square min-h-[56px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-180 border ${
                            unlocked
                              ? isCurrent
                                ? 'bg-gradient-to-b from-[#1E3450] to-[#121E2F] border-[#00E5FF]/85 text-white shadow-[0_0_20px_rgba(0,229,255,0.28)] hover:border-[#9CF8FF] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.94] cursor-pointer'
                                : isMastered
                                  ? 'bg-gradient-to-b from-[#262115] to-[#141418] border-[#FFD166]/50 text-[#FFF5D6] shadow-[0_0_12px_rgba(255,209,102,0.12)] hover:border-[#FFD166] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.94] cursor-pointer'
                                  : isCleared
                                    ? 'bg-gradient-to-b from-[#182436] to-[#111722] border-[#00D8F5]/38 text-[#F4F7FB] hover:border-[#6EEFFF] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.94] cursor-pointer'
                                    : 'bg-gradient-to-b from-[#171E2B] to-[#101520] border-[#2C3950] text-[#DCE6F5] hover:border-[#00E5FF]/60 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.94] cursor-pointer'
                              : 'bg-[#0E121A]/80 border-white/[0.05] text-[#455166] cursor-not-allowed'
                          }`}
                        >
                          {isMastered && (
                            <span
                              className="pointer-events-none absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#FFD166] text-[#111318] flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
                              aria-hidden="true"
                            >
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                          )}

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
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
