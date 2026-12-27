import React from 'react';
import { RotateCcw } from 'lucide-react';
import { BEAM_PALETTES, getPortalPalette } from '../game/colors';
import { Dir, TrayItemDef } from '../game/types';

interface OpticalTrayProps {
  items: TrayItemDef[];
  placedItemIds: Set<string>;
  selectedItemId: string | null;
  hintItemId?: string | null;
  trayRef?: React.RefObject<HTMLDivElement | null>;
  draggingItemId?: string | null;
  draggingFromBoard?: boolean;
  isReturnTarget?: boolean;
  shouldSuppressClickRef?: React.MutableRefObject<boolean>;
  onSelectItem: (itemId: string | null) => void;
  onReturnItemById?: (itemId: string) => void;
  onReturnAll?: () => void;
  onItemPointerDown?: (item: TrayItemDef, e: React.PointerEvent<HTMLButtonElement>) => void;
}

const EMITTER_ANGLE: Record<Dir, number> = {
  E: 0,
  S: 90,
  W: 180,
  N: 270,
};

export function getDragAccentColor(item: TrayItemDef): string {
  if (item.kind === 'mirror') return '#00E5FF';
  if (item.kind === 'filter') return BEAM_PALETTES[item.initialColor].hex;
  if (item.kind === 'absorber') return '#FFAE2B';
  if (item.kind === 'combiner') return '#C084FC';
  return getPortalPalette(item.pairId).main;
}

const TRAY_MIRROR_ANGLE: Record<'NW' | 'NE' | 'SE' | 'SW', number> = {
  NW: -45,
  NE: 45,
  SE: 135,
  SW: 225,
};

