import React, { useMemo } from 'react';
import { ABSORBER_CHARGE_DURATION } from '../game/engine';
import {
  cellKey,
  Dir,
  LevelDef,
  MirrorCell,
  MirrorMap,
  SimulationResult,
} from '../game/types';

interface BoardViewProps {
  level: LevelDef;
  mirrors: MirrorMap;
  simulation: SimulationResult | null;
  simTime: number;
  interactive?: boolean;
  onToggleMirror?: (x: number, y: number) => void;
}

const EMITTER_ANGLE: Record<Dir, number> = {
  E: 0,
  S: 90,
  W: 180,
  N: 270,
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function BoardView({
  level,
  mirrors,
  simulation,
  simTime,
  interactive = true,
  onToggleMirror,
}: BoardViewProps) {
  const size = level.size;
  const viewBoxSize = size; // 1 unit = 1 grid cell

  const rotatableMirrors = useMemo(
    () =>
      level.cells.filter(
        (c): c is MirrorCell => c.kind === 'mirror' && !c.fixed
      ),
    [level.cells]
  );

  // Compute rendered beam segments up to current simTime
  const renderedBeams = useMemo(() => {
    if (!simulation || simTime <= 0) return [];
    const list: Array<{
      id: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      isAmber: boolean;
      traveling: boolean;
      headX: number;
      headY: number;
    }> = [];

    for (const seg of simulation.segments) {
      if (simTime < seg.startTime) continue;
      const duration = Math.max(0.0001, seg.endTime - seg.startTime);
      const t = clamp01((simTime - seg.startTime) / duration);
      const x1 = seg.fromX + 0.5;
      const y1 = seg.fromY + 0.5;
      const targetX2 = seg.toX + 0.5;
      const targetY2 = seg.toY + 0.5;
      const x2 = x1 + (targetX2 - x1) * t;
      const y2 = y1 + (targetY2 - y1) * t;

      list.push({
        id: seg.id,
        x1,
        y1,
        x2,
        y2,
        isAmber: seg.sourceKind === 'absorber',
        traveling: t < 1,
        headX: x2,
        headY: y2,
      });
    }
    return list;
  }, [simulation, simTime]);

  // Recent reflection/block flare events
  const activeSparks = useMemo(() => {
    if (!simulation) return [];
    return simulation.events.filter(
      (ev) =>
        (ev.kind === 'reflect' || ev.kind === 'block') &&
        simTime >= ev.time &&
        simTime <= ev.time + 0.35
    );
  }, [simulation, simTime]);

  return (
    <div
      className="relative w-full aspect-square select-none rounded-2xl bg-[#191B1F] border border-[#282C34] overflow-hidden"
      data-testid="laser-board"
      data-grid-size={size}
      data-solved={simulation?.solved ? 'true' : 'false'}
    >
      {/* Crisp Vector SVG Board Layer */}
      <svg
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        className="w-full h-full block"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <filter id="beam-glow-red" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.065" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="beam-glow-amber" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.065" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle Architectural Grid Lines */}
        <g stroke="#242830" strokeWidth="0.018">
          {Array.from({ length: size - 1 }, (_, i) => (
            <React.Fragment key={`grid-${i}`}>
              <line x1={i + 1} y1={0} x2={i + 1} y2={size} />
              <line x1={0} y1={i + 1} x2={size} y2={i + 1} />
            </React.Fragment>
          ))}
        </g>

        {/* Faint intersection crosshairs for tactile precision */}
        <g fill="#2F343E">
          {Array.from({ length: size }, (_, y) =>
            Array.from({ length: size }, (_, x) => (
              <circle key={`dot-${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r="0.016" />
            ))
          )}
        </g>

        {/* Laser Beams — Drawn beneath mirrors/emitters centers for crisp entry/exit */}
        <g>
          {/* Outer diffused glow */}
          {renderedBeams.map((b) => (
            <line
              key={`${b.id}-glow`}
              x1={b.x1}
              y1={b.y1}
              x2={b.x2}
              y2={b.y2}
              stroke={b.isAmber ? '#FFB020' : '#FF3B4E'}
              strokeOpacity="0.34"
              strokeWidth="0.16"
              strokeLinecap="round"
            />
          ))}
          {/* Main saturated beam */}
          {renderedBeams.map((b) => (
            <line
              key={`${b.id}-core`}
              x1={b.x1}
              y1={b.y1}
              x2={b.x2}
              y2={b.y2}
              stroke={b.isAmber ? '#FFC14A' : '#FF4759'}
              strokeWidth="0.068"
              strokeLinecap="round"
              filter={b.isAmber ? 'url(#beam-glow-amber)' : 'url(#beam-glow-red)'}
            />
          ))}
          {/* Hot white inner filament */}
          {renderedBeams.map((b) => (
            <line
              key={`${b.id}-hot`}
              x1={b.x1}
              y1={b.y1}
              x2={b.x2}
              y2={b.y2}
              stroke="#FFFFFF"
              strokeOpacity="0.92"
              strokeWidth="0.022"
              strokeLinecap="round"
            />
          ))}
          {/* Moving tip flare while animating */}
          {renderedBeams
            .filter((b) => b.traveling)
            .map((b) => (
              <g key={`${b.id}-head`}>
                <circle
                  cx={b.headX}
                  cy={b.headY}
                  r="0.095"
                  fill={b.isAmber ? '#FFB020' : '#FF3B4E'}
                  fillOpacity="0.55"
                />
                <circle cx={b.headX} cy={b.headY} r="0.042" fill="#FFFFFF" />
              </g>
            ))}
        </g>

        {/* Impact / Reflection sparks */}
        {activeSparks.map((ev, idx) => {
          const age = clamp01((simTime - ev.time) / 0.35);
          const color = ev.sourceKind === 'absorber' ? '#FFB020' : '#FF3B4E';
          return (
            <circle
              key={`spark-${idx}-${ev.time}`}
              cx={ev.x + 0.5}
              cy={ev.y + 0.5}
              r={0.05 + age * 0.16}
              fill="none"
              stroke={color}
              strokeWidth={0.024 * (1 - age)}
              strokeOpacity={1 - age}
            />
          );
        })}

        {/* Board Pieces */}
        {level.cells.map((cell) => {
          const cx = cell.x + 0.5;
          const cy = cell.y + 0.5;
          const k = cellKey(cell.x, cell.y);

          if (cell.kind === 'obstacle') {
            return (
              <g key={k} transform={`translate(${cx}, ${cy})`}>
                <rect
                  x="-0.34"
                  y="-0.34"
                  width="0.68"
                  height="0.68"
                  rx="0.065"
                  fill="#292D35"
                  stroke="#3E4450"
                  strokeWidth="0.025"
                />
                <line x1="-0.2" y1="-0.2" x2="0.2" y2="0.2" stroke="#393F4A" strokeWidth="0.022" strokeLinecap="round" />
                <line x1="0.2" y1="-0.2" x2="-0.2" y2="0.2" stroke="#393F4A" strokeWidth="0.022" strokeLinecap="round" />
              </g>
            );
          }

          if (cell.kind === 'emitter') {
            const rot = EMITTER_ANGLE[cell.dir];
            const firing = Boolean(simulation && simTime > 0);
            return (
              <g key={k} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
                <rect
                  x="-0.34"
                  y="-0.28"
                  width="0.68"
                  height="0.56"
                  rx="0.09"
                  fill="#252931"
                  stroke={firing ? '#FF4759' : '#565E6E'}
                  strokeWidth="0.028"
                />
                {/* Rear precision grip lines */}
                <line x1="-0.22" y1="-0.14" x2="-0.22" y2="0.14" stroke="#3D434E" strokeWidth="0.025" strokeLinecap="round" />
                <line x1="-0.14" y1="-0.14" x2="-0.14" y2="0.14" stroke="#3D434E" strokeWidth="0.025" strokeLinecap="round" />
                {/* Emitter nozzle aperture */}
                <rect x="0.22" y="-0.12" width="0.14" height="0.24" rx="0.03" fill="#16181C" />
                <circle
                  cx="0.33"
                  cy="0"
                  r={firing ? 0.08 : 0.055}
                  fill={firing ? '#FFFFFF' : '#FF3B4E'}
                  stroke="#FF3B4E"
                  strokeWidth={firing ? 0.045 : 0}
                />
                {/* Directional chevron indicator */}
                <polyline
                  points="0.02,-0.09 0.12,0 0.02,0.09"
                  fill="none"
                  stroke="#F4F5F7"
                  strokeOpacity={firing ? 1 : 0.72}
                  strokeWidth="0.026"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          }

          if (cell.kind === 'target') {
            const hitTime = simulation?.targetHitTimes[k];
            const isLit = hitTime !== undefined && simTime >= hitTime;
            const pulseActive = isLit && hitTime !== undefined && simTime <= hitTime + 0.65;
            return (
              <g key={k} transform={`translate(${cx}, ${cy})`}>
                {pulseActive && (
                  <circle
                    cx="0"
                    cy="0"
                    r="0.25"
                    fill="none"
                    stroke="#FF4759"
                    strokeWidth="0.03"
                    className="animate-pulse-ring"
                  />
                )}
                {/* Soft active fill */}
                <circle
                  cx="0"
                  cy="0"
                  r="0.25"
                  fill={isLit ? '#FF3B4E' : '#141517'}
                  fillOpacity={isLit ? 0.24 : 0.6}
                  stroke={isLit ? '#FFFFFF' : '#F4F5F7'}
                  strokeWidth={isLit ? 0.038 : 0.03}
                />
                {/* Four precision reticle ticks */}
                <g stroke={isLit ? '#FFFFFF' : '#6F7785'} strokeWidth="0.022" strokeLinecap="round">
                  <line x1="0" y1="-0.33" x2="0" y2="-0.27" />
                  <line x1="0" y1="0.27" x2="0" y2="0.33" />
                  <line x1="-0.33" y1="0" x2="-0.27" y2="0" />
                  <line x1="0.27" y1="0" x2="0.33" y2="0" />
                </g>
                {/* Inner state diamond / dot */}
                {isLit ? (
                  <rect
                    x="-0.085"
                    y="-0.085"
                    width="0.17"
                    height="0.17"
                    rx="0.025"
                    transform="rotate(45)"
                    fill="#FFFFFF"
                  />
                ) : (
                  <circle cx="0" cy="0" r="0.055" fill="#F4F5F7" fillOpacity="0.85" />
                )}
              </g>
            );
          }

          if (cell.kind === 'absorber') {
            const hitTime = simulation?.absorberHitTimes[k];
            const fireTime = simulation?.absorberFireTimes[k];
            let charge = 0;
            if (hitTime !== undefined && simTime >= hitTime) {
              charge = clamp01((simTime - hitTime) / ABSORBER_CHARGE_DURATION);
            }
            const isCharged = fireTime !== undefined && simTime >= fireTime;
            const ringRadius = 0.21;
            const circumference = 2 * Math.PI * ringRadius;
            const dashOffset = circumference * (1 - charge);
            const justFired = isCharged && fireTime !== undefined && simTime <= fireTime + 0.55;

            return (
              <g key={k} transform={`translate(${cx}, ${cy})`}>
                {justFired && (
                  <circle
                    cx="0"
                    cy="0"
                    r="0.28"
                    fill="none"
                    stroke="#FFB020"
                    strokeWidth="0.036"
                    className="animate-pulse-ring"
                  />
                )}
                {/* Capacitor housing */}
                <rect
                  x="-0.35"
                  y="-0.35"
                  width="0.7"
                  height="0.7"
                  rx="0.1"
                  fill={isCharged ? '#2B261C' : '#20232A'}
                  stroke={isCharged ? '#FFB020' : charge > 0 ? '#D99326' : '#4D5564'}
                  strokeWidth={isCharged ? 0.034 : 0.026}
                />
                {/* Output nozzle arrows for every emitDir */}
                {cell.emitDirs.map((dir) => (
                  <g key={dir} transform={`rotate(${EMITTER_ANGLE[dir]})`}>
                    <polyline
                      points="0.25,-0.085 0.34,0 0.25,0.085"
                      fill="none"
                      stroke={isCharged ? '#FFE2A3' : '#FFB020'}
                      strokeOpacity={isCharged ? 1 : 0.78}
                      strokeWidth="0.028"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}
                {/* Charge gauge track */}
                <circle
                  cx="0"
                  cy="0"
                  r={ringRadius}
                  fill="none"
                  stroke="#323742"
                  strokeWidth="0.045"
                />
                {/* Active charge arc */}
                {charge > 0 && (
                  <circle
                    cx="0"
                    cy="0"
                    r={ringRadius}
                    fill="none"
                    stroke={isCharged ? '#FFC857' : '#FF7B3B'}
                    strokeWidth="0.045"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90)"
                  />
                )}
                {/* Inner energy core diamond */}
                <rect
                  x="-0.085"
                  y="-0.085"
                  width="0.17"
                  height="0.17"
                  rx="0.025"
                  transform="rotate(45)"
                  fill={isCharged ? '#FFFFFF' : charge > 0 ? '#FFB020' : '#464D5B'}
                />
              </g>
            );
          }

          if (cell.kind === 'mirror') {
            const orientation = mirrors[k] ?? cell.initial;
            const angle = orientation === '/' ? -45 : 45;
            const isFixed = Boolean(cell.fixed);

            return (
              <g key={k} transform={`translate(${cx}, ${cy})`}>
                {isFixed ? (
                  <>
                    {/* Mounted fixed mirror bracket with corner pins */}
                    <rect
                      x="-0.32"
                      y="-0.32"
                      width="0.64"
                      height="0.64"
                      rx="0.075"
                      fill="#20232A"
                      stroke="#39404D"
                      strokeWidth="0.022"
                    />
                    <circle cx="-0.22" cy="-0.22" r="0.026" fill="#68707E" />
                    <circle cx="0.22" cy="-0.22" r="0.026" fill="#68707E" />
                    <circle cx="-0.22" cy="0.22" r="0.026" fill="#68707E" />
                    <circle cx="0.22" cy="0.22" r="0.026" fill="#68707E" />
                    <g transform={`rotate(${angle})`}>
                      <rect
                        x="-0.29"
                        y="-0.042"
                        width="0.58"
                        height="0.084"
                        rx="0.042"
                        fill="#C9CFD8"
                      />
                      <rect
                        x="-0.27"
                        y="-0.015"
                        width="0.54"
                        height="0.03"
                        rx="0.015"
                        fill="#FFFFFF"
                        fillOpacity="0.65"
                      />
                    </g>
                  </>
                ) : (
                  <>
                    {/* Interactive rotatable mirror base dial */}
                    <circle
                      cx="0"
                      cy="0"
                      r="0.33"
                      fill="#1D2026"
                      stroke="#353B46"
                      strokeWidth="0.02"
                      strokeDasharray="0.045 0.045"
                    />
                    <circle cx="0" cy="0" r="0.09" fill="#2A2F38" />
                    <g
                      style={{
                        transform: `rotate(${angle}deg)`,
                        transformOrigin: '0px 0px',
                        transformBox: 'view-box',
                        transition: 'transform 170ms cubic-bezier(0.2, 0.9, 0.25, 1)',
                      }}
                    >
                      <rect
                        x="-0.31"
                        y="-0.046"
                        width="0.62"
                        height="0.092"
                        rx="0.046"
                        fill="#F4F5F7"
                      />
                      <rect
                        x="-0.27"
                        y="-0.014"
                        width="0.54"
                        height="0.028"
                        rx="0.014"
                        fill="#FFFFFF"
                      />
                    </g>
                  </>
                )}
              </g>
            );
          }

          return null;
        })}
      </svg>

      {/* Accessible Interactive Hit Targets over Rotatable Mirrors */}
      {interactive &&
        rotatableMirrors.map((m) => {
          const k = cellKey(m.x, m.y);
          const orientation = mirrors[k] ?? m.initial;
          const label = `Mirror at column ${m.x + 1}, row ${m.y + 1}, angled ${
            orientation === '/' ? 'slash' : 'backslash'
          }. Tap to rotate.`;
          return (
            <button
              key={`hit-${k}`}
              type="button"
              aria-label={label}
              data-testid={`mirror-${m.x}-${m.y}`}
              data-orientation={orientation}
              onClick={() => onToggleMirror?.(m.x, m.y)}
              style={{
                left: `${(m.x / size) * 100}%`,
                top: `${(m.y / size) * 100}%`,
                width: `${100 / size}%`,
                height: `${100 / size}%`,
              }}
              className="absolute rounded-lg bg-transparent hover:bg-white/[0.04] active:bg-white/[0.09] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:-outline-offset-2"
            />
          );
        })}
    </div>
  );
}
