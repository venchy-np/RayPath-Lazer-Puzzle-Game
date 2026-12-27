import {
  BEAM_PALETTES,
  FILTER_CYCLE,
  getColorRecipeLabel,
  mixBeamColors,
  targetAcceptsColor,
} from './colors';
import {
  ActivationEvent,
  BeamColor,
  BeamSegment,
  BeamSourceKind,
  cellKey,
  Dir,
  FilterColor,
  FilterMap,
  HintTarget,
  LevelCell,
  LevelDef,
  MirrorMap,
  MirrorOrientation,
  mirrorRotationDistance,
  NearMissInfo,
  PlacedItemMap,
  PortalCell,
  rotateMirrorCW,
  SimulationResult,
  TrayItemDef,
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
export const COMBINER_CHARGE_DURATION = 0.36;
export const PORTAL_WARP_DURATION = 0.14;
export const MAX_CHAIN_WAVES = 20;
export const MAX_SEGMENTS = 240;

/**
 * Reflects a ray off the triangle mirror's silver hypotenuse only.
 * Returns null if the beam strikes either of the two non-reflective back legs.
 */
export function reflectDir(dir: Dir, orientation: MirrorOrientation): Dir | null {
  switch (orientation) {
    case 'NW':
      if (dir === 'E') return 'N';
      if (dir === 'S') return 'W';
      return null;
    case 'NE':
      if (dir === 'W') return 'N';
      if (dir === 'S') return 'E';
      return null;
    case 'SE':
      if (dir === 'W') return 'S';
      if (dir === 'N') return 'E';
      return null;
    case 'SW':
      if (dir === 'E') return 'S';
      if (dir === 'N') return 'W';
      return null;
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

export function createInitialFilters(level: LevelDef): FilterMap {
  const map: FilterMap = {};
  for (const cell of level.cells) {
    if (cell.kind === 'filter') {
      map[cellKey(cell.x, cell.y)] = cell.initialColor;
    }
  }
  return map;
}

export function applySolutionMirrors(
  level: LevelDef,
  solutionMirrors?: Record<string, MirrorOrientation>
): MirrorMap {
  const map = createInitialMirrors(level);
  if (solutionMirrors) {
    for (const [k, orient] of Object.entries(solutionMirrors)) {
      if (map[k] !== undefined) {
        map[k] = orient;
      }
    }
  }
  return map;
}

export function applySolutionFilters(
  level: LevelDef,
  solutionFilters?: Record<string, FilterColor>
): FilterMap {
  const map = createInitialFilters(level);
  if (solutionFilters) {
    for (const [k, c] of Object.entries(solutionFilters)) {
      if (map[k] !== undefined) {
        map[k] = c;
      }
    }
  }
  return map;
}

export function filterCycleDistance(from: FilterColor, to: FilterColor): number {
  const a = FILTER_CYCLE.indexOf(from);
  const b = FILTER_CYCLE.indexOf(to);
  return (b - a + FILTER_CYCLE.length) % FILTER_CYCLE.length;
}

/**
 * Returns a LevelDef whose cells combine fixed level cells with player-placed tray items.
 * Lets simulateLaser / analyzeNearMiss work seamlessly with zero duplicated optics logic.
 */
export function buildEffectiveLevel(level: LevelDef, placed?: PlacedItemMap): LevelDef {
  if (!placed || !level.tray || level.tray.length === 0) {
    return level;
  }
  const placedEntries = Object.values(placed);
  if (placedEntries.length === 0) {
    return level;
  }
  const trayMap = new Map<string, TrayItemDef>();
  for (const item of level.tray) {
    trayMap.set(item.id, item);
  }
  const extraCells: LevelCell[] = [];
  for (const p of placedEntries) {
    const def = trayMap.get(p.itemId);
    if (!def) continue;
    if (def.kind === 'mirror') {
      extraCells.push({ x: p.x, y: p.y, kind: 'mirror', initial: def.initial });
    } else if (def.kind === 'filter') {
      extraCells.push({ x: p.x, y: p.y, kind: 'filter', initialColor: def.initialColor });
    } else if (def.kind === 'absorber') {
      extraCells.push({
        x: p.x,
        y: p.y,
        kind: 'absorber',
        emitDirs: def.emitDirs,
        requiredHits: def.requiredHits,
      });
    } else if (def.kind === 'combiner') {
      extraCells.push({
        x: p.x,
        y: p.y,
        kind: 'combiner',
        emitDirs: def.emitDirs,
        requiredHits: def.requiredHits,
      });
    } else if (def.kind === 'portal') {
      extraCells.push({ x: p.x, y: p.y, kind: 'portal', pairId: def.pairId });
    }
  }
  return {
    ...level,
    cells: [...level.cells, ...extraCells],
  };
}

export function isPlaceableCell(
  level: LevelDef,
  placed: PlacedItemMap,
  x: number,
  y: number
): boolean {
  if (x < 0 || x >= level.size || y < 0 || y >= level.size) {
    return false;
  }
  if (placed[cellKey(x, y)]) {
    return false;
  }
  return !level.cells.some((c) => c.x === x && c.y === y);
}

export function getUnplacedTrayItems(level: LevelDef, placed: PlacedItemMap): TrayItemDef[] {
  if (!level.tray || level.tray.length === 0) return [];
  const usedIds = new Set(Object.values(placed).map((p) => p.itemId));
  return level.tray.filter((item) => !usedIds.has(item.id));
}

export function buildSolutionPlacementsMap(level: LevelDef): {
  placed: PlacedItemMap;
  mirrors: MirrorMap;
  filters: FilterMap;
} {
  const placed: PlacedItemMap = {};
  const mirrors = applySolutionMirrors(level, level.solutionMirrors);
  const filters = applySolutionFilters(level, level.solutionFilters);
  if (level.tray && level.solutionPlacements) {
    const trayMap = new Map(level.tray.map((t) => [t.id, t]));
    for (const sp of level.solutionPlacements) {
      const k = cellKey(sp.x, sp.y);
      placed[k] = { itemId: sp.itemId, x: sp.x, y: sp.y };
      const def = trayMap.get(sp.itemId);
      if (def?.kind === 'mirror') {
        mirrors[k] = sp.orientation ?? def.initial;
      } else if (def?.kind === 'filter') {
        filters[k] = sp.filterColor ?? def.initialColor;
      }
    }
  }
  return { placed, mirrors, filters };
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
  color: BeamColor;
  originKey: string;
}

/**
 * Pure, deterministic laser simulation supporting:
 * - Primary emitters (optional starting color)
 * - Two-sided mirrors ('/' and '\\')
 * - Solid obstacles (blocking)
 * - Pass-through targets (with optional requiredColor matching)
 * - Pass-through color filters (red / blue / yellow)
 * - Paired wormhole portals (preserve color & travel direction)
 * - Absorbers & Overcharged Absorbers (require 1 or 2+ distinct incoming rays)
 * - Color Combiners (mix 2+ incoming beam colors via RYB mixing & re-emit)
 */
export function simulateLaser(
  level: LevelDef,
  mirrors: MirrorMap,
  filters?: FilterMap
): SimulationResult {
  const activeFilters = filters ?? createInitialFilters(level);
  const gridMap = new Map<string, LevelCell>();
  const portalPairs = new Map<string, PortalCell[]>();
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
        color: cell.color ?? 'white',
        originKey: k,
      });
    } else if (cell.kind === 'portal') {
      const list = portalPairs.get(cell.pairId) ?? [];
      list.push(cell);
      portalPairs.set(cell.pairId, list);
    }
  }

  const segments: BeamSegment[] = [];
  const events: ActivationEvent[] = [];
  const targetHitTimes: Record<string, number> = {};
  const wrongColorTargetSet = new Set<string>();
  const absorberHitTimes: Record<string, number> = {};
  const absorberFireTimes: Record<string, number> = {};
  const absorberHitSignatures = new Map<string, Set<string>>();
  const absorberHitCounts: Record<string, number> = {};
  const firedAbsorbers = new Set<string>();

  const combinerInputSigs = new Map<string, Map<string, BeamColor>>();
  const combinerInputColors: Record<string, BeamColor[]> = {};
  const combinerOutputColor: Record<string, BeamColor> = {};
  const combinerFireTimes: Record<string, number> = {};
  const firedCombiners = new Set<string>();

  const portalTriggerTimes: Record<string, number> = {};
  const visitedRays = new Set<string>();

  let segCounter = 0;

  while (queue.length > 0 && segments.length < MAX_SEGMENTS) {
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

    const visitSig = `${ray.x},${ray.y},${ray.dir},${ray.sourceKind},${ray.color}`;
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
    let curColor: BeamColor = ray.color;
    let steps = 0;

    while (true) {
      const nextX = curX + dx;
      const nextY = curY + dy;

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
          color: curColor,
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
        if (targetAcceptsColor(cell.requiredColor, curColor)) {
          if (targetHitTimes[k] === undefined || arrivalTime < targetHitTimes[k]) {
            targetHitTimes[k] = arrivalTime;
          }
          wrongColorTargetSet.delete(k);
          events.push({
            kind: 'target',
            x: curX,
            y: curY,
            time: arrivalTime,
            sourceKind: ray.sourceKind,
            color: curColor,
          });
        } else {
          if (targetHitTimes[k] === undefined) {
            wrongColorTargetSet.add(k);
          }
          events.push({
            kind: 'target-wrong-color',
            x: curX,
            y: curY,
            time: arrivalTime,
            sourceKind: ray.sourceKind,
            color: curColor,
          });
        }
        // Targets remain pass-through optical prisms
        continue;
      }

      if (cell.kind === 'filter') {
        const nextColor = activeFilters[k] ?? cell.initialColor;
        if (nextColor !== curColor) {
          // Close the incoming segment cleanly at the filter lens center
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
            color: curColor,
            exitsGrid: false,
          });
          events.push({
            kind: 'filter',
            x: curX,
            y: curY,
            time: arrivalTime,
            sourceKind: ray.sourceKind,
            color: nextColor,
          });
          segStartX = curX;
          segStartY = curY;
          segStartTime = arrivalTime;
          steps = 0;
          curColor = nextColor;
        }
        continue;
      }

      if (cell.kind === 'portal') {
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
          color: curColor,
          exitsGrid: false,
        });
        if (portalTriggerTimes[k] === undefined || arrivalTime < portalTriggerTimes[k]) {
          portalTriggerTimes[k] = arrivalTime;
        }
        events.push({
          kind: 'portal',
          x: curX,
          y: curY,
          time: arrivalTime,
          sourceKind: ray.sourceKind,
          color: curColor,
        });
        const peers = portalPairs.get(cell.pairId) ?? [];
        const exitPortal = peers.find((p) => p.x !== curX || p.y !== curY);
        if (exitPortal) {
          const exitKey = cellKey(exitPortal.x, exitPortal.y);
          const exitTime = arrivalTime + PORTAL_WARP_DURATION;
          if (portalTriggerTimes[exitKey] === undefined || exitTime < portalTriggerTimes[exitKey]) {
            portalTriggerTimes[exitKey] = exitTime;
          }
          queue.push({
            x: exitPortal.x,
            y: exitPortal.y,
            dir: ray.dir,
            startTime: exitTime,
            wave: ray.wave + 1,
            sourceKind: ray.sourceKind,
            color: curColor,
            originKey: exitKey,
          });
        }
        break;
      }

      if (cell.kind === 'mirror') {
        const orientation = mirrors[k] ?? cell.initial;
        const nextDir = reflectDir(ray.dir, orientation);
        if (nextDir === null) {
          const faceOffset = 0.24;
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
            color: curColor,
            exitsGrid: false,
          });
          events.push({
            kind: 'block',
            x: endX,
            y: endY,
            time: endTime,
            sourceKind: ray.sourceKind,
            color: curColor,
            blockedByMirror: true,
          });
          break;
        }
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
          color: curColor,
          exitsGrid: false,
        });
        events.push({
          kind: 'reflect',
          x: curX,
          y: curY,
          time: arrivalTime,
          sourceKind: ray.sourceKind,
          color: curColor,
        });
        queue.push({
          x: curX,
          y: curY,
          dir: nextDir,
          startTime: arrivalTime,
          wave: ray.wave,
          sourceKind: ray.sourceKind,
          color: curColor,
          originKey: k,
        });
        break;
      }

      if (cell.kind === 'obstacle' || cell.kind === 'emitter') {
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
          color: curColor,
          exitsGrid: false,
        });
        events.push({
          kind: 'block',
          x: endX,
          y: endY,
          time: endTime,
          sourceKind: ray.sourceKind,
          color: curColor,
        });
        break;
      }

      if (cell.kind === 'absorber') {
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
          color: curColor,
          exitsGrid: false,
        });
        events.push({
          kind: 'absorber-hit',
          x: curX,
          y: curY,
          time: endTime,
          sourceKind: ray.sourceKind,
          color: curColor,
        });

        const required = cell.requiredHits ?? 1;
        const sigs = absorberHitSignatures.get(k) ?? new Set<string>();
        sigs.add(`${ray.originKey}:${ray.dir}`);
        absorberHitSignatures.set(k, sigs);
        absorberHitCounts[k] = sigs.size;

        if (absorberHitTimes[k] === undefined || endTime < absorberHitTimes[k]) {
          absorberHitTimes[k] = endTime;
        }

        if (!firedAbsorbers.has(k) && sigs.size >= required) {
          firedAbsorbers.add(k);
          const fireTime = endTime + ABSORBER_CHARGE_DURATION;
          absorberFireTimes[k] = fireTime;
          events.push({
            kind: 'absorber-fire',
            x: curX,
            y: curY,
            time: fireTime,
            sourceKind: 'absorber',
            color: curColor,
          });
          for (const emitDir of cell.emitDirs) {
            queue.push({
              x: curX,
              y: curY,
              dir: emitDir,
              startTime: fireTime,
              wave: ray.wave + 1,
              sourceKind: 'absorber',
              color: curColor === 'white' ? 'white' : curColor,
              originKey: k,
            });
          }
        }
        break;
      }

      if (cell.kind === 'combiner') {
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
          color: curColor,
          exitsGrid: false,
        });
        events.push({
          kind: 'combiner-hit',
          x: curX,
          y: curY,
          time: endTime,
          sourceKind: ray.sourceKind,
          color: curColor,
        });

        const required = cell.requiredHits ?? 2;
        const map = combinerInputSigs.get(k) ?? new Map<string, BeamColor>();
        map.set(`${ray.originKey}:${ray.dir}`, curColor);
        combinerInputSigs.set(k, map);
        const colors = Array.from(map.values());
        combinerInputColors[k] = colors;

        if (!firedCombiners.has(k) && colors.length >= required) {
          firedCombiners.add(k);
          const mixed = mixBeamColors(colors);
          combinerOutputColor[k] = mixed;
          const fireTime = endTime + COMBINER_CHARGE_DURATION;
          combinerFireTimes[k] = fireTime;
          events.push({
            kind: 'combiner-fire',
            x: curX,
            y: curY,
            time: fireTime,
            sourceKind: 'combiner',
            color: mixed,
          });
          for (const emitDir of cell.emitDirs) {
            queue.push({
              x: curX,
              y: curY,
              dir: emitDir,
              startTime: fireTime,
              wave: ray.wave + 1,
              sourceKind: 'combiner',
              color: mixed,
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
    if (seg.endTime > totalDuration) totalDuration = seg.endTime;
  }
  for (const t of Object.values(absorberFireTimes)) {
    if (t > totalDuration) totalDuration = t;
  }
  for (const t of Object.values(combinerFireTimes)) {
    if (t > totalDuration) totalDuration = t;
  }

  const activatedTargets = totalTargetKeys.filter((k) => targetHitTimes[k] !== undefined);
  const wrongColorTargets = Array.from(wrongColorTargetSet);
  const chargedAbsorbers = Array.from(firedAbsorbers);
  events.sort((a, b) => a.time - b.time);

  return {
    segments,
    events,
    activatedTargets,
    totalTargets: totalTargetKeys.length,
    wrongColorTargets,
    chargedAbsorbers,
    absorberHitCounts,
    absorberHitTimes,
    absorberFireTimes,
    combinerInputColors,
    combinerOutputColor,
    combinerFireTimes,
    targetHitTimes,
    portalTriggerTimes,
    totalDuration,
    solved: totalTargetKeys.length > 0 && activatedTargets.length === totalTargetKeys.length,
  };
}

/**
 * Computes the exact minimum number of actions (mirror flips + filter color cycle taps)
 * needed to solve a level. Uses fast branch-and-bound / iterative deepening.
 */
export function findOptimalMoveCount(level: LevelDef, maxStates = 65536): number | null {
  const rotatableMirrors: string[] = [];
  const changeableFilters: Array<{ key: string; initial: FilterColor }> = [];

  for (const cell of level.cells) {
    if (cell.kind === 'mirror' && !cell.fixed) {
      rotatableMirrors.push(cellKey(cell.x, cell.y));
    } else if (cell.kind === 'filter' && !cell.fixed) {
      changeableFilters.push({ key: cellKey(cell.x, cell.y), initial: cell.initialColor });
    }
  }

  const totalMirrorStates = Math.pow(4, rotatableMirrors.length);
  const totalFilterStates = Math.pow(3, changeableFilters.length);
  if (totalMirrorStates * totalFilterStates > maxStates) {
    return null;
  }

  const baseMirrors = createInitialMirrors(level);
  const baseFilters = createInitialFilters(level);
  const workingM: MirrorMap = { ...baseMirrors };
  const workingF: FilterMap = { ...baseFilters };

  // Compute max possible cost (up to 3 CW rotations per mirror, up to 2 per filter cycle)
  const maxCost = rotatableMirrors.length * 3 + changeableFilters.length * 2;

  for (let budget = 0; budget <= maxCost; budget++) {
    let found = false;

    const searchFilters = (fIdx: number, remBudget: number) => {
      if (found) return;
      if (fIdx === changeableFilters.length) {
        if (remBudget === 0) {
          if (simulateLaser(level, workingM, workingF).solved) {
            found = true;
          }
        }
        return;
      }
      const f = changeableFilters[fIdx];
      const baseIdx = FILTER_CYCLE.indexOf(f.initial);
      for (let taps = 0; taps <= 2; taps++) {
        if (taps > remBudget) break;
        workingF[f.key] = FILTER_CYCLE[(baseIdx + taps) % 3];
        searchFilters(fIdx + 1, remBudget - taps);
        if (found) return;
      }
      workingF[f.key] = f.initial;
    };

    const searchMirrors = (mIdx: number, remBudget: number) => {
      if (found) return;
      if (mIdx === rotatableMirrors.length) {
        searchFilters(0, remBudget);
        return;
      }
      const remainingMirrors = rotatableMirrors.length - mIdx - 1;
      const maxRemaining = remainingMirrors * 3 + changeableFilters.length * 2;
      const k = rotatableMirrors[mIdx];
      const orig = workingM[k];

      let cur = orig;
      for (let rot = 0; rot <= 3; rot++) {
        if (rot > remBudget) break;
        if (maxRemaining >= remBudget - rot) {
          workingM[k] = cur;
          searchMirrors(mIdx + 1, remBudget - rot);
          if (found) {
            workingM[k] = orig;
            return;
          }
        }
        cur = rotateMirrorCW(cur);
      }
      workingM[k] = orig;
    };

    searchMirrors(0, budget);
    if (found) return budget;
  }

  return null;
}

export function isValidMove(level: LevelDef, x: number, y: number): boolean {
  const cell = level.cells.find((c) => c.x === x && c.y === y);
  if (!cell) return false;
  if (cell.kind === 'mirror' && !cell.fixed) return true;
  if (cell.kind === 'filter' && !cell.fixed) return true;
  return false;
}

export function countRotatableMirrors(level: LevelDef): number {
  return level.cells.filter((c) => c.kind === 'mirror' && !c.fixed).length;
}

/**
 * Pure diagnostic helper explaining why a laser run missed.
 */
export function analyzeNearMiss(
  level: LevelDef,
  simulation: SimulationResult,
  unplacedCount = 0
): NearMissInfo | null {
  if (simulation.solved) {
    return null;
  }

  // 0. Wrong color hit a colored target!
  if (simulation.wrongColorTargets.length > 0) {
    const wk = simulation.wrongColorTargets[0];
    const [wx, wy] = wk.split(',').map(Number);
    const cell = level.cells.find((c) => c.x === wx && c.y === wy);
    if (cell && cell.kind === 'target' && cell.requiredColor) {
      const palette = BEAM_PALETTES[cell.requiredColor];
      const recipe = getColorRecipeLabel(cell.requiredColor);
      return {
        kind: 'wrong-color',
        message: recipe
          ? `Needs ${palette.name} (${recipe})`
          : `Needs ${palette.name} beam`,
        focusPoint: { x: wx, y: wy },
      };
    }
  }

  // 1. Overcharged absorber partially hit
  for (const cell of level.cells) {
    if (cell.kind !== 'absorber') continue;
    const req = cell.requiredHits ?? 1;
    const k = cellKey(cell.x, cell.y);
    const hits = simulation.absorberHitCounts[k] ?? 0;
    if (req > 1 && hits > 0 && hits < req) {
      const need = req - hits;
      return {
        kind: 'overcharge-partial',
        message: `Absorber needs ${need} more ${need === 1 ? 'beam' : 'beams'}`,
        focusPoint: { x: cell.x, y: cell.y },
      };
    }
  }

  // 2. Combiner partially hit
  for (const cell of level.cells) {
    if (cell.kind !== 'combiner') continue;
    const req = cell.requiredHits ?? 2;
    const k = cellKey(cell.x, cell.y);
    const hits = simulation.combinerInputColors[k]?.length ?? 0;
    if (hits > 0 && hits < req) {
      const need = req - hits;
      return {
        kind: 'combiner-partial',
        message: `Combiner needs ${need} more ${need === 1 ? 'color' : 'colors'}`,
        focusPoint: { x: cell.x, y: cell.y },
      };
    }
  }

  const unlitTargets = level.cells.filter(
    (c) => c.kind === 'target' && !simulation.activatedTargets.includes(cellKey(c.x, c.y))
  );
  if (unlitTargets.length === 0) {
    return null;
  }

  // 2b. Beam hit the dark non-reflective back side of a mirror
  const backBlocked = simulation.events.find((ev) => ev.kind === 'block' && ev.blockedByMirror);
  if (backBlocked) {
    return {
      kind: 'blocked-align',
      message: 'Beam hit mirror back — rotate its silver edge',
      focusPoint: { x: backBlocked.x, y: backBlocked.y },
      targetPoint: { x: unlitTargets[0].x, y: unlitTargets[0].y },
    };
  }

  // 3. Blocked along target row/col
  let bestBlocked: {
    dist: number;
    focus: { x: number; y: number };
    target: { x: number; y: number };
  } | null = null;

  for (const ev of simulation.events) {
    if (ev.kind !== 'block') continue;
    for (const t of unlitTargets) {
      if (Math.abs(ev.y - t.y) < 0.45 || Math.abs(ev.x - t.x) < 0.45) {
        const dist = Math.hypot(ev.x - t.x, ev.y - t.y);
        if (!bestBlocked || dist < bestBlocked.dist) {
          bestBlocked = {
            dist,
            focus: { x: ev.x, y: ev.y },
            target: { x: t.x, y: t.y },
          };
        }
      }
    }
  }

  if (bestBlocked) {
    return {
      kind: 'blocked-align',
      message:
        bestBlocked.dist <= 2.5
          ? 'Blocked right before target'
          : 'Path blocked along target line',
      focusPoint: bestBlocked.focus,
      targetPoint: bestBlocked.target,
    };
  }

  // 4. Beam passed within 1.65 cells of an unlit target
  let bestClose: {
    dist: number;
    focus: { x: number; y: number };
    target: { x: number; y: number };
  } | null = null;

  for (const seg of simulation.segments) {
    for (const t of unlitTargets) {
      const dx = seg.toX - seg.fromX;
      const dy = seg.toY - seg.fromY;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 0.001) continue;
      const proj = Math.max(
        0,
        Math.min(1, ((t.x - seg.fromX) * dx + (t.y - seg.fromY) * dy) / lenSq)
      );
      const px = seg.fromX + dx * proj;
      const py = seg.fromY + dy * proj;
      const dist = Math.hypot(t.x - px, t.y - py);
      if (dist > 0.2 && dist <= 1.65) {
        if (!bestClose || dist < bestClose.dist) {
          bestClose = {
            dist,
            focus: { x: px, y: py },
            target: { x: t.x, y: t.y },
          };
        }
      }
    }
  }

  if (bestClose) {
    return {
      kind: 'row-col-miss',
      message: 'So close — adjust a mirror angle',
      focusPoint: bestClose.focus,
      targetPoint: bestClose.target,
    };
  }

  // 5. Uncharged absorber
  const unchargedAbsorber = level.cells.find(
    (c) => c.kind === 'absorber' && !simulation.chargedAbsorbers.includes(cellKey(c.x, c.y))
  );
  if (unchargedAbsorber) {
    const req = unchargedAbsorber.kind === 'absorber' ? unchargedAbsorber.requiredHits ?? 1 : 1;
    return {
      kind: 'uncharged-absorber',
      message:
        req > 1
          ? `Overcharge absorber needs ${req} beams`
          : 'Charge the absorber to unlock the path',
      focusPoint: { x: unchargedAbsorber.x, y: unchargedAbsorber.y },
    };
  }

  // 6. Uncharged combiner
  const unchargedCombiner = level.cells.find(
    (c) =>
      c.kind === 'combiner' &&
      simulation.combinerFireTimes[cellKey(c.x, c.y)] === undefined
  );
  if (unchargedCombiner) {
    return {
      kind: 'combiner-partial',
      message: 'Send two colors into the combiner',
      focusPoint: { x: unchargedCombiner.x, y: unchargedCombiner.y },
    };
  }

  if (unplacedCount > 0) {
    return {
      kind: 'unplaced-items',
      message: `${unplacedCount} ${unplacedCount === 1 ? 'item' : 'items'} left in tray to place`,
    };
  }

  const remaining = unlitTargets.length;
  return {
    kind: 'generic',
    message: `${remaining} ${remaining === 1 ? 'target' : 'targets'} remaining`,
  };
}

/**
 * Returns a single gentle hint step (place a tray item, cycle a filter,
 * or flip a mirror) that differs from the verified solution.
 */
export function findOneHintTarget(
  level: LevelDef,
  mirrors: MirrorMap,
  filters?: FilterMap,
  placed?: PlacedItemMap
): HintTarget | null {
  // 1. Check unplaced or misplaced tray items first
  if (level.tray && level.solutionPlacements && placed) {
    const byItemId = new Map<string, { x: number; y: number; key: string }>();
    for (const [k, p] of Object.entries(placed)) {
      byItemId.set(p.itemId, { x: p.x, y: p.y, key: k });
    }
    const trayMap = new Map(level.tray.map((t) => [t.id, t]));
    for (const sp of level.solutionPlacements) {
      const targetKey = cellKey(sp.x, sp.y);
      const cur = byItemId.get(sp.itemId);
      const def = trayMap.get(sp.itemId);
      if (!cur || cur.x !== sp.x || cur.y !== sp.y) {
        return {
          kind: 'place',
          key: targetKey,
          itemId: sp.itemId,
          orientation: sp.orientation ?? (def?.kind === 'mirror' ? def.initial : undefined),
          filterColor: sp.filterColor ?? (def?.kind === 'filter' ? def.initialColor : undefined),
        };
      }
      // Placed at the right spot — check orientation / color!
      if (def?.kind === 'mirror') {
        const want = sp.orientation ?? def.initial;
        if (mirrors[targetKey] && mirrors[targetKey] !== want) {
          return { kind: 'mirror', key: targetKey };
        }
      } else if (def?.kind === 'filter' && filters) {
        const want = sp.filterColor ?? def.initialColor;
        if (filters[targetKey] && filters[targetKey] !== want) {
          return { kind: 'filter', key: targetKey };
        }
      }
    }
  }

  // 2. Check pre-placed changeable filters
  if (level.solutionFilters && filters) {
    for (const [k, targetColor] of Object.entries(level.solutionFilters)) {
      if (filters[k] && filters[k] !== targetColor) {
        return { kind: 'filter', key: k };
      }
    }
  }

  // 3. Check pre-placed rotatable mirrors
  if (level.solutionMirrors) {
    const solvedMap = applySolutionMirrors(level, level.solutionMirrors);
    const rotatable = level.cells.filter((c) => c.kind === 'mirror' && !c.fixed);
    for (const m of rotatable) {
      const k = cellKey(m.x, m.y);
      if (mirrors[k] && solvedMap[k] && mirrors[k] !== solvedMap[k]) {
        return { kind: 'mirror', key: k, orientation: solvedMap[k] };
      }
    }
  }
  return null;
}

/** Legacy convenience wrapper returning only a mirror key if applicable. */
export function findOneHintMirror(level: LevelDef, mirrors: MirrorMap): string | null {
  const hint = findOneHintTarget(level, mirrors);
  return hint?.kind === 'mirror' ? hint.key : null;
}
