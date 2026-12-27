import {
  BeamColor,
  ChapterId,
  Dir,
  FilterColor,
  LevelCell,
  LevelDef,
  MirrorOrientation,
  mirrorRotationDistance,
  PortalCell,
  rotateMirrorCCW,
  SolutionPlacement,
  TrayItemDef,
  TutorialId,
} from './types';
import { mixBeamColors } from './colors';

type SlashMirror = '/' | '\\';
type RawMirrorCell = { x: number; y: number; kind: 'mirror'; initial: SlashMirror; fixed?: boolean };
type RawCell = Exclude<LevelCell, { kind: 'mirror' }> | RawMirrorCell;

/* ==================== Compact Optical Cell Builders ==================== */
const E = (x: number, y: number, dir: Dir, color?: BeamColor): RawCell =>
  color ? { x, y, kind: 'emitter', dir, color } : { x, y, kind: 'emitter', dir };
const M = (x: number, y: number, initial: SlashMirror): RawCell => ({
  x,
  y,
  kind: 'mirror',
  initial,
});
const F = (x: number, y: number, initial: SlashMirror): RawCell => ({
  x,
  y,
  kind: 'mirror',
  initial,
  fixed: true,
});
const T = (x: number, y: number, requiredColor?: BeamColor): RawCell =>
  requiredColor ? { x, y, kind: 'target', requiredColor } : { x, y, kind: 'target' };
const O = (x: number, y: number): RawCell => ({ x, y, kind: 'obstacle' });
const A = (x: number, y: number, emitDirs: Dir[], requiredHits?: number): RawCell =>
  requiredHits && requiredHits > 1
    ? { x, y, kind: 'absorber', emitDirs, requiredHits }
    : { x, y, kind: 'absorber', emitDirs };
const FL = (x: number, y: number, initialColor: FilterColor, fixed?: boolean): RawCell =>
  fixed
    ? { x, y, kind: 'filter', initialColor, fixed: true }
    : { x, y, kind: 'filter', initialColor };
const C = (x: number, y: number, emitDirs: Dir[], requiredHits?: number): RawCell =>
  requiredHits && requiredHits > 2
    ? { x, y, kind: 'combiner', emitDirs, requiredHits }
    : { x, y, kind: 'combiner', emitDirs };
const P = (x: number, y: number, pairId: string): RawCell => ({
  x,
  y,
  kind: 'portal',
  pairId,
});

/* ==================== Exact Optical Symmetry Transforms ==================== */
const ROT_DIR: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const FLIP_X_DIR: Record<Dir, Dir> = { N: 'N', S: 'S', E: 'W', W: 'E' };

function transformCoord(
  x: number,
  y: number,
  size: number,
  rot: number,
  flipX: boolean
): { x: number; y: number } {
  let tx = x;
  let ty = y;
  if (flipX) tx = size - 1 - tx;
  for (let r = 0; r < ((rot % 4) + 4) % 4; r++) {
    const nx = size - 1 - ty;
    const ny = tx;
    tx = nx;
    ty = ny;
  }
  return { x: tx, y: ty };
}

function transformDir(dir: Dir, rot: number, flipX: boolean): Dir {
  let d = flipX ? FLIP_X_DIR[dir] : dir;
  for (let r = 0; r < ((rot % 4) + 4) % 4; r++) d = ROT_DIR[d];
  return d;
}

function transformMirror(o: SlashMirror, rot: number, flipX: boolean): SlashMirror {
  const flips = (flipX ? 1 : 0) + (rot % 2 === 1 ? 1 : 0);
  if (flips % 2 === 1) return o === '/' ? '\\' : '/';
  return o;
}

function transformCells(
  cells: RawCell[],
  size: number,
  rot: number,
  flipX: boolean
): RawCell[] {
  return cells.map((cell) => {
    const p = transformCoord(cell.x, cell.y, size, rot, flipX);
    if (cell.kind === 'emitter') {
      return { ...cell, x: p.x, y: p.y, dir: transformDir(cell.dir, rot, flipX) };
    }
    if (cell.kind === 'mirror') {
      return {
        ...cell,
        x: p.x,
        y: p.y,
        initial: transformMirror(cell.initial, rot, flipX),
      };
    }
    if (cell.kind === 'absorber') {
      return {
        ...cell,
        x: p.x,
        y: p.y,
        emitDirs: cell.emitDirs.map((d) => transformDir(d, rot, flipX)),
      };
    }
    if (cell.kind === 'combiner') {
      return {
        ...cell,
        x: p.x,
        y: p.y,
        emitDirs: cell.emitDirs.map((d) => transformDir(d, rot, flipX)),
      };
    }
    return { ...cell, x: p.x, y: p.y };
  });
}

function transformSolutionKeys(
  keys: string[],
  size: number,
  rot: number,
  flipX: boolean
): string[] {
  return keys.map((k) => {
    const [x, y] = k.split(',').map(Number);
    const p = transformCoord(x, y, size, rot, flipX);
    return `${p.x},${p.y}`;
  });
}

function transformSolutionFilters(
  filters: Record<string, FilterColor> | undefined,
  size: number,
  rot: number,
  flipX: boolean
): Record<string, FilterColor> | undefined {
  if (!filters) return undefined;
  const out: Record<string, FilterColor> = {};
  for (const [k, c] of Object.entries(filters)) {
    const [x, y] = k.split(',').map(Number);
    const p = transformCoord(x, y, size, rot, flipX);
    out[`${p.x},${p.y}`] = c;
  }
  return out;
}

function flipOrientation(o: SlashMirror): SlashMirror {
  return o === '/' ? '\\' : '/';
}

const SLASH_DIR_DELTA: Record<Dir, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

function reflectSlash(dir: Dir, slash: SlashMirror): Dir {
  if (slash === '/') {
    return dir === 'E' ? 'N' : dir === 'N' ? 'E' : dir === 'W' ? 'S' : 'W';
  }
  return dir === 'E' ? 'S' : dir === 'S' ? 'E' : dir === 'W' ? 'N' : 'W';
}

function resolveQuad(slash: SlashMirror, inDir: Dir | undefined): MirrorOrientation {
  if (slash === '/') {
    return inDir === 'E' || inDir === 'S' ? 'NW' : inDir === 'W' || inDir === 'N' ? 'SE' : 'NW';
  }
  return inDir === 'W' || inDir === 'S' ? 'NE' : inDir === 'E' || inDir === 'N' ? 'SW' : 'NE';
}

