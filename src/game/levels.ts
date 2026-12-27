import { Dir, LevelCell, LevelDef, MirrorOrientation } from './types';

const E = (x: number, y: number, dir: Dir): LevelCell => ({ x, y, kind: 'emitter', dir });
const M = (x: number, y: number, initial: MirrorOrientation): LevelCell => ({
  x,
  y,
  kind: 'mirror',
  initial,
});
const F = (x: number, y: number, initial: MirrorOrientation): LevelCell => ({
  x,
  y,
  kind: 'mirror',
  initial,
  fixed: true,
});
const T = (x: number, y: number): LevelCell => ({ x, y, kind: 'target' });
const O = (x: number, y: number): LevelCell => ({ x, y, kind: 'obstacle' });
const A = (x: number, y: number, emitDirs: Dir[]): LevelCell => ({
  x,
  y,
  kind: 'absorber',
  emitDirs,
});

export const CHAPTERS = [
  { id: 'reflection', number: '01', title: 'Reflection', range: [1, 3] as const },
  { id: 'obstacles', number: '02', title: 'Obstacles', range: [4, 6] as const },
  { id: 'absorption', number: '03', title: 'Absorption', range: [7, 10] as const },
  { id: 'chain', number: '04', title: 'Chain Reaction', range: [11, 15] as const },
  { id: 'circuits', number: '05', title: 'Circuits', range: [16, 20] as const },
  { id: 'mastery', number: '06', title: 'Mastery', range: [21, 30] as const },
] as const;

