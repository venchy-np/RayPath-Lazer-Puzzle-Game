import {
  ActivationEvent,
  BeamSegment,
  BeamSourceKind,
  cellKey,
  Dir,
  LevelCell,
  LevelDef,
  MirrorMap,
  MirrorOrientation,
  oppositeOrientation,
  SimulationResult,
} from './types';

export const DIR_DELTA: Record<Dir, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

/** Timing constants expressed in normalized simulation seconds (at 1x speed). */
export const SECONDS_PER_CELL = 0.085;
export const ABSORBER_CHARGE_DURATION = 0.48;
export const MAX_CHAIN_WAVES = 16;
export const MAX_SEGMENTS = 180;

export function reflectDir(dir: Dir, orientation: MirrorOrientation): Dir {
  if (orientation === '/') {
    switch (dir) {
      case 'E':
        return 'N';
      case 'N':
        return 'E';
      case 'W':
        return 'S';
      case 'S':
        return 'W';
    }
  } else {
    switch (dir) {
      case 'E':
        return 'S';
      case 'S':
        return 'E';
      case 'W':
        return 'N';
      case 'N':
        return 'W';
    }
  }
}

export function createInitialMirrors(level: LevelDef): MirrorMap {
  const map: MirrorMap = {};
  for (const cell of level.cells) {
    if (cell.kind === 'mirror') {
      map[cellKey(cell.x, cell.y)] = cell.initial;
    }
  }
  return map;
}

export function applyToggleKeys(level: LevelDef, toggleKeys: string[]): MirrorMap {
  const map = createInitialMirrors(level);
  for (const key of toggleKeys) {
    if (map[key]) {
      map[key] = oppositeOrientation(map[key]);
    }
  }
  return map;
}

export function calculateStars(moves: number, parMoves: number): 1 | 2 | 3 {
  if (moves <= parMoves) {
    return 3;
  }
  const twoStarBuffer = Math.max(2, Math.ceil(parMoves * 0.6));
  if (moves <= parMoves + twoStarBuffer) {
    return 2;
  }
  return 1;
}

export function getTwoStarThreshold(parMoves: number): number {
  return parMoves + Math.max(2, Math.ceil(parMoves * 0.6));
}

interface PendingRay {
  x: number;
  y: number;
  dir: Dir;
  startTime: number;
  wave: number;
  sourceKind: BeamSourceKind;
  /** Origin cell coords to avoid self-stopping on the emitter or emitting absorber */
  originKey: string;
}

/**
 * Pure, deterministic laser simulation supporting:
 * - Multiple primary emitters
 * - Two-sided mirrors ('/' and '\\')
 * - Solid obstacles (blocking beams)
 * - Pass-through targets (activated when beam crosses their center)
 * - Absorber blocks that charge upon being hit and re-emit new beams along emitDirs
 * - Safe loop termination
 */
