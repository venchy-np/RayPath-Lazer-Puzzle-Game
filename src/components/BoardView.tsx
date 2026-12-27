import React, { useMemo, useRef, useState } from 'react';
import { BEAM_PALETTES, getPortalPalette } from '../game/colors';
import {
  ABSORBER_CHARGE_DURATION,
  buildEffectiveLevel,
  isPlaceableCell,
  reflectDir,
} from '../game/engine';
import {
  cellKey,
  Dir,
  FilterMap,
  HintTarget,
  LevelDef,
  MirrorMap,
  MirrorOrientation,
  mirrorRotationDistance,
  NearMissInfo,
  PlacedItemMap,
  SimulationResult,
  TrayItemDef,
} from '../game/types';
import { LaserCanvas } from './LaserCanvas';
import { getDragAccentColor, TrayIcon } from './OpticalTray';

export interface ActiveDragState {
  source: 'tray' | 'board';
  item: TrayItemDef;
  fromCell?: { x: number; y: number };
  pointerX: number;
  pointerY: number;
  hoverCell: { x: number; y: number } | null;
  overTray: boolean;
}

export interface RecentDropState {
  key: string;
  tick: number;
  color: string;
}

interface BoardViewProps {
  level: LevelDef;
  mirrors: MirrorMap;
  filters?: FilterMap;
  placed?: PlacedItemMap;
  selectedTrayItemId?: string | null;
  simulation: SimulationResult | null;
  simTime: number;
  interactive?: boolean;
  nearMiss?: NearMissInfo | null;
  hintTarget?: HintTarget | null;
  victoryBurst?: boolean;
  liveEditTick?: number;
  bedRef?: React.RefObject<HTMLDivElement | null>;
  activeDrag?: ActiveDragState | null;
  recentDrop?: RecentDropState | null;
  shouldSuppressClickRef?: React.MutableRefObject<boolean>;
  onToggleMirror?: (x: number, y: number) => void;
  onCycleFilter?: (x: number, y: number) => void;
  onPlaceItem?: (itemId: string, x: number, y: number) => void;
  onReturnPlacedItem?: (x: number, y: number) => void;
  onPlacedPointerDown?: (
    x: number,
    y: number,
    item: TrayItemDef,
    e: React.PointerEvent<HTMLButtonElement>
  ) => void;
}

const EMITTER_ANGLE: Record<Dir, number> = {
  E: 0,
  S: 90,
  W: 180,
  N: 270,
};

