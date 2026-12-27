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
import { LaserCanvas } from './LaserCanvas';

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

  const rotatableMirrors = useMemo(
    () =>
      level.cells.filter(
        (c): c is MirrorCell => c.kind === 'mirror' && !c.fixed
      ),
    [level.cells]
  );

  // Track which mirrors are currently reflecting a beam and which energy color
  const mirrorGlowMap = useMemo(() => {
    const map: Record<string, { cyan: boolean; amber: boolean }> = {};
    if (!simulation || simTime <= 0) return map;
    for (const seg of simulation.segments) {
      if (seg.exitsGrid || simTime < seg.endTime) continue;
      const k = cellKey(Math.round(seg.toX), Math.round(seg.toY));
      if (!mirrors[k]) continue;
      if (!map[k]) map[k] = { cyan: false, amber: false };
      if (seg.sourceKind === 'absorber') map[k].amber = true;
      else map[k].cyan = true;
    }
    return map;
  }, [mirrors, simulation, simTime]);

  const hasAnyActiveBeam = Boolean(simulation && simTime > 0);
  const hasChargedAbsorber = useMemo(() => {
    if (!simulation) return false;
    return Object.values(simulation.absorberFireTimes).some((t) => simTime >= t);
  }, [simulation, simTime]);

  return (
    <div
      className="relative w-full aspect-square select-none rounded-[26px] p-2.5 board-chassis"
      data-testid="laser-board"
      data-grid-size={size}
      data-solved={simulation?.solved ? 'true' : 'false'}
    >
      {/* Clean Minimalist Recessed Optical Bed */}
      <div
        className="relative w-full h-full rounded-[18px] overflow-hidden border transition-colors duration-300"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, #121926 0%, #0B0F18 68%, #080B12 100%)',
          borderColor: hasChargedAbsorber
            ? 'rgba(255, 174, 43, 0.26)'
            : hasAnyActiveBeam
              ? 'rgba(0, 229, 255, 0.22)'
              : 'rgba(130, 160, 210, 0.11)',
          boxShadow: hasAnyActiveBeam
            ? 'inset 0 0 42px rgba(0, 190, 255, 0.08)'
            : 'inset 0 2px 18px rgba(0, 0, 0, 0.72)',
        }}
      >
        {/* Layer 1: Airy, Uncluttered Optical Table Grid */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          shapeRendering="geometricPrecision"
          aria-hidden="true"
        >
          {/* Delicate hairline lattice */}
          <g stroke="rgba(130, 160, 210, 0.075)" strokeWidth="0.012">
            {Array.from({ length: size - 1 }, (_, i) => (
              <React.Fragment key={`line-${i}`}>
                <line x1={i + 1} y1={0.18} x2={i + 1} y2={size - 0.18} />
                <line x1={0.18} y1={i + 1} x2={size - 0.18} y2={i + 1} />
              </React.Fragment>
            ))}
          </g>

          {/* Subtle center dots where pieces float */}
          <g fill="rgba(155, 185, 230, 0.16)">
            {Array.from({ length: size }, (_, y) =>
              Array.from({ length: size }, (_, x) => (
                <circle key={`dot-${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r="0.019" />
              ))
            )}
          </g>
        </svg>

        {/* Layer 2: Flowing Electric Plasma Beams & Live Mirror Reflections */}
        <LaserCanvas
          gridSize={size}
          simulation={simulation}
          simTime={simTime}
          mirrors={mirrors}
        />

        {/* Layer 3: Sculptural, Minimal, Non-Square Optical Pieces */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          shapeRendering="geometricPrecision"
        >
          <defs>
            {/* Smooth obsidian-titanium surface for minimal hardware */}
            <linearGradient id="orb-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B4963" />
              <stop offset="55%" stopColor="#1E2738" />
              <stop offset="100%" stopColor="#101622" />
            </linearGradient>

            {/* Hexagonal deflector monolith gradient */}
            <linearGradient id="hex-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2F3A4F" />
              <stop offset="50%" stopColor="#1C2433" />
              <stop offset="100%" stopColor="#10151F" />
            </linearGradient>

            {/* Reflective optical glass mirror bar */}
            <linearGradient id="mirror-clean" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#CFE4FA" />
              <stop offset="100%" stopColor="#8AAAD1" />
            </linearGradient>

            {/* Charged mirror tints */}
            <linearGradient id="mirror-reflect-cyan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#8CF6FF" />
              <stop offset="100%" stopColor="#00C4E8" />
            </linearGradient>
            <linearGradient id="mirror-reflect-amber" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#FFE18C" />
              <stop offset="100%" stopColor="#FF9E1B" />
            </linearGradient>

            {/* Absorber fusion orb core */}
            <radialGradient id="abs-core-off" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#465878" />
              <stop offset="100%" stopColor="#141B29" />
            </radialGradient>
            <radialGradient id="abs-core-on" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor="#FFD86B" />
              <stop offset="100%" stopColor="#FF7A00" />
            </radialGradient>

            {/* Crystal prism target facets */}
            <linearGradient id="prism-off-light" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E1EEFF" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#5D7499" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="prism-off-dark" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8DA8CC" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#1E2B42" stopOpacity="0.62" />
            </linearGradient>
            <linearGradient id="prism-on-light" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="52%" stopColor="#72F5FF" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <linearGradient id="prism-on-dark" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E3FCFF" />
              <stop offset="52%" stopColor="#00E5FF" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>

            {/* Emitter plasma core */}
            <radialGradient id="emit-orb" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#00E5FF" />
              <stop offset="100%" stopColor="#0055AA" />
            </radialGradient>
          </defs>

          {level.cells.map((cell) => {
            const cx = cell.x + 0.5;
            const cy = cell.y + 0.5;
            const k = cellKey(cell.x, cell.y);

            /* ==================== HEXAGONAL DEFLECTOR PYLON (OBSTACLE) ==================== */
            if (cell.kind === 'obstacle') {
              return (
                <g key={k} transform={`translate(${cx}, ${cy})`}>
                  {/* Soft ambient drop shadow */}
                  <polygon
                    points="0,-0.33 0.29,-0.165 0.29,0.165 0,0.33 -0.29,0.165 -0.29,-0.165"
                    transform="translate(0, 0.035)"
                    fill="#000000"
                    fillOpacity="0.52"
                  />
                  {/* Sleek solid hexagonal monolith */}
                  <polygon
                    points="0,-0.33 0.29,-0.165 0.29,0.165 0,0.33 -0.29,0.165 -0.29,-0.165"
                    fill="url(#hex-top)"
                    stroke="#485773"
                    strokeWidth="0.02"
                    strokeLinejoin="round"
                  />
                  {/* Minimal inner facet crown */}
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

            /* ==================== TAPERED CYLINDRICAL EMITTER ==================== */
            if (cell.kind === 'emitter') {
              const rot = EMITTER_ANGLE[cell.dir];
              const firing = Boolean(simulation && simTime > 0);
              return (
                <g key={k} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
                  {/* Soft ground shadow */}
                  <circle cx="-0.04" cy="0.035" r="0.27" fill="#000000" fillOpacity="0.52" />
                  {/* Tapered emission barrel cone */}
                  <path
                    d="M -0.02 -0.22 L 0.34 -0.11 L 0.34 0.11 L -0.02 0.22 Z"
                    fill="url(#orb-metal)"
                    stroke={firing ? '#4BEBFF' : '#4C5E7D'}
                    strokeWidth="0.02"
                    strokeLinejoin="round"
                  />
                  {/* Sleek circular generator hub */}
                  <circle
                    cx="-0.06"
                    cy="0"
                    r="0.26"
                    fill="url(#orb-metal)"
                    stroke={firing ? '#00E5FF' : '#586B8C'}
                    strokeWidth={firing ? 0.025 : 0.02}
                  />
                  {/* Inner plasma chamber iris */}
                  <circle cx="-0.06" cy="0" r="0.14" fill="#0B111C" stroke="#2D3D59" strokeWidth="0.014" />
                  <circle
                    cx="-0.06"
                    cy="0"
                    r={firing ? 0.095 : 0.072}
                    fill="url(#emit-orb)"
                    opacity={firing ? 1 : 0.78}
                  />
                  {/* Glowing emitter lens tip */}
                  <ellipse
                    cx="0.34"
                    cy="0"
                    rx={firing ? 0.055 : 0.032}
                    ry={firing ? 0.105 : 0.075}
                    fill={firing ? '#FFFFFF' : '#00E5FF'}
                    opacity={firing ? 1 : 0.85}
                  />
                </g>
              );
            }

            /* ==================== FLOATING CRYSTAL PRISM (TARGET) ==================== */
            if (cell.kind === 'target') {
              const hitTime = simulation?.targetHitTimes[k];
              const isLit = hitTime !== undefined && simTime >= hitTime;
              const pulseActive = isLit && hitTime !== undefined && simTime <= hitTime + 0.72;

              return (
                <g key={k} transform={`translate(${cx}, ${cy})`}>
                  {pulseActive && (
                    <polygon
                      points="0,-0.32 0.32,0 0,0.32 -0.32,0"
                      fill="none"
                      stroke="#7BF3FF"
                      strokeWidth="0.03"
                      className="animate-pulse-ring"
                    />
                  )}
                  {/* Delicate hairline circular halo arc */}
                  <circle
                    cx="0"
                    cy="0"
                    r="0.34"
                    fill="none"
                    stroke={isLit ? '#6DF0FF' : 'rgba(130, 160, 210, 0.24)'}
                    strokeWidth={isLit ? 0.022 : 0.014}
                    strokeDasharray="0.28 0.255"
                    className={isLit ? 'animate-slow-spin' : ''}
                  />
                  {/* Floating faceted crystal diamond */}
                  <g className={isLit ? 'animate-energy-breath' : ''}>
                    <polygon points="0,-0.26 0.23,0 0,0" fill={isLit ? 'url(#prism-on-light)' : 'url(#prism-off-light)'} />
                    <polygon points="0,-0.26 -0.23,0 0,0" fill={isLit ? 'url(#prism-on-dark)' : 'url(#prism-off-dark)'} />
                    <polygon points="0,0.26 0.23,0 0,0" fill={isLit ? 'url(#prism-on-dark)' : 'url(#prism-off-dark)'} />
                    <polygon points="0,0.26 -0.23,0 0,0" fill={isLit ? 'url(#prism-on-light)' : 'url(#prism-off-light)'} />
                    <polygon
                      points="0,-0.26 0.23,0 0,0.26 -0.23,0"
                      fill="none"
                      stroke={isLit ? '#FFFFFF' : '#C9DCF5'}
                      strokeOpacity={isLit ? 1 : 0.8}
                      strokeWidth={isLit ? 0.024 : 0.016}
                      strokeLinejoin="round"
                    />
                    {/* Pure inner heart */}
                    <circle
                      cx="0"
                      cy="0"
                      r={isLit ? 0.068 : 0.036}
                      fill="#FFFFFF"
                      fillOpacity={isLit ? 1 : 0.65}
                    />
                  </g>
                </g>
              );
            }

            /* ==================== CIRCULAR ORBITAL FUSION ABSORBER ==================== */
            if (cell.kind === 'absorber') {
              const hitTime = simulation?.absorberHitTimes[k];
              const fireTime = simulation?.absorberFireTimes[k];
              let charge = 0;
              if (hitTime !== undefined && simTime >= hitTime) {
                charge = clamp01((simTime - hitTime) / ABSORBER_CHARGE_DURATION);
              }
              const isCharged = fireTime !== undefined && simTime >= fireTime;
              const justFired = isCharged && fireTime !== undefined && simTime <= fireTime + 0.65;
              const ringR = 0.265;
              const circ = 2 * Math.PI * ringR;
              const dashOffset = circ * (1 - charge);

              return (
                <g key={k} transform={`translate(${cx}, ${cy})`}>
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
                  {/* Shadow */}
                  <circle cx="0" cy="0.035" r="0.295" fill="#000000" fillOpacity="0.52" />
                  {/* Sleek dark circular containment ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r="0.29"
                    fill={isCharged ? '#291E0D' : '#121824'}
                    stroke={isCharged ? '#FFAE2B' : '#35435C'}
                    strokeWidth="0.022"
                  />
                  {/* Smooth continuous circular charge gauge */}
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
                  {/* Central floating fusion orb */}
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
                  {/* Minimal floating directional emitter chevrons orbiting outside the ring */}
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
              );
            }

            /* ==================== MINIMAL REFLECTIVE OPTICAL MIRROR ==================== */
            if (cell.kind === 'mirror') {
              const orientation = mirrors[k] ?? cell.initial;
              const angle = orientation === '/' ? -45 : 45;
              const isFixed = Boolean(cell.fixed);
              const glow = mirrorGlowMap[k];
              const mirrorFill = glow?.amber
                ? 'url(#mirror-reflect-amber)'
                : glow?.cyan
                  ? 'url(#mirror-reflect-cyan)'
                  : 'url(#mirror-clean)';
              const mirrorStroke = glow?.amber
                ? '#FFF2C2'
                : glow?.cyan
                  ? '#D8FBFF'
                  : '#FFFFFF';
              const indicatorStroke = glow?.amber
                ? '#FFD86B'
                : glow?.cyan
                  ? '#6DF0FF'
                  : 'rgba(170, 200, 240, 0.55)';

              return (
                <g key={k} transform={`translate(${cx}, ${cy})`}>
                  {isFixed ? (
                    /* Fixed mirror: slender blade anchored by two minimal end pins (no square plate!) */
                    <g transform={`rotate(${angle})`}>
                      {/* Subtle perpendicular reflection direction indicators */}
                      <polyline
                        points="-0.048,-0.125 0,-0.17 0.048,-0.125"
                        fill="none"
                        stroke={indicatorStroke}
                        strokeWidth="0.017"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <polyline
                        points="-0.048,0.125 0,0.17 0.048,0.125"
                        fill="none"
                        stroke={indicatorStroke}
                        strokeWidth="0.017"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Subtle grounding shadow */}
                      <line x1="-0.31" y1="0.03" x2="0.31" y2="0.03" stroke="#000000" strokeOpacity="0.5" strokeWidth="0.09" strokeLinecap="round" />
                      {/* Slender brushed backing */}
                      <rect
                        x="-0.33"
                        y="-0.044"
                        width="0.66"
                        height="0.088"
                        rx="0.044"
                        fill="#171E2B"
                        stroke={glow ? mirrorStroke : '#4F6282'}
                        strokeWidth="0.014"
                      />
                      {/* Reflective crystal glass edge */}
                      <rect
                        x="-0.3"
                        y="-0.025"
                        width="0.6"
                        height="0.05"
                        rx="0.025"
                        fill={mirrorFill}
                      />
                      {/* Twin minimalist anchor end-pins marking fixed mount */}
                      <circle cx="-0.33" cy="0" r="0.052" fill="#232D40" stroke="#7A8FB3" strokeWidth="0.016" />
                      <circle cx="-0.33" cy="0" r="0.018" fill="#B5C7E3" />
                      <circle cx="0.33" cy="0" r="0.052" fill="#232D40" stroke="#7A8FB3" strokeWidth="0.016" />
                      <circle cx="0.33" cy="0" r="0.018" fill="#B5C7E3" />
                    </g>
                  ) : (
                    /* Rotatable mirror: razor-clean floating glass blade over delicate hairline ring */
                    <>
                      <circle
                        cx="0"
                        cy="0"
                        r="0.32"
                        fill="none"
                        stroke={
                          glow?.amber
                            ? 'rgba(255, 190, 60, 0.42)'
                            : glow?.cyan
                              ? 'rgba(0, 229, 255, 0.42)'
                              : 'rgba(135, 165, 215, 0.2)'
                        }
                        strokeWidth="0.014"
                      />
                      <g
                        style={{
                          transform: `rotate(${angle}deg)`,
                          transformOrigin: '0px 0px',
                          transformBox: 'view-box',
                          transition: 'transform 190ms cubic-bezier(0.22, 1.28, 0.36, 1)',
                        }}
                      >
                        {/* Minimal dual-face reflection direction indicators */}
                        <polyline
                          points="-0.05,-0.135 0,-0.185 0.05,-0.135"
                          fill="none"
                          stroke={indicatorStroke}
                          strokeWidth="0.018"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points="-0.05,0.135 0,0.185 0.05,0.135"
                          fill="none"
                          stroke={indicatorStroke}
                          strokeWidth="0.018"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Ground shadow */}
                        <rect
                          x="-0.33"
                          y="-0.02"
                          width="0.66"
                          height="0.09"
                          rx="0.045"
                          fill="#000000"
                          fillOpacity="0.45"
                        />
                        {/* Ultra-clean beveled mirror blade */}
                        <rect
                          x="-0.33"
                          y="-0.048"
                          width="0.66"
                          height="0.096"
                          rx="0.048"
                          fill={mirrorFill}
                          stroke={glow ? '#FFFFFF' : 'rgba(255, 255, 255, 0.6)'}
                          strokeWidth={glow ? 0.018 : 0.012}
                        />
                        {/* Pure mirror specular reflection line */}
                        <line
                          x1="-0.27"
                          y1="-0.01"
                          x2="0.27"
                          y2="-0.01"
                          stroke="#FFFFFF"
                          strokeWidth="0.022"
                          strokeLinecap="round"
                        />
                        {/* Subtle recessed center pivot dot */}
                        <circle
                          cx="0"
                          cy="0"
                          r="0.022"
                          fill={glow?.amber ? '#FF9E1B' : glow?.cyan ? '#00C8EB' : '#4E6B94'}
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

        {/* Layer 4: Accessible Interactive Tap Targets over Rotatable Mirrors */}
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
                className="group absolute rounded-full bg-transparent hover:bg-[#00E5FF]/[0.05] active:bg-[#00E5FF]/[0.12] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00E5FF]/80 focus-visible:-outline-offset-2"
              >
                <span className="pointer-events-none absolute inset-2 rounded-full border border-transparent group-hover:border-[#00E5FF]/32 transition-colors" />
              </button>
            );
          })}
      </div>
    </div>
  );
}
