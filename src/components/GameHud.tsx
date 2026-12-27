import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  HelpCircle,
  Lightbulb,
  Music,
  Play,
  RotateCcw,
  Square,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { calculateStars, isPlaceableCell } from '../game/engine';
import {
  cellKey,
  FilterMap,
  HintTarget,
  LevelDef,
  MirrorMap,
  NearMissInfo,
  PlacedItemMap,
  SimulationResult,
  TrayItemDef,
} from '../game/types';
import { ActiveDragState, BoardView, RecentDropState } from './BoardView';
import { getDragAccentColor, OpticalTray, TrayIcon } from './OpticalTray';
import { StarRow } from './StarRating';

interface GameHudProps {
  level: LevelDef;
  mirrors: MirrorMap;
  filters: FilterMap;
  placed: PlacedItemMap;
  selectedTrayItemId: string | null;
  moves: number;
  canUndo: boolean;
  simulation: SimulationResult | null;
  simTime: number;
  isFiring: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  nearMiss: NearMissInfo | null;
  hintTarget: HintTarget | null;
  hintSuggested: boolean;
  victoryBurst: boolean;
  liveEditTick: number;
  onToggleMirror: (x: number, y: number) => void;
  onCycleFilter: (x: number, y: number) => void;
  onSelectTrayItem: (itemId: string | null) => void;
  onPlaceItem: (itemId: string, x: number, y: number) => void;
  onMovePlacedItem: (fromX: number, fromY: number, toX: number, toY: number) => void;
  onReturnPlacedItem: (x: number, y: number) => void;
  onReturnItemById: (itemId: string) => void;
  onReturnAllPlaced: () => void;
  onPlayStop: () => void;
  onUndo: () => void;
  onReset: () => void;
  onOpenLevels: () => void;
  onOpenTutorial: () => void;
  onRequestHint: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

interface PendingDrag {
  source: 'tray' | 'board';
  item: TrayItemDef;
  fromCell?: { x: number; y: number };
  startX: number;
  startY: number;
  pointerId: number;
  active: boolean;
}

export function GameHud({
  level,
  mirrors,
  filters,
  placed,
  selectedTrayItemId,
  moves,
  canUndo,
  simulation,
  simTime,
  isFiring,
  soundEnabled,
  musicEnabled,
  nearMiss,
  hintTarget,
  hintSuggested,
  victoryBurst,
  liveEditTick,
  onToggleMirror,
  onCycleFilter,
  onSelectTrayItem,
  onPlaceItem,
  onMovePlacedItem,
  onReturnPlacedItem,
  onReturnItemById,
  onReturnAllPlaced,
  onPlayStop,
  onUndo,
  onReset,
  onOpenLevels,
  onOpenTutorial,
  onRequestHint,
  onToggleSound,
  onToggleMusic,
}: GameHudProps) {
  const projectedStars = calculateStars(moves, level.parMoves);
  const totalTargets = level.cells.filter((c) => c.kind === 'target').length;
  const litTargets = simulation
    ? Object.values(simulation.targetHitTimes).filter((t) => simTime >= t).length
    : 0;

  const hasTray = Boolean(level.tray && level.tray.length > 0);
  const placedItemIds = new Set(Object.values(placed).map((p) => p.itemId));

  // Refs for accurate Pointer Events drag-and-drop hit testing
  const boardBedRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const pendingDragRef = useRef<PendingDrag | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const shouldSuppressClickRef = useRef(false);
  const dropTickRef = useRef(0);

  // Keep latest callbacks/props accessible inside window pointer listeners
  const latestRef = useRef({
    level,
    placed,
    onPlaceItem,
    onMovePlacedItem,
    onReturnPlacedItem,
    onSelectTrayItem,
  });
  latestRef.current = {
    level,
    placed,
    onPlaceItem,
    onMovePlacedItem,
    onReturnPlacedItem,
    onSelectTrayItem,
  };

  const [activeDrag, setActiveDrag] = useState<ActiveDragState | null>(null);
  const [recentDrop, setRecentDrop] = useState<RecentDropState | null>(null);

  const triggerDropFeedback = useCallback((x: number, y: number, color: string) => {
    dropTickRef.current += 1;
    setRecentDrop({ key: cellKey(x, y), tick: dropTickRef.current, color });
  }, []);

  // Clear drag state whenever the level changes
  useEffect(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    pendingDragRef.current = null;
    setActiveDrag(null);
    setRecentDrop(null);
    shouldSuppressClickRef.current = false;
  }, [level.id]);

