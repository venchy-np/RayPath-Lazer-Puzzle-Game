import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyToggleKeys,
  calculateStars,
  createInitialMirrors,
  findOptimalMoveCount,
  reflectDir,
  simulateLaser,
} from './engine';
import { CHAPTERS, LEVELS } from './levels';
import { cellKey, LevelDef } from './types';

test('mirror reflection covers all 4 directions for both mirror orientations', () => {
  assert.equal(reflectDir('E', '/'), 'N');
  assert.equal(reflectDir('N', '/'), 'E');
  assert.equal(reflectDir('W', '/'), 'S');
  assert.equal(reflectDir('S', '/'), 'W');

  assert.equal(reflectDir('E', '\\'), 'S');
  assert.equal(reflectDir('S', '\\'), 'E');
  assert.equal(reflectDir('W', '\\'), 'N');
  assert.equal(reflectDir('N', '\\'), 'W');
});

test('star calculation awards 3 for par, 2 within buffer, 1 otherwise', () => {
  assert.equal(calculateStars(3, 3), 3);
  assert.equal(calculateStars(2, 3), 3);
  assert.equal(calculateStars(4, 3), 2);
  assert.equal(calculateStars(5, 3), 2);
  assert.equal(calculateStars(6, 3), 1);
  assert.equal(calculateStars(12, 5), 1);
});

test('absorber charges when hit and re-emits after delay, activating downstream target', () => {
  const level: LevelDef = {
    id: 999,
    chapter: 'chain',
    chapterTitle: 'Test',
    size: 5,
    parMoves: 0,
    cells: [
      { x: 0, y: 2, kind: 'emitter', dir: 'E' },
      { x: 2, y: 2, kind: 'absorber', emitDirs: ['N'] },
      { x: 2, y: 0, kind: 'target' },
    ],
  };
  const res = simulateLaser(level, createInitialMirrors(level));
  assert.equal(res.solved, true);
  assert.deepEqual(res.chargedAbsorbers, ['2,2']);
  assert.ok(res.absorberFireTimes['2,2'] > res.absorberHitTimes['2,2']);
  assert.ok(res.targetHitTimes['2,0'] > res.absorberFireTimes['2,2']);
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
      { x: 2, y: 1, kind: 'mirror', initial: '\\' },
      { x: 2, y: 2, kind: 'mirror', initial: '/' },
      { x: 1, y: 2, kind: 'mirror', initial: '\\' },
      { x: 1, y: 1, kind: 'mirror', initial: '/' },
      { x: 3, y: 3, kind: 'target' },
    ],
  };
  const res = simulateLaser(loopLevel, createInitialMirrors(loopLevel));
  assert.equal(res.solved, false);
  assert.ok(res.segments.length > 0 && res.segments.length <= 180);
});

test('level catalog has 30 sequential levels matching chapter progression rules', () => {
  assert.equal(LEVELS.length, 30);
  for (let i = 0; i < LEVELS.length; i++) {
    assert.equal(LEVELS[i].id, i + 1);
  }
  assert.equal(CHAPTERS.length, 6);

  // Levels 1–3: ONLY emitters, mirrors, targets
  for (const lvl of LEVELS.filter((l) => l.id <= 3)) {
    const kinds = new Set(lvl.cells.map((c) => c.kind));
    assert.equal(kinds.has('obstacle'), false, `Level ${lvl.id} should not have obstacles`);
    assert.equal(kinds.has('absorber'), false, `Level ${lvl.id} should not have absorbers`);
  }

  // Levels 4–6: Introduce obstacles (no absorbers)
  for (const lvl of LEVELS.filter((l) => l.id >= 4 && l.id <= 6)) {
    const kinds = new Set(lvl.cells.map((c) => c.kind));
    assert.equal(kinds.has('obstacle'), true, `Level ${lvl.id} must have obstacles`);
    assert.equal(kinds.has('absorber'), false, `Level ${lvl.id} should not have absorbers yet`);
  }

  // Levels 7–10: Introduce absorbers
  for (const lvl of LEVELS.filter((l) => l.id >= 7 && l.id <= 10)) {
    const kinds = new Set(lvl.cells.map((c) => c.kind));
    assert.equal(kinds.has('absorber'), true, `Level ${lvl.id} must have absorbers`);
  }

  // Levels 11–15: Chain reactions (absorbers re-emitting into mirrors/absorbers)
  for (const lvl of LEVELS.filter((l) => l.id >= 11 && l.id <= 15)) {
    const kinds = new Set(lvl.cells.map((c) => c.kind));
    assert.equal(kinds.has('absorber'), true, `Level ${lvl.id} must have absorbers`);
  }
});

test('all 30 levels have valid bounds, no overlaps, start unsolved, are solvable, and match optimal parMoves', () => {
  for (const lvl of LEVELS) {
    // Bounds & uniqueness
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

    // Must NOT start already solved
    const initialSim = simulateLaser(lvl, createInitialMirrors(lvl));
    assert.equal(initialSim.solved, false, `Level ${lvl.id} must not start solved`);

    // Stored solution must solve it
    assert.ok(lvl.solution && lvl.solution.length > 0, `Level ${lvl.id} missing solution`);
    const solvedSim = simulateLaser(lvl, applyToggleKeys(lvl, lvl.solution));
    assert.equal(
      solvedSim.solved,
      true,
      `Level ${lvl.id} stored solution [${lvl.solution.join(' ')}] did not solve it (lit ${solvedSim.activatedTargets.length}/${solvedSim.totalTargets})`
    );

    // Exact optimal move count must match parMoves
    const optimal = findOptimalMoveCount(lvl);
    assert.notEqual(optimal, null, `Level ${lvl.id} should be solvable within BFS limit`);
    assert.equal(
      optimal,
      lvl.parMoves,
      `Level ${lvl.id} optimal moves is ${optimal}, but parMoves is ${lvl.parMoves}`
    );
  }
});
