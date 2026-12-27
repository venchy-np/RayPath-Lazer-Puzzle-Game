import { useEffect, useRef } from 'react';
import { BEAM_PALETTES } from '../game/colors';
import { ABSORBER_CHARGE_DURATION, COMBINER_CHARGE_DURATION, reflectDir } from '../game/engine';
import { BeamColor, cellKey, Dir, MirrorMap, NearMissInfo, SimulationResult } from '../game/types';

interface LaserCanvasProps {
  gridSize: number;
  simulation: SimulationResult | null;
  simTime: number;
  mirrors: MirrorMap;
  nearMiss?: NearMissInfo | null;
  victoryBurst?: boolean;
  /** Increment when live-rerouting beam on move so a brief burst flare fires cleanly */
  liveEditTick?: number;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  streak?: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  phase: number;
  twinkleSpeed: number;
  colorRgb: string;
}

const DIR_ANGLE: Record<Dir, number> = {
  E: 0,
  S: Math.PI / 2,
  W: Math.PI,
  N: -Math.PI / 2,
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/** Crackling organic sci-fi electric arc path between two points. */
function traceElectricPath(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cellPx: number,
  timeNow: number,
  seed: number,
  ampScale: number,
  waveFreq: number,
  phaseSpeed: number
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(8, Math.min(54, Math.round(len / (cellPx * 0.11))));
  const snapFrame = Math.floor(timeNow * 22);

  ctx.beginPath();
  ctx.moveTo(x1, y1);

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const envelope = Math.sin(Math.PI * t);
    const wave =
      Math.sin(t * len * waveFreq - timeNow * phaseSpeed + seed * 3.1) * 0.55 +
      Math.sin(t * len * waveFreq * 1.9 - timeNow * (phaseSpeed * 1.45) - seed * 1.7) * 0.35;
    const jitter = (hash1(i * 17.3 + seed * 41.7 + snapFrame * 13.1) - 0.5) * 1.7;
    const offset = (wave * 0.5 + jitter) * cellPx * ampScale * envelope;
    ctx.lineTo(x1 + dx * t + nx * offset, y1 + dy * t + ny * offset);
  }
  ctx.lineTo(x2, y2);
}

/**
 * High-DPI additive Canvas engine for multi-color sci-fi electric plasma beams,
 * realistic mirror specular surface reflections, directional bounce sheen cones,
 * absorber/combiner charge spirals, portal warp flashes, and reactive sparks.
 */
