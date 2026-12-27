import React, { useMemo } from 'react';
import { ArrowLeft, Check, Crown, Lock, Play, Sparkles, Star } from 'lucide-react';
import { CHAPTERS, LEVELS, TOTAL_LEVELS, TOTAL_POSSIBLE_STARS } from '../game/levels';
import { countCompletedLevels, countTotalStars } from '../game/storage';
import { ChapterId, SavedProgress } from '../game/types';
import { StarRow } from './StarRating';

interface LevelSelectProps {
  progress: SavedProgress;
  onSelectLevel: (id: number) => void;
  onBack: () => void;
}

const CHAPTER_ACCENT: Record<ChapterId, { hex: string; glow: string; label: string }> = {
  reflection: { hex: '#00E5FF', glow: 'rgba(0, 229, 255, 0.34)', label: 'Mirrors' },
  obstacles: { hex: '#60A5FA', glow: 'rgba(96, 165, 250, 0.32)', label: 'Blockers' },
  absorption: { hex: '#FFAE2B', glow: 'rgba(255, 174, 43, 0.34)', label: 'Absorbers' },
  filters: { hex: '#FB7185', glow: 'rgba(251, 113, 133, 0.34)', label: 'Filters' },
  portals: { hex: '#A78BFA', glow: 'rgba(167, 139, 250, 0.34)', label: 'Portals' },
  overcharge: { hex: '#FBBF24', glow: 'rgba(251, 191, 36, 0.36)', label: 'Multi-Beam' },
  mixing: { hex: '#C084FC', glow: 'rgba(192, 132, 252, 0.36)', label: 'RYB Mix' },
  spectrum: { hex: '#34D399', glow: 'rgba(52, 211, 153, 0.34)', label: 'Spectrum' },
  fusion: { hex: '#F472B6', glow: 'rgba(244, 114, 182, 0.34)', label: 'Dual Mix' },
  mastery: { hex: '#7DF6FF', glow: 'rgba(125, 246, 255, 0.4)', label: 'Mastery' },
};

const COLS = 5;

function getSerpentineCoords(idx: number) {
  const row = Math.floor(idx / COLS);
  const posInRow = idx % COLS;
  const col = row % 2 === 0 ? posInRow : COLS - 1 - posInRow;
  return { row, col };
}

function buildSegmentPath(
  from: { row: number; col: number },
  to: { row: number; col: number }
): string {
  const x1 = from.col * 100 + 50;
  const y1 = from.row * 100 + 50;
  const x2 = to.col * 100 + 50;
  const y2 = to.row * 100 + 50;

  if (from.row === to.row) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  // Smooth vertical turn between serpentine rows
  const isRightEdge = from.col === COLS - 1;
  const curveOut = isRightEdge ? x1 + 26 : x1 - 26;
  const midY = (y1 + y2) / 2;
  return `M ${x1} ${y1} C ${curveOut} ${y1}, ${curveOut} ${midY}, ${x2} ${y2}`;
}

