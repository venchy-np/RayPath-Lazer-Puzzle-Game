export type Dir = 'N' | 'E' | 'S' | 'W';

/**
 * Mirror orientation:
 * '/'  reflects E->N, N->E, W->S, S->W
 * '\\' reflects E->S, S->E, W->N, N->W
 */
export type MirrorOrientation = '/' | '\\';

export type CellKind = 'emitter' | 'mirror' | 'target' | 'obstacle' | 'absorber';

export interface BaseCell {
  x: number;
  y: number;
  kind: CellKind;
}

export interface EmitterCell extends BaseCell {
  kind: 'emitter';
  dir: Dir;
}

export interface MirrorCell extends BaseCell {
  kind: 'mirror';
  initial: MirrorOrientation;
  fixed?: boolean;
}

export interface TargetCell extends BaseCell {
  kind: 'target';
}

export interface ObstacleCell extends BaseCell {
  kind: 'obstacle';
}

export interface AbsorberCell extends BaseCell {
  kind: 'absorber';
  emitDirs: Dir[];
}

export type LevelCell =
  | EmitterCell
  | MirrorCell
  | TargetCell
  | ObstacleCell
  | AbsorberCell;

export type ChapterId =
  | 'reflection'
  | 'obstacles'
  | 'absorption'
  | 'chain'
  | 'circuits'
  | 'mastery';

export interface LevelDef {
  id: number;
  chapter: ChapterId;
  chapterTitle: string;
  size: number;
  parMoves: number;
  cells: LevelCell[];
  /** Verified optimal toggle keys ("x,y") used by automated unit tests */
  solution?: string[];
  tutorialId?: TutorialId;
}

export type TutorialId =
  | 'mirrors'
  | 'obstacles'
  | 'absorber-charge'
  | 'absorber-source'
  | 'circuits'
  | 'fixed-mirrors';

export interface TutorialDef {
  id: TutorialId;
  title: string;
  body: string;
  caption: string;
}

export type BeamSourceKind = 'primary' | 'absorber';

export interface BeamSegment {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  dir: Dir;
  startTime: number;
  endTime: number;
  wave: number;
  sourceKind: BeamSourceKind;
  exitsGrid: boolean;
}

export interface ActivationEvent {
  kind: 'reflect' | 'target' | 'absorber-hit' | 'absorber-fire' | 'block';
  x: number;
  y: number;
  time: number;
  sourceKind: BeamSourceKind;
}

export interface SimulationResult {
  segments: BeamSegment[];
  events: ActivationEvent[];
  activatedTargets: string[];
  totalTargets: number;
  chargedAbsorbers: string[];
  absorberHitTimes: Record<string, number>;
  absorberFireTimes: Record<string, number>;
  targetHitTimes: Record<string, number>;
  totalDuration: number;
  solved: boolean;
}

export interface LevelProgress {
  bestStars: number;
  bestMoves: number;
}

export interface SavedProgress {
  unlockedLevel: number;
  levels: Record<number, LevelProgress>;
  seenTutorials: TutorialId[];
}

export interface GameSettings {
  sound: boolean;
  beamSpeed: 'normal' | 'fast';
  haptics: boolean;
}

export type MirrorMap = Record<string, MirrorOrientation>;

export function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function oppositeOrientation(o: MirrorOrientation): MirrorOrientation {
  return o === '/' ? '\\' : '/';
}
