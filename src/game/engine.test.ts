import test from 'node:test';
import assert from 'node:assert/strict';
import { mixBeamColors, nextFilterColor, targetAcceptsColor } from './colors';
import {
  analyzeNearMiss,
  buildEffectiveLevel,
  buildSolutionPlacementsMap,
  calculateStars,
  createInitialFilters,
  createInitialMirrors,
  findOneHintTarget,
  isPlaceableCell,
  reflectDir,
  simulateLaser,
} from './engine';
import { CHAPTERS, LEVELS } from './levels';
import { cellKey, LevelDef } from './types';

test('triangle mirror reflects strictly off its silver hypotenuse and blocks its two back legs', () => {
  assert.equal(reflectDir('E', 'NW'), 'N');
  assert.equal(reflectDir('S', 'NW'), 'W');
  assert.equal(reflectDir('W', 'NW'), null);
  assert.equal(reflectDir('N', 'NW'), null);

  assert.equal(reflectDir('W', 'NE'), 'N');
  assert.equal(reflectDir('S', 'NE'), 'E');
  assert.equal(reflectDir('E', 'NE'), null);
  assert.equal(reflectDir('N', 'NE'), null);

  assert.equal(reflectDir('W', 'SE'), 'S');
  assert.equal(reflectDir('N', 'SE'), 'E');
  assert.equal(reflectDir('E', 'SE'), null);
  assert.equal(reflectDir('S', 'SE'), null);

  assert.equal(reflectDir('E', 'SW'), 'S');
  assert.equal(reflectDir('N', 'SW'), 'W');
  assert.equal(reflectDir('W', 'SW'), null);
  assert.equal(reflectDir('S', 'SW'), null);

  const blockLevel: LevelDef = {
    id: 997,
    chapter: 'reflection',
    chapterTitle: 'Reflection',
    size: 4,
    parMoves: 1,
    cells: [
      { x: 0, y: 1, kind: 'emitter', dir: 'E' },
      { x: 2, y: 1, kind: 'mirror', initial: 'NE' },
      { x: 2, y: 0, kind: 'target' },
    ],
  };
  const blockedSim = simulateLaser(blockLevel, createInitialMirrors(blockLevel));
  assert.equal(blockedSim.solved, false);
  assert.equal(blockedSim.events.some((e) => e.kind === 'block' && e.blockedByMirror), true);
  assert.equal(analyzeNearMiss(blockLevel, blockedSim)?.message, 'Beam hit mirror back — rotate its silver edge');
});

test('RYB color mixing, filter cycling, and target color matching work accurately', () => {
  assert.equal(nextFilterColor('red'), 'blue');
  assert.equal(nextFilterColor('blue'), 'yellow');
  assert.equal(nextFilterColor('yellow'), 'red');

  assert.equal(mixBeamColors(['red', 'blue']), 'purple');
  assert.equal(mixBeamColors(['red', 'yellow']), 'orange');
  assert.equal(mixBeamColors(['blue', 'yellow']), 'green');
  assert.equal(mixBeamColors(['red', 'blue', 'yellow']), 'white');

  assert.equal(targetAcceptsColor(undefined, 'red'), true);
  assert.equal(targetAcceptsColor('white', 'blue'), true);
  assert.equal(targetAcceptsColor('red', 'red'), true);
  assert.equal(targetAcceptsColor('red', 'blue'), false);
});

test('star calculation awards 3 for par, 2 within buffer, 1 otherwise', () => {
  assert.equal(calculateStars(3, 3), 3);
  assert.equal(calculateStars(2, 3), 3);
  assert.equal(calculateStars(4, 3), 2);
  assert.equal(calculateStars(5, 3), 2);
  assert.equal(calculateStars(6, 3), 1);
  assert.equal(calculateStars(12, 5), 1);
});

test('filter, portal, overcharged absorber, and color combiner simulate accurately', () => {
  // Wrong-color target is rejected and flagged
  const filterLevel: LevelDef = {
    id: 901,
    chapter: 'filters',
    chapterTitle: 'Filters',
    size: 5,
    parMoves: 1,
    cells: [
      { x: 0, y: 2, kind: 'emitter', dir: 'E' },
      { x: 2, y: 2, kind: 'filter', initialColor: 'blue' },
      { x: 4, y: 2, kind: 'target', requiredColor: 'red' },
    ],
  };
  const wrongSim = simulateLaser(filterLevel, {}, createInitialFilters(filterLevel));
  assert.equal(wrongSim.solved, false);
  assert.deepEqual(wrongSim.wrongColorTargets, ['4,2']);
  assert.equal(analyzeNearMiss(filterLevel, wrongSim)?.kind, 'wrong-color');

  const fixedSim = simulateLaser(filterLevel, {}, { '2,2': 'red' });
  assert.equal(fixedSim.solved, true);

  // Portal preserves direction & color across an obstacle
  const portalLevel: LevelDef = {
    id: 902,
    chapter: 'portals',
    chapterTitle: 'Portals',
    size: 5,
    parMoves: 1,
    cells: [
      { x: 0, y: 2, kind: 'emitter', dir: 'E', color: 'red' },
      { x: 1, y: 2, kind: 'portal', pairId: 'A' },
      { x: 2, y: 2, kind: 'obstacle' },
      { x: 3, y: 2, kind: 'portal', pairId: 'A' },
      { x: 4, y: 2, kind: 'target', requiredColor: 'red' },
    ],
  };
  const pSim = simulateLaser(portalLevel, {});
  assert.equal(pSim.solved, true);

  // Overcharged absorber requires 2 distinct beams
  const overLevel: LevelDef = {
    id: 903,
    chapter: 'overcharge',
    chapterTitle: 'Overcharge',
    size: 5,
    parMoves: 1,
    cells: [
      { x: 0, y: 2, kind: 'emitter', dir: 'E' },
      { x: 2, y: 0, kind: 'emitter', dir: 'S' },
      { x: 2, y: 2, kind: 'absorber', emitDirs: ['E'], requiredHits: 2 },
      { x: 4, y: 2, kind: 'target' },
    ],
  };
  const ovSim = simulateLaser(overLevel, {});
  assert.equal(ovSim.solved, true);
  assert.equal(ovSim.absorberHitCounts['2,2'], 2);

  // Combiner mixes red + blue -> purple
  const combLevel: LevelDef = {
    id: 904,
    chapter: 'mixing',
    chapterTitle: 'Mixing',
    size: 5,
    parMoves: 1,
    cells: [
      { x: 0, y: 2, kind: 'emitter', dir: 'E', color: 'red' },
      { x: 2, y: 0, kind: 'emitter', dir: 'S', color: 'blue' },
      { x: 2, y: 2, kind: 'combiner', emitDirs: ['E'] },
      { x: 4, y: 2, kind: 'target', requiredColor: 'purple' },
    ],
  };
  const cSim = simulateLaser(combLevel, {});
  assert.equal(cSim.solved, true);
  assert.equal(cSim.combinerOutputColor['2,2'], 'purple');
});