function traceSolvedMirrorIncomingDirs(spec: RawSpec): Record<string, Dir> {
  const solSet = new Set(spec.solution);
  const grid = new Map<string, RawCell>();
  const portalPairs = new Map<string, PortalCell[]>();
  const queue: Array<{ x: number; y: number; dir: Dir; color: BeamColor; originKey: string; wave: number }> = [];

  for (const c of spec.cells) {
    const k = `${c.x},${c.y}`;
    grid.set(k, c);
    if (c.kind === 'emitter') {
      queue.push({ x: c.x, y: c.y, dir: c.dir, color: c.color ?? 'white', originKey: k, wave: 0 });
    } else if (c.kind === 'portal') {
      const list = portalPairs.get(c.pairId) ?? [];
      list.push(c);
      portalPairs.set(c.pairId, list);
    }
  }

  const incoming: Record<string, Dir> = {};
  const visited = new Set<string>();
  const absSigs = new Map<string, Set<string>>();
  const firedAbs = new Set<string>();
  const combSigs = new Map<string, Map<string, BeamColor>>();
  const firedComb = new Set<string>();

  while (queue.length > 0) {
    const ray = queue.shift()!;
    if (ray.wave > 20) continue;
    const sig = `${ray.x},${ray.y},${ray.dir},${ray.color}`;
    if (visited.has(sig)) continue;
    visited.add(sig);

    const { dx, dy } = SLASH_DIR_DELTA[ray.dir];
    let cx = ray.x;
    let cy = ray.y;
    let col = ray.color;

    while (true) {
      cx += dx;
      cy += dy;
      if (cx < 0 || cx >= spec.size || cy < 0 || cy >= spec.size) break;
      const k = `${cx},${cy}`;
      const cell = grid.get(k);
      if (!cell) continue;
      if (cell.kind === 'target') continue;
      if (cell.kind === 'obstacle' || cell.kind === 'emitter') break;
      if (cell.kind === 'filter') {
        col = spec.solutionFilters?.[k] ?? cell.initialColor;
        continue;
      }
      if (cell.kind === 'portal') {
        const peer = (portalPairs.get(cell.pairId) ?? []).find((p) => p.x !== cx || p.y !== cy);
        if (peer) {
          queue.push({ x: peer.x, y: peer.y, dir: ray.dir, color: col, originKey: `${peer.x},${peer.y}`, wave: ray.wave + 1 });
        }
        break;
      }
      if (cell.kind === 'mirror') {
        if (!incoming[k]) incoming[k] = ray.dir;
        const solvedSlash = solSet.has(k) ? flipOrientation(cell.initial) : cell.initial;
        queue.push({ x: cx, y: cy, dir: reflectSlash(ray.dir, solvedSlash), color: col, originKey: k, wave: ray.wave });
        break;
      }
      if (cell.kind === 'absorber') {
        const req = cell.requiredHits ?? 1;
        const set = absSigs.get(k) ?? new Set<string>();
        set.add(`${ray.originKey}:${ray.dir}`);
        absSigs.set(k, set);
        if (!firedAbs.has(k) && set.size >= req) {
          firedAbs.add(k);
          for (const d of cell.emitDirs) {
            queue.push({ x: cx, y: cy, dir: d, color: col, originKey: k, wave: ray.wave + 1 });
          }
        }
        break;
      }
      if (cell.kind === 'combiner') {
        const req = cell.requiredHits ?? 2;
        const map = combSigs.get(k) ?? new Map<string, BeamColor>();
        map.set(`${ray.originKey}:${ray.dir}`, col);
        combSigs.set(k, map);
        const cols = Array.from(map.values());
        if (!firedComb.has(k) && cols.length >= req) {
          firedComb.add(k);
          const mixed = mixBeamColors(cols);
          for (const d of cell.emitDirs) {
            queue.push({ x: cx, y: cy, dir: d, color: mixed, originKey: k, wave: ray.wave + 1 });
          }
        }
        break;
      }
    }
  }
  return incoming;
}

const COLOR_CYCLE: readonly FilterColor[] = ['red', 'blue', 'yellow'];
function filterTaps(from: FilterColor, to: FilterColor): number {
  return (COLOR_CYCLE.indexOf(to) - COLOR_CYCLE.indexOf(from) + 3) % 3;
}

interface SpecOptions {
  solutionFilters?: Record<string, FilterColor>;
  tutorialId?: TutorialId;
  rot?: number;
  flipX?: boolean;
  extra?: RawCell[];
  /** Number of removable optical pieces lifted into the player tray (auto-selected cleanly) */
  trayCount?: number;
  /** Prefer lifting specific cell coordinates into the tray ("x,y") */
  trayKeys?: string[];
  parOverride?: number;
}

interface RawSpec {
  chapter: ChapterId;
  chapterTitle: string;
  size: number;
  cells: RawCell[];
  solution: string[];
  solutionFilters?: Record<string, FilterColor>;
  trayCount: number;
  trayKeys?: string[];
  parOverride?: number;
  tutorialId?: TutorialId;
}

function makeSpec(
  chapter: ChapterId,
  chapterTitle: string,
  size: number,
  cells: RawCell[],
  solution: string[],
  options?: SpecOptions
): RawSpec {
  const rot = options?.rot ?? 0;
  const flipX = options?.flipX ?? false;

  let finalCells = transformCells(cells, size, rot, flipX);
  const finalSol = transformSolutionKeys(solution, size, rot, flipX);
  const finalFilters = transformSolutionFilters(options?.solutionFilters, size, rot, flipX);
  const finalTrayKeys = options?.trayKeys
    ? transformSolutionKeys(options.trayKeys, size, rot, flipX)
    : undefined;

  if (options?.extra) {
    finalCells = [...finalCells, ...options.extra];
  }

  return {
    chapter,
    chapterTitle,
    size,
    cells: finalCells,
    solution: finalSol,
    solutionFilters: finalFilters,
    trayCount: options?.trayCount ?? 1,
    trayKeys: finalTrayKeys,
    parOverride: options?.parOverride,
    tutorialId: options?.tutorialId,
  };
}

/**
 * Converts a RawSpec into a playable LevelDef, lifting selected optical pieces
 * into the interactive player tray with exact verified `solutionPlacements`.
 */