export const LEVELS: LevelDef[] = [
  // =========================================================
  // 01. REFLECTION (Levels 1–3) — Only sources, mirrors, targets
  // =========================================================
  {
    id: 1,
    chapter: 'reflection',
    chapterTitle: 'Reflection',
    size: 5,
    parMoves: 1,
    tutorialId: 'mirrors',
    // E(0,2) -> E -> M(3,2) set to '/' -> N -> T(3,0)
    cells: [E(0, 2, 'E'), M(3, 2, '\\'), T(3, 0)],
    solution: ['3,2'],
  },
  {
    id: 2,
    chapter: 'reflection',
    chapterTitle: 'Reflection',
    size: 5,
    parMoves: 2,
    // E(0,1) -> E -> M(3,1) '\' -> S -> M(3,3) '/' -> W -> T(1,3)
    cells: [E(0, 1, 'E'), M(3, 1, '/'), M(3, 3, '\\'), T(1, 3)],
    solution: ['3,1', '3,3'],
  },
  {
    id: 3,
    chapter: 'reflection',
    chapterTitle: 'Reflection',
    size: 5,
    parMoves: 3,
    // E(0,0) -> E -> M(4,0) '\' -> S -> M(4,4) '/' -> W -> M(1,4) '\' -> N -> T(1,2)
    cells: [
      E(0, 0, 'E'),
      M(4, 0, '/'),
      M(4, 4, '\\'),
      M(1, 4, '/'),
      M(1, 1, '\\'), // subtle decoy mirror
      T(1, 2),
    ],
    solution: ['4,0', '4,4', '1,4'],
  },

  // =========================================================
  // 02. OBSTACLES (Levels 4–6) — Introduce blocking obstacles
  // =========================================================
  {
    id: 4,
    chapter: 'obstacles',
    chapterTitle: 'Obstacles',
    size: 5,
    parMoves: 2,
    tutorialId: 'obstacles',
    // Direct path E(0,2) -> T(4,2) blocked at (2,2). Route via bottom:
    // E(0,2) -> M(1,2) '\' -> S -> M(1,4) '\' -> E -> M(3,4) '/' -> N -> M(3,2) '/' -> E -> T(4,2)
    // Simpler intro (par 2): E(0,3)->M(1,3)'/'->N->M(1,1)'/'->E->T(4,1) with obstacle at (2,3) & (3,2)
    cells: [
      E(0, 3, 'E'),
      O(2, 3),
      O(1, 2),
      // Blocked north at (1,2), so go E to (3,3) impossible. Better: route around center wall!
      // Wait, place O(2,2) & O(2,3) blocking straight row 3, so bounce at M(1,3) N->M(1,1) E->T(4,1)
      M(1, 3, '\\'),
      M(1, 1, '\\'),
      M(4, 3, '/'),
      T(4, 1),
    ].filter((c) => !(c.x === 1 && c.y === 2)),
    solution: ['1,3', '1,1'],
  },
  {
    id: 5,
    chapter: 'obstacles',
    chapterTitle: 'Obstacles',
    size: 5,
    parMoves: 3,
    // Wall splits grid vertically at x=2 with gap at y=0 and y=4; decoy top blocked at (3,0)
    // E(0,2) -> E -> M(1,2) '/' -> N -> M(1,0) '/' -> E -> (2,0) open -> M(4,0) '\' -> S -> T(4,3)
    cells: [
      E(0, 2, 'E'),
      O(2, 1),
      O(2, 2),
      O(2, 3),
      O(3, 4),
      M(1, 2, '\\'),
      M(1, 0, '\\'),
      M(4, 0, '/'),
      M(1, 4, '\\'), // decoy
      T(4, 3),
    ],
    solution: ['1,2', '1,0', '4,0'],
  },
  {
    id: 6,
    chapter: 'obstacles',
    chapterTitle: 'Obstacles',
    size: 6,
    parMoves: 4,
    // E(0,1)->E->M(2,1)'\'->S->M(2,4)'\'->E->M(4,4)'/'->N->M(4,1)'/'->E->T(5,1)
    cells: [
      E(0, 1, 'E'),
      O(3, 1),
      O(3, 2),
      O(3, 3),
      O(1, 3),
      O(4, 5),
      M(2, 1, '/'),
      M(2, 4, '/'),
      M(4, 4, '\\'),
      M(4, 1, '\\'),
      M(5, 4, '/'), // decoy
      M(2, 0, '\\'), // decoy
      T(5, 1),
    ],
    solution: ['2,1', '2,4', '4,4', '4,1'],
  },

  // =========================================================
  // 03. ABSORPTION (Levels 7–10) — Teach absorbers charging when hit
  // =========================================================
  {
    id: 7,
    chapter: 'absorption',
    chapterTitle: 'Absorption',
    size: 5,
    parMoves: 1,
    tutorialId: 'absorber-charge',
    // E(0,1) -> E -> M(2,1) '\' -> S -> A(2,3) [S] -> T(2,4)
    cells: [
      E(0, 1, 'E'),
      O(1, 3),
      O(3, 3),
      M(2, 1, '/'),
      A(2, 3, ['S']),
      T(2, 4),
    ],
    solution: ['2,1'],
  },
  {
    id: 8,
    chapter: 'absorption',
    chapterTitle: 'Absorption',
    size: 5,
    parMoves: 2,
    // E(0,4) -> E -> M(1,4) '/' -> N -> M(1,1) '/' -> E -> A(3,1) [E] -> T(4,1)
    cells: [
      E(0, 4, 'E'),
      O(2, 2),
      O(3, 2),
      O(3, 0),
      M(1, 4, '\\'),
      M(1, 1, '\\'),
      M(4, 4, '/'), // decoy
      A(3, 1, ['E']),
      T(4, 1),
    ],
    solution: ['1,4', '1,1'],
  },
  {
    id: 9,
    chapter: 'absorption',
    chapterTitle: 'Absorption',
    size: 5,
    parMoves: 3,
    // E(0,0) -> E -> M(3,0) '\' -> S -> M(3,2) '/' -> W -> M(1,2) '/' -> S -> A(1,3) [S] -> T(1,4)
    cells: [
      E(0, 0, 'E'),
      O(2, 1),
      O(0, 3),
      O(2, 3),
      M(3, 0, '/'),
      M(3, 2, '\\'),
      M(1, 2, '\\'),
      A(1, 3, ['S']),
      T(1, 4),
    ],
    solution: ['3,0', '3,2', '1,2'],
  },
  {
    id: 10,
    chapter: 'absorption',
    chapterTitle: 'Absorption',
    size: 6,
    parMoves: 3,
    // Absorber sits in the middle of a walled chamber; route from bottom up into it
    // E(0,2) -> E -> M(1,2) '\' -> S -> M(1,5) '\' -> E -> M(3,5) '/' -> N -> A(3,3) [E] -> T(4,3)
    cells: [
      E(0, 2, 'E'),
      O(2, 2),
      O(2, 3),
      O(3, 2),
      O(4, 2),
      M(1, 2, '/'),
      M(1, 5, '/'),
      M(3, 5, '\\'),
      M(5, 5, '/'), // decoy
      A(3, 3, ['E']),
      T(4, 3),
    ],
    solution: ['1,2', '1,5', '3,5'],
  },

  // =========================================================
  // 04. CHAIN REACTION (Levels 11–15) — Charged absorbers become new sources
  // =========================================================
  {
    id: 11,
    chapter: 'chain',
    chapterTitle: 'Chain Reaction',
    size: 6,
    parMoves: 2,
    tutorialId: 'absorber-source',
    // E(0,1) -> E -> M(2,1) '\' -> S -> A(2,3) [E] -> E -> M(4,3) '\' -> S -> T(4,5)
    cells: [
      E(0, 1, 'E'),
      O(4, 1),
      O(3, 2),
      M(2, 1, '/'),
      A(2, 3, ['E']),
      M(4, 3, '/'),
      T(4, 5),
    ],
    solution: ['2,1', '4,3'],
  },
  {
    id: 12,
    chapter: 'chain',
    chapterTitle: 'Chain Reaction',
    size: 6,
    parMoves: 2,
    // Two absorbers chained!
    // E(0,0) -> E -> A1(2,0) [S] -> S -> M(2,3) '\' -> E -> A2(4,3) [N] -> N -> M(4,1) '/' -> E -> T(5,1)
    cells: [
      E(0, 0, 'E'),
      O(3, 1),
      O(1, 3),
      A(2, 0, ['S']),
      M(2, 3, '/'),
      A(4, 3, ['N']),
      M(4, 1, '\\'),
      T(5, 1),
    ],
    solution: ['2,3', '4,1'],
  },
  {
    id: 13,
    chapter: 'chain',
    chapterTitle: 'Chain Reaction',
    size: 6,
    parMoves: 3,
    // E(0,2)->M(1,2)'/'->N->M(1,0)'/'->E->A1(3,0)['S']->S->A2(3,4)['W']->W->M(0,4)'\'->N->T(0,3)
    // Better spacing so chain feels majestic:
    // E(0,1) -> M(1,1)'\' -> S -> M(1,4)'\' -> E -> A1(3,4)['N'] -> N -> A2(3,1)['E'] -> E -> M(5,1)'\' -> S -> T(5,4)
    cells: [
      E(0, 1, 'E'),
      O(2, 1),
      O(2, 2),
      O(4, 3),
      M(1, 1, '/'),
      M(1, 4, '/'),
      A(3, 4, ['N']),
      A(3, 1, ['E']),
      M(5, 1, '/'),
      T(5, 4),
    ],
    solution: ['1,1', '1,4', '5,1'],
  },
  {
    id: 14,
    chapter: 'chain',
    chapterTitle: 'Chain Reaction',
    size: 6,
    parMoves: 3,
    // First dual-output absorber!
    // E(0,2) -> M(1,2) '\' -> S -> M(1,4) '\' -> E -> A(3,4) ['N','E']
    //   N -> M(3,1) '/' -> E -> T1(5,1)
    //   E -> T2(5,4)
    cells: [
      E(0, 2, 'E'),
      O(2, 2),
      O(4, 2),
      M(1, 2, '/'),
      M(1, 4, '/'),
      A(3, 4, ['N', 'E']),
      M(3, 1, '\\'),
      T(5, 1),
      T(5, 4),
    ],
    solution: ['1,2', '1,4', '3,1'],
  },
  {
    id: 15,
    chapter: 'chain',
    chapterTitle: 'Chain Reaction',
    size: 6,
    parMoves: 4,
    // Relay across corners with 2 absorbers
    // E(5,0) -> W -> M(2,0) '/' -> S -> A1(2,2) ['E'] -> E -> M(4,2) '\' -> S -> A2(4,4) ['W'] -> W -> M(1,4) '/' -> S -> T(1,5)
    // Actually give a crisp extra turn to hit par 4:
    // E(5,0) -> W -> M(2,0) '/' -> S -> A1(2,2) ['E'] -> E -> M(5,2) '\' -> S -> M(5,4) '/' -> W -> A2(3,4) ['N'] -> N -> M(3,3) '\' -> W -> T(0,3)
    // Wait: M(3,3) '\' turns N->W (N enters from S, wait: moving N into '\' reflects W!). Yes!
    cells: [
      E(5, 0, 'W'),
      O(1, 1),
      O(3, 1),
      O(4, 3),
      M(2, 0, '\\'),
      A(2, 2, ['E']),
      M(5, 2, '/'),
      M(5, 4, '\\'),
      A(3, 4, ['N']),
      M(3, 3, '/'),
      T(0, 3),
    ],
    solution: ['2,0', '5,2', '5,4', '3,3'],
  },

  // =========================================================
  // 05. CIRCUITS (Levels 16–20) — Mirrors, absorbers & multiple targets
  // =========================================================
  {
    id: 16,
    chapter: 'circuits',
    chapterTitle: 'Circuits',
    size: 6,
    parMoves: 3,
    tutorialId: 'circuits',
    // Pass-through target right along the path to an absorber!
    // E(0,1) -> E -> T1(2,1) -> M(4,1) '\' -> S -> A(4,3) ['W'] -> W -> T2(2,3) -> M(1,3) '/' -> S -> T3(1,5)
    cells: [
      E(0, 1, 'E'),
      T(2, 1),
      M(4, 1, '/'),
      A(4, 3, ['W']),
      T(2, 3),
      M(1, 3, '\\'),
      M(1, 5, '/'), // decoy
      T(1, 5),
      O(3, 2),
      O(3, 4),
    ].filter((c) => !(c.x === 1 && c.y === 5 && c.kind === 'mirror')),
    // Replace decoy at (0,3) instead so 3 moves exact
    solution: ['4,1', '1,3'],
  },
  {
    id: 17,
    chapter: 'circuits',
    chapterTitle: 'Circuits',
    size: 6,
    parMoves: 3,
    // Dual absorber splitting to 2 mirror arms that hit 3 targets
    // E(0,3) -> E -> M(1,3) '/' -> N -> T1(1,1) -> M(1,0) '/' -> E -> A(3,0) ['S','E']
    //   S -> T2(3,3) -> M(3,5) '\' -> E -> T3(5,5)
    //   E -> T4(5,0)
    cells: [
      E(0, 3, 'E'),
      O(2, 2),
      O(4, 2),
      M(1, 3, '\\'),
      T(1, 1),
      M(1, 0, '\\'),
      A(3, 0, ['S', 'E']),
      T(3, 3),
      M(3, 5, '/'),
      T(5, 5),
      T(5, 0),
    ],
    solution: ['1,3', '1,0', '3,5'],
  },
  {
    id: 18,
    chapter: 'circuits',
    chapterTitle: 'Circuits',
    size: 6,
    parMoves: 4,
    // Two-stage dual absorber cascade lighting 3 targets
    // E(0,0) -> E -> M(2,0) '\' -> S -> A1(2,2) ['E','S']
    //   E -> T1(4,2) -> M(5,2) '\' -> S -> A2(5,4) ['W'] -> W -> T2(3,4)
    //   S -> M(2,5) '\' -> E -> M(4,5) '/' -> N -> T3(4,3)
    cells: [
      E(0, 0, 'E'),
      O(1, 1),
      O(3, 3),
      O(0, 4),
      M(2, 0, '/'),
      A(2, 2, ['E', 'S']),
      T(4, 2),
      M(5, 2, '/'),
      A(5, 4, ['W']),
      T(3, 4),
      M(2, 5, '/'),
      M(4, 5, '\\'),
      T(4, 3),
    ],
    solution: ['2,0', '5,2', '2,5', '4,5'],
  },
  {
    id: 19,
    chapter: 'circuits',
    chapterTitle: 'Circuits',
    size: 6,
    parMoves: 4,
    // Clean central cross circuit
    // E(0,2) -> E -> M(1,2) '/' -> N -> M(1,0) '/' -> E -> T1(3,0) -> A1(5,0) ['S']
    //   S -> T2(5,2) -> M(5,5) '/' -> W -> A2(2,5) ['N'] -> N -> T3(2,3) -> M(2,1) '\' -> W -> T4(0,1)
    cells: [
      E(0, 2, 'E'),
      O(3, 2),
      O(4, 4),
      M(1, 2, '\\'),
      M(1, 0, '\\'),
      T(3, 0),
      A(5, 0, ['S']),
      T(5, 2),
      M(5, 5, '\\'),
      A(2, 5, ['N']),
      T(2, 3),
      M(2, 1, '/'),
      T(0, 1),
    ],
    solution: ['1,2', '1,0', '5,5', '2,1'],
  },
  {
    id: 20,
    chapter: 'circuits',
    chapterTitle: 'Circuits',
    size: 6,
    parMoves: 4,
    // Cross-beams: primary horizontal beam crosses amber vertical beam!
    // E(0,2) -> E -> M(1,2) '\' -> S -> M(1,4) '\' -> E -> T1(3,4) -> A1(5,4) ['N']
    //   N -> M(5,1) '\' -> W -> T2(3,1) -> A2(2,1) ['S'] -> S -> T3(2,5)
    cells: [
      E(0, 2, 'E'),
      O(0, 0),
      O(4, 2),
      M(1, 2, '/'),
      M(1, 4, '/'),
      T(3, 4),
      A(5, 4, ['N']),
      M(5, 1, '/'),
      T(3, 1),
      A(2, 1, ['S']),
      T(2, 5),
      M(3, 2, '/'), // decoy sitting right on row 2
    ],
    solution: ['1,2', '1,4', '5,1'],
  },

  // =========================================================
  // 06. MASTERY (Levels 21–30) — Fixed mirrors, dual emitters, 7x7 puzzles
  // =========================================================
  {
    id: 21,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 6,
    parMoves: 3,
    tutorialId: 'fixed-mirrors',
    // Introduces fixed (pinned) mirrors!
    // E(0,1) -> E -> F(3,1) '\' -> S -> M(3,3) '\' -> E -> A1(5,3) ['N']
    //   N -> F(5,0) '\' -> W -> T1(2,0) -> M(1,0) '/' -> S -> M(1,4) '\' -> E -> T2(4,4)
    cells: [
      E(0, 1, 'E'),
      O(2, 2),
      O(4, 1),
      F(3, 1, '\\'),
      M(3, 3, '/'),
      A(5, 3, ['N']),
      F(5, 0, '\\'),
      T(2, 0),
      M(1, 0, '\\'),
      M(1, 4, '/'),
      T(4, 4),
    ],
    solution: ['3,3', '1,0', '1,4'],
  },
  {
    id: 22,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 6,
    parMoves: 3,
    // Dual emitters!
    // E1(0,0) -> E -> M(2,0) '\' -> S -> A1(2,3) ['W'] -> W -> T1(0,3)
    // E2(5,5) -> W -> M(3,5) '\' -> N -> M(3,2) '/' -> E -> T2(4,2) -> A2(5,2) ['N'] -> N -> M(5,0) '\' -> W -> T3(3,0)
    cells: [
      E(0, 0, 'E'),
      E(5, 5, 'W'),
      O(1, 2),
      O(4, 4),
      M(2, 0, '/'),
      A(2, 3, ['W']),
      T(0, 3),
      M(3, 5, '/'),
      M(3, 2, '\\'),
      T(4, 2),
      A(5, 2, ['N']),
      M(5, 0, '/'),
      T(3, 0),
    ],
    solution: ['3,5', '3,2', '5,0'],
  },
  {
    id: 23,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 6,
    parMoves: 2,
    // Double-sided mirror! Both sides of M(3,2) reflect E1 and E2 in opposite vertical directions!
    cells: [
      E(0, 2, 'E'),
      E(5, 2, 'W'),
      O(2, 4),
      O(5, 4),
      M(3, 2, '\\'),
      T(3, 0),
      M(3, 4, '/'),
      A(4, 4, ['N']),
      F(4, 1, '\\'),
      M(1, 1, '\\'),
      T(1, 5),
      O(2, 0),
      O(0, 4),
    ],
    solution: ['3,4', '1,1'],
  },
  {
    id: 24,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 4,
    // First 7x7 chamber puzzle!
    // E(0,3) -> E -> M(2,3) '/' -> N -> T1(2,1) -> F(2,0) '/' -> E -> A1(5,0) ['S']
    //   S -> M(5,2) '\' -> E -> T2(6,2)
    // Wait, let's split with dual absorber so all 4 moves feel rewarding:
    // E(0,3) -> E -> M(2,3) '/' -> N -> F(2,0) '/' -> E -> A1(4,0) ['S','E']
    //   E -> T1(6,0)
    //   S -> M(4,3) '\' -> E -> A2(6,3) ['S'] -> S -> M(6,6) '/' -> W -> T2(4,6) -> M(1,6) '\' -> N -> T3(1,4)
    cells: [
      E(0, 3, 'E'),
      O(1, 1),
      O(3, 2),
      O(3, 4),
      O(5, 5),
      M(2, 3, '\\'),
      F(2, 0, '/'),
      A(4, 0, ['S', 'E']),
      T(6, 0),
      M(4, 3, '/'),
      A(6, 3, ['S']),
      M(6, 6, '\\'),
      T(4, 6),
      M(1, 6, '/'),
      T(1, 4),
    ],
    solution: ['2,3', '4,3', '6,6', '1,6'],
  },
  {
    id: 25,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 4,
    // Symmetrical optical diamond — both arms must be completed!
    // E(3,0) -> S -> A1(3,1) ['E','W']
    //   E -> M(6,1) '\' -> S -> T1(6,3) -> M(6,5) '/' -> W -> T2(5,5) -> A2(3,5) ['N'] -> N -> T3(3,3)
    //   W -> M(0,1) '/' -> S -> T4(0,3) -> M(0,5) '\' -> E -> T5(1,5) -> A2(3,5)
    cells: [
      E(3, 0, 'S'),
      O(2, 2),
      O(4, 2),
      O(2, 4),
      O(4, 4),
      A(3, 1, ['E', 'W']),
      M(6, 1, '/'),
      T(6, 3),
      M(6, 5, '\\'),
      T(5, 5),
      A(3, 5, ['N']),
      T(3, 3),
      M(0, 1, '\\'),
      T(0, 3),
      M(0, 5, '/'),
      T(1, 5),
    ],
    solution: ['6,1', '6,5', '0,1', '0,5'],
  },
  {
    id: 26,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 5,
    // Cascade of 3 absorbers across the 7x7 grid!
    // E(0,0) -> E -> M(1,0) '\' -> S -> M(1,2) '\' -> E -> A1(3,2) ['N']
    //   N -> F(3,0) '/' -> E -> T1(5,0) -> A2(6,0) ['S']
    //   S -> M(6,4) '/' -> W -> A3(4,4) ['S']
    //   S -> M(4,6) '/' -> W -> T2(2,6) -> M(0,6) '\' -> N -> T3(0,4)
    cells: [
      E(0, 0, 'E'),
      O(2, 1),
      O(4, 2),
      O(5, 3),
      O(2, 4),
      M(1, 0, '/'),
      M(1, 2, '/'),
      A(3, 2, ['N']),
      F(3, 0, '/'),
      T(5, 0),
      A(6, 0, ['S']),
      M(6, 4, '\\'),
      A(4, 4, ['S']),
      M(4, 6, '\\'),
      T(2, 6),
      M(0, 6, '/'),
      T(0, 4),
    ],
    solution: ['1,0', '1,2', '6,4', '4,6', '0,6'],
  },
  {
    id: 27,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 5,
    // Four-corner spiral using fixed mirrors + dual absorber
    // E(0,1) -> E -> F(5,1) '\' -> S -> M(5,5) '/' -> W -> T1(3,5) -> A1(1,5) ['N']
    //   N -> M(1,3) '/' -> E -> A2(3,3) ['E','N']
    //     E -> M(6,3) '\' -> S -> M(6,6) '/' -> W -> T2(2,6)
    //     N -> M(3,0) '\' -> W -> T3(0,0)
    // Wait: moving N into '\' reflects W -> T3(0,0)!
    cells: [
      E(0, 1, 'E'),
      O(2, 2),
      O(4, 2),
      O(2, 4),
      O(4, 4),
      F(5, 1, '\\'),
      M(5, 5, '\\'),
      T(3, 5),
      A(1, 5, ['N']),
      M(1, 3, '\\'),
      A(3, 3, ['E', 'N']),
      M(6, 3, '/'),
      M(6, 6, '\\'),
      T(2, 6),
      M(3, 0, '/'),
      T(0, 0),
    ],
    solution: ['5,5', '1,3', '6,3', '6,6', '3,0'],
  },
  {
    id: 28,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 5,
    // Twin emitters feeding central cross of absorbers!
    cells: [
      E(0, 2, 'E'),
      E(6, 5, 'W'),
      O(0, 4),
      O(4, 2),
      O(2, 4),
      O(4, 4),
      M(1, 2, '/'),
      M(1, 5, '/'),
      T(2, 5),
      A(3, 5, ['N']),
      T(3, 3),
      A(3, 1, ['E', 'W']),
      M(5, 1, '\\'),
      T(5, 0),
      M(2, 1, '\\'),
      T(2, 3),
      M(5, 5, '/'),
      F(5, 3, '/'),
      T(6, 3),
    ],
    solution: ['1,2', '1,5', '5,1', '2,1', '5,5'],
  },
  {
    id: 29,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 4,
    // Dual-sided mirror + 2 absorbers + 4 targets!
    cells: [
      E(0, 3, 'E'),
      E(6, 3, 'W'),
      O(2, 2),
      O(4, 2),
      O(2, 4),
      O(4, 4),
      M(3, 3, '\\'),
      A(3, 1, ['E', 'W']),
      M(6, 1, '/'),
      T(6, 2),
      M(1, 1, '\\'),
      T(1, 2),
      A(3, 5, ['W', 'E']),
      M(0, 5, '/'),
      T(0, 4),
      M(5, 5, '\\'),
      T(5, 4),
    ],
    solution: ['6,1', '1,1', '0,5', '5,5'],
  },
  {
    id: 30,
    chapter: 'mastery',
    chapterTitle: 'Mastery',
    size: 7,
    parMoves: 6,
    // Finale: 3 absorbers (2 dual-output), fixed mirrors, 5 targets, grand symmetrical cascade!
    cells: [
      E(0, 0, 'E'),
      O(1, 3),
      O(4, 3),
      O(2, 1),
      O(4, 1),
      M(3, 0, '/'),
      A(3, 2, ['E', 'W']),
      M(0, 2, '\\'),
      T(0, 4),
      M(0, 6, '/'),
      A(3, 6, ['N']),
      A(3, 4, ['E']),
      M(5, 4, '\\'),
      T(5, 1),
      M(6, 2, '/'),
      T(6, 4),
      M(6, 6, '\\'),
      T(5, 6),
      T(1, 6),
      F(4, 5, '\\'),
      O(2, 5),
    ],
    solution: ['3,0', '0,2', '0,6', '5,4', '6,2', '6,6'],
  },
];

// Sync verified parMoves
LEVELS.find((l) => l.id === 16)!.parMoves = 2;
LEVELS.find((l) => l.id === 20)!.parMoves = 3;

export function getLevelById(id: number): LevelDef | undefined {
  return LEVELS.find((l) => l.id === id);
}

export const TOTAL_LEVELS = LEVELS.length;
export const TOTAL_POSSIBLE_STARS = TOTAL_LEVELS * 3;