  // Helper to hit-test board cells and tray from viewport coordinates
  const hitTest = useCallback((clientX: number, clientY: number) => {
    const trayEl = trayRef.current;
    let overTray = false;
    if (trayEl) {
      const tr = trayEl.getBoundingClientRect();
      // Slightly generous vertical margin makes returning to tray effortless
      if (
        clientX >= tr.left - 36 &&
        clientX <= tr.right + 36 &&
        clientY >= tr.top - 14 &&
        clientY <= tr.bottom + 24
      ) {
        overTray = true;
      }
    }

    const bedEl = boardBedRef.current;
    let hoverCell: { x: number; y: number } | null = null;
    if (bedEl && !overTray) {
      const br = bedEl.getBoundingClientRect();
      if (
        clientX >= br.left &&
        clientX <= br.right &&
        clientY >= br.top &&
        clientY <= br.bottom
      ) {
        const size = latestRef.current.level.size;
        const cx = Math.min(
          size - 1,
          Math.max(0, Math.floor(((clientX - br.left) / br.width) * size))
        );
        const cy = Math.min(
          size - 1,
          Math.max(0, Math.floor(((clientY - br.top) / br.height) * size))
        );
        hoverCell = { x: cx, y: cy };
      }
    }

    return { hoverCell, overTray };
  }, []);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  // Global Pointer Events listeners while a drag is pending or active
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const pd = pendingDragRef.current;
      if (!pd || e.pointerId !== pd.pointerId) return;

      const dx = e.clientX - pd.startX;
      const dy = e.clientY - pd.startY;
      const dist = Math.hypot(dx, dy);

      if (!pd.active) {
        // Start dragging as soon as pointer moves slightly past tap threshold
        if (dist < 5) return;
        clearHoldTimer();
        pd.active = true;
        shouldSuppressClickRef.current = true;
        if (pd.source === 'tray') {
          latestRef.current.onSelectTrayItem(pd.item.id);
        }
      }