export function LaserCanvas({
  gridSize,
  simulation,
  simTime,
  mirrors,
  nearMiss = null,
  victoryBurst = false,
  liveEditTick = 0,
}: LaserCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const dustMotesRef = useRef<DustMote[]>([]);
  const lastFrameRef = useRef<number>(0);
  const lastSpawnSimRef = useRef<number>(-1);
  const victoryFiredRef = useRef<boolean>(false);

  const simulationRef = useRef<SimulationResult | null>(simulation);
  const simTimeRef = useRef<number>(simTime);
  const gridSizeRef = useRef<number>(gridSize);
  const mirrorsRef = useRef<MirrorMap>(mirrors);
  const nearMissRef = useRef<NearMissInfo | null>(nearMiss);
  const victoryBurstRef = useRef<boolean>(victoryBurst);

  simulationRef.current = simulation;
  simTimeRef.current = simTime;
  gridSizeRef.current = gridSize;
  mirrorsRef.current = mirrors;
  nearMissRef.current = nearMiss;
  victoryBurstRef.current = victoryBurst;

  useEffect(() => {
    if (!simulation) {
      sparksRef.current = [];
      dustMotesRef.current = [];
      lastSpawnSimRef.current = -1;
      victoryFiredRef.current = false;
    }
  }, [simulation]);

  // Reset spawn gate gently when live-rerouting so subtle mirror/filter sparks appear
  useEffect(() => {
    if (liveEditTick > 0) {
      victoryFiredRef.current = false;
    }
  }, [liveEditTick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    lastFrameRef.current = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    resize();

    const render = (nowMs: number) => {
      const dt = Math.min((nowMs - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = nowMs;
      const clock = nowMs / 1000;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const sim = simulationRef.current;
      const tSim = simTimeRef.current;
      const size = gridSizeRef.current;
      const cellPx = w / size;
      const currentMirrors = mirrorsRef.current;

      if (sim && tSim > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const resolveSegPalette = (color: BeamColor, sourceKind: string) => {
          if (sourceKind === 'absorber' && color === 'white') {
            return {
              outerGlow: 'rgba(255, 118, 0, 0.18)',
              midGlow: 'rgba(255, 184, 52, 0.4)',
              arc: 'rgba(255, 224, 128, 0.94)',
              arcSub: 'rgba(255, 145, 20, 0.76)',
              brightHex: '#FFE49E',
              rgb: '255, 196, 65',
              sparkHex: '#FFD166',
            };
          }
          const pal = BEAM_PALETTES[color];
          return {
            outerGlow: pal.outerGlow,
            midGlow: pal.midGlow,
            arc: pal.arc,
            arcSub: pal.arcSub,
            brightHex: pal.brightHex,
            rgb: pal.rgb,
            sparkHex: pal.brightHex,
          };
        };

        // 1. Directional reflection map
        const mirrorIncoming = new Map<
          string,
          Array<{ dir: Dir; color: BeamColor; sourceKind: string; time: number }>
        >();
        for (const seg of sim.segments) {
          if (seg.exitsGrid || tSim < seg.endTime) continue;
          const k = cellKey(Math.round(seg.toX), Math.round(seg.toY));
          const orient = currentMirrors[k];
          if (!orient || reflectDir(seg.dir, orient) === null) continue;
          const list = mirrorIncoming.get(k) ?? [];
          list.push({
            dir: seg.dir,
            color: seg.color,
            sourceKind: seg.sourceKind,
            time: seg.endTime,
          });
          mirrorIncoming.set(k, list);
        }

        // 2. Reactive event burst sparks
        if (!prefersReduced && tSim !== lastSpawnSimRef.current) {
          const sparks = sparksRef.current;
          if (sparks.length < 220) {
            for (const ev of sim.events) {
              if (tSim >= ev.time && tSim - ev.time < 0.045) {
                const pal = resolveSegPalette(ev.color, ev.sourceKind);
                const burstCount =
                  ev.kind === 'absorber-fire' || ev.kind === 'combiner-fire'
                    ? 16
                    : ev.kind === 'target' || ev.kind === 'portal'
                      ? 12
                      : ev.kind === 'filter'
                        ? 9
                        : 6;
                for (let b = 0; b < burstCount; b++) {
                  const angle = Math.random() * Math.PI * 2;
                  const speed = (0.7 + Math.random() * 2.2) * cellPx;
                  const sx = (ev.x + 0.5) * cellPx;
                  const sy = (ev.y + 0.5) * cellPx;
                  sparks.push({
                    x: sx,
                    y: sy,
                    prevX: sx,
                    prevY: sy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 0,
                    maxLife: 0.26 + Math.random() * 0.3,
                    color: ev.kind === 'target-wrong-color' ? '#FF758F' : pal.sparkHex,
                    size: (0.018 + Math.random() * 0.025) * cellPx,
                    streak: true,
                  });
                }
              }
            }
          }
          lastSpawnSimRef.current = tSim;
        }

        // Collect active visible segments for continuous dust motes & streaming beam sparks
        const activeSegments: Array<{
          x1: number;
          y1: number;
          x2: number;
          y2: number;
          dx: number;
          dy: number;
          len: number;
          progress: number;
          pal: ReturnType<typeof resolveSegPalette>;
        }> = [];

        // 3. Flowing sci-fi electric plasma beams
        for (let idx = 0; idx < sim.segments.length; idx++) {
          const seg = sim.segments[idx];
          if (tSim < seg.startTime) continue;

          const segDur = Math.max(0.0001, seg.endTime - seg.startTime);
          const progress = clamp01((tSim - seg.startTime) / segDur);

          const x1 = (seg.fromX + 0.5) * cellPx;
          const y1 = (seg.fromY + 0.5) * cellPx;
          const fullX2 = (seg.toX + 0.5) * cellPx;
          const fullY2 = (seg.toY + 0.5) * cellPx;
          const x2 = x1 + (fullX2 - x1) * progress;
          const y2 = y1 + (fullY2 - y1) * progress;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy);
          if (len < 1) continue;

          const pal = resolveSegPalette(seg.color, seg.sourceKind);
          activeSegments.push({ x1, y1, x2, y2, dx, dy, len, progress, pal });
          const breath = prefersReduced ? 1 : 0.92 + Math.sin(clock * 14 + idx) * 0.08;

          // Wide atmospheric aura
          ctx.strokeStyle = pal.outerGlow;
          ctx.lineWidth = cellPx * 0.36 * breath;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Tight inner energy sheath
          ctx.strokeStyle = pal.midGlow;
          ctx.lineWidth = cellPx * 0.135 * breath;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Flowing crackling electricity strands
          if (!prefersReduced) {
            traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock, idx + 1.4, 0.032, 0.085, 19);
            ctx.strokeStyle = pal.arcSub;
            ctx.lineWidth = cellPx * 0.04;
            ctx.stroke();

            traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock * 1.15, idx + 7.9, 0.068, 0.11, 28);
            ctx.strokeStyle = pal.arc;
            ctx.lineWidth = cellPx * 0.027;
            ctx.stroke();

            traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock * 0.85, idx + 19.3, 0.088, 0.06, -16);
            ctx.strokeStyle = `rgba(${pal.rgb}, 0.52)`;
            ctx.lineWidth = cellPx * 0.015;
            ctx.stroke();
          }

          // White-hot optical core
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.lineWidth = cellPx * 0.024;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Traveling photon pulses
          if (!prefersReduced) {
            const boltSpacing = cellPx * 1.4;
            const boltSpeed = cellPx * 4.2;
            const offset = (clock * boltSpeed + idx * 31) % boltSpacing;
            for (let d = offset; d < len; d += boltSpacing) {
              const t = d / len;
              const bx = x1 + dx * t;
              const by = y1 + dy * t;
              const r = cellPx * 0.12;
              const grad = ctx.createRadialGradient(bx, by, 0, bx, by, r);
              grad.addColorStop(0, 'rgba(255,255,255,0.95)');
              grad.addColorStop(0.35, `rgba(${pal.rgb}, 0.62)`);
              grad.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(bx, by, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Leading energy spearhead tip
          if (progress < 1) {
            const headR = cellPx * 0.27;
            const grad = ctx.createRadialGradient(x2, y2, 0, x2, y2, headR);
            grad.addColorStop(0, 'rgba(255,255,255,1)');
            grad.addColorStop(0.28, `rgba(${pal.rgb}, 0.92)`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x2, y2, headR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 4. Mirror specular surface reflections & bounce cones
        for (const [k, hits] of mirrorIncoming.entries()) {
          const [mx, my] = k.split(',').map(Number);
          const orient = currentMirrors[k];
          if (!orient) continue;
          const cx = (mx + 0.5) * cellPx;
          const cy = (my + 0.5) * cellPx;
          const bladeAngle = orient === 'NW' || orient === 'SE' ? -Math.PI / 4 : Math.PI / 4;
          const bx = Math.cos(bladeAngle);
          const by = Math.sin(bladeAngle);

          for (const hit of hits) {
            const age = tSim - hit.time;
            const flashBoost = age < 0.28 ? 1 + (1 - age / 0.28) * 0.8 : 1;
            const pal = resolveSegPalette(hit.color, hit.sourceKind);

            const inAngle = DIR_ANGLE[hit.dir];
            const incDx = -Math.cos(inAngle);
            const incDy = -Math.sin(inAngle);
            let nx = -by;
            let ny = bx;
            if (nx * incDx + ny * incDy < 0) {
              nx = -nx;
              ny = -ny;
            }
            const normalAngle = Math.atan2(ny, nx);

            ctx.save();
            ctx.translate(cx, cy);
            const fanR = cellPx * 0.52 * (prefersReduced ? 1 : 0.96 + Math.sin(clock * 12) * 0.04);
            const fanGrad = ctx.createRadialGradient(0, 0, cellPx * 0.03, 0, 0, fanR);
            fanGrad.addColorStop(0, `rgba(255, 255, 255, ${0.55 * Math.min(1, flashBoost * 0.85)})`);
            fanGrad.addColorStop(0.28, `rgba(${pal.rgb}, ${0.34 * Math.min(1, flashBoost * 0.85)})`);
            fanGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = fanGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, fanR, normalAngle - Math.PI * 0.44, normalAngle + Math.PI * 0.44);
            ctx.closePath();
            ctx.fill();

            const halfLen = cellPx * 0.34;
            const faceOff = cellPx * 0.024;
            const sx1 = -bx * halfLen + nx * faceOff;
            const sy1 = -by * halfLen + ny * faceOff;
            const sx2 = bx * halfLen + nx * faceOff;
            const sy2 = by * halfLen + ny * faceOff;

            ctx.strokeStyle = `rgba(${pal.rgb}, 0.88)`;
            ctx.lineWidth = cellPx * 0.068 * Math.min(1.4, flashBoost);
            ctx.beginPath();
            ctx.moveTo(sx1, sy1);
            ctx.lineTo(sx2, sy2);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
            ctx.lineWidth = cellPx * 0.025;
            ctx.beginPath();
            ctx.moveTo(sx1 * 0.72 + nx * faceOff * 0.4, sy1 * 0.72 + ny * faceOff * 0.4);
            ctx.lineTo(sx2 * 0.72 + nx * faceOff * 0.4, sy2 * 0.72 + ny * faceOff * 0.4);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 5. Absorber radial bloom & charging arcs
        for (const [k, hitTime] of Object.entries(sim.absorberHitTimes)) {
          if (tSim < hitTime) continue;
          const [ax, ay] = k.split(',').map(Number);
          const cx = (ax + 0.5) * cellPx;
          const cy = (ay + 0.5) * cellPx;
          const charge = clamp01((tSim - hitTime) / ABSORBER_CHARGE_DURATION);
          const fireTime = sim.absorberFireTimes[k];
          const isCharged = fireTime !== undefined && tSim >= fireTime;

          const haloR = cellPx * (0.42 + charge * 0.32 + (isCharged ? 0.14 : 0));
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
          grad.addColorStop(0, isCharged ? 'rgba(255, 224, 130, 0.75)' : 'rgba(255, 165, 45, 0.42)');
          grad.addColorStop(0.5, isCharged ? 'rgba(255, 130, 0, 0.22)' : 'rgba(0, 210, 255, 0.12)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReduced && charge > 0 && charge < 1) {
            for (let a = 0; a < 3; a++) {
              const baseAngle = clock * 7.5 + (a * Math.PI * 2) / 3;
              const rx = cx + Math.cos(baseAngle) * cellPx * (0.34 - charge * 0.13);
              const ry = cy + Math.sin(baseAngle) * cellPx * (0.34 - charge * 0.13);
              traceElectricPath(ctx, rx, ry, cx, cy, cellPx, clock, a + 3, 0.055, 0.1, 20);
              ctx.strokeStyle = 'rgba(255, 220, 120, 0.85)';
              ctx.lineWidth = cellPx * 0.018;
              ctx.stroke();
            }
          }
        }

        // 6. Combiner radial chromatic bloom
        for (const [k, outColor] of Object.entries(sim.combinerOutputColor)) {
          const fireTime = sim.combinerFireTimes[k];
          if (fireTime === undefined || tSim < fireTime - COMBINER_CHARGE_DURATION) continue;
          const [bx, by] = k.split(',').map(Number);
          const cx = (bx + 0.5) * cellPx;
          const cy = (by + 0.5) * cellPx;
          const pal = BEAM_PALETTES[outColor];
          const isCharged = tSim >= fireTime;
          const haloR = cellPx * (isCharged ? 0.62 : 0.44);
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
          grad.addColorStop(0, `rgba(255, 255, 255, ${isCharged ? 0.62 : 0.35})`);
          grad.addColorStop(0.35, `rgba(${pal.rgb}, ${isCharged ? 0.46 : 0.25})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        // 7. Prism Target radiant color-matched bloom
        for (const [k, hitTime] of Object.entries(sim.targetHitTimes)) {
          if (tSim < hitTime) continue;
          const [tx, ty] = k.split(',').map(Number);
          const ev = sim.events.find(
            (e) => e.kind === 'target' && e.x === tx && e.y === ty
          );
          const pal = BEAM_PALETTES[ev?.color ?? 'white'];
          const cx = (tx + 0.5) * cellPx;
          const cy = (ty + 0.5) * cellPx;
          const pulse = prefersReduced ? 1 : 0.92 + Math.sin(clock * 8 + tx + ty) * 0.08;
          const r = cellPx * 0.58 * pulse;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
          grad.addColorStop(0.28, `rgba(${pal.rgb}, 0.46)`);
          grad.addColorStop(0.62, `rgba(${pal.rgb}, 0.14)`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 8. Block impact glow & wrong-color warning ripple
        for (const ev of sim.events) {
          if (tSim < ev.time) continue;
          if (ev.kind === 'block') {
            const pal = resolveSegPalette(ev.color, ev.sourceKind);
            const cx = (ev.x + 0.5) * cellPx;
            const cy = (ev.y + 0.5) * cellPx;
            const r = cellPx * 0.2;
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
            grad.addColorStop(0, 'rgba(255,255,255,0.92)');
            grad.addColorStop(0.4, `rgba(${pal.rgb}, 0.65)`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
          } else if (ev.kind === 'target-wrong-color') {
            const cx = (ev.x + 0.5) * cellPx;
            const cy = (ev.y + 0.5) * cellPx;
            const rr = cellPx * (0.28 + (prefersReduced ? 0.08 : (clock * 0.45) % 0.22));
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = 'rgba(255, 110, 138, 0.72)';
            ctx.lineWidth = Math.max(1.5, cellPx * 0.024);
            ctx.beginPath();
            ctx.arc(cx, cy, rr, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 9. Victory burst sparks from every lit target
        if (!prefersReduced && victoryBurstRef.current && !victoryFiredRef.current) {
          victoryFiredRef.current = true;
          const sparks = sparksRef.current;
          for (const k of sim.activatedTargets) {
            const [tx, ty] = k.split(',').map(Number);
            const ev = sim.events.find(
              (e) => e.kind === 'target' && e.x === tx && e.y === ty
            );
            const targetHex = BEAM_PALETTES[ev?.color ?? 'white'].brightHex;
            for (let b = 0; b < 22; b++) {
              const angle = (b / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
              const speed = (1.1 + Math.random() * 2.8) * cellPx;
              const sx = (tx + 0.5) * cellPx;
              const sy = (ty + 0.5) * cellPx;
              sparks.push({
                x: sx,
                y: sy,
                prevX: sx,
                prevY: sy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0,
                maxLife: 0.55 + Math.random() * 0.38,
                color: b % 3 === 0 ? '#FFFFFF' : b % 2 === 0 ? targetHex : '#FFD166',
                size: (0.022 + Math.random() * 0.032) * cellPx,
                streak: true,
              });
            }
          }
        }

        // 10. Near-miss dashed alignment cue
        const miss = nearMissRef.current;
        if (
          miss &&
          (miss.kind === 'blocked-align' || miss.kind === 'row-col-miss') &&
          miss.focusPoint &&
          miss.targetPoint
        ) {
          const fx = (miss.focusPoint.x + 0.5) * cellPx;
          const fy = (miss.focusPoint.y + 0.5) * cellPx;
          const tx = (miss.targetPoint.x + 0.5) * cellPx;
          const ty = (miss.targetPoint.y + 0.5) * cellPx;
          const pulse = prefersReduced ? 0.75 : 0.48 + 0.34 * Math.sin(clock * 5.2);

          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.setLineDash([cellPx * 0.09, cellPx * 0.09]);
          ctx.lineDashOffset = prefersReduced ? 0 : -clock * cellPx * 0.45;
          ctx.strokeStyle = `rgba(255, 130, 148, ${0.65 * pulse})`;
          ctx.lineWidth = Math.max(1.5, cellPx * 0.02);
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.setLineDash([]);

          const rippleR = cellPx * (0.14 + (prefersReduced ? 0.08 : (clock * 0.35) % 0.24));
          const rippleAlpha = prefersReduced ? 0.45 : (1 - ((clock * 0.35) % 0.24) / 0.24) * 0.75;
          ctx.strokeStyle = `rgba(255, 128, 146, ${rippleAlpha})`;
          ctx.lineWidth = Math.max(1.5, cellPx * 0.022);
          ctx.beginPath();
          ctx.arc(fx, fy, rippleR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 10b. Spawn continuous glowing sparks & drifting luminous dust motes along active optical beams
        if (!prefersReduced && activeSegments.length > 0) {
          const sparks = sparksRef.current;
          const motes = dustMotesRef.current;

          // Gentle ambient optical dust motes floating inside & around active beam corridors
          const targetMotes = Math.min(96, activeSegments.length * 14);
          if (motes.length < targetMotes) {
            const spawns = Math.min(3, targetMotes - motes.length);
            for (let m = 0; m < spawns; m++) {
              const seg = activeSegments[Math.floor(Math.random() * activeSegments.length)];
              const ux = seg.dx / seg.len;
              const uy = seg.dy / seg.len;
              const px = -uy;
              const py = ux;
              const along = Math.random();
              const lateral = (Math.random() - 0.5) * cellPx * 0.38;
              const driftSpeed = (0.08 + Math.random() * 0.24) * cellPx;
              const lateralDrift = (Math.random() - 0.5) * 0.14 * cellPx;
              motes.push({
                x: seg.x1 + seg.dx * along + px * lateral,
                y: seg.y1 + seg.dy * along + py * lateral,
                vx: ux * driftSpeed + px * lateralDrift,
                vy: uy * driftSpeed + py * lateralDrift,
                life: 0,
                maxLife: 0.95 + Math.random() * 1.4,
                size: (0.015 + Math.random() * 0.024) * cellPx,
                phase: Math.random() * Math.PI * 2,
                twinkleSpeed: 3.5 + Math.random() * 4.5,
                colorRgb: seg.pal.rgb,
              });
            }
          }

          // Streaming glowing micro-sparks along active beams & spearhead tips
          if (sparks.length < 220) {
            const streamBudget = Math.min(4, Math.max(1, Math.ceil(activeSegments.length * 0.45)));
            for (let s = 0; s < streamBudget; s++) {
              const seg = activeSegments[Math.floor(Math.random() * activeSegments.length)];
              const ux = seg.dx / seg.len;
              const uy = seg.dy / seg.len;
              const px = -uy;
              const py = ux;
              const atTip = seg.progress < 1 && Math.random() < 0.55;
              const along = atTip ? 1 : Math.random();
              const lateral = (Math.random() - 0.5) * cellPx * 0.08;
              const sx = seg.x1 + seg.dx * along + px * lateral;
              const sy = seg.y1 + seg.dy * along + py * lateral;
              const fwdSpeed = (atTip ? 0.55 + Math.random() * 1.15 : 0.85 + Math.random() * 1.85) * cellPx;
              const sideSpeed = (Math.random() - 0.5) * (atTip ? 1.5 : 0.75) * cellPx;
              sparks.push({
                x: sx,
                y: sy,
                prevX: sx,
                prevY: sy,
                vx: ux * fwdSpeed + px * sideSpeed,
                vy: uy * fwdSpeed + py * sideSpeed,
                life: 0,
                maxLife: 0.22 + Math.random() * 0.28,
                color: Math.random() < 0.28 ? '#FFFFFF' : seg.pal.sparkHex,
                size: (0.013 + Math.random() * 0.018) * cellPx,
                streak: true,
              });
            }

            // Subtle reflection sparks from active mirror vertices
            for (const [k, hits] of mirrorIncoming.entries()) {
              if (Math.random() > 0.35 || hits.length === 0) continue;
              const [mx, my] = k.split(',').map(Number);
              const hit = hits[0];
              const pal = resolveSegPalette(hit.color, hit.sourceKind);
              const angle = Math.random() * Math.PI * 2;
              const speed = (0.45 + Math.random() * 1.25) * cellPx;
              const sx = (mx + 0.5) * cellPx;
              const sy = (my + 0.5) * cellPx;
              sparks.push({
                x: sx,
                y: sy,
                prevX: sx,
                prevY: sy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0,
                maxLife: 0.22 + Math.random() * 0.22,
                color: Math.random() < 0.3 ? '#FFFFFF' : pal.sparkHex,
                size: (0.014 + Math.random() * 0.018) * cellPx,
                streak: true,
              });
            }
          }
        }

        // 11. Render drifting luminous dust motes
        const motes = dustMotesRef.current;
        for (let i = motes.length - 1; i >= 0; i--) {
          const mote = motes[i];
          mote.life += dt;
          if (mote.life >= mote.maxLife) {
            motes.splice(i, 1);
            continue;
          }
          const tLife = mote.life / mote.maxLife;
          const env = Math.sin(Math.PI * tLife);
          const twinkle = 0.55 + 0.45 * Math.sin(clock * mote.twinkleSpeed + mote.phase);
          const wobble = Math.sin(clock * 2.4 + mote.phase) * cellPx * 0.08 * dt;
          mote.x += mote.vx * dt + wobble;
          mote.y += mote.vy * dt - Math.cos(clock * 2.1 + mote.phase) * cellPx * 0.06 * dt;

          const alpha = env * twinkle * 0.78;
          if (alpha <= 0.02) continue;

          const haloR = mote.size * 3.1;
          const mGrad = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, haloR);
          mGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          mGrad.addColorStop(0.32, `rgba(${mote.colorRgb}, ${alpha * 0.72})`);
          mGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = mGrad;
          ctx.beginPath();
          ctx.arc(mote.x, mote.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        // 12. Flying glowing electric sparks
        const sparks = sparksRef.current;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.prevX = sp.x;
          sp.prevY = sp.y;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= 0.92;
          sp.vy *= 0.92;
          const alpha = 1 - sp.life / sp.maxLife;
          ctx.globalAlpha = alpha;
          if (sp.streak) {
            ctx.strokeStyle = sp.color;
            ctx.lineWidth = Math.max(1, sp.size * (0.55 + alpha * 0.65));
            ctx.beginPath();
            ctx.moveTo(sp.prevX, sp.prevY);
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();
          }
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (0.42 + alpha * 0.72), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