export function simulateLaser(level: LevelDef, mirrors: MirrorMap): SimulationResult {
  const gridMap = new Map<string, LevelCell>();
  const totalTargetKeys: string[] = [];
  const queue: PendingRay[] = [];

  for (const cell of level.cells) {
    const k = cellKey(cell.x, cell.y);
    gridMap.set(k, cell);
    if (cell.kind === 'target') {
      totalTargetKeys.push(k);
    } else if (cell.kind === 'emitter') {
      queue.push({
        x: cell.x,
        y: cell.y,
        dir: cell.dir,
        startTime: 0,
        wave: 0,
        sourceKind: 'primary',
        originKey: k,
      });
    }
  }

  const segments: BeamSegment[] = [];
  const events: ActivationEvent[] = [];
  const targetHitTimes: Record<string, number> = {};
  const absorberHitTimes: Record<string, number> = {};
  const absorberFireTimes: Record<string, number> = {};
  const firedAbsorbers = new Set<string>();
  const visitedRays = new Set<string>();

  let segCounter = 0;

  while (queue.length > 0 && segments.length < MAX_SEGMENTS) {
    // Always process the earliest ray in simulation time so chain reactions order cleanly
    let earliestIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].startTime < queue[earliestIdx].startTime) {
        earliestIdx = i;
      }
    }
    const ray = queue.splice(earliestIdx, 1)[0];
    if (ray.wave > MAX_CHAIN_WAVES) {
      continue;
    }

    const visitSig = `${ray.x},${ray.y},${ray.dir},${ray.sourceKind}`;
    if (visitedRays.has(visitSig)) {
      continue;
    }
    visitedRays.add(visitSig);

    const { dx, dy } = DIR_DELTA[ray.dir];
    let curX = ray.x;
    let curY = ray.y;
    let segStartX = ray.x;
    let segStartY = ray.y;
    let segStartTime = ray.startTime;
    let steps = 0;

    // Trace cell by cell until hitting edge, mirror, obstacle, emitter, or absorber
    while (true) {
      const nextX = curX + dx;
      const nextY = curY + dy;

      // Leaving grid boundary: stop at outer border (0.5 cell past edge cell center)
      if (nextX < 0 || nextX >= level.size || nextY < 0 || nextY >= level.size) {
        const endX = curX + dx * 0.5;
        const endY = curY + dy * 0.5;
        const dist = steps + 0.5;
        const endTime = segStartTime + dist * SECONDS_PER_CELL;
        segments.push({
          id: `seg-${segCounter++}`,
          fromX: segStartX,
          fromY: segStartY,
          toX: endX,
          toY: endY,
          dir: ray.dir,
          startTime: segStartTime,
          endTime,
          wave: ray.wave,
          sourceKind: ray.sourceKind,
          exitsGrid: true,
        });
        break;
      }

      steps += 1;
      curX = nextX;
      curY = nextY;
      const k = cellKey(curX, curY);
      const cell = gridMap.get(k);
      const arrivalTime = segStartTime + steps * SECONDS_PER_CELL;

      if (!cell) {
        continue;
      }

      if (cell.kind === 'target') {
        if (targetHitTimes[k] === undefined || arrivalTime < targetHitTimes[k]) {
          targetHitTimes[k] = arrivalTime;
        }
        events.push({
          kind: 'target',
          x: curX,
          y: curY,
          time: arrivalTime,
          sourceKind: ray.sourceKind,
        });
        // Targets are pass-through glass rings; beam continues straight
        continue;
      }

      if (cell.kind === 'mirror') {
        segments.push({
          id: `seg-${segCounter++}`,
          fromX: segStartX,
          fromY: segStartY,
          toX: curX,
          toY: curY,
          dir: ray.dir,
          startTime: segStartTime,
          endTime: arrivalTime,
          wave: ray.wave,
          sourceKind: ray.sourceKind,
          exitsGrid: false,
        });
        events.push({
          kind: 'reflect',
          x: curX,
          y: curY,
          time: arrivalTime,
          sourceKind: ray.sourceKind,
        });
        const orientation = mirrors[k] ?? cell.initial;
        const nextDir = reflectDir(ray.dir, orientation);
        queue.push({
          x: curX,
          y: curY,
          dir: nextDir,
          startTime: arrivalTime,
          wave: ray.wave,
          sourceKind: ray.sourceKind,
          originKey: k,
        });
        break;
      }

      if (cell.kind === 'obstacle' || cell.kind === 'emitter') {
        // Stop cleanly at the cell face edge (0.36 away from center)
        const faceOffset = 0.34;
        const endX = curX - dx * faceOffset;
        const endY = curY - dy * faceOffset;
        const dist = steps - faceOffset;
        const endTime = segStartTime + dist * SECONDS_PER_CELL;
        segments.push({
          id: `seg-${segCounter++}`,
          fromX: segStartX,
          fromY: segStartY,
          toX: endX,
          toY: endY,
          dir: ray.dir,
          startTime: segStartTime,
          endTime,
          wave: ray.wave,
          sourceKind: ray.sourceKind,
          exitsGrid: false,
        });
        events.push({
          kind: 'block',
          x: endX,
          y: endY,
          time: endTime,
          sourceKind: ray.sourceKind,
        });
        break;
      }

      if (cell.kind === 'absorber') {
        // Stop at the absorber block boundary so energy flows into it
        const faceOffset = 0.36;
        const endX = curX - dx * faceOffset;
        const endY = curY - dy * faceOffset;
        const dist = steps - faceOffset;
        const endTime = segStartTime + dist * SECONDS_PER_CELL;
        segments.push({
          id: `seg-${segCounter++}`,
          fromX: segStartX,
          fromY: segStartY,
          toX: endX,
          toY: endY,
          dir: ray.dir,
          startTime: segStartTime,
          endTime,
          wave: ray.wave,
          sourceKind: ray.sourceKind,
          exitsGrid: false,
        });
        events.push({
          kind: 'absorber-hit',
          x: curX,
          y: curY,
          time: endTime,
          sourceKind: ray.sourceKind,
        });

        if (absorberHitTimes[k] === undefined || endTime < absorberHitTimes[k]) {
          absorberHitTimes[k] = endTime;
        }

        if (!firedAbsorbers.has(k)) {
          firedAbsorbers.add(k);
          const fireTime = endTime + ABSORBER_CHARGE_DURATION;
          absorberFireTimes[k] = fireTime;
          events.push({
            kind: 'absorber-fire',
            x: curX,
            y: curY,
            time: fireTime,
            sourceKind: 'absorber',
          });
          for (const emitDir of cell.emitDirs) {
            queue.push({
              x: curX,
              y: curY,
              dir: emitDir,
              startTime: fireTime,
              wave: ray.wave + 1,
              sourceKind: 'absorber',
              originKey: k,
            });
          }
        }
        break;
      }
    }
  }

  let totalDuration = 0;
  for (const seg of segments) {
    if (seg.endTime > totalDuration) {
      totalDuration = seg.endTime;
    }
  }
  for (const t of Object.values(absorberFireTimes)) {
    if (t > totalDuration) {
      totalDuration = t;
    }
  }

  const activatedTargets = totalTargetKeys.filter((k) => targetHitTimes[k] !== undefined);
  const chargedAbsorbers = Object.keys(absorberHitTimes);
  events.sort((a, b) => a.time - b.time);

  return {
    segments,
    events,
    activatedTargets,
    totalTargets: totalTargetKeys.length,
    chargedAbsorbers,
    absorberHitTimes,
    absorberFireTimes,
    targetHitTimes,
    totalDuration,
    solved: totalTargetKeys.length > 0 && activatedTargets.length === totalTargetKeys.length,
  };
}