      e.preventDefault();
      const { hoverCell, overTray } = hitTest(e.clientX, e.clientY);
      setActiveDrag({
        source: pd.source,
        item: pd.item,
        fromCell: pd.fromCell,
        pointerX: e.clientX,
        pointerY: e.clientY,
        hoverCell,
        overTray,
      });
    };

    const finishDrag = (e: PointerEvent, cancelled: boolean) => {
      const pd = pendingDragRef.current;
      if (!pd || e.pointerId !== pd.pointerId) return;

      clearHoldTimer();
      pendingDragRef.current = null;

      if (!pd.active) {
        setActiveDrag(null);
        return;
      }

      // Suppress the synthetic click that follows pointerup after a drag
      shouldSuppressClickRef.current = true;
      window.setTimeout(() => {
        shouldSuppressClickRef.current = false;
      }, 60);

      if (!cancelled) {
        const { hoverCell, overTray } = hitTest(e.clientX, e.clientY);
        const { level: curLevel, placed: curPlaced } = latestRef.current;
        const accent = getDragAccentColor(pd.item);

        if (pd.source === 'tray') {
          if (hoverCell && isPlaceableCell(curLevel, curPlaced, hoverCell.x, hoverCell.y)) {
            latestRef.current.onPlaceItem(pd.item.id, hoverCell.x, hoverCell.y);
            triggerDropFeedback(hoverCell.x, hoverCell.y, accent);
          }
        } else if (pd.fromCell) {
          if (overTray) {
            latestRef.current.onReturnPlacedItem(pd.fromCell.x, pd.fromCell.y);
          } else if (
            hoverCell &&
            (hoverCell.x !== pd.fromCell.x || hoverCell.y !== pd.fromCell.y) &&
            isPlaceableCell(curLevel, curPlaced, hoverCell.x, hoverCell.y)
          ) {
            latestRef.current.onMovePlacedItem(
              pd.fromCell.x,
              pd.fromCell.y,
              hoverCell.x,
              hoverCell.y
            );
            triggerDropFeedback(hoverCell.x, hoverCell.y, accent);
          }
        }
      }

      setActiveDrag(null);
    };

    const onUp = (e: PointerEvent) => finishDrag(e, false);
    const onCancel = (e: PointerEvent) => finishDrag(e, true);

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [clearHoldTimer, hitTest, triggerDropFeedback]);

  const handleTrayItemPointerDown = useCallback(
    (item: TrayItemDef, e: React.PointerEvent<HTMLButtonElement>) => {
      shouldSuppressClickRef.current = false;
      clearHoldTimer();
      pendingDragRef.current = {
        source: 'tray',
        item,
        startX: e.clientX,
        startY: e.clientY,
        pointerId: e.pointerId,
        active: false,
      };
      // Hold-and-lift support: gently lift tray piece after 170ms hold even before moving
      const px = e.clientX;
      const py = e.clientY;
      holdTimerRef.current = window.setTimeout(() => {
        const pd = pendingDragRef.current;
        if (pd && !pd.active && pd.source === 'tray' && pd.item.id === item.id) {
          pd.active = true;
          shouldSuppressClickRef.current = true;
          latestRef.current.onSelectTrayItem(item.id);
          const { hoverCell, overTray } = hitTest(px, py);
          setActiveDrag({
            source: 'tray',
            item,
            pointerX: px,
            pointerY: py,
            hoverCell,
            overTray,
          });
        }
      }, 170);
    },
    [clearHoldTimer, hitTest]
  );

  const handlePlacedPointerDown = useCallback(
    (x: number, y: number, item: TrayItemDef, e: React.PointerEvent<HTMLButtonElement>) => {
      shouldSuppressClickRef.current = false;
      clearHoldTimer();
      pendingDragRef.current = {
        source: 'board',
        item,
        fromCell: { x, y },
        startX: e.clientX,
        startY: e.clientY,
        pointerId: e.pointerId,
        active: false,
      };
      // On non-rotatable placed items (absorber/combiner/portal), also lift cleanly on short hold
      if (item.kind !== 'mirror' && item.kind !== 'filter') {
        const px = e.clientX;
        const py = e.clientY;
        holdTimerRef.current = window.setTimeout(() => {
          const pd = pendingDragRef.current;
          if (pd && !pd.active && pd.source === 'board' && pd.item.id === item.id) {
            pd.active = true;
            shouldSuppressClickRef.current = true;
            const { hoverCell, overTray } = hitTest(px, py);
            setActiveDrag({
              source: 'board',
              item,
              fromCell: { x, y },
              pointerX: px,
              pointerY: py,
              hoverCell,
              overTray,
            });
          }
        }, 160);
      }
    },
    [clearHoldTimer, hitTest]
  );

  const handleTapPlaceItem = useCallback(
    (itemId: string, x: number, y: number) => {
      const def = level.tray?.find((i) => i.id === itemId);
      onPlaceItem(itemId, x, y);
      if (def) {
        triggerDropFeedback(x, y, getDragAccentColor(def));
      }
    },
    [level.tray, onPlaceItem, triggerDropFeedback]
  );

  const hintMessage =
    hintTarget?.kind === 'place'
      ? 'Place item at the glowing spot'
      : hintTarget?.kind === 'filter'
        ? 'Tap the glowing color filter'
        : hintTarget?.kind === 'mirror'
          ? 'Check the glowing mirror'
          : null;

  const isSnapValid = Boolean(
    activeDrag &&
      !activeDrag.overTray &&
      activeDrag.hoverCell &&
      isPlaceableCell(level, placed, activeDrag.hoverCell.x, activeDrag.hoverCell.y)
  );
  const dragAccent = activeDrag ? getDragAccentColor(activeDrag.item) : '#00E5FF';

  return (
    <div className="relative h-[100dvh] w-full flex flex-col optical-room overflow-hidden">
      <div className="pointer-events-none fixed inset-0 optical-grid-bg" aria-hidden="true" />

      {/* Top Instrument Bar */}
      <header className="relative z-10 shrink-0 pt-[env(safe-area-inset-top)] border-b border-white/[0.07] bg-[#0B0F17]/78">
        <div className="h-13 sm:h-14 px-2 sm:px-6 flex items-center justify-between gap-1">
          <div className="flex items-center">
            <button
              type="button"
              onClick={onOpenLevels}
              aria-label="Back to levels"
              className="min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl text-[#C8D3E6] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-3 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-3">
              <span
                className="text-[13px] sm:text-[15px] font-semibold text-[#F4F7FB] tabular-nums whitespace-nowrap"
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
              <StarRow count={projectedStars} size={11} gap="gap-0.5" />
            </div>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              data-sound="custom"
              data-testid="btn-hint"
              onClick={onRequestHint}
              aria-label="Show a subtle hint"
              title="Subtle hint (H)"
              className={`min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl active:scale-92 transition-all cursor-pointer ${
                hintTarget
                  ? 'text-[#7DF6FF] bg-[#00E5FF]/12 shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                  : hintSuggested
                    ? 'text-[#FFD166] hover:bg-[#FFD166]/10'
                    : 'text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              <Lightbulb className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              onClick={onOpenTutorial}
              aria-label="How to play"
              className="flex min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] items-center justify-center rounded-xl text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer"
            >
              <HelpCircle className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicEnabled ? 'Mute background music' : 'Unmute background music'}
              className={`min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl active:scale-92 transition-all cursor-pointer ${
                musicEnabled
                  ? 'text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white'
                  : 'text-[#4F5E78] hover:bg-white/[0.07] hover:text-[#98A6BD]'
              }`}
            >
              <Music className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              data-sound="custom"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.85} />
              ) : (
                <VolumeX className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.85} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Playfield */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-4 py-2 sm:py-4 gap-2.5 sm:gap-3.5">
        <div
          key={level.id}
          className={`w-full flex flex-col items-center gap-2 sm:gap-2.5 animate-board-enter ${
            hasTray
              ? 'max-w-[min(94vw,490px,calc(100dvh-238px))]'
              : 'max-w-[min(94vw,530px,calc(100dvh-168px))]'
          }`}
        >
          {/* Quiet chapter / live near-miss guidance + crystal target pips */}
          <div className="h-5 w-full flex items-center justify-between px-1 text-[13px] tracking-tight">
            {victoryBurst ? (
              <span className="text-[#7BF3FF] font-medium animate-fade-in">
                Target locked
              </span>
            ) : nearMiss ? (
              <span
                className={`font-medium animate-fade-in ${
                  nearMiss.kind === 'uncharged-absorber' || nearMiss.kind === 'overcharge-partial'
                    ? 'text-[#FFCA6B]'
                    : nearMiss.kind === 'combiner-partial'
                      ? 'text-[#D699FF]'
                      : nearMiss.kind === 'unplaced-items'
                        ? 'text-[#7DF6FF]'
                        : 'text-[#FF8A9C]'
                }`}
              >
                {nearMiss.message}
              </span>
            ) : hintMessage ? (
              <span className="text-[#7DF6FF] font-medium animate-fade-in">
                {hintMessage}
              </span>
            ) : activeDrag?.source === 'board' ? (
              <span className="text-[#7DF6FF] font-medium animate-fade-in">
                {activeDrag.overTray ? 'Release to return' : 'Move to an empty square'}
              </span>
            ) : activeDrag?.source === 'tray' ? (
              <span className="text-[#7DF6FF] font-medium animate-fade-in">
                Release on an empty square
              </span>
            ) : (
              <span className="text-[#7888A3]">{level.chapterTitle}</span>
            )}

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
                        ? 'bg-[#00E5FF] border-white shadow-[0_0_8px_rgba(0,229,255,0.8)] animate-pip-pop'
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
            filters={filters}
            placed={placed}
            selectedTrayItemId={selectedTrayItemId}
            simulation={simulation}
            simTime={simTime}
            interactive={true}
            nearMiss={nearMiss}
            hintTarget={hintTarget}
            victoryBurst={victoryBurst}
            liveEditTick={liveEditTick}
            bedRef={boardBedRef}
            activeDrag={activeDrag}
            recentDrop={recentDrop}
            shouldSuppressClickRef={shouldSuppressClickRef}
            onToggleMirror={onToggleMirror}
            onCycleFilter={onCycleFilter}
            onPlaceItem={handleTapPlaceItem}
            onReturnPlacedItem={onReturnPlacedItem}
            onPlacedPointerDown={handlePlacedPointerDown}
          />
        </div>

        {/* Clean Minimalist Optical Tray */}
        {hasTray && (
          <OpticalTray
            items={level.tray!}
            placedItemIds={placedItemIds}
            selectedItemId={selectedTrayItemId}
            hintItemId={hintTarget?.kind === 'place' ? hintTarget.itemId ?? null : null}
            trayRef={trayRef}
            draggingItemId={activeDrag?.item.id ?? null}
            draggingFromBoard={activeDrag?.source === 'board'}
            isReturnTarget={Boolean(activeDrag?.source === 'board' && activeDrag.overTray)}
            shouldSuppressClickRef={shouldSuppressClickRef}
            onSelectItem={onSelectTrayItem}
            onReturnItemById={onReturnItemById}
            onReturnAll={onReturnAllPlaced}
            onItemPointerDown={handleTrayItemPointerDown}
          />
        )}
      </main>

      {/* Bottom Machined Thumb-Zone Control Dock */}
      <footer className="relative z-10 shrink-0 px-3 sm:px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-white/[0.07] bg-[#0B0F17]/82 flex items-center justify-center">
        <div className="w-full max-w-[430px] grid grid-cols-[1fr_1.45fr_1fr] gap-2.5 sm:gap-3 items-center">
          <button
            type="button"
            data-sound="custom"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo last move"
            className="h-12 rounded-xl btn-optical-secondary text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.96] transition-all disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Undo2 className="w-4 h-4" strokeWidth={2} />
            <span>Undo</span>
          </button>

          <button
            type="button"
            data-sound="custom"
            onClick={onPlayStop}
            data-testid="btn-fire-laser"
            aria-label={isFiring ? 'Stop laser' : 'Play laser'}
            className={`h-12 rounded-xl font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.96] transition-all cursor-pointer ${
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
            data-sound="custom"
            onClick={onReset}
            aria-label="Reset level"
            className="h-12 rounded-xl btn-optical-secondary text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.96] transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={2} />
            <span>Reset</span>
          </button>
        </div>
      </footer>

      {/* Floating Elevated Optical Drag Ghost */}
      {activeDrag && (
        <div
          aria-hidden="true"
          data-testid="drag-ghost"
          className="pointer-events-none fixed top-0 left-0 z-50"
          style={{
            transform: `translate3d(${activeDrag.pointerX}px, ${activeDrag.pointerY}px, 0) translate(-50%, -50%)`,
          }}
        >
          <div
            className={`relative flex items-center justify-center rounded-2xl border transition-transform duration-120 animate-ghost-enter ${
              isSnapValid
                ? 'w-14 h-14 scale-90 opacity-65'
                : activeDrag.overTray && activeDrag.source === 'board'
                  ? 'w-14 h-14 scale-95 opacity-85'
                  : 'w-16 h-16 scale-105 opacity-100'
            }`}
            style={{
              background: 'radial-gradient(circle, rgba(20, 29, 46, 0.92) 0%, rgba(10, 15, 24, 0.86) 100%)',
              borderColor: `${dragAccent}B5`,
              boxShadow: `0 18px 40px rgba(0, 0, 0, 0.65), 0 0 28px ${dragAccent}4A, inset 0 1px 0 rgba(255, 255, 255, 0.16)`,
            }}
          >
            <div
              className="pointer-events-none absolute -inset-3 rounded-full opacity-55"
              style={{
                background: `radial-gradient(circle, ${dragAccent}36 0%, transparent 68%)`,
              }}
            />
            <TrayIcon item={activeDrag.item} className="relative w-10 h-10 drop-shadow-[0_0_12px_rgba(255,255,255,0.28)]" />
          </div>
        </div>
      )}
    </div>
  );
}