export function TrayIcon({
  item,
  className = 'w-8 h-8',
}: {
  item: TrayItemDef;
  className?: string;
}) {
  if (item.kind === 'mirror') {
    const angle = TRAY_MIRROR_ANGLE[item.initial];
    return (
      <svg viewBox="-0.5 -0.5 1 1" className={className} aria-hidden="true">
        <g transform={`rotate(${angle})`}>
          {/* Machined slate triangle back housing */}
          <polygon
            points="-0.36,-0.015 0.36,-0.015 0,0.345"
            fill="#1D2738"
            stroke="#586F94"
            strokeWidth="0.03"
            strokeLinejoin="round"
          />
          <polygon
            points="-0.2,0.065 0.2,0.065 0,0.265"
            fill="#0F1521"
            stroke="#364761"
            strokeWidth="0.016"
            strokeLinejoin="round"
          />
          {/* Beveled silver-glass reflective hypotenuse */}
          <polygon
            points="-0.36,-0.032 0.36,-0.032 0.27,0.065 -0.27,0.065"
            fill="#D8EAFC"
            stroke="#FFFFFF"
            strokeWidth="0.022"
            strokeLinejoin="round"
          />
          <line
            x1="-0.29"
            y1="-0.008"
            x2="0.29"
            y2="-0.008"
            stroke="#FFFFFF"
            strokeWidth="0.026"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  if (item.kind === 'filter') {
    const pal = BEAM_PALETTES[item.initialColor];
    return (
      <svg viewBox="-0.5 -0.5 1 1" className={className} aria-hidden="true">
        <rect
          x="-0.145"
          y="-0.39"
          width="0.29"
          height="0.78"
          rx="0.028"
          fill={pal.hex}
          fillOpacity="0.24"
          stroke={pal.brightHex}
          strokeWidth="0.034"
        />
        <line
          x1="-0.085"
          y1="-0.24"
          x2="0.085"
          y2="-0.04"
          stroke="#FFFFFF"
          strokeOpacity="0.48"
          strokeWidth="0.026"
          strokeLinecap="round"
        />
        <line
          x1="-0.065"
          y1="0.08"
          x2="0.075"
          y2="0.24"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="0.02"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (item.kind === 'absorber') {
    const req = item.requiredHits ?? 1;
    return (
      <svg viewBox="-0.5 -0.5 1 1" className={className} aria-hidden="true">
        <circle cx="0" cy="0" r="0.27" fill="#141B29" stroke={req > 1 ? '#6A85B5' : '#4E6282'} strokeWidth="0.042" />
        <circle cx="0" cy="0" r="0.105" fill="#FFAE2B" />
        {req > 1 &&
          Array.from({ length: req }, (_, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / req;
            return (
              <circle
                key={i}
                cx={Math.cos(a) * 0.205}
                cy={Math.sin(a) * 0.205}
                r="0.045"
                fill="#0B1018"
                stroke="#FFD86B"
                strokeWidth="0.02"
              />
            );
          })}
        {item.emitDirs.map((dir) => (
          <g key={dir} transform={`rotate(${EMITTER_ANGLE[dir]})`}>
            <polygon points="0.3,-0.085 0.43,0 0.3,0.085" fill="#FFAE2B" />
          </g>
        ))}
      </svg>
    );
  }

  if (item.kind === 'combiner') {
    return (
      <svg viewBox="-0.5 -0.5 1 1" className={className} aria-hidden="true">
        <polygon
          points="-0.12,-0.28 0.12,-0.28 0.28,-0.12 0.28,0.12 0.12,0.28 -0.12,0.28 -0.28,0.12 -0.28,-0.12"
          fill="#151C2A"
          stroke="#A78BFA"
          strokeWidth="0.042"
          strokeLinejoin="round"
        />
        <circle cx="-0.115" cy="-0.105" r="0.056" fill="#FF3B5C" />
        <circle cx="0.115" cy="-0.105" r="0.056" fill="#3B82FF" />
        <circle cx="0" cy="0.105" r="0.07" fill="#C05BFF" stroke="#FFFFFF" strokeWidth="0.02" />
        {item.emitDirs.map((dir) => (
          <g key={dir} transform={`rotate(${EMITTER_ANGLE[dir]})`}>
            <polygon points="0.3,-0.075 0.42,0 0.3,0.075" fill="#D8B4FE" />
          </g>
        ))}
      </svg>
    );
  }

  const pPal = getPortalPalette(item.pairId);
  return (
    <svg viewBox="-0.5 -0.5 1 1" className={className} aria-hidden="true">
      <circle cx="0" cy="0" r="0.29" fill="none" stroke={pPal.main} strokeWidth="0.05" strokeDasharray="0.16 0.1" />
      <circle cx="0" cy="0" r="0.15" fill={pPal.main} fillOpacity="0.68" />
    </svg>
  );
}

export function getItemLabel(item: TrayItemDef): string {
  if (item.kind === 'mirror') return 'Mirror';
  if (item.kind === 'filter') return 'Filter';
  if (item.kind === 'absorber') return (item.requiredHits ?? 1) > 1 ? `Core ×${item.requiredHits}` : 'Absorber';
  if (item.kind === 'combiner') return 'Combiner';
  return `Portal ${item.pairId}`;
}

export function OpticalTray({
  items,
  placedItemIds,
  selectedItemId,
  hintItemId = null,
  trayRef,
  draggingItemId = null,
  draggingFromBoard = false,
  isReturnTarget = false,
  shouldSuppressClickRef,
  onSelectItem,
  onReturnItemById,
  onReturnAll,
  onItemPointerDown,
}: OpticalTrayProps) {
  if (items.length === 0) return null;

  const hasPlaced = placedItemIds.size > 0;

  return (
    <div
      ref={trayRef}
      data-testid="optical-tray"
      className={`relative w-fit max-w-full flex items-center justify-center gap-2 p-2 rounded-[20px] border transition-all duration-200 animate-rise-fade ${
        isReturnTarget
          ? 'border-[#7DF6FF]/80 bg-[#0E1E30]/95 shadow-[0_12px_34px_rgba(0,0,0,0.5),0_0_28px_rgba(0,229,255,0.28),inset_0_0_18px_rgba(0,229,255,0.12)] scale-[1.03]'
          : draggingFromBoard
            ? 'border-[#7DF6FF]/38 bg-[#0C1422]/90 shadow-[0_10px_28px_rgba(0,0,0,0.44)]'
            : 'border-white/[0.08] bg-[#0B1019]/84 shadow-[0_10px_28px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.055)]'
      }`}
    >
      {/* Clean minimalist slot row */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
        {items.map((item) => {
          const isPlaced = placedItemIds.has(item.id);
          const isSelected = selectedItemId === item.id;
          const isHinted = hintItemId === item.id && !isPlaced;
          const isDraggingThis = draggingItemId === item.id;
          const isReturnSlot = isReturnTarget && isDraggingThis && isPlaced;
          const accent = getDragAccentColor(item);

          return (
            <button
              key={item.id}
              type="button"
              data-sound="custom"
              data-testid={`tray-${item.id}`}
              data-placed={isPlaced ? 'true' : 'false'}
              data-selected={isSelected ? 'true' : 'false'}
              onPointerDown={(e) => {
                if (!isPlaced && e.button === 0) {
                  onItemPointerDown?.(item, e);
                }
              }}
              onClick={() => {
                if (shouldSuppressClickRef?.current) {
                  shouldSuppressClickRef.current = false;
                  return;
                }
                if (isPlaced) {
                  onReturnItemById?.(item.id);
                } else {
                  onSelectItem(isSelected ? null : item.id);
                }
              }}
              style={
                isSelected && !isPlaced
                  ? {
                      borderColor: `${accent}B8`,
                      backgroundColor: `${accent}18`,
                      boxShadow: `0 0 18px ${accent}28`,
                    }
                  : undefined
              }
              className={`group relative flex flex-col items-center justify-center w-[66px] sm:w-[76px] h-[56px] sm:h-[62px] px-1.5 sm:px-2 rounded-[14px] border transition-all duration-200 shrink-0 select-none ${
                isPlaced
                  ? isReturnSlot
                    ? 'border-[#7DF6FF]/85 bg-[#00E5FF]/[0.16] text-white shadow-[0_0_16px_rgba(0,229,255,0.28)] scale-[1.03]'
                    : 'border-dashed border-white/[0.1] bg-white/[0.015] text-[#64748B] hover:border-white/[0.22] hover:bg-white/[0.045] hover:text-[#CBD5E1] cursor-pointer'
                  : isDraggingThis
                    ? 'touch-none border-dashed border-[#7DF6FF]/45 bg-[#00E5FF]/[0.03] opacity-35 scale-95 cursor-grabbing'
                    : isSelected
                      ? 'touch-none text-white cursor-grab active:cursor-grabbing'
                      : isHinted
                        ? 'touch-none border-[#00E5FF]/65 bg-[#00E5FF]/[0.08] text-white animate-pulse cursor-grab active:cursor-grabbing'
                        : 'touch-none border-white/[0.09] bg-[#121A29]/92 text-[#D2DDF0] hover:border-white/[0.24] hover:bg-[#192336] hover:-translate-y-0.5 active:scale-[0.94] cursor-grab active:cursor-grabbing'
              }`}
              title={
                isPlaced
                  ? `Tap to recall ${getItemLabel(item)}`
                  : `Drag or tap ${getItemLabel(item)}`
              }
            >
              <span
                className={`transition-all duration-200 ${
                  isPlaced
                    ? isReturnSlot
                      ? 'opacity-0 scale-75'
                      : 'opacity-28 scale-90 group-hover:opacity-65 group-hover:scale-95'
                    : isDraggingThis
                      ? 'opacity-45 scale-90'
                      : 'group-hover:scale-105'
                }`}
              >
                <TrayIcon item={item} className="w-7 h-7" />
              </span>
              <span
                className={`mt-1 text-[10px] font-medium tracking-tight leading-none whitespace-nowrap transition-opacity ${
                  isPlaced ? (isReturnSlot ? 'opacity-0' : 'opacity-65') : ''
                }`}
              >
                {getItemLabel(item)}
              </span>

              {/* Tiny unobtrusive active dot only when selected */}
              {isSelected && !isPlaced && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: accent, boxShadow: `0 0 6px ${accent}` }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Subtle return-all button shown only once at least one piece is placed */}
      {hasPlaced && onReturnAll && (
        <button
          type="button"
          onClick={onReturnAll}
          aria-label="Return all placed items to tray"
          title="Return all items"
          className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.08] bg-white/[0.03] text-[#8FA2BF] hover:text-white hover:border-white/[0.2] hover:bg-white/[0.08] active:scale-90 transition-all cursor-pointer ${
            isReturnTarget ? 'opacity-20 pointer-events-none' : ''
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
