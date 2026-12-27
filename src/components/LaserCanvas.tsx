import { useEffect, useRef } from 'react';
import { ABSORBER_CHARGE_DURATION } from '../game/engine';
import { cellKey, Dir, MirrorMap, SimulationResult } from '../game/types';

interface LaserCanvasProps {
  gridSize: number;
  simulation: SimulationResult | null;
  simTime: number;
  mirrors: MirrorMap;
  initialOrientations?: Record<string, '/' | '\\'>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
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
 * High-DPI additive Canvas engine for flowing sci-fi electric plasma beams,
 * realistic mirror specular surface reflections, directional bounce sheen cones,
 * absorber charge spirals, prism caustic flares, and reactive sparks.
 */
export function LaserCanvas({
  gridSize,
  simulation,
  simTime,
  mirrors,
}: LaserCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const lastFrameRef = useRef<number>(0);
  const lastSpawnSimRef = useRef<number>(-1);

  const simulationRef = useRef<SimulationResult | null>(simulation);
  const simTimeRef = useRef<number>(simTime);
  const gridSizeRef = useRef<number>(gridSize);
  const mirrorsRef = useRef<MirrorMap>(mirrors);

  simulationRef.current = simulation;
  simTimeRef.current = simTime;
  gridSizeRef.current = gridSize;
  mirrorsRef.current = mirrors;

  useEffect(() => {
    if (!simulation) {
      sparksRef.current = [];
      lastSpawnSimRef.current = -1;
    }
  }, [simulation]);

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

        // 1. Build directional reflection map so we know which side of each mirror reflects
        const mirrorIncoming = new Map<string, Array<{ dir: Dir; isAmber: boolean; time: number }>>();
        for (const seg of sim.segments) {
          if (seg.exitsGrid || tSim < seg.endTime) continue;
          const k = cellKey(Math.round(seg.toX), Math.round(seg.toY));
          if (!currentMirrors[k]) continue;
          const list = mirrorIncoming.get(k) ?? [];
          list.push({ dir: seg.dir, isAmber: seg.sourceKind === 'absorber', time: seg.endTime });
          mirrorIncoming.set(k, list);
        }

        // 2. Spawn sparks biased along mirror reflection angles
        if (!prefersReduced && tSim !== lastSpawnSimRef.current) {
          const sparks = sparksRef.current;
          if (sparks.length < 150) {
            for (const ev of sim.events) {
              if (tSim >= ev.time && tSim - ev.time < 0.045) {
                const isAmber = ev.sourceKind === 'absorber';
                const burstCount = ev.kind === 'absorber-fire' ? 14 : ev.kind === 'target' ? 10 : 6;
                for (let b = 0; b < burstCount; b++) {
                  const angle = Math.random() * Math.PI * 2;
                  const speed = (0.65 + Math.random() * 2.1) * cellPx;
                  sparks.push({
                    x: (ev.x + 0.5) * cellPx,
                    y: (ev.y + 0.5) * cellPx,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 0,
                    maxLife: 0.24 + Math.random() * 0.28,
                    color: isAmber ? '#FFD166' : '#7BF3FF',
                    size: (0.018 + Math.random() * 0.025) * cellPx,
                  });
                }
              }
            }
          }
          lastSpawnSimRef.current = tSim;
        }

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

          const isAmber = seg.sourceKind === 'absorber';
          const outerGlow = isAmber ? 'rgba(255, 118, 0, 0.17)' : 'rgba(0, 150, 255, 0.17)';
          const midGlow = isAmber ? 'rgba(255, 184, 52, 0.38)' : 'rgba(0, 232, 255, 0.38)';
          const arcColor = isAmber ? 'rgba(255, 224, 128, 0.92)' : 'rgba(165, 245, 255, 0.92)';
          const arcSubColor = isAmber ? 'rgba(255, 145, 20, 0.72)' : 'rgba(56, 189, 248, 0.74)';
          const breath = prefersReduced ? 1 : 0.92 + Math.sin(clock * 14 + idx) * 0.08;

          // Wide atmospheric aura
          ctx.strokeStyle = outerGlow;
          ctx.lineWidth = cellPx * 0.36 * breath;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Tight inner energy sheath
          ctx.strokeStyle = midGlow;
          ctx.lineWidth = cellPx * 0.135 * breath;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Flowing crackling electricity strands
          if (!prefersReduced) {
            traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock, idx + 1.4, 0.032, 0.085, 19);
            ctx.strokeStyle = arcSubColor;
            ctx.lineWidth = cellPx * 0.04;
            ctx.stroke();

            traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock * 1.15, idx + 7.9, 0.068, 0.11, 28);
            ctx.strokeStyle = arcColor;
            ctx.lineWidth = cellPx * 0.027;
            ctx.stroke();

            traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock * 0.85, idx + 19.3, 0.088, 0.06, -16);
            ctx.strokeStyle = isAmber ? 'rgba(255, 244, 196, 0.52)' : 'rgba(218, 252, 255, 0.52)';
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

          // Traveling photon energy pulses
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
              grad.addColorStop(0, 'rgba(255,255,255,0.94)');
              grad.addColorStop(0.35, isAmber ? 'rgba(255,205,70,0.6)' : 'rgba(90,240,255,0.6)');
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
            grad.addColorStop(0.28, isAmber ? 'rgba(255,210,75,0.9)' : 'rgba(0,235,255,0.9)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x2, y2, headR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 4. REALISTIC MIRROR REFLECTION OPTICS:
        // Specular light sheen streaking along the mirror face + directional bounce cone!
        for (const [k, hits] of mirrorIncoming.entries()) {
          const [mx, my] = k.split(',').map(Number);
          const orient = currentMirrors[k];
          if (!orient) continue;
          const cx = (mx + 0.5) * cellPx;
          const cy = (my + 0.5) * cellPx;
          const bladeAngle = orient === '/' ? -Math.PI / 4 : Math.PI / 4;
          const bx = Math.cos(bladeAngle);
          const by = Math.sin(bladeAngle);

          for (const hit of hits) {
            const age = tSim - hit.time;
            const flashBoost = age < 0.28 ? 1 + (1 - age / 0.28) * 0.8 : 1;
            const rgb = hit.isAmber ? '255, 196, 65' : '0, 232, 255';

            // Incoming beam points toward mirror -> mirror normal pointing BACK into the incident quadrant
            const inAngle = DIR_ANGLE[hit.dir];
            const incDx = -Math.cos(inAngle);
            const incDy = -Math.sin(inAngle);
            // Perpendicular normal candidates to blade vector (bx, by): (-by, bx) and (by, -bx)
            let nx = -by;
            let ny = bx;
            if (nx * incDx + ny * incDy < 0) {
              nx = -nx;
              ny = -ny;
            }
            const normalAngle = Math.atan2(ny, nx);

            // A: Soft half-space reflected light fan radiating strictly from the LIT side of the mirror!
            ctx.save();
            ctx.translate(cx, cy);
            const fanR = cellPx * 0.52 * (prefersReduced ? 1 : 0.96 + Math.sin(clock * 12) * 0.04);
            const fanGrad = ctx.createRadialGradient(0, 0, cellPx * 0.03, 0, 0, fanR);
            fanGrad.addColorStop(0, `rgba(255, 255, 255, ${0.55 * Math.min(1, flashBoost * 0.85)})`);
            fanGrad.addColorStop(0.28, `rgba(${rgb}, ${0.34 * Math.min(1, flashBoost * 0.85)})`);
            fanGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = fanGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, fanR, normalAngle - Math.PI * 0.44, normalAngle + Math.PI * 0.44);
            ctx.closePath();
            ctx.fill();

            // B: Specular sheen blazing directly along the struck glass mirror edge
            const halfLen = cellPx * 0.34;
            const faceOff = cellPx * 0.035;
            const sx1 = -bx * halfLen + nx * faceOff;
            const sy1 = -by * halfLen + ny * faceOff;
            const sx2 = bx * halfLen + nx * faceOff;
            const sy2 = by * halfLen + ny * faceOff;

            ctx.strokeStyle = `rgba(${rgb}, ${0.88})`;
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

        // 5. Absorber radial bloom & swirling charging arcs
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

        // 6. Prism Target radiant bloom
        for (const [k, hitTime] of Object.entries(sim.targetHitTimes)) {
          if (tSim < hitTime) continue;
          const [tx, ty] = k.split(',').map(Number);
          const cx = (tx + 0.5) * cellPx;
          const cy = (ty + 0.5) * cellPx;
          const pulse = prefersReduced ? 1 : 0.92 + Math.sin(clock * 8 + tx + ty) * 0.08;
          const r = cellPx * 0.58 * pulse;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
          grad.addColorStop(0.28, 'rgba(0, 238, 255, 0.42)');
          grad.addColorStop(0.62, 'rgba(99, 102, 241, 0.14)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 7. Block impact glow
        for (const ev of sim.events) {
          if (ev.kind !== 'block' || tSim < ev.time) continue;
          const isAmber = ev.sourceKind === 'absorber';
          const cx = (ev.x + 0.5) * cellPx;
          const cy = (ev.y + 0.5) * cellPx;
          const r = cellPx * 0.2;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          grad.addColorStop(0, 'rgba(255,255,255,0.92)');
          grad.addColorStop(0.4, isAmber ? 'rgba(255,180,45,0.65)' : 'rgba(0,235,255,0.65)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 8. Flying electric sparks
        const sparks = sparksRef.current;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= 0.91;
          sp.vy *= 0.91;
          const alpha = 1 - sp.life / sp.maxLife;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (0.4 + alpha * 0.8), 0, Math.PI * 2);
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