const MIRROR_BASE_ANGLE: Record<MirrorOrientation, number> = {
  NW: -45,
  NE: 45,
  SE: 135,
  SW: 225,
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function BoardView({
  level,
  mirrors,
  filters = {},
  placed = {},
  selectedTrayItemId = null,
  simulation,
  simTime,
  interactive = true,
  nearMiss = null,
  hintTarget = null,
  victoryBurst = false,
  liveEditTick = 0,
  bedRef,
  activeDrag = null,
  recentDrop = null,
  shouldSuppressClickRef,
  onToggleMirror,
  onCycleFilter,
  onPlaceItem,
  onReturnPlacedItem,
  onPlacedPointerDown,
}: BoardViewProps) {
  const size = level.size;
  const [tapHoverCell, setTapHoverCell] = useState<{ x: number; y: number } | null>(null);

  // Track cumulative clockwise mirror rotation per level cell so SW (+225) -> NW steps +90 deg smoothly
  const mirrorAngleCacheRef = useRef<{
    levelId: number;
    entries: Record<string, { orient: MirrorOrientation; deg: number }>;
  }>({ levelId: level.id, entries: {} });

  if (mirrorAngleCacheRef.current.levelId !== level.id) {
    mirrorAngleCacheRef.current = { levelId: level.id, entries: {} };
  }

  const getCumulativeMirrorAngle = (k: string, orient: MirrorOrientation): number => {
    const cache = mirrorAngleCacheRef.current.entries;
    const prev = cache[k];
    if (!prev) {
      const deg = MIRROR_BASE_ANGLE[orient];
      cache[k] = { orient, deg };
      return deg;
    }
    if (prev.orient !== orient) {
      const cwSteps = mirrorRotationDistance(prev.orient, orient);
      const ccwSteps = mirrorRotationDistance(orient, prev.orient);
      const deltaDeg = cwSteps <= ccwSteps ? cwSteps * 90 : -ccwSteps * 90;
      const nextDeg = prev.deg + deltaDeg;
      cache[k] = { orient, deg: nextDeg };
      return nextDeg;
    }
    return prev.deg;
  };

  const effectiveLevel = useMemo(
    () => buildEffectiveLevel(level, placed),
    [level, placed]
  );

  const trayById = useMemo(() => {
    const map: Record<string, TrayItemDef> = {};
    for (const item of level.tray ?? []) {
      map[item.id] = item;
    }
    return map;
  }, [level.tray]);

  // Build map tracking which mirrors are currently reflecting a beam + color + outgoing dir(s)
  const mirrorGlowMap = useMemo(() => {
    const map: Record<
      string,
      { colorHex: string; outDirs: Array<{ dir: Dir; colorHex: string }> }
    > = {};
    if (!simulation || simTime <= 0) return map;
    for (const seg of simulation.segments) {
      if (seg.exitsGrid || simTime < seg.endTime) continue;
      const k = cellKey(Math.round(seg.toX), Math.round(seg.toY));
      const orient = mirrors[k];
      if (!orient) continue;
      const outDir = reflectDir(seg.dir, orient);
      if (!outDir) continue;
      const colorHex =
        seg.sourceKind === 'absorber' && seg.color === 'white'
          ? '#FFAE2B'
          : BEAM_PALETTES[seg.color].hex;
      if (!map[k]) map[k] = { colorHex, outDirs: [] };
      if (!map[k].outDirs.some((d) => d.dir === outDir && d.colorHex === colorHex)) {
        map[k].outDirs.push({ dir: outDir, colorHex });
      }
    }
    return map;
  }, [mirrors, simulation, simTime]);

  const hasAnyActiveBeam = Boolean(simulation && simTime > 0);
  const hasChargedAbsorber = useMemo(() => {
    if (!simulation) return false;
    return Object.values(simulation.absorberFireTimes).some((t) => simTime >= t);
  }, [simulation, simTime]);

  const hintKey = hintTarget?.key ?? null;
  const isGhostPlaceHint = hintTarget?.kind === 'place';
  const isDragging = Boolean(activeDrag);
  const dragAccent = activeDrag ? getDragAccentColor(activeDrag.item) : '#00E5FF';
  const dragFromKey = activeDrag?.fromCell
    ? cellKey(activeDrag.fromCell.x, activeDrag.fromCell.y)
    : null;
  const showEmptySlots = interactive && (Boolean(selectedTrayItemId) || isDragging);

  return (
    <div
      className="relative w-full aspect-square select-none rounded-[26px] p-2.5 board-chassis"
      data-testid="laser-board"
      data-grid-size={size}
      data-solved={simulation?.solved ? 'true' : 'false'}
      data-dragging={isDragging ? 'true' : 'false'}
    >
      {/* Recessed Optical Bed */}
      <div
        ref={bedRef}
        className="relative w-full h-full rounded-[18px] overflow-hidden border transition-all duration-300"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, #121926 0%, #0B0F18 68%, #080B12 100%)',
          borderColor: victoryBurst
            ? 'rgba(123, 246, 255, 0.55)'
            : isDragging
              ? `${dragAccent}66`
              : hasChargedAbsorber
                ? 'rgba(255, 174, 43, 0.26)'
                : hasAnyActiveBeam
                  ? 'rgba(0, 229, 255, 0.22)'
                  : 'rgba(130, 160, 210, 0.11)',
          boxShadow: victoryBurst
            ? 'inset 0 0 64px rgba(0, 229, 255, 0.18), 0 0 36px rgba(0, 229, 255, 0.18)'
            : isDragging
              ? `inset 0 0 46px ${dragAccent}1A`
              : hasAnyActiveBeam
                ? 'inset 0 0 42px rgba(0, 190, 255, 0.08)'
                : 'inset 0 2px 18px rgba(0, 0, 0, 0.72)',
        }}
      >
        {/* Layer 1: Gridless Optical Surface & Subtle Placement Hint */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          shapeRendering="geometricPrecision"
          aria-hidden="true"
        >
          {/* Subtle ghost placement hint frame */}
          {isGhostPlaceHint && hintKey && (() => {
            const [hx, hy] = hintKey.split(',').map(Number);
            if (Number.isNaN(hx) || Number.isNaN(hy)) return null;
            return (
              <g transform={`translate(${hx + 0.5}, ${hy + 0.5})`}>
                <rect
                  x="-0.38"
                  y="-0.38"
                  width="0.76"
                  height="0.76"
                  rx="0.16"
                  fill="rgba(0, 229, 255, 0.08)"
                  stroke="#7DF6FF"
                  strokeWidth="0.022"
                  strokeDasharray="0.1 0.09"
                />
                <rect
                  x="-0.24"
                  y="-0.24"
                  width="0.48"
                  height="0.48"
                  rx="0.1"
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="0.018"
                  className="animate-emitter-beacon"
                />
              </g>
            );
          })()}
        </svg>

        {/* Layer 2: Flowing Multi-Color Plasma Canvas */}
        <LaserCanvas
          gridSize={size}
          simulation={simulation}
          simTime={simTime}
          mirrors={mirrors}
          nearMiss={nearMiss}
          victoryBurst={victoryBurst}
          liveEditTick={liveEditTick}
        />

        {/* Layer 3: Sculptural Optical Pieces */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          shapeRendering="geometricPrecision"
        >
          <defs>
            <linearGradient id="orb-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B4963" />
              <stop offset="55%" stopColor="#1E2738" />
              <stop offset="100%" stopColor="#101622" />
            </linearGradient>

            <linearGradient id="hex-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2F3A4F" />
              <stop offset="50%" stopColor="#1C2433" />
              <stop offset="100%" stopColor="#10151F" />
            </linearGradient>

            <linearGradient id="mirror-back-slate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2C3A52" />
              <stop offset="55%" stopColor="#1B2536" />
              <stop offset="100%" stopColor="#121926" />
            </linearGradient>

            <linearGradient id="mirror-clean" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#DCEBFB" />
              <stop offset="100%" stopColor="#8BAED6" />
            </linearGradient>

            <clipPath id="mirror-hypo-clip">
              <polygon points="-0.34,-0.026 0.34,-0.026 0.255,0.068 -0.255,0.068" />
            </clipPath>

            <clipPath id="filter-glass-clip">
              <rect x="-0.125" y="-0.38" width="0.25" height="0.76" rx="0.022" />
            </clipPath>

            <radialGradient id="abs-core-off" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#465878" />
              <stop offset="100%" stopColor="#141B29" />
            </radialGradient>
            <radialGradient id="abs-core-on" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor="#FFD86B" />
              <stop offset="100%" stopColor="#FF7A00" />
            </radialGradient>
            {(Object.keys(BEAM_PALETTES) as Array<keyof typeof BEAM_PALETTES>).map((col) => {
              const p = BEAM_PALETTES[col];
              return (
                <React.Fragment key={`emit-defs-${col}`}>
                  <radialGradient id={`emit-halo-${col}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={p.hex} stopOpacity="0.46" />
                    <stop offset="48%" stopColor={p.hex} stopOpacity="0.14" />
                    <stop offset="100%" stopColor={p.hex} stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id={`emit-aim-${col}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={p.brightHex} stopOpacity="0.58" />
                    <stop offset="55%" stopColor={p.hex} stopOpacity="0.14" />
                    <stop offset="100%" stopColor={p.hex} stopOpacity="0" />
                  </linearGradient>
                </React.Fragment>
              );
            })}
          </defs>

          {effectiveLevel.cells.map((cell) => {
            const cx = cell.x + 0.5;
            const cy = cell.y + 0.5;
            const k = cellKey(cell.x, cell.y);
            const isPlacedByPlayer = Boolean(placed[k]);

            /* ==================== HEXAGONAL DEFLECTOR PYLON (OBSTACLE) ==================== */
            if (cell.kind === 'obstacle') {
              return (
                <g key={k} transform={`translate(${cx}, ${cy})`}>
                  <polygon
                    points="0,-0.33 0.29,-0.165 0.29,0.165 0,0.33 -0.29,0.165 -0.29,-0.165"
                    transform="translate(0, 0.035)"
                    fill="#000000"
                    fillOpacity="0.52"
                  />
                  <polygon
                    points="0,-0.33 0.29,-0.165 0.29,0.165 0,0.33 -0.29,0.165 -0.29,-0.165"
                    fill="url(#hex-top)"
                    stroke="#485773"
                    strokeWidth="0.02"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="0,-0.2 0.175,-0.1 0.175,0.1 0,0.2 -0.175,0.1 -0.175,-0.1"
                    fill="#10151F"
                    stroke="#2B364B"
                    strokeWidth="0.015"
                    strokeLinejoin="round"
                  />
                </g>
              );
            }

            /* ==================== TAPERED CYLINDRICAL EMITTER (COLORED & ALWAYS GLOWING) ==================== */
            if (cell.kind === 'emitter') {
              const rot = EMITTER_ANGLE[cell.dir];
              const firing = Boolean(simulation && simTime > 0);
              const eColor = cell.color ?? 'white';
              const pal = BEAM_PALETTES[eColor];

              return (
                <g key={k} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
                  {/* Ambient radial glow */}
                  <circle
                    cx="-0.02"
                    cy="0"
                    r={firing ? 0.6 : 0.54}
                    fill={`url(#emit-halo-${eColor})`}
                    className="animate-energy-breath"
                  />
                  {!firing && (
                    <circle
                      cx="-0.06"
                      cy="0"
                      r="0.27"
                      fill="none"
                      stroke={pal.hex}
                      strokeWidth="0.018"
                      className="animate-emitter-beacon"
                    />
                  )}
                  {!firing && (
                    <>
                      <polygon
                        points="0.33,-0.08 0.62,-0.16 0.62,0.16 0.33,0.08"
                        fill={`url(#emit-aim-${eColor})`}
                      />
                      <polyline
                        points="0.44,-0.055 0.505,0 0.44,0.055"
                        fill="none"
                        stroke={pal.brightHex}
                        strokeWidth="0.018"
                        strokeOpacity="0.86"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  )}
                  <circle cx="-0.04" cy="0.035" r="0.27" fill="#000000" fillOpacity="0.52" />
                  <path
                    d="M -0.02 -0.22 L 0.34 -0.11 L 0.34 0.11 L -0.02 0.22 Z"
                    fill="url(#orb-metal)"
                    stroke={pal.strokeHex}
                    strokeOpacity={firing ? 1 : 0.8}
                    strokeWidth="0.021"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="-0.06"
                    cy="0"
                    r="0.26"
                    fill="url(#orb-metal)"
                    stroke={pal.hex}
                    strokeOpacity={firing ? 1 : 0.9}
                    strokeWidth={firing ? 0.026 : 0.024}
                  />
                  <circle
                    cx="-0.06"
                    cy="0"
                    r="0.145"
                    fill="#071522"
                    stroke={pal.hex}
                    strokeOpacity={firing ? 0.72 : 0.45}
                    strokeWidth="0.014"
                  />
                  <circle
                    cx="-0.06"
                    cy="0"
                    r={firing ? 0.102 : 0.088}
                    fill={pal.hex}
                    className="animate-energy-breath"
                  />
                  <circle
                    cx="-0.06"
                    cy="0"
                    r={firing ? 0.048 : 0.04}
                    fill="#FFFFFF"
                  />
                  <ellipse
                    cx="0.34"
                    cy="0"
                    rx={firing ? 0.056 : 0.042}
                    ry={firing ? 0.105 : 0.088}
                    fill={firing ? '#FFFFFF' : pal.brightHex}
                  />
                </g>
              );
            }

            /* ==================== COLOR-MATCHED CRYSTAL PRISM (TARGET) ==================== */
            if (cell.kind === 'target') {
              const hitTime = simulation?.targetHitTimes[k];
              const isLit = hitTime !== undefined && simTime >= hitTime;
              const isWrongColor = Boolean(
                simulation?.wrongColorTargets.includes(k) && !isLit && simTime > 0
              );
              const pulseActive = isLit && hitTime !== undefined && simTime <= hitTime + 0.72;
              const reqColor = cell.requiredColor ?? 'white';
              const pal = BEAM_PALETTES[reqColor];
              const hasColorReq = reqColor !== 'white';

              return (
                <g key={k} transform={`translate(${cx}, ${cy})`}>
                  {pulseActive && (
                    <polygon
                      points="0,-0.32 0.32,0 0,0.32 -0.32,0"
                      fill="none"
                      stroke={pal.brightHex}
                      strokeWidth="0.03"
                      className="animate-pulse-ring"
                    />
                  )}
                  <circle
                    cx="0"
                    cy="0"
                    r="0.34"
                    fill="none"
                    stroke={
                      isWrongColor
                        ? '#FF6B8A'
                        : isLit
                          ? pal.hex
                          : hasColorReq
                            ? pal.hex
                            : 'rgba(130, 160, 210, 0.24)'
                    }
                    strokeOpacity={isLit ? 1 : hasColorReq ? 0.65 : 1}
                    strokeWidth={isLit ? 0.024 : hasColorReq ? 0.02 : 0.014}
                    strokeDasharray={hasColorReq ? '0.24 0.1' : '0.28 0.255'}
                    className={isLit ? 'animate-slow-spin' : ''}
                  />
                  <g className={isLit ? 'animate-energy-breath' : ''}>
                    <polygon
                      points="0,-0.26 0.23,0 0,0"
                      fill={isLit ? pal.brightHex : hasColorReq ? pal.hex : '#C9DCF5'}
                      fillOpacity={isLit ? 0.95 : hasColorReq ? 0.34 : 0.28}
                    />
                    <polygon
                      points="0,-0.26 -0.23,0 0,0"
                      fill={isLit ? pal.hex : hasColorReq ? pal.hex : '#7892B8'}
                      fillOpacity={isLit ? 0.85 : hasColorReq ? 0.2 : 0.24}
                    />
                    <polygon
                      points="0,0.26 0.23,0 0,0"
                      fill={isLit ? pal.hex : hasColorReq ? pal.hex : '#647DA3'}
                      fillOpacity={isLit ? 0.88 : hasColorReq ? 0.22 : 0.2}
                    />
                    <polygon
                      points="0,0.26 -0.23,0 0,0"
                      fill={isLit ? pal.brightHex : hasColorReq ? pal.hex : '#A4C0E6'}
                      fillOpacity={isLit ? 0.92 : hasColorReq ? 0.3 : 0.25}
                    />
                    <polygon
                      points="0,-0.26 0.23,0 0,0.26 -0.23,0"
                      fill="none"
                      stroke={isLit ? '#FFFFFF' : hasColorReq ? pal.brightHex : '#C9DCF5'}
                      strokeOpacity={isLit ? 1 : 0.85}
                      strokeWidth={isLit ? 0.025 : 0.017}
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r={isLit ? 0.068 : hasColorReq ? 0.048 : 0.036}
                      fill={isLit ? '#FFFFFF' : hasColorReq ? pal.hex : '#FFFFFF'}
                      fillOpacity={isLit ? 1 : 0.82}
                    />
                  </g>
                </g>
              );
            }

            /* ==================== PLAIN EXTENDED RECTANGULAR OPTICAL GLASS FILTER ==================== */
            if (cell.kind === 'filter') {
              const activeCol = filters[k] ?? cell.initialColor;
              const pal = BEAM_PALETTES[activeCol];
              const isHinted = hintTarget?.kind === 'filter' && hintKey === k;
              const isFixed = Boolean(cell.fixed);
              const isLifted = dragFromKey === k;
              const justDroppedSvg = recentDrop?.key === k;

              return (
                <g
                  key={justDroppedSvg ? `${k}-${recentDrop!.tick}` : k}
                  transform={`translate(${cx}, ${cy})`}
                  style={{ opacity: isLifted ? 0.22 : 1, transition: 'opacity 140ms ease' }}
                >
                  <g className={justDroppedSvg ? 'animate-piece-drop' : undefined}>
                    {isHinted && (
                      <rect
                        x="-0.22"
                        y="-0.43"
                        width="0.44"
                        height="0.86"
                        rx="0.05"
                        fill="none"
                        stroke={pal.brightHex}
                        strokeWidth="0.022"
                        strokeDasharray="0.1 0.08"
                      />
                    )}
                    {isPlacedByPlayer && (
                      <rect
                        x="-0.2"
                        y="-0.42"
                        width="0.4"
                        height="0.84"
                        rx="0.045"
                        fill="none"
                        stroke="rgba(125, 246, 255, 0.38)"
                        strokeWidth="0.014"
                        strokeDasharray="0.08 0.07"
                      />
                    )}
                    {/* Subtle tinted ambient aura */}
                    <rect
                      x="-0.175"
                      y="-0.4"
                      width="0.35"
                      height="0.8"
                      rx="0.04"
                      fill={pal.hex}
                      opacity="0.11"
                    />
                    {/* Drop shadow */}
                    <rect
                      x="-0.125"
                      y="-0.355"
                      width="0.25"
                      height="0.76"
                      rx="0.022"
                      fill="#000000"
                      fillOpacity="0.45"
                    />
                    {/* Plain extended optical glass slab */}
                    <rect
                      x="-0.125"
                      y="-0.38"
                      width="0.25"
                      height="0.76"
                      rx="0.022"
                      fill={pal.hex}
                      fillOpacity="0.24"
                      stroke={pal.brightHex}
                      strokeOpacity={isFixed ? 0.9 : 0.95}
                      strokeWidth={isFixed ? 0.022 : 0.02}
                    />
                    {/* Diagonal plain glass sheen reflections clipped to glass */}
                    <g clipPath="url(#filter-glass-clip)">
                      <line
                        x1="-0.14"
                        y1="-0.22"
                        x2="0.14"
                        y2="-0.02"
                        stroke="#FFFFFF"
                        strokeOpacity="0.42"
                        strokeWidth="0.022"
                        strokeLinecap="round"
                      />
                      <line
                        x1="-0.13"
                        y1="0.08"
                        x2="0.13"
                        y2="0.26"
                        stroke="#FFFFFF"
                        strokeOpacity="0.24"
                        strokeWidth="0.016"
                        strokeLinecap="round"
                      />
                    </g>
                    {/* Minimal rectangular end brackets if fixed, or 3 tiny rectangular bars at base */}
                    {isFixed ? (
                      <>
                        <rect
                          x="-0.145"
                          y="-0.39"
                          width="0.29"
                          height="0.045"
                          rx="0.012"
                          fill="#232D40"
                          stroke={pal.brightHex}
                          strokeWidth="0.012"
                        />
                        <rect
                          x="-0.145"
                          y="0.345"
                          width="0.29"
                          height="0.045"
                          rx="0.012"
                          fill="#232D40"
                          stroke={pal.brightHex}
                          strokeWidth="0.012"
                        />
                      </>
                    ) : (
                      <g transform="translate(0, 0.425)">
                        {(['red', 'blue', 'yellow'] as const).map((barCol, bi) => {
                          const active = barCol === activeCol;
                          return (
                            <rect
                              key={barCol}
                              x={(bi - 1) * 0.08 - (active ? 0.028 : 0.018)}
                              y={active ? -0.018 : -0.012}
                              width={active ? 0.056 : 0.036}
                              height={active ? 0.036 : 0.024}
                              rx="0.008"
                              fill={BEAM_PALETTES[barCol].hex}
                              opacity={active ? 1 : 0.42}
                            />
                          );
                        })}
                      </g>
                    )}
                  </g>
                </g>
              );
            }

            /* ==================== PAIRED WORMHOLE PORTAL ==================== */
            if (cell.kind === 'portal') {
              const pPal = getPortalPalette(cell.pairId);
              const triggerTime = simulation?.portalTriggerTimes[k];
              const isTriggered = triggerTime !== undefined && simTime >= triggerTime;
              const isLifted = dragFromKey === k;
              const justDroppedSvg = recentDrop?.key === k;

              return (
                <g
                  key={justDroppedSvg ? `${k}-${recentDrop!.tick}` : k}
                  transform={`translate(${cx}, ${cy})`}
                  style={{ opacity: isLifted ? 0.22 : 1, transition: 'opacity 140ms ease' }}
                >
                  <g className={justDroppedSvg ? 'animate-piece-drop' : undefined}>
                  <circle
                    cx="0"
                    cy="0"
                    r="0.39"
                    fill={pPal.main}
                    opacity={isTriggered ? 0.28 : 0.14}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="0.31"
                    fill="none"
                    stroke={pPal.main}
                    strokeWidth="0.026"
                    strokeDasharray="0.16 0.12"
                    className="animate-slow-spin"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="0.22"
                    fill="#090D16"
                    stroke={pPal.soft}
                    strokeWidth="0.02"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={isTriggered ? 0.12 : 0.09}
                    fill={pPal.main}
                    opacity={isTriggered ? 0.92 : 0.65}
                  />
                  <text
                    x="0"
                    y="0.036"
                    textAnchor="middle"
                    fontSize="0.13"
                    fontWeight="700"
                    fill="#FFFFFF"
                    opacity="0.95"
                  >
                    {cell.pairId}
                  </text>
                  </g>
                </g>
              );
            }

            /* ==================== ORBITAL ABSORBER / OVERCHARGED ABSORBER ==================== */
            if (cell.kind === 'absorber') {
              const requiredHits = cell.requiredHits ?? 1;
              const hitCount = simTime > 0 ? simulation?.absorberHitCounts[k] ?? 0 : 0;
              const hitTime = simulation?.absorberHitTimes[k];
              const fireTime = simulation?.absorberFireTimes[k];
              let charge = 0;
              if (hitTime !== undefined && simTime >= hitTime) {
                charge =
                  requiredHits > 1
                    ? Math.min(1, hitCount / requiredHits)
                    : clamp01((simTime - hitTime) / ABSORBER_CHARGE_DURATION);
              }
              const isCharged = fireTime !== undefined && simTime >= fireTime;
              const justFired = isCharged && fireTime !== undefined && simTime <= fireTime + 0.65;
              const ringR = 0.265;
              const circ = 2 * Math.PI * ringR;
              const dashOffset = circ * (1 - charge);

              const isUnchargedFocus =
                (nearMiss?.kind === 'uncharged-absorber' || nearMiss?.kind === 'overcharge-partial') &&
                nearMiss.focusPoint?.x === cell.x &&
                nearMiss.focusPoint?.y === cell.y;
              const isLifted = dragFromKey === k;
              const justDroppedSvg = recentDrop?.key === k;

              return (
                <g
                  key={justDroppedSvg ? `${k}-${recentDrop!.tick}` : k}
                  transform={`translate(${cx}, ${cy})`}
                  style={{ opacity: isLifted ? 0.22 : 1, transition: 'opacity 140ms ease' }}
                >
                  <g className={justDroppedSvg ? 'animate-piece-drop' : undefined}>
                  {isPlacedByPlayer && (
                    <circle
                      cx="0"
                      cy="0"
                      r="0.39"
                      fill="none"
                      stroke="rgba(125, 246, 255, 0.36)"
                      strokeWidth="0.014"
                      strokeDasharray="0.08 0.08"
                    />
                  )}
                  {isUnchargedFocus && !isCharged && (
                    <circle
                      cx="0"
                      cy="0"
                      r="0.41"
                      fill="none"
                      stroke="#FFAE2B"
                      strokeWidth="0.022"
                      strokeDasharray="0.14 0.12"
                      className="animate-emitter-beacon"
                    />
                  )}
                  {justFired && (
                    <circle
                      cx="0"
                      cy="0"
                      r="0.32"
                      fill="none"
                      stroke="#FFCE54"
                      strokeWidth="0.036"
                      className="animate-pulse-ring"
                    />
                  )}
                  <circle cx="0" cy="0.035" r="0.295" fill="#000000" fillOpacity="0.52" />
                  <circle
                    cx="0"
                    cy="0"
                    r="0.29"
                    fill={isCharged ? '#291E0D' : '#121824'}
                    stroke={isCharged ? '#FFAE2B' : requiredHits > 1 ? '#58719C' : '#35435C'}
                    strokeWidth="0.022"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={ringR}
                    fill="none"
                    stroke="rgba(120, 145, 190, 0.16)"
                    strokeWidth="0.036"
                  />
                  {charge > 0 && (
                    <circle
                      cx="0"
                      cy="0"
                      r={ringR}
                      fill="none"
                      stroke={isCharged ? '#FFD86B' : '#FFAE2B'}
                      strokeWidth="0.042"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90)"
                    />
                  )}
                  <circle
                    cx="0"
                    cy="0"
                    r={isCharged ? 0.16 : 0.125}
                    fill={isCharged ? 'url(#abs-core-on)' : 'url(#abs-core-off)'}
                    stroke={isCharged ? '#FFFFFF' : charge > 0 ? '#FFAE2B' : '#4E6282'}
                    strokeWidth="0.016"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={isCharged ? 0.068 : 0.04}
                    fill={isCharged ? '#FFFFFF' : charge > 0 ? '#FFD166' : '#7388AB'}
                  />
                  {/* Overcharged socket pips showing how many separate beams are required */}
                  {requiredHits > 1 &&
                    Array.from({ length: requiredHits }, (_, pi) => {
                      const angle = -Math.PI / 2 + (pi * 2 * Math.PI) / requiredHits;
                      const px = Math.cos(angle) * 0.21;
                      const py = Math.sin(angle) * 0.21;
                      const filled = pi < hitCount;
                      return (
                        <circle
                          key={pi}
                          cx={px}
                          cy={py}
                          r="0.036"
                          fill={filled ? '#FFD86B' : '#0B1018'}
                          stroke={filled ? '#FFFFFF' : '#FFAE2B'}
                          strokeWidth="0.013"
                        />
                      );
                    })}
                  {cell.emitDirs.map((dir) => (
                    <g key={dir} transform={`rotate(${EMITTER_ANGLE[dir]})`}>
                      <polygon
                        points="0.33,-0.075 0.435,0 0.33,0.075"
                        fill={isCharged ? '#FFFFFF' : '#FFAE2B'}
                        fillOpacity={isCharged ? 1 : 0.88}
                        stroke={isCharged ? '#FFAE2B' : 'none'}
                        strokeWidth="0.014"
                        strokeLinejoin="round"
                      />
                    </g>
                  ))}
                  </g>
                </g>
              );
            }

            /* ==================== COLOR COMBINER PRISM (RYB MIXER) ==================== */
            if (cell.kind === 'combiner') {
              const inCols = simTime > 0 ? simulation?.combinerInputColors[k] ?? [] : [];
              const outCol = simulation?.combinerOutputColor[k];
              const fireTime = simulation?.combinerFireTimes[k];
              const isCharged = fireTime !== undefined && simTime >= fireTime && Boolean(outCol);
              const outPal = outCol ? BEAM_PALETTES[outCol] : null;
              const isFocus =
                nearMiss?.kind === 'combiner-partial' &&
                nearMiss.focusPoint?.x === cell.x &&
                nearMiss.focusPoint?.y === cell.y;
              const isLifted = dragFromKey === k;
              const justDroppedSvg = recentDrop?.key === k;

              return (
                <g
                  key={justDroppedSvg ? `${k}-${recentDrop!.tick}` : k}
                  transform={`translate(${cx}, ${cy})`}
                  style={{ opacity: isLifted ? 0.22 : 1, transition: 'opacity 140ms ease' }}
                >
                  <g className={justDroppedSvg ? 'animate-piece-drop' : undefined}>
                  {isPlacedByPlayer && (
                    <circle
                      cx="0"
                      cy="0"
                      r="0.39"
                      fill="none"
                      stroke="rgba(125, 246, 255, 0.36)"
                      strokeWidth="0.014"
                      strokeDasharray="0.08 0.08"
                    />
                  )}
                  {isFocus && !isCharged && (
                    <circle
                      cx="0"
                      cy="0"
                      r="0.41"
                      fill="none"
                      stroke="#C084FC"
                      strokeWidth="0.022"
                      strokeDasharray="0.12 0.1"
                      className="animate-emitter-beacon"
                    />
                  )}
                  {/* Chamfered octagonal prism body */}
                  <polygon
                    points="-0.12,-0.28 0.12,-0.28 0.28,-0.12 0.28,0.12 0.12,0.28 -0.12,0.28 -0.28,0.12 -0.28,-0.12"
                    fill={isCharged && outPal ? outPal.hex : '#131A26'}
                    fillOpacity={isCharged ? 0.28 : 1}
                    stroke={isCharged && outPal ? outPal.brightHex : '#7C8FB3'}
                    strokeWidth="0.024"
                    strokeLinejoin="round"
                  />
                  {/* Central mixed output orb */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isCharged ? 0.125 : 0.088}
                    fill={isCharged && outPal ? outPal.hex : '#1E293B'}
                    stroke={isCharged ? '#FFFFFF' : '#64748B'}
                    strokeWidth="0.018"
                  />
                  {isCharged && <circle cx="0" cy="0" r="0.048" fill="#FFFFFF" />}
                  {/* Two blending input dots */}
                  {[0, 1].map((di) => {
                    const col = inCols[di];
                    const dotFill = col ? BEAM_PALETTES[col].hex : '#0B0F18';
                    return (
                      <circle
                        key={di}
                        cx={di === 0 ? -0.165 : 0.165}
                        cy="-0.165"
                        r="0.04"
                        fill={dotFill}
                        stroke={col ? '#FFFFFF' : '#64748B'}
                        strokeWidth="0.012"
                      />
                    );
                  })}
                  {cell.emitDirs.map((dir) => (
                    <g key={dir} transform={`rotate(${EMITTER_ANGLE[dir]})`}>
                      <polygon
                        points="0.32,-0.07 0.42,0 0.32,0.07"
                        fill={isCharged && outPal ? outPal.brightHex : '#C4B5FD'}
                        stroke={isCharged ? '#FFFFFF' : 'none'}
                        strokeWidth="0.012"
                        strokeLinejoin="round"
                      />
                    </g>
                  ))}
                  </g>
                </g>
              );
            }

            /* ==================== ONE-SIDED TRIANGULAR OPTICAL MIRROR ==================== */
            if (cell.kind === 'mirror') {
              const orientation = mirrors[k] ?? cell.initial;
              const angle = getCumulativeMirrorAngle(k, orientation);
              const isFixed = Boolean(cell.fixed);
              const glow = mirrorGlowMap[k];
              const isHinted = hintTarget?.kind === 'mirror' && hintKey === k;
              const isLifted = dragFromKey === k;
              const justDroppedSvg = recentDrop?.key === k;

              return (
                <g
                  key={justDroppedSvg ? `${k}-${recentDrop!.tick}` : k}
                  transform={`translate(${cx}, ${cy})`}
                  style={{ opacity: isLifted ? 0.22 : 1, transition: 'opacity 140ms ease' }}
                >
                  <g className={justDroppedSvg ? 'animate-piece-drop' : undefined}>
                    {isHinted && (
                      <>
                        <rect
                          x="-0.4"
                          y="-0.4"
                          width="0.8"
                          height="0.8"
                          rx="0.14"
                          fill="rgba(0, 229, 255, 0.08)"
                          stroke="#7DF6FF"
                          strokeWidth="0.022"
                          strokeDasharray="0.12 0.1"
                        />
                        <rect
                          x="-0.36"
                          y="-0.36"
                          width="0.72"
                          height="0.72"
                          rx="0.12"
                          fill="none"
                          stroke="#00E5FF"
                          strokeWidth="0.018"
                          className="animate-emitter-beacon"
                        />
                      </>
                    )}
                    {isPlacedByPlayer && (
                      <rect
                        x="-0.38"
                        y="-0.38"
                        width="0.76"
                        height="0.76"
                        rx="0.14"
                        fill="none"
                        stroke="rgba(125, 246, 255, 0.42)"
                        strokeWidth="0.015"
                        strokeDasharray="0.08 0.075"
                      />
                    )}

                    {glow?.outDirs.map(({ dir, colorHex }) => (
                      <g key={`${dir}-${colorHex}`} transform={`rotate(${EMITTER_ANGLE[dir]})`}>
                        <polyline
                          points="0.27,-0.07 0.36,0 0.27,0.07"
                          fill="none"
                          stroke={colorHex}
                          strokeWidth="0.024"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </g>
                    ))}

                    <g
                      style={{
                        transform: `rotate(${angle}deg)`,
                        transformOrigin: '0px 0px',
                        transformBox: 'view-box',
                        transition: isFixed
                          ? undefined
                          : 'transform 210ms cubic-bezier(0.22, 1.28, 0.36, 1)',
                      }}
                    >
                      {/* Drop shadow beneath prism block */}
                      <polygon
                        points="-0.34,0.025 0.34,0.025 0,0.37"
                        fill="#000000"
                        fillOpacity="0.54"
                      />

                      {/* Machined dark anodized triangle back housing (non-reflective back legs) */}
                      <polygon
                        points="-0.34,-0.012 0.34,-0.012 0,0.335"
                        fill="url(#mirror-back-slate)"
                        stroke={isFixed ? '#4E6282' : '#586F94'}
                        strokeWidth="0.022"
                        strokeLinejoin="round"
                      />

                      {/* Recessed matte pocket + grip ribs inside dark triangle back */}
                      <polygon
                        points="-0.21,0.068 0.21,0.068 0,0.278"
                        fill="#0E1420"
                        stroke="#384A66"
                        strokeWidth="0.013"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="-0.12"
                        y1="0.125"
                        x2="0.12"
                        y2="0.125"
                        stroke="#3D5170"
                        strokeWidth="0.012"
                        strokeLinecap="round"
                      />
                      <line
                        x1="-0.06"
                        y1="0.185"
                        x2="0.06"
                        y2="0.185"
                        stroke="#3D5170"
                        strokeWidth="0.012"
                        strokeLinecap="round"
                      />

                      {/* Beveled silvered mirror plate strictly along the hypotenuse */}
                      <polygon
                        points="-0.34,-0.026 0.34,-0.026 0.255,0.068 -0.255,0.068"
                        fill={glow ? glow.colorHex : 'url(#mirror-clean)'}
                        stroke={glow ? '#FFFFFF' : '#E8F3FF'}
                        strokeWidth={glow ? 0.016 : 0.011}
                        strokeLinejoin="round"
                      />

                      {/* Diagonal silver-glass sheen streaks on hypotenuse face */}
                      <g clipPath="url(#mirror-hypo-clip)">
                        <line
                          x1="-0.2"
                          y1="-0.04"
                          x2="-0.11"
                          y2="0.08"
                          stroke="#FFFFFF"
                          strokeOpacity="0.65"
                          strokeWidth="0.022"
                          strokeLinecap="round"
                        />
                        <line
                          x1="0.08"
                          y1="-0.04"
                          x2="0.17"
                          y2="0.08"
                          stroke="#FFFFFF"
                          strokeOpacity="0.55"
                          strokeWidth="0.018"
                          strokeLinecap="round"
                        />
                      </g>

                      {/* Crisp gleaming front reflective rim */}
                      <line
                        x1="-0.31"
                        y1="-0.024"
                        x2="0.31"
                        y2="-0.024"
                        stroke={glow ? '#FFFFFF' : '#FFFFFF'}
                        strokeOpacity={glow ? 1 : 0.94}
                        strokeWidth="0.02"
                        strokeLinecap="round"
                      />

                      {/* Anchor rivets on fixed triangle mirrors */}
                      {isFixed && (
                        <>
                          <circle cx="-0.21" cy="0.045" r="0.028" fill="#232D40" stroke="#859BBF" strokeWidth="0.011" />
                          <circle cx="0.21" cy="0.045" r="0.028" fill="#232D40" stroke="#859BBF" strokeWidth="0.011" />
                        </>
                      )}
                    </g>
                  </g>
                </g>
              );
            }

            return null;
          })}
        </svg>

        {/* Layer 4: Placement Drop Ripple (just-placed item spring shockwave) */}
        {recentDrop && (() => {
          const [rx, ry] = recentDrop.key.split(',').map(Number);
          if (Number.isNaN(rx) || Number.isNaN(ry)) return null;
          return (
            <div
              key={`ripple-${recentDrop.key}-${recentDrop.tick}`}
              className="pointer-events-none absolute flex items-center justify-center z-10"
              style={{
                left: `${(rx / size) * 100}%`,
                top: `${(ry / size) * 100}%`,
                width: `${100 / size}%`,
                height: `${100 / size}%`,
              }}
            >
              <span
                className="w-[74%] h-[74%] rounded-2xl border-2 animate-drop-ripple"
                style={{
                  borderColor: recentDrop.color,
                  boxShadow: `0 0 18px ${recentDrop.color}`,
                }}
              />
            </div>
          );
        })()}

        {/* Layer 4b: Empty cell placement drop/click targets + luminous magnetic snap ghost */}
        {interactive &&
          Array.from({ length: size }, (_, y) =>
            Array.from({ length: size }, (_, x) => {
              const placeable = isPlaceableCell(level, placed, x, y);
              const isDragHover =
                isDragging &&
                !activeDrag?.overTray &&
                activeDrag?.hoverCell?.x === x &&
                activeDrag?.hoverCell?.y === y;
              const isTapHover =
                !isDragging &&
                Boolean(selectedTrayItemId) &&
                tapHoverCell?.x === x &&
                tapHoverCell?.y === y;

              if (!placeable) {
                if (!isDragHover || (activeDrag?.fromCell?.x === x && activeDrag?.fromCell?.y === y)) {
                  return null;
                }
                return (
                  <div
                    key={`blocked-${x}-${y}`}
                    className="pointer-events-none absolute flex items-center justify-center z-20"
                    style={{
                      left: `${(x / size) * 100}%`,
                      top: `${(y / size) * 100}%`,
                      width: `${100 / size}%`,
                      height: `${100 / size}%`,
                    }}
                  >
                    <span className="w-[78%] h-[78%] rounded-xl border border-[#FF5C77]/50 bg-[#FF3B5C]/[0.08] transition-all duration-150" />
                  </div>
                );
              }

              const isHovered = isDragHover || isTapHover;
              const previewItem =
                isDragHover && activeDrag
                  ? activeDrag.item
                  : isTapHover && selectedTrayItemId
                    ? trayById[selectedTrayItemId]
                    : null;

              return (
                <button
                  key={`slot-${x}-${y}`}
                  type="button"
                  data-sound="custom"
                  data-testid={`slot-${x}-${y}`}
                  data-snap-hover={isHovered ? 'true' : 'false'}
                  aria-label={`Empty cell column ${x + 1}, row ${y + 1}`}
                  onPointerEnter={() => {
                    if (selectedTrayItemId && !isDragging) {
                      setTapHoverCell({ x, y });
                    }
                  }}
                  onPointerLeave={() => {
                    setTapHoverCell((prev) => (prev?.x === x && prev?.y === y ? null : prev));
                  }}
                  onClick={() => {
                    if (selectedTrayItemId) {
                      onPlaceItem?.(selectedTrayItemId, x, y);
                      setTapHoverCell(null);
                    }
                  }}
                  style={{
                    left: `${(x / size) * 100}%`,
                    top: `${(y / size) * 100}%`,
                    width: `${100 / size}%`,
                    height: `${100 / size}%`,
                  }}
                  className={`absolute flex items-center justify-center transition-colors ${
                    selectedTrayItemId && !isDragging
                      ? 'cursor-copy'
                      : 'pointer-events-none'
                  }`}
                >
                  {(showEmptySlots || isHovered) && (
                    <span
                      className={`relative flex items-center justify-center w-[76%] h-[76%] rounded-xl border transition-all duration-150 ${
                        isHovered
                          ? 'scale-100 animate-snap-pulse'
                          : 'border-dashed border-[#7DF6FF]/22 bg-[#00E5FF]/[0.025] scale-95'
                      }`}
                      style={
                        isHovered
                          ? {
                              borderColor: `${dragAccent}E6`,
                              backgroundColor: `${dragAccent}1C`,
                              boxShadow: `0 0 20px ${dragAccent}45, inset 0 0 14px ${dragAccent}22`,
                            }
                          : undefined
                      }
                    >
                      {isHovered && previewItem && (
                        <span className="pointer-events-none flex items-center justify-center w-full h-full opacity-90 animate-ghost-enter">
                          <TrayIcon item={previewItem} className="w-[78%] h-[78%] drop-shadow-[0_0_10px_rgba(255,255,255,0.28)]" />
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })
          )}

        {/* Layer 5: Interactive Tap / Hold-Drag / Return Targets over Mirrors, Filters, and Placed Items */}
        {interactive &&
          effectiveLevel.cells.map((cell) => {
            const k = cellKey(cell.x, cell.y);
            const placedEntry = placed[k];
            const isPlacedByPlayer = Boolean(placedEntry);
            const placedItemDef = placedEntry ? trayById[placedEntry.itemId] : undefined;
            const canRotateMirror = cell.kind === 'mirror' && !cell.fixed;
            const canCycleFilter = cell.kind === 'filter' && !cell.fixed;
            const isBeingDragged = dragFromKey === k;
            const justDropped = recentDrop?.key === k;

            if (!canRotateMirror && !canCycleFilter && !isPlacedByPlayer) return null;

            const style = {
              left: `${(cell.x / size) * 100}%`,
              top: `${(cell.y / size) * 100}%`,
              width: `${100 / size}%`,
              height: `${100 / size}%`,
            };

            const handleContext = (e: React.MouseEvent) => {
              if (!isPlacedByPlayer) return;
              e.preventDefault();
              onReturnPlacedItem?.(cell.x, cell.y);
            };

            const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
              if (!isPlacedByPlayer || !placedItemDef || e.button !== 0) return;
              onPlacedPointerDown?.(cell.x, cell.y, placedItemDef, e);
            };

            const dragVisualClass = isBeingDragged
              ? 'opacity-25 scale-90'
              : justDropped
                ? 'animate-piece-drop'
                : '';

            if (canRotateMirror) {
              const orientation = mirrors[k] ?? cell.initial;
              return (
                <button
                  key={`hit-${k}${justDropped ? `-${recentDrop!.tick}` : ''}`}
                  type="button"
                  data-sound="custom"
                  onPointerDown={handlePointerDown}
                  onContextMenu={handleContext}
                  aria-label={`Mirror at column ${cell.x + 1}, row ${cell.y + 1}, facing ${orientation}.${
                    isPlacedByPlayer ? ' Drag to move or right-click to return.' : ''
                  }`}
                  data-testid={`mirror-${cell.x}-${cell.y}`}
                  data-orientation={orientation}
                  data-placed={isPlacedByPlayer ? 'true' : 'false'}
                  onClick={(e) => {
                    if (shouldSuppressClickRef?.current) {
                      shouldSuppressClickRef.current = false;
                      return;
                    }
                    if (isPlacedByPlayer && e.shiftKey) {
                      onReturnPlacedItem?.(cell.x, cell.y);
                    } else {
                      onToggleMirror?.(cell.x, cell.y);
                    }
                  }}
                  style={style}
                  className={`group absolute rounded-full bg-transparent hover:bg-[#00E5FF]/[0.05] active:bg-[#00E5FF]/[0.12] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00E5FF]/80 focus-visible:-outline-offset-2 ${
                    isPlacedByPlayer ? 'touch-none' : ''
                  } ${dragVisualClass}`}
                >
                  <span className="pointer-events-none absolute inset-2 rounded-full border border-transparent group-hover:border-[#00E5FF]/32 transition-colors" />
                  {isBeingDragged && (
                    <span className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-[#7DF6FF]/65 bg-[#05080E]/55" />
                  )}
                </button>
              );
            }

            if (canCycleFilter) {
              const activeCol = filters[k] ?? cell.initialColor;
              return (
                <button
                  key={`hit-${k}${justDropped ? `-${recentDrop!.tick}` : ''}`}
                  type="button"
                  data-sound="custom"
                  onPointerDown={handlePointerDown}
                  onContextMenu={handleContext}
                  aria-label={`${BEAM_PALETTES[activeCol].name} color filter at column ${cell.x + 1}, row ${cell.y + 1}. Tap to cycle color.${
                    isPlacedByPlayer ? ' Drag to move or right-click to return.' : ''
                  }`}
                  data-testid={`filter-${cell.x}-${cell.y}`}
                  data-color={activeCol}
                  data-placed={isPlacedByPlayer ? 'true' : 'false'}
                  onClick={(e) => {
                    if (shouldSuppressClickRef?.current) {
                      shouldSuppressClickRef.current = false;
                      return;
                    }
                    if (isPlacedByPlayer && e.shiftKey) {
                      onReturnPlacedItem?.(cell.x, cell.y);
                    } else {
                      onCycleFilter?.(cell.x, cell.y);
                    }
                  }}
                  style={style}
                  className={`group absolute rounded-full bg-transparent hover:bg-white/[0.05] active:bg-white/[0.1] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white/75 focus-visible:-outline-offset-2 ${
                    isPlacedByPlayer ? 'touch-none' : ''
                  } ${dragVisualClass}`}
                >
                  <span className="pointer-events-none absolute inset-2 rounded-full border border-transparent group-hover:border-white/28 transition-colors" />
                  {isBeingDragged && (
                    <span className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-white/55 bg-[#05080E]/55" />
                  )}
                </button>
              );
            }

            // Placed absorber / combiner / portal (draggable & right-click returnable)
            return (
              <button
                key={`hit-${k}${justDropped ? `-${recentDrop!.tick}` : ''}`}
                type="button"
                data-sound="custom"
                onPointerDown={handlePointerDown}
                onContextMenu={handleContext}
                onClick={(e) => {
                  if (shouldSuppressClickRef?.current) {
                    shouldSuppressClickRef.current = false;
                    return;
                  }
                  if (e.shiftKey) {
                    onReturnPlacedItem?.(cell.x, cell.y);
                  }
                }}
                aria-label={`Placed ${cell.kind} at column ${cell.x + 1}, row ${cell.y + 1}. Drag to move or right-click to return.`}
                data-testid={`placed-${cell.x}-${cell.y}`}
                style={style}
                className={`group absolute rounded-full bg-transparent hover:bg-[#00E5FF]/[0.05] transition-all cursor-grab active:cursor-grabbing touch-none ${dragVisualClass}`}
              >
                {isBeingDragged && (
                  <span className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-[#7DF6FF]/65 bg-[#05080E]/55" />
                )}
              </button>
            );
          })}
      </div>
    </div>
  );
}