function finalizeLevel(spec: RawSpec, id: number): LevelDef {
  const solSet = new Set(spec.solution);
  const solvedInDirs = traceSolvedMirrorIncomingDirs(spec);
  const trayKeys = new Set<string>();

  if (spec.trayKeys && spec.trayKeys.length > 0) {
    for (const k of spec.trayKeys) trayKeys.add(k);
  } else if (spec.trayCount > 0) {
    // Prefer lifting a mix of rotatable mirrors, changeable filters, absorbers, combiners, portals
    const candidates = spec.cells.filter((c) => {
      if (c.kind === 'mirror' && !c.fixed) return true;
      if (c.kind === 'filter' && !c.fixed) return true;
      if (c.kind === 'absorber') return true;
      if (c.kind === 'combiner') return true;
      if (c.kind === 'portal') return true;
      return false;
    });

    const priority = (c: RawCell): number => {
      if (c.kind === 'combiner') return 0;
      if (c.kind === 'absorber') return 1;
      if (c.kind === 'portal') return 2;
      if (c.kind === 'filter') return 3;
      return 4;
    };
    const ordered = [...candidates].sort((a, b) => priority(a) - priority(b));

    for (let i = 0; i < Math.min(spec.trayCount, ordered.length); i++) {
      trayKeys.add(`${ordered[i].x},${ordered[i].y}`);
    }
  }

  const boardCells: LevelCell[] = [];
  const tray: TrayItemDef[] = [];
  const solutionPlacements: SolutionPlacement[] = [];
  const boardSolutionMirrors: Record<string, MirrorOrientation> = {};
  const boardFilters: Record<string, FilterColor> = {};

  let trayIdx = 1;
  for (const c of spec.cells) {
    const k = `${c.x},${c.y}`;
    if (trayKeys.has(k)) {
      const itemId = `t${trayIdx++}`;
      if (c.kind === 'mirror' && !c.fixed) {
        const solvedSlash = solSet.has(k) ? flipOrientation(c.initial) : c.initial;
        const solvedQuad = resolveQuad(solvedSlash, solvedInDirs[k]);
        const initialQuad = solSet.has(k) ? rotateMirrorCCW(solvedQuad) : solvedQuad;
        tray.push({ id: itemId, kind: 'mirror', initial: initialQuad });
        solutionPlacements.push({ itemId, x: c.x, y: c.y, orientation: solvedQuad });
      } else if (c.kind === 'filter' && !c.fixed) {
        const solvedColor = spec.solutionFilters?.[k] ?? c.initialColor;
        tray.push({ id: itemId, kind: 'filter', initialColor: c.initialColor });
        solutionPlacements.push({ itemId, x: c.x, y: c.y, filterColor: solvedColor });
      } else if (c.kind === 'absorber') {
        tray.push({
          id: itemId,
          kind: 'absorber',
          emitDirs: c.emitDirs,
          requiredHits: c.requiredHits,
        });
        solutionPlacements.push({ itemId, x: c.x, y: c.y });
      } else if (c.kind === 'combiner') {
        tray.push({
          id: itemId,
          kind: 'combiner',
          emitDirs: c.emitDirs,
          requiredHits: c.requiredHits,
        });
        solutionPlacements.push({ itemId, x: c.x, y: c.y });
      } else if (c.kind === 'portal') {
        tray.push({ id: itemId, kind: 'portal', pairId: c.pairId });
        solutionPlacements.push({ itemId, x: c.x, y: c.y });
      } else if (c.kind !== 'mirror') {
        boardCells.push(c);
      }
    } else {
      if (c.kind === 'mirror') {
        const solvedSlash = solSet.has(k) ? flipOrientation(c.initial) : c.initial;
        const solvedQuad = resolveQuad(solvedSlash, solvedInDirs[k]);
        const initialQuad = c.fixed
          ? solvedQuad
          : solSet.has(k)
            ? rotateMirrorCCW(solvedQuad)
            : solvedQuad;
        boardCells.push({
          x: c.x,
          y: c.y,
          kind: 'mirror',
          initial: initialQuad,
          ...(c.fixed ? { fixed: true } : {}),
        });
        if (!c.fixed && initialQuad !== solvedQuad) {
          boardSolutionMirrors[k] = solvedQuad;
        }
      } else {
        boardCells.push(c);
        if (spec.solutionFilters?.[k]) boardFilters[k] = spec.solutionFilters[k];
      }
    }
  }

  // Compute par moves cleanly: placements + mirror CW rotations + filter cycle taps
  let par = solutionPlacements.length;
  for (const [k, targetOrient] of Object.entries(boardSolutionMirrors)) {
    const mCell = boardCells.find((c) => c.kind === 'mirror' && `${c.x},${c.y}` === k);
    if (mCell && mCell.kind === 'mirror' && !mCell.fixed) {
      par += mirrorRotationDistance(mCell.initial, targetOrient);
    }
  }
  for (const sp of solutionPlacements) {
    const def = tray.find((t) => t.id === sp.itemId);
    if (def?.kind === 'mirror' && sp.orientation) {
      par += mirrorRotationDistance(def.initial, sp.orientation);
    } else if (def?.kind === 'filter' && sp.filterColor && sp.filterColor !== def.initialColor) {
      par += filterTaps(def.initialColor, sp.filterColor);
    }
  }
  for (const [k, targetColor] of Object.entries(boardFilters)) {
    const fCell = boardCells.find((c) => c.kind === 'filter' && `${c.x},${c.y}` === k);
    if (fCell && fCell.kind === 'filter' && !fCell.fixed) {
      par += filterTaps(fCell.initialColor, targetColor);
    }
  }

  return {
    id,
    chapter: spec.chapter,
    chapterTitle: spec.chapterTitle,
    size: spec.size,
    parMoves: Math.max(1, spec.parOverride ?? par),
    cells: boardCells,
    tray: tray.length > 0 ? tray : undefined,
    solutionMirrors: Object.keys(boardSolutionMirrors).length > 0 ? boardSolutionMirrors : undefined,
    solutionFilters: Object.keys(boardFilters).length > 0 ? boardFilters : undefined,
    solutionPlacements: solutionPlacements.length > 0 ? solutionPlacements : undefined,
    tutorialId: spec.tutorialId,
  };
}

export const CHAPTERS = [
  { id: 'reflection', number: '01', title: 'Reflection', range: [1, 10] as const },
  { id: 'obstacles', number: '02', title: 'Obstacles', range: [11, 20] as const },
  { id: 'absorption', number: '03', title: 'Absorption', range: [21, 30] as const },
  { id: 'filters', number: '04', title: 'Color Filters', range: [31, 42] as const },
  { id: 'portals', number: '05', title: 'Portals', range: [43, 54] as const },
  { id: 'overcharge', number: '06', title: 'Overcharge', range: [55, 66] as const },
  { id: 'mixing', number: '07', title: 'Color Mixing', range: [67, 78] as const },
  { id: 'spectrum', number: '08', title: 'Spectrum', range: [79, 88] as const },
  { id: 'fusion', number: '09', title: 'Twin Fusion', range: [89, 95] as const },
  { id: 'mastery', number: '10', title: 'Mastery', range: [96, 100] as const },
] as const;

