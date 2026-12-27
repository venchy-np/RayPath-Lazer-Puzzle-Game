export type Dir = 'N' | 'E' | 'S' | 'W';

/**
 * Mirror orientation:
 * '/'  reflects E->N, N->E, W->S, S->W
 * '\\' reflects E->S, S->E, W->N, N->W
 */
export type MirrorOrientation = '/' | '\\';

export type FilterColor = 'red' | 'blue' | 'yellow';
export type BeamColor = 'white' | 'red' | 'blue' | 'yellow' | 'purple' | 'orange' | 'green';

export type CellKind =
  | 'emitter'
  | 'mirror'
  | 'target'
  | 'obstacle'
  | 'absorber'
  | 'filter'
  | 'combiner'
  | 'portal';

export interface BaseCell {
  x: number;
  y: number;
  kind: CellKind;
}

export interface EmitterCell extends BaseCell {
  kind: 'emitter';
  dir: Dir;
  /** Defaults to 'white' (classic cyan-white optical beam) */
  color?: BeamColor;
}

export interface MirrorCell extends BaseCell {
  kind: 'mirror';
  initial: MirrorOrientation;
  fixed?: boolean;
}

export interface TargetCell extends BaseCell {
  kind: 'target';
  /** If set (and not 'white'), only activates when struck by a matching beam color */
  requiredColor?: BeamColor;
}

export interface ObstacleCell extends BaseCell {
  kind: 'obstacle';
}

export interface AbsorberCell extends BaseCell {
  kind: 'absorber';
  emitDirs: Dir[];
  /** Number of distinct incoming beams needed to fire (defaults to 1; 2+ = Overcharged) */
  requiredHits?: number;
}

export interface FilterCell extends BaseCell {
  kind: 'filter';
  /** Initial optical color filter ('red' | 'blue' | 'yellow') */
  initialColor: FilterColor;
  /** If true, player cannot cycle this filter */
  fixed?: boolean;
}

export interface CombinerCell extends BaseCell {
  kind: 'combiner';
  emitDirs: Dir[];
  /** Minimum distinct incoming beams required to mix and emit (defaults to 2) */
  requiredHits?: number;
}

export interface PortalCell extends BaseCell {
  kind: 'portal';
  /** Matching portal pair ID (e.g. 'A', 'B') */
  pairId: string;
}

export type LevelCell =
  | EmitterCell
  | MirrorCell
  | TargetCell
  | ObstacleCell
  | AbsorberCell
  | FilterCell
  | CombinerCell
  | PortalCell;

export type ChapterId =
  | 'reflection'
  | 'obstacles'
  | 'absorption'
  | 'filters'
  | 'portals'
  | 'overcharge'
  | 'mixing'
  | 'spectrum'
  | 'fusion'
  | 'mastery';

export interface TrayMirrorItem {
  id: string;
  kind: 'mirror';
  initial: MirrorOrientation;
}

export interface TrayFilterItem {
  id: string;
  kind: 'filter';
  initialColor: FilterColor;
}

export interface TrayAbsorberItem {
  id: string;
  kind: 'absorber';
  emitDirs: Dir[];
  requiredHits?: number;
}

export interface TrayCombinerItem {
  id: string;
  kind: 'combiner';
  emitDirs: Dir[];
  requiredHits?: number;
}

export interface TrayPortalItem {
  id: string;
  kind: 'portal';
  pairId: string;
}

export type TrayItemDef =
  | TrayMirrorItem
  | TrayFilterItem
  | TrayAbsorberItem
  | TrayCombinerItem
  | TrayPortalItem;

export interface SolutionPlacement {
  itemId: string;
  x: number;
  y: number;
  orientation?: MirrorOrientation;
  filterColor?: FilterColor;
}

export interface LevelDef {
  id: number;
  chapter: ChapterId;
  chapterTitle: string;
  size: number;
  parMoves: number;
  cells: LevelCell[];
  /** Optional player-placeable items held in the optical tray at level start */
  tray?: TrayItemDef[];
  /** Mirror toggle keys ("x,y") for pre-placed mirrors in verified solution */
  solution?: string[];
  /** Target filter colors ("x,y" -> FilterColor) for pre-placed filters in verified solution */
  solutionFilters?: Record<string, FilterColor>;
  /** Exact placements for tray items in verified solution */
  solutionPlacements?: SolutionPlacement[];
  tutorialId?: TutorialId;
}

export type TutorialId =
  | 'mirrors'
  | 'obstacles'
  | 'absorber-charge'
  | 'absorber-source'
  | 'circuits'
  | 'fixed-mirrors'
  | 'filters'
  | 'portals'
  | 'overcharge'
  | 'combiner'
  | 'placement';

export interface TutorialDef {
  id: TutorialId;
  title: string;
  body: string;
  caption: string;
}

export type BeamSourceKind = 'primary' | 'absorber' | 'combiner';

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
  color: BeamColor;
  exitsGrid: boolean;
}

export interface ActivationEvent {
  kind:
    | 'reflect'
    | 'target'
    | 'target-wrong-color'
    | 'absorber-hit'
    | 'absorber-fire'
    | 'combiner-hit'
    | 'combiner-fire'
    | 'filter'
    | 'portal'
    | 'block';
  x: number;
  y: number;
  time: number;
  sourceKind: BeamSourceKind;
  color: BeamColor;
}

export interface SimulationResult {
  segments: BeamSegment[];
  events: ActivationEvent[];
  activatedTargets: string[];
  totalTargets: number;
  wrongColorTargets: string[];
  chargedAbsorbers: string[];
  absorberHitCounts: Record<string, number>;
  absorberHitTimes: Record<string, number>;
  absorberFireTimes: Record<string, number>;
  combinerInputColors: Record<string, BeamColor[]>;
  combinerOutputColor: Record<string, BeamColor>;
  combinerFireTimes: Record<string, number>;
  targetHitTimes: Record<string, number>;
  portalTriggerTimes: Record<string, number>;
  totalDuration: number;
  solved: boolean;
}

export type NearMissKind =
  | 'wrong-color'
  | 'overcharge-partial'
  | 'combiner-partial'
  | 'blocked-align'
  | 'row-col-miss'
  | 'uncharged-absorber'
  | 'unplaced-items'
  | 'generic';

export interface NearMissInfo {
  kind: NearMissKind;
  message: string;
  focusPoint?: { x: number; y: number };
  targetPoint?: { x: number; y: number };
}

export interface HintTarget {
  kind: 'mirror' | 'filter' | 'place';
  key: string;
  itemId?: string;
  orientation?: MirrorOrientation;
  filterColor?: FilterColor;
}

export interface PlacedItem {
  itemId: string;
  x: number;
  y: number;
}

/** Maps "x,y" -> placed tray item metadata */
export type PlacedItemMap = Record<string, PlacedItem>;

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
  volume: number; // 0 to 1
  music: boolean;
  musicVolume: number; // 0 to 1
  buttonSounds: boolean;
  beamSpeed: 'normal' | 'fast';
  haptics: boolean;
}

export type MirrorMap = Record<string, MirrorOrientation>;
export type FilterMap = Record<string, FilterColor>;

export function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function oppositeOrientation(o: MirrorOrientation): MirrorOrientation {
  return o === '/' ? '\\' : '/';
}