export function LevelSelect({ progress, onSelectLevel, onBack }: LevelSelectProps) {
  const totalStars = countTotalStars(progress);
  const completedTotal = countCompletedLevels(progress);
  const overallPct = Math.round((completedTotal / TOTAL_LEVELS) * 100);
  const starPct = Math.round((totalStars / TOTAL_POSSIBLE_STARS) * 100);

  const nextLevelId =
    LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ??
    progress.unlockedLevel;

  const activeChapterId = useMemo(() => {
    const ch = CHAPTERS.find((c) => nextLevelId >= c.range[0] && nextLevelId <= c.range[1]);
    return ch?.id ?? CHAPTERS[0].id;
  }, [nextLevelId]);

  const scrollToChapter = (chapterId: ChapterId) => {
    const el = document.getElementById(`sector-${chapterId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative h-[100dvh] w-full flex flex-col optical-room overflow-hidden">
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      {/* Native-style Sticky App Top Header */}
      <header className="relative z-20 shrink-0 pt-[env(safe-area-inset-top)] bg-[#0A0E16]/92 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-2xl mx-auto h-14 px-3 sm:px-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menu"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#C8D3E6] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </button>

          <div className="flex flex-col items-center leading-tight">
            <h1 className="text-[15px] sm:text-[16px] font-semibold tracking-tight text-[#F4F7FB]">
              Journey Map
            </h1>
            <span className="text-[11px] text-[#7D8DA8] tabular-nums">
              {completedTotal} / {TOTAL_LEVELS} cleared
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#131926] border border-white/[0.08] text-[12px] font-semibold text-[#F4F7FB] tabular-nums"
            aria-label={`${totalStars} of ${TOTAL_POSSIBLE_STARS} stars`}
          >
            <Star className="w-3.5 h-3.5 fill-[#FFD166] text-[#FFD166]" strokeWidth={1.8} />
            <span>{totalStars}</span>
            <span className="text-[#5D6D88] font-normal">/ {TOTAL_POSSIBLE_STARS}</span>
          </div>
        </div>

        {/* Horizontally Scrollable Sector Quick-Jump Strip */}
        <nav
          aria-label="Chapters"
          className="max-w-2xl mx-auto px-3 sm:px-5 pb-2.5 pt-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {CHAPTERS.map((ch) => {
            const levels = LEVELS.filter((l) => l.id >= ch.range[0] && l.id <= ch.range[1]);
            const cleared = levels.filter((l) => Boolean(progress.levels[l.id])).length;
            const unlocked = levels.some((l) => l.id <= progress.unlockedLevel);
            const isCurrentSector = ch.id === activeChapterId;
            const accent = CHAPTER_ACCENT[ch.id];

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollToChapter(ch.id)}
                className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-all cursor-pointer active:scale-95 ${
                  isCurrentSector
                    ? 'bg-[#152236] border-[#00E5FF]/55 text-white shadow-[0_0_12px_rgba(0,229,255,0.16)]'
                    : unlocked
                      ? 'bg-[#101622] border-white/[0.08] text-[#B8C6DC] hover:border-white/[0.2] hover:text-white'
                      : 'bg-[#0C1018]/70 border-white/[0.04] text-[#56647D]'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: unlocked ? accent.hex : '#3D485D',
                    boxShadow: isCurrentSector ? `0 0 6px ${accent.hex}` : undefined,
                  }}
                />
                <span className="tabular-nums opacity-70">{ch.number}</span>
                <span className="whitespace-nowrap">{ch.title}</span>
                <span className="tabular-nums text-[10px] text-[#6E809E]">
                  {cleared}/{levels.length}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Scrollable App Journey Feed */}
      <main className="relative z-10 flex-1 overflow-y-auto no-scrollbar">
        <div className="max-w-2xl mx-auto px-3 sm:px-5 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col gap-5">
          {/* App-like Next Up & Mastery Banner */}
          <section className="rounded-2xl hardware-panel p-4 sm:p-5 flex items-center justify-between gap-4 animate-rise-fade">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#7D90B0]">
                  Up Next · Level {String(nextLevelId).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium text-[#8D9DB8] tabular-nums">
                  {overallPct}% · {starPct}% ★
                </span>
              </div>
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
              className="shrink-0 h-11 px-4 rounded-xl btn-optical-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.96] transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" strokeWidth={2} />
              <span>Resume</span>
            </button>
          </section>

          {/* Winding Serpentine Optical Sectors */}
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
            const chapterUnlocked = levels.some((l) => l.id <= progress.unlockedLevel);
            const accent = CHAPTER_ACCENT[chapter.id];
            const totalRows = Math.ceil(levels.length / COLS);

            return (
              <section
                id={`sector-${chapter.id}`}
                key={chapter.id}
                aria-labelledby={`chapter-${chapter.id}`}
                style={{ animationDelay: `${Math.min(chapterIdx * 45 + 40, 320)}ms` }}
                className={`scroll-mt-28 rounded-3xl border px-3 sm:px-5 py-4 sm:py-5 transition-opacity animate-rise-fade ${
                  chapterUnlocked
                    ? 'bg-[#0C111B]/90 border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.42)]'
                    : 'bg-[#0A0E16]/70 border-white/[0.045] opacity-65'
                }`}
              >
                {/* Sector Title Bar */}
                <div className="flex items-center justify-between gap-3 mb-4 px-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] font-bold tabular-nums shrink-0 border"
                      style={{
                        color: mastered ? '#FFD166' : chapterUnlocked ? accent.hex : '#5B6B85',
                        borderColor: mastered
                          ? 'rgba(255, 209, 102, 0.4)'
                          : chapterUnlocked
                            ? `${accent.hex}44`
                            : 'rgba(255,255,255,0.06)',
                        backgroundColor: mastered
                          ? 'rgba(255, 209, 102, 0.1)'
                          : chapterUnlocked
                            ? `${accent.hex}14`
                            : 'rgba(255,255,255,0.02)',
                      }}
                    >
                      {chapter.number}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h2
                        id={`chapter-${chapter.id}`}
                        className="text-[15px] font-semibold text-[#F1F5FB] tracking-tight flex items-center gap-1.5 truncate"
                      >
                        <span>{chapter.title}</span>
                        {mastered && (
                          <Sparkles
                            className="w-3.5 h-3.5 text-[#FFD166] shrink-0"
                            strokeWidth={2}
                            aria-label="Sector mastered"
                          />
                        )}
                      </h2>
                      <span className="text-[11px] text-[#7284A0] tabular-nums">
                        Levels {chapter.range[0]}–{chapter.range[1]} · {accent.label}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[12px] text-[#98A6BD] tabular-nums shrink-0">
                    <Star
                      className={`w-3.5 h-3.5 ${
                        chapterStars > 0 ? 'fill-[#FFD166] text-[#FFD166]' : 'text-[#4A5872]'
                      }`}
                      strokeWidth={1.8}
                    />
                    <span>
                      {chapterStars}/{maxStars}
                    </span>
                    <span className="text-[#4E5E7A] ml-1 hidden sm:inline">
                      ({chapterCleared}/{levels.length})
                    </span>
                  </div>
                </div>

                {/* Serpentine Winding Optical Node Map */}
                <div
                  className="relative w-full"
                  style={{ height: `${totalRows * 86}px` }}
                >
                  {/* Exact SVG Circuit Conduits Connecting Serpentine Nodes */}
                  <svg
                    viewBox={`0 0 ${COLS * 100} ${totalRows * 100}`}
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    {levels.slice(0, -1).map((lvl, idx) => {
                      const nextLvl = levels[idx + 1];
                      const p1 = getSerpentineCoords(idx);
                      const p2 = getSerpentineCoords(idx + 1);
                      const d = buildSegmentPath(p1, p2);
                      const bothCleared =
                        Boolean(progress.levels[lvl.id]) && Boolean(progress.levels[nextLvl.id]);
                      const leadLit =
                        Boolean(progress.levels[lvl.id]) && nextLvl.id <= progress.unlockedLevel;
                      const bothMastered =
                        progress.levels[lvl.id]?.bestStars === 3 &&
                        progress.levels[nextLvl.id]?.bestStars === 3;

                      return (
                        <g key={`path-${lvl.id}-${nextLvl.id}`}>
                          <path
                            d={d}
                            fill="none"
                            stroke="rgba(130, 160, 210, 0.14)"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={leadLit ? undefined : '8 10'}
                          />
                          {(bothCleared || leadLit) && (
                            <path
                              d={d}
                              fill="none"
                              stroke={bothMastered ? '#FFD166' : accent.hex}
                              strokeOpacity={bothCleared ? 0.72 : 0.45}
                              strokeWidth="4.5"
                              strokeLinecap="round"
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  {/* Node Medallions Positioned Over Circuit Vertices */}
                  {levels.map((lvl, idx) => {
                    const { row, col } = getSerpentineCoords(idx);
                    const unlocked = lvl.id <= progress.unlockedLevel;
                    const isCurrent =
                      unlocked && lvl.id === nextLevelId && !progress.levels[lvl.id];
                    const entry = progress.levels[lvl.id];
                    const stars = entry?.bestStars ?? 0;
                    const isMastered = stars === 3;
                    const isCleared = stars > 0;
                    const isFinale = idx === levels.length - 1;

                    return (
                      <div
                        key={lvl.id}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
                        style={{
                          left: `${((col + 0.5) / COLS) * 100}%`,
                          top: `${((row + 0.5) / totalRows) * 100}%`,
                        }}
                      >
                        <div className="relative flex items-center justify-center">
                          {/* Current Level Beacon Ring */}
                          {isCurrent && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1.5 rounded-full border-2 animate-emitter-beacon"
                              style={{ borderColor: accent.hex }}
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
                            style={
                              isCurrent
                                ? {
                                    borderColor: accent.hex,
                                    boxShadow: `0 0 22px ${accent.glow}, inset 0 1px 0 rgba(255,255,255,0.22)`,
                                  }
                                : isCleared && !isMastered
                                  ? {
                                      borderColor: `${accent.hex}75`,
                                    }
                                  : undefined
                            }
                            className={`relative flex flex-col items-center justify-center transition-all duration-180 border select-none ${
                              isFinale ? 'w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] rounded-2xl' : 'w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-full'
                            } ${
                              unlocked
                                ? isCurrent
                                  ? 'bg-gradient-to-b from-[#1E3350] to-[#111C2C] text-white hover:-translate-y-0.5 active:scale-92 cursor-pointer'
                                  : isMastered
                                    ? 'bg-gradient-to-b from-[#2B2313] to-[#151418] border-[#FFD166]/70 text-[#FFF5D6] shadow-[0_0_16px_rgba(255,209,102,0.18)] hover:border-[#FFD166] hover:-translate-y-0.5 active:scale-92 cursor-pointer'
                                    : isCleared
                                      ? 'bg-gradient-to-b from-[#172437] to-[#101723] text-[#F4F7FB] hover:-translate-y-0.5 active:scale-92 cursor-pointer'
                                      : 'bg-gradient-to-b from-[#161E2C] to-[#0F141E] border-[#2E3C54] text-[#DCE6F5] hover:border-[#6EEFFF]/65 hover:-translate-y-0.5 active:scale-92 cursor-pointer'
                                : 'bg-[#0C1018] border-[#1E2636] text-[#435066] cursor-not-allowed'
                            }`}
                          >
                            {/* 3-Star Mastery Check Dot */}
                            {isMastered && (
                              <span
                                className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFD166] text-[#111318] flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
                                aria-hidden="true"
                              >
                                <Check className="w-2.5 h-2.5" strokeWidth={3} />
                              </span>
                            )}

                            {/* Chapter Finale Crown/Marker */}
                            {isFinale && !isMastered && unlocked && (
                              <span
                                className="pointer-events-none absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-[#152033] border border-white/25 flex items-center justify-center"
                                style={{ color: accent.hex }}
                                aria-hidden="true"
                              >
                                <Crown className="w-2.5 h-2.5" strokeWidth={2.2} />
                              </span>
                            )}

                            {unlocked ? (
                              <span className="text-[14px] sm:text-[15px] font-semibold tabular-nums leading-none">
                                {lvl.id}
                              </span>
                            ) : (
                              <div className="flex flex-col items-center gap-0.5">
                                <Lock className="w-3 h-3 text-[#3E4B61]" strokeWidth={2} />
                                <span className="text-[10px] tabular-nums text-[#435066] leading-none">
                                  {lvl.id}
                                </span>
                              </div>
                            )}
                          </button>
                        </div>

                        {/* Stars or Current Tag tucked cleanly below the medallion */}
                        <div className="mt-1 h-3 flex items-center justify-center">
                          {isCurrent ? (
                            <span
                              className="px-1.5 py-[1px] rounded text-[8px] font-bold uppercase tracking-wider text-[#08101A]"
                              style={{ backgroundColor: accent.hex }}
                            >
                              Next
                            </span>
                          ) : unlocked && isCleared ? (
                            <StarRow count={stars} size={9} gap="gap-0.5" />
                          ) : null}
                        </div>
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