const RAW_LEVELS: RawSpec[] = [
  // =========================================================================
  // 01. REFLECTION (Levels 1–10) — Only emitters, mirrors, targets
  // =========================================================================
  // 1: Basic single mirror rotation (no tray so player learns flip first)
  makeSpec('reflection', 'Reflection', 5, [E(0, 2, 'E'), M(3, 2, '\\'), T(3, 0)], ['3,2'], {
    trayCount: 0,
    tutorialId: 'mirrors',
  }),
  // 2: Introduces tray placement!
  makeSpec('reflection', 'Reflection', 5, [E(0, 1, 'E'), M(3, 1, '/'), M(3, 3, '\\'), T(1, 3)], ['3,1', '3,3'], {
    trayKeys: ['3,1'],
    tutorialId: 'placement',
  }),
  // 3
  makeSpec('reflection', 'Reflection', 5, [E(0, 4, 'E'), M(2, 4, '\\'), M(2, 2, '\\'), M(4, 2, '\\'), T(4, 0)], ['2,4', '2,2', '4,2'], {
    trayCount: 1,
  }),
  // 4
  makeSpec('reflection', 'Reflection', 5, [E(0, 0, 'E'), M(4, 0, '/'), M(4, 2, '\\'), M(1, 2, '\\'), M(1, 4, '/'), T(3, 4)], ['4,0', '4,2', '1,2', '1,4'], {
    trayCount: 1,
  }),
  // 5: Two targets pass-through
  makeSpec('reflection', 'Reflection', 5, [E(0, 2, 'E'), T(2, 2), M(4, 2, '\\'), M(4, 0, '/'), T(1, 0)], ['4,2', '4,0'], {
    trayCount: 1,
    tutorialId: 'circuits',
  }),
  // 6: Rotated L-path with decoy mirror
  makeSpec('reflection', 'Reflection', 5, [E(0, 0, 'E'), M(3, 0, '/'), T(3, 2), M(3, 4, '\\'), T(0, 4)], ['3,0', '3,4'], {
    rot: 1,
    trayCount: 1,
    extra: [M(1, 1, '/')],
  }),
  // 7: 6x6 zigzag
  makeSpec('reflection', 'Reflection', 6, [E(0, 1, 'E'), M(2, 1, '/'), M(2, 4, '/'), M(4, 4, '\\'), M(4, 1, '\\'), T(5, 1)], ['2,1', '2,4', '4,4', '4,1'], {
    trayCount: 2,
  }),
  // 8: Fixed mirror anchor introduced
  makeSpec('reflection', 'Reflection', 6, [E(0, 2, 'E'), F(2, 2, '\\'), M(2, 5, '/'), T(4, 5), M(5, 5, '\\'), T(5, 1)], ['2,5', '5,5'], {
    trayCount: 1,
    tutorialId: 'fixed-mirrors',
  }),
  // 9: Dual emitters
  makeSpec('reflection', 'Reflection', 6, [E(0, 1, 'E'), M(4, 1, '/'), T(4, 3), E(5, 4, 'W'), M(1, 4, '/'), T(1, 2)], ['4,1', '1,4'], {
    trayCount: 1,
  }),
  // 10: Chapter 1 Finale — Double bounce + 3 targets
  makeSpec('reflection', 'Reflection', 6, [E(0, 0, 'E'), M(3, 0, '/'), T(3, 2), M(3, 4, '\\'), T(2, 4), M(0, 4, '/'), T(0, 2)], ['3,0', '3,4', '0,4'], {
    trayCount: 2,
  }),

  // =========================================================================
  // 02. OBSTACLES (Levels 11–20) — Solid deflectors blocking paths
  // =========================================================================
  // 11
  makeSpec('obstacles', 'Obstacles', 5, [E(0, 2, 'E'), O(2, 2), M(1, 2, '\\'), M(1, 0, '\\'), M(4, 0, '/'), T(4, 2)], ['1,2', '1,0', '4,0'], {
    trayCount: 1,
    tutorialId: 'obstacles',
  }),
  // 12
  makeSpec('obstacles', 'Obstacles', 5, [E(0, 1, 'E'), O(3, 1), M(2, 1, '/'), M(2, 3, '/'), O(2, 4), T(4, 3)], ['2,1', '2,3'], {
    trayCount: 1,
  }),
  // 13
  makeSpec('obstacles', 'Obstacles', 5, [E(4, 0, 'S'), O(4, 2), M(4, 1, '\\'), M(1, 1, '\\'), O(1, 0), M(1, 4, '/'), T(3, 4)], ['4,1', '1,1', '1,4'], {
    trayCount: 1,
  }),
  // 14
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 2, 'E'), O(3, 2), M(1, 2, '/'), M(1, 5, '/'), M(5, 5, '\\'), O(5, 3), T(5, 4), O(4, 2)], ['1,2', '1,5', '5,5'], {
    trayCount: 1,
  }),
  // 15
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 0, 'E'), O(4, 0), M(2, 0, '/'), M(2, 2, '/'), O(0, 2), M(5, 2, '/'), M(5, 5, '\\'), O(3, 5), T(4, 5)], ['2,0', '2,2', '5,2', '5,5'], {
    trayCount: 2,
    extra: [O(3, 3)],
  }),
  // 16
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 1, 'E'), O(2, 2), M(3, 1, '/'), T(3, 3), M(3, 5, '\\'), O(1, 5), T(2, 5)], ['3,1', '3,5'], {
    rot: 1,
    trayCount: 1,
  }),
  // 17: S-bend fortress
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 4, 'E'), O(3, 4), M(1, 4, '\\'), M(1, 1, '\\'), O(1, 0), M(4, 1, '/'), T(4, 3), O(4, 4)], ['1,4', '1,1', '4,1'], {
    trayCount: 1,
  }),
  // 18: Clean mirror maze
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 2, 'E'), O(3, 2), M(2, 2, '/'), M(2, 5, '/'), O(4, 4), T(5, 5), O(0, 4)], ['2,2', '2,5'], {
    trayCount: 1,
  }),
  // 19: Fixed anchor around twin obstacles
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 1, 'E'), O(2, 1), F(1, 1, '\\'), M(1, 4, '/'), O(3, 3), T(4, 4), O(0, 3)], ['1,4'], {
    trayCount: 1,
  }),
  // 20: Dual emitters weaving around central wall
  makeSpec('obstacles', 'Obstacles', 6, [E(0, 1, 'E'), O(2, 2), O(3, 3), M(4, 1, '/'), T(4, 4), E(5, 5, 'W'), M(1, 5, '/'), T(1, 2)], ['4,1', '1,5'], {
    trayCount: 2,
  }),

  // =========================================================================
  // 03. ABSORPTION (Levels 21–30) — Absorbers & Chain Reactions
  // =========================================================================
  // 21
  makeSpec('absorption', 'Absorption', 5, [E(0, 2, 'E'), M(2, 2, '/'), A(2, 4, ['E']), T(4, 4)], ['2,2'], {
    trayCount: 1,
    tutorialId: 'absorber-charge',
  }),
  // 22
  makeSpec('absorption', 'Absorption', 5, [E(0, 1, 'E'), A(2, 1, ['S']), M(2, 3, '/'), T(4, 3)], ['2,3'], {
    trayCount: 1,
    tutorialId: 'absorber-source',
  }),
  // 23
  makeSpec('absorption', 'Absorption', 5, [E(0, 0, 'E'), M(3, 0, '/'), A(3, 2, ['W']), M(1, 2, '\\'), T(1, 4)], ['3,0', '1,2'], {
    trayCount: 1,
  }),
  // 24
  makeSpec('absorption', 'Absorption', 6, [E(0, 1, 'E'), M(2, 1, '/'), A(2, 3, ['E']), M(4, 3, '\\'), A(4, 1, ['E']), T(5, 1)], ['2,1', '4,3'], {
    trayCount: 1,
  }),
  // 25: Dual-output absorber splitter
  makeSpec('absorption', 'Absorption', 6, [E(0, 2, 'E'), M(2, 2, '\\'), A(2, 0, ['W', 'E']), T(0, 0), T(5, 0)], ['2,2'], {
    trayCount: 1,
  }),
  // 26
  makeSpec('absorption', 'Absorption', 6, [E(0, 3, 'E'), A(2, 3, ['N', 'S']), M(2, 1, '\\'), T(5, 1), M(2, 5, '\\'), T(0, 5)], ['2,1', '2,5'], {
    trayCount: 1,
  }),
  // 27
  makeSpec('absorption', 'Absorption', 6, [E(0, 0, 'E'), O(3, 0), M(1, 0, '/'), A(1, 3, ['E']), O(3, 3), M(2, 3, '\\'), T(2, 1)], ['1,0', '2,3'], {
    trayCount: 1,
  }),
  // 28
  makeSpec('absorption', 'Absorption', 6, [E(0, 5, 'E'), M(2, 5, '\\'), A(2, 3, ['E']), A(4, 3, ['N']), M(4, 1, '/'), T(1, 1)], ['2,5', '4,1'], {
    trayCount: 2,
  }),
  // 29
  makeSpec('absorption', 'Absorption', 6, [E(0, 2, 'E'), M(3, 2, '/'), A(3, 4, ['W', 'E']), T(1, 4), M(5, 4, '\\'), T(5, 1), T(5, 0)], ['3,2', '5,4'], {
    trayCount: 1,
  }),
  // 30: Chapter 3 Finale
  makeSpec('absorption', 'Absorption', 6, [E(0, 1, 'E'), M(2, 1, '/'), A(2, 4, ['E']), M(4, 4, '\\'), A(4, 2, ['N', 'E']), T(4, 0), T(5, 2)], ['2,1', '4,4'], {
    trayCount: 2,
  }),

  // =========================================================================
  // 04. COLOR FILTERS (Levels 31–42) — Colored targets & changeable filters
  // =========================================================================
  // 31
  makeSpec('filters', 'Color Filters', 5, [E(0, 2, 'E'), FL(2, 2, 'yellow'), T(4, 2, 'red')], [], {
    solutionFilters: { '2,2': 'red' },
    trayCount: 1,
    tutorialId: 'filters',
  }),
  // 32
  makeSpec('filters', 'Color Filters', 5, [E(0, 2, 'E'), FL(2, 2, 'red'), T(4, 2, 'blue')], [], {
    solutionFilters: { '2,2': 'blue' },
    trayCount: 1,
  }),
  // 33
  makeSpec('filters', 'Color Filters', 5, [E(0, 1, 'E'), FL(2, 1, 'blue'), M(4, 1, '/'), T(4, 4, 'yellow')], ['4,1'], {
    solutionFilters: { '2,1': 'yellow' },
    trayCount: 1,
  }),
  // 34
  makeSpec('filters', 'Color Filters', 5, [E(0, 0, 'E'), O(3, 0), M(1, 0, '/'), FL(1, 2, 'yellow'), M(1, 4, '/'), T(4, 4, 'red')], ['1,0', '1,4'], {
    solutionFilters: { '1,2': 'red' },
    trayCount: 1,
  }),
  // 35
  makeSpec('filters', 'Color Filters', 6, [E(0, 1, 'E'), FL(2, 1, 'yellow'), T(5, 1, 'red'), E(0, 4, 'E'), FL(2, 4, 'red'), T(5, 4, 'blue')], [], {
    solutionFilters: { '2,1': 'red', '2,4': 'blue' },
    trayCount: 1,
  }),
  // 36
  makeSpec('filters', 'Color Filters', 6, [E(0, 2, 'E'), FL(1, 2, 'red'), A(3, 2, ['S']), M(3, 5, '\\'), T(0, 5, 'blue')], ['3,5'], {
    solutionFilters: { '1,2': 'blue' },
    trayCount: 1,
  }),
  // 37
  makeSpec('filters', 'Color Filters', 6, [E(0, 1, 'E'), FL(2, 1, 'red', true), M(4, 1, '/'), FL(4, 3, 'blue'), T(4, 5, 'yellow')], ['4,1'], {
    solutionFilters: { '4,3': 'yellow' },
    trayCount: 1,
  }),
  // 38
  makeSpec('filters', 'Color Filters', 6, [E(0, 2, 'E'), FL(1, 2, 'blue'), T(2, 2, 'red'), FL(3, 2, 'yellow'), T(5, 2, 'blue')], [], {
    solutionFilters: { '1,2': 'red', '3,2': 'blue' },
    trayCount: 1,
  }),
  // 39
  makeSpec('filters', 'Color Filters', 6, [E(0, 3, 'E'), A(2, 3, ['N', 'S']), FL(2, 1, 'blue'), T(2, 0, 'red'), FL(2, 4, 'red'), T(2, 5, 'yellow')], [], {
    solutionFilters: { '2,1': 'red', '2,4': 'yellow' },
    trayCount: 2,
  }),
  // 40
  makeSpec('filters', 'Color Filters', 6, [E(0, 0, 'E'), M(3, 0, '/'), FL(3, 2, 'blue'), M(3, 4, '/'), T(5, 4, 'yellow'), E(0, 5, 'E'), FL(1, 5, 'yellow'), T(3, 5, 'red')], ['3,0', '3,4'], {
    solutionFilters: { '3,2': 'yellow', '1,5': 'red' },
    trayCount: 1,
  }),
  // 41
  makeSpec('filters', 'Color Filters', 6, [E(0, 1, 'E'), FL(1, 1, 'yellow'), T(2, 1, 'red'), M(4, 1, '/'), FL(4, 3, 'red'), T(4, 5, 'blue')], ['4,1'], {
    solutionFilters: { '1,1': 'red', '4,3': 'blue' },
    trayCount: 2,
  }),
  // 42
  makeSpec('filters', 'Color Filters', 6, [E(0, 1, 'E'), FL(1, 1, 'blue'), T(2, 1, 'yellow'), FL(3, 1, 'yellow'), T(4, 1, 'red'), M(5, 1, '/'), FL(5, 3, 'red'), T(5, 5, 'blue')], ['5,1'], {
    solutionFilters: { '1,1': 'yellow', '3,1': 'red', '5,3': 'blue' },
    trayCount: 2,
  }),

  // =========================================================================
  // 05. PORTALS (Levels 43–54) — Paired wormhole portals
  // =========================================================================
  // 43
  makeSpec('portals', 'Portals', 5, [E(0, 2, 'E'), P(1, 2, 'A'), O(2, 2), P(3, 2, 'A'), T(4, 2)], [], {
    trayCount: 1,
    tutorialId: 'portals',
  }),
  // 44
  makeSpec('portals', 'Portals', 5, [E(0, 1, 'E'), P(2, 1, 'A'), O(3, 1), P(2, 3, 'A'), T(4, 3)], [], {
    trayCount: 1,
  }),
  // 45
  makeSpec('portals', 'Portals', 5, [E(0, 0, 'E'), M(2, 0, '/'), P(2, 1, 'A'), O(2, 2), P(4, 2, 'A'), T(4, 4)], ['2,0'], {
    trayCount: 1,
  }),
  // 46
  makeSpec('portals', 'Portals', 6, [E(0, 1, 'E'), P(2, 1, 'A'), O(4, 1), P(1, 4, 'A'), M(3, 4, '\\'), T(3, 0)], ['3,4'], {
    trayCount: 1,
  }),
  // 47: Vertical portal jump
  makeSpec('portals', 'Portals', 6, [E(1, 0, 'S'), P(1, 2, 'A'), O(1, 3), P(4, 1, 'A'), M(4, 4, '\\'), T(1, 4)], ['4,4'], {
    trayCount: 1,
  }),
  // 48: Portal preserving color filter
  makeSpec('portals', 'Portals', 6, [E(0, 2, 'E'), FL(1, 2, 'blue'), P(2, 2, 'A'), O(3, 2), P(3, 4, 'A'), T(5, 4, 'red')], [], {
    solutionFilters: { '1,2': 'red' },
    trayCount: 1,
  }),
  // 49: Twin portal chain A -> B
  makeSpec('portals', 'Portals', 6, [E(0, 0, 'E'), P(1, 0, 'A'), P(1, 2, 'A'), P(3, 2, 'B'), P(3, 5, 'B'), T(5, 5)], [], {
    trayCount: 1,
  }),
  // 50: Portal + absorber
  makeSpec('portals', 'Portals', 6, [E(0, 1, 'E'), P(2, 1, 'A'), O(3, 1), P(1, 3, 'A'), A(3, 3, ['S']), M(3, 5, '\\'), T(0, 5)], ['3,5'], {
    trayCount: 1,
  }),
  // 51: Portal dodging fortress
  makeSpec('portals', 'Portals', 6, [E(0, 2, 'E'), P(1, 2, 'A'), O(2, 2), O(2, 1), O(2, 3), P(3, 0, 'A'), M(5, 0, '/'), T(5, 4)], ['5,0'], {
    trayCount: 2,
  }),
  // 52: Portal color relay
  makeSpec('portals', 'Portals', 6, [E(0, 1, 'E'), FL(1, 1, 'red'), P(2, 1, 'A'), P(2, 4, 'A'), T(4, 4, 'blue'), O(3, 1)], [], {
    solutionFilters: { '1,1': 'blue' },
    trayCount: 1,
  }),
  // 53: Two parallel portal lanes
  makeSpec('portals', 'Portals', 6, [E(0, 0, 'E'), P(1, 0, 'A'), P(3, 2, 'A'), T(5, 2), E(0, 5, 'E'), P(1, 5, 'B'), P(3, 4, 'B'), T(5, 4)], [], {
    trayCount: 2,
  }),
  // 54: Chapter 5 Finale
  makeSpec('portals', 'Portals', 6, [E(0, 0, 'E'), P(2, 0, 'A'), P(1, 3, 'A'), M(3, 3, '\\'), P(3, 1, 'B'), P(4, 4, 'B'), T(4, 1)], ['3,3'], {
    trayCount: 2,
  }),

  // =========================================================================
  // 06. OVERCHARGE (Levels 55–66) — Absorbers needing 2+ beams
  // =========================================================================
  // 55: Intro overcharged absorber (2 beams) -> mirror turns S beam into target
  makeSpec('overcharge', 'Overcharge', 5, [E(0, 2, 'E'), E(2, 0, 'S'), A(2, 2, ['S'], 2), M(2, 4, '/'), T(4, 4)], ['2,4'], {
    trayKeys: ['2,4'],
    tutorialId: 'overcharge',
  }),
  // 56: Mirror turns overcharged E beam up to target
  makeSpec('overcharge', 'Overcharge', 5, [E(0, 2, 'E'), E(2, 0, 'S'), A(2, 2, ['E'], 2), M(4, 2, '\\'), T(4, 0)], ['4,2'], {
    trayKeys: ['4,2'],
  }),
  // 57: Dual emitters angled into overcharge
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 1, 'E'), M(3, 1, '/'), E(5, 4, 'W'), A(3, 4, ['S'], 2), T(3, 5)], ['3,1'], {
    trayCount: 1,
  }),
  // 58: Opposite beams charge center
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 3, 'E'), E(5, 3, 'W'), A(3, 3, ['N'], 2), M(3, 1, '\\'), T(5, 1)], ['3,1'], {
    trayCount: 1,
  }),
  // 59: Single emitter split by absorber feeds overcharge!
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 2, 'E'), A(1, 2, ['N', 'S']), M(1, 0, '\\'), M(4, 0, '/'), M(1, 4, '/'), M(4, 4, '\\'), A(4, 2, ['E'], 2), T(5, 2)], ['1,0', '4,0', '1,4', '4,4'], {
    trayKeys: ['1,0', '4,4'],
  }),
  // 60: Overcharge + obstacle
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 1, 'E'), M(1, 1, '/'), O(2, 2), E(3, 0, 'S'), M(3, 3, '\\'), A(1, 3, ['S'], 2), T(1, 5)], ['1,1', '3,3'], {
    trayKeys: ['3,3'],
  }),
  // 61: Overcharge through portal (lift exit portal into tray so init misses!)
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 1, 'E'), P(1, 1, 'A'), P(1, 3, 'A'), E(3, 0, 'S'), A(3, 3, ['E'], 2), T(5, 3)], [], {
    trayKeys: ['1,3'],
  }),
  // 62: Overcharge firing dual output
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 2, 'E'), E(2, 0, 'S'), A(2, 2, ['E', 'S'], 2), M(4, 2, '\\'), T(4, 0), T(2, 5)], ['4,2'], {
    trayKeys: ['4,2'],
  }),
  // 63: Overcharge + color filter
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'red'), A(2, 2, ['E'], 2), FL(4, 2, 'blue'), T(5, 2, 'red')], [], {
    solutionFilters: { '4,2': 'red' },
    trayCount: 1,
  }),
  // 64: Overcharge chain reaction
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 1, 'E'), E(2, 0, 'S'), A(2, 1, ['E'], 2), M(4, 1, '/'), A(4, 4, ['W']), T(0, 4)], ['4,1'], {
    trayCount: 2,
  }),
  // 65: Crossfire overcharge
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 2, 'E'), E(5, 2, 'W'), A(2, 2, ['N', 'S'], 2), M(2, 0, '\\'), T(5, 0), M(2, 5, '\\'), T(0, 5)], ['2,0', '2,5'], {
    trayCount: 2,
  }),
  // 66: Chapter 6 Finale
  makeSpec('overcharge', 'Overcharge', 6, [E(0, 2, 'E'), E(2, 0, 'S'), A(2, 2, ['E'], 2), O(3, 1), P(3, 2, 'A'), P(3, 5, 'A'), T(5, 5)], [], {
    trayCount: 2,
  }),

  // =========================================================================
  // 07. COLOR MIXING (Levels 67–78) — Combiners mixing R/B/Y -> P/O/G
  // =========================================================================
  // 67: Red + Blue -> Purple
  makeSpec('mixing', 'Color Mixing', 5, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 2, ['E']), T(4, 2, 'purple')], [], {
    trayCount: 1,
    tutorialId: 'combiner',
  }),
  // 68: Red + Yellow -> Orange
  makeSpec('mixing', 'Color Mixing', 5, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'yellow'), C(2, 2, ['E']), T(4, 2, 'orange')], [], {
    trayCount: 1,
  }),
  // 69: Blue + Yellow -> Green
  makeSpec('mixing', 'Color Mixing', 5, [E(0, 2, 'E', 'blue'), E(2, 0, 'S', 'yellow'), C(2, 2, ['S']), T(2, 4, 'green')], [], {
    trayCount: 1,
  }),
  // 70: Mix via filters from white emitters (Purple)
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 3, 'E'), FL(1, 3, 'yellow'), E(3, 0, 'S'), FL(3, 1, 'red'), C(3, 3, ['E']), T(5, 3, 'purple')], [], {
    solutionFilters: { '1,3': 'red', '3,1': 'blue' },
    trayCount: 1,
  }),
  // 71: Mix Orange with mirror bounce
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'yellow'), C(2, 2, ['E']), M(4, 2, '/'), T(4, 5, 'orange')], ['4,2'], {
    trayCount: 1,
  }),
  // 72: Mix Green with mirror bounce
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 1, 'E', 'blue'), E(3, 5, 'N', 'yellow'), C(3, 1, ['E']), M(5, 1, '/'), T(5, 4, 'green')], ['5,1'], {
    trayCount: 1,
  }),
  // 73: Purple through portal
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 2, ['E']), P(3, 2, 'A'), O(4, 2), P(3, 4, 'A'), T(5, 4, 'purple')], [], {
    trayCount: 2,
  }),
  // 74: Orange split dual-output combiner
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'yellow'), C(2, 2, ['E', 'S']), T(5, 2, 'orange'), T(2, 5, 'orange')], [], {
    trayCount: 1,
  }),
  // 75: Green via single filter + colored emitter
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 3, 'E'), FL(1, 3, 'red'), E(3, 0, 'S', 'yellow'), C(3, 3, ['E']), T(5, 3, 'green')], [], {
    solutionFilters: { '1,3': 'blue' },
    trayCount: 2,
  }),
  // 76: Opposite beam purple mix
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 2, 'E', 'red'), E(5, 2, 'W', 'blue'), C(2, 2, ['S']), M(2, 4, '/'), T(5, 4, 'purple')], ['2,4'], {
    trayCount: 1,
  }),
  // 77: Orange + obstacle bypass
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 1, 'E', 'red'), O(1, 3), E(2, 5, 'N', 'yellow'), C(2, 1, ['E']), M(4, 1, '/'), T(4, 4, 'orange')], ['4,1'], {
    trayCount: 2,
  }),
  // 78: Chapter 7 Finale — Green & Purple dual mix
  makeSpec('mixing', 'Color Mixing', 6, [E(0, 1, 'E', 'blue'), E(2, 0, 'S', 'yellow'), C(2, 1, ['E']), T(5, 1, 'green'), E(0, 4, 'E', 'red'), E(2, 5, 'N', 'blue'), C(2, 4, ['E']), T(5, 4, 'purple')], [], {
    trayCount: 2,
  }),

  // =========================================================================
  // 08. SPECTRUM (Levels 79–88) — Larger 6x6 & 7x7 color + portal combos
  // =========================================================================
  // 79
  makeSpec('spectrum', 'Spectrum', 6, [E(0, 2, 'E'), FL(1, 2, 'yellow'), P(2, 2, 'A'), P(2, 4, 'A'), T(4, 4, 'red'), M(5, 4, '\\'), T(5, 1, 'red')], ['5,4'], {
    solutionFilters: { '1,2': 'red' },
    trayCount: 2,
  }),
  // 80
  makeSpec('spectrum', 'Spectrum', 6, [E(0, 0, 'E'), FL(1, 0, 'red'), M(3, 0, '/'), P(3, 1, 'A'), P(1, 4, 'A'), T(1, 5, 'blue')], ['3,0'], {
    solutionFilters: { '1,0': 'blue' },
    trayCount: 2,
  }),
  // 81: Tri-color highway
  makeSpec('spectrum', 'Spectrum', 6, [E(0, 1, 'E'), FL(1, 1, 'blue'), T(5, 1, 'red'), E(0, 3, 'E'), FL(1, 3, 'yellow'), T(5, 3, 'blue'), E(0, 5, 'E'), FL(1, 5, 'red'), T(5, 5, 'yellow')], [], {
    solutionFilters: { '1,1': 'red', '1,3': 'blue', '1,5': 'yellow' },
    trayCount: 2,
  }),
  // 82: Color split + bounce
  makeSpec('spectrum', 'Spectrum', 6, [E(0, 3, 'E', 'red'), A(2, 3, ['N', 'S']), T(2, 1, 'red'), FL(2, 4, 'red'), T(2, 5, 'blue')], [], {
    solutionFilters: { '2,4': 'blue' },
    trayCount: 2,
  }),
  // 83: Yellow & Orange twin line
  makeSpec('spectrum', 'Spectrum', 6, [E(0, 1, 'E', 'yellow'), T(1, 1, 'yellow'), E(2, 5, 'N', 'red'), C(2, 1, ['E']), T(5, 1, 'orange')], [], {
    trayCount: 1,
  }),
  // 84: Purple portal relay
  makeSpec('spectrum', 'Spectrum', 7, [E(0, 3, 'E', 'red'), E(3, 0, 'S', 'blue'), C(3, 3, ['E']), P(4, 3, 'A'), O(5, 3), P(2, 5, 'A'), T(6, 5, 'purple')], [], {
    trayCount: 2,
  }),
  // 85: Green overcharge chain
  makeSpec('spectrum', 'Spectrum', 7, [E(0, 2, 'E', 'blue'), E(2, 0, 'S', 'yellow'), C(2, 2, ['E']), A(4, 2, ['S']), M(4, 5, '\\'), T(1, 5, 'green')], ['4,5'], {
    trayCount: 2,
  }),
  // 86: Orange prism corridor
  makeSpec('spectrum', 'Spectrum', 7, [E(0, 1, 'E'), FL(1, 1, 'blue'), E(3, 6, 'N', 'yellow'), C(3, 1, ['E']), M(5, 1, '/'), T(5, 5, 'orange')], ['5,1'], {
    solutionFilters: { '1,1': 'red' },
    trayCount: 2,
  }),
  // 87: Triple portal spectrum
  makeSpec('spectrum', 'Spectrum', 7, [E(0, 1, 'E', 'red'), P(1, 1, 'A'), O(2, 1), P(4, 1, 'A'), T(6, 1, 'red'), E(0, 5, 'E', 'blue'), P(1, 5, 'B'), O(2, 5), P(4, 5, 'B'), T(6, 5, 'blue')], [], {
    trayCount: 2,
  }),
  // 88: Chapter 8 Finale
  makeSpec('spectrum', 'Spectrum', 7, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 2, ['E', 'S']), P(4, 2, 'A'), P(4, 5, 'A'), T(6, 5, 'purple'), T(2, 6, 'purple')], [], {
    trayCount: 2,
  }),

  // =========================================================================
  // 09. TWIN FUSION (Levels 89–95) — Dual combiners & overcharged cores
  // =========================================================================
  // 89
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 2, ['E']), T(4, 2, 'purple'), E(6, 5, 'W', 'yellow'), E(4, 6, 'N', 'red'), C(4, 5, ['W']), T(1, 5, 'orange')], [], {
    trayCount: 2,
  }),
  // 90
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 1, 'E', 'blue'), E(3, 0, 'S', 'yellow'), C(3, 1, ['E']), M(5, 1, '/'), T(5, 4, 'green'), E(0, 5, 'E', 'red'), E(2, 6, 'N', 'blue'), C(2, 5, ['E']), T(4, 5, 'purple')], ['5,1'], {
    trayCount: 2,
  }),
  // 91: Red + Blue -> Purple + Yellow -> White! (mirror added so init stays unsolved)
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 3, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 3, ['E']), E(4, 6, 'N', 'yellow'), C(4, 3, ['E']), M(6, 3, '\\'), T(6, 1, 'white')], ['6,3'], {
    trayKeys: ['6,3'],
  }),
  // 92: Overcharge feeding combiner
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'red'), A(2, 2, ['E'], 2), E(4, 6, 'N', 'blue'), C(4, 2, ['E']), T(6, 2, 'purple')], [], {
    trayCount: 2,
  }),
  // 93: Portal cross-fusion
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 1, 'E', 'yellow'), P(1, 1, 'A'), P(1, 4, 'A'), E(3, 0, 'S', 'red'), C(3, 4, ['E']), T(6, 4, 'orange')], [], {
    trayCount: 2,
  }),
  // 94: Twin filter fusion
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 2, 'E'), FL(1, 2, 'blue'), E(3, 0, 'S'), FL(3, 1, 'red'), C(3, 2, ['E']), T(5, 2, 'green'), E(0, 5, 'E', 'red'), E(3, 6, 'N', 'yellow'), C(3, 5, ['E']), T(5, 5, 'orange')], [], {
    solutionFilters: { '1,2': 'blue', '3,1': 'yellow' },
    trayCount: 2,
  }),
  // 95: Chapter 9 Finale
  makeSpec('fusion', 'Twin Fusion', 7, [E(0, 2, 'E', 'blue'), E(2, 0, 'S', 'yellow'), C(2, 2, ['E', 'S']), T(5, 2, 'green'), E(0, 5, 'E', 'red'), C(2, 5, ['E']), T(5, 5, 'white')], [], {
    trayCount: 2,
  }),

  // =========================================================================
  // 10. MASTERY (Levels 96–100) — Grand Finale 7x7 Puzzles
  // =========================================================================
  // 96
  makeSpec('mastery', 'Mastery', 7, [E(0, 1, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 1, ['E']), P(4, 1, 'A'), O(5, 1), P(2, 4, 'A'), T(6, 4, 'purple')], [], {
    trayCount: 2,
  }),
  // 97
  makeSpec('mastery', 'Mastery', 7, [E(0, 2, 'E', 'yellow'), E(2, 0, 'S', 'red'), C(2, 2, ['E']), A(4, 2, ['N', 'S']), M(4, 0, '\\'), T(6, 0, 'orange'), M(4, 5, '/'), T(6, 5, 'orange')], ['4,0', '4,5'], {
    trayCount: 2,
  }),
  // 98
  makeSpec('mastery', 'Mastery', 7, [E(0, 3, 'E'), FL(1, 3, 'yellow'), E(3, 0, 'S'), FL(3, 1, 'red'), C(3, 3, ['E']), A(5, 3, ['N', 'S']), T(5, 1, 'purple'), T(5, 5, 'purple')], [], {
    solutionFilters: { '1,3': 'red', '3,1': 'blue' },
    trayCount: 3,
  }),
  // 99
  makeSpec('mastery', 'Mastery', 7, [E(0, 1, 'E', 'blue'), E(2, 0, 'S', 'yellow'), C(2, 1, ['E']), P(4, 1, 'A'), P(1, 5, 'A'), C(4, 5, ['E']), E(4, 6, 'N', 'red'), T(6, 5, 'white')], [], {
    trayCount: 3,
  }),
  // 100: Grand Finale!
  makeSpec('mastery', 'Mastery', 7, [E(0, 2, 'E', 'red'), E(2, 0, 'S', 'blue'), C(2, 2, ['E', 'S']), T(5, 2, 'purple'), P(2, 4, 'A'), P(4, 3, 'A'), M(4, 5, '/'), E(5, 6, 'N', 'yellow'), C(5, 5, ['E']), T(6, 5, 'white')], ['4,5'], {
    trayCount: 3,
  }),
];

export const LEVELS: LevelDef[] = RAW_LEVELS.map((spec, idx) => finalizeLevel(spec, idx + 1));

export function getLevelById(id: number): LevelDef | undefined {
  return LEVELS.find((l) => l.id === id);
}

export const TOTAL_LEVELS = LEVELS.length;
export const TOTAL_POSSIBLE_STARS = TOTAL_LEVELS * 3;