/**
 * Computes the exact minimum number of mirror toggles needed to solve a level
 * using breadth-first search (fast up to ~16 rotatable mirrors; returns null if cap exceeded).
 */
export function findOptimalMoveCount(level: LevelDef, maxStates = 65536): number | null {
  const rotatableKeys: string[] = [];
  for (const cell of level.cells) {
    if (cell.kind === 'mirror' && !cell.fixed) {
      rotatableKeys.push(cellKey(cell.x, cell.y));
    }
  }
  const n = rotatableKeys.length;
  if (n > 15) {
    return null;
  }
  const totalStates = 1 << n;
  if (totalStates > maxStates) {
    return null;
  }

  const baseMirrors = createInitialMirrors(level);
  const working: MirrorMap = { ...baseMirrors };

  // Iterate by Hamming weight (number of flipped mirrors) from 0 upwards
  for (let flips = 0; flips <= n; flips++) {
    let found = false;
    const choose = (startIdx: number, remaining: number) => {
      if (found) return;
      if (remaining === 0) {
        if (simulateLaser(level, working).solved) {
          found = true;
        }
        return;
      }
      for (let i = startIdx; i <= n - remaining; i++) {
        const k = rotatableKeys[i];
        const prev = working[k];
        working[k] = oppositeOrientation(prev);
        choose(i + 1, remaining - 1);
        working[k] = prev;
        if (found) return;
      }
    };
    choose(0, flips);
    if (found) {
      return flips;
    }
  }
  return null;
}

export function isValidMove(level: LevelDef, x: number, y: number): boolean {
  const cell = level.cells.find((c) => c.x === x && c.y === y);
  return Boolean(cell && cell.kind === 'mirror' && !cell.fixed);
}

export function countRotatableMirrors(level: LevelDef): number {
  return level.cells.filter((c) => c.kind === 'mirror' && !c.fixed).length;
}