test('infinite mirror loop terminates safely without hanging', () => {
  const loopLevel: LevelDef = {
    id: 998,
    chapter: 'mastery',
    chapterTitle: 'Loop',
    size: 4,
    parMoves: 0,
    cells: [
      { x: 0, y: 1, kind: 'emitter', dir: 'E' },
      { x: 2, y: 1, kind: 'mirror', initial: 'SW' },
      { x: 2, y: 2, kind: 'mirror', initial: 'NW' },
      { x: 1, y: 2, kind: 'mirror', initial: 'NE' },
      { x: 1, y: 1, kind: 'mirror', initial: 'SE' },
      { x: 3, y: 3, kind: 'target' },
    ],
  };
  const res = simulateLaser(loopLevel, createInitialMirrors(loopLevel));
  assert.equal(res.solved, false);
  assert.ok(res.segments.length > 0 && res.segments.length <= 240);
});

test('all 100 levels across 10 chapters are valid, start unsolved, include tray items, and solve cleanly', () => {
  assert.equal(LEVELS.length, 100);
  assert.equal(CHAPTERS.length, 10);

  let levelsWithTray = 0;

  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    assert.equal(lvl.id, i + 1);
    if (lvl.tray && lvl.tray.length > 0) levelsWithTray += 1;

    // Bounds & uniqueness for pre-placed cells
    const seen = new Set<string>();
    let emitters = 0;
    let targets = 0;
    for (const c of lvl.cells) {
      assert.ok(
        c.x >= 0 && c.x < lvl.size && c.y >= 0 && c.y < lvl.size,
        `Level ${lvl.id} cell (${c.x},${c.y}) out of bounds (${lvl.size})`
      );
      const k = cellKey(c.x, c.y);
      assert.equal(seen.has(k), false, `Level ${lvl.id} duplicate cell at ${k}`);
      seen.add(k);
      if (c.kind === 'emitter') emitters++;
      if (c.kind === 'target') targets++;
    }
    assert.ok(emitters >= 1, `Level ${lvl.id} needs >= 1 emitter`);
    assert.ok(targets >= 1, `Level ${lvl.id} needs >= 1 target`);

    // Must NOT start solved
    const initSim = simulateLaser(lvl, createInitialMirrors(lvl), createInitialFilters(lvl));
    assert.equal(initSim.solved, false, `Level ${lvl.id} must not start solved`);

    // Full solution (placements + flips + filter colors) must solve it
    const sol = buildSolutionPlacementsMap(lvl);
    const eff = buildEffectiveLevel(lvl, sol.placed);
    const solvedSim = simulateLaser(eff, sol.mirrors, sol.filters);
    assert.equal(
      solvedSim.solved,
      true,
      `Level ${lvl.id} solution failed (${solvedSim.activatedTargets.length}/${solvedSim.totalTargets} targets)`
    );

    assert.ok(lvl.parMoves >= 1, `Level ${lvl.id} parMoves must be >= 1`);
  }

  assert.ok(levelsWithTray >= 90, `Expected >= 90 tray levels, got ${levelsWithTray}`);
});

test('tray placement helpers and hint target detect unplaced items cleanly', () => {
  const lvl = LEVELS[1]; // Level 2 introduces placement
  assert.ok(lvl.tray && lvl.tray.length >= 1, 'Level 2 should have a tray item');
  assert.equal(isPlaceableCell(lvl, {}, lvl.cells[0].x, lvl.cells[0].y), false);

  const hint = findOneHintTarget(lvl, createInitialMirrors(lvl), createInitialFilters(lvl), {});
  assert.ok(hint !== null);
  assert.equal(hint.kind, 'place');

  const sol = buildSolutionPlacementsMap(lvl);
  assert.equal(findOneHintTarget(lvl, sol.mirrors, sol.filters, sol.placed), null);
});
