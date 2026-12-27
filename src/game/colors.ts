import { BeamColor, FilterColor } from './types';

export interface BeamPalette {
  name: string;
  outerGlow: string;
  midGlow: string;
  arc: string;
  arcSub: string;
  hex: string;
  brightHex: string;
  rgb: string;
  strokeHex: string;
}

export const FILTER_CYCLE: readonly FilterColor[] = ['red', 'blue', 'yellow'] as const;

export function nextFilterColor(color: FilterColor): FilterColor {
  const idx = FILTER_CYCLE.indexOf(color);
  return FILTER_CYCLE[(idx + 1) % FILTER_CYCLE.length];
}

export function mixBeamColors(colors: BeamColor[]): BeamColor {
  let hasR = false;
  let hasB = false;
  let hasY = false;

  for (const c of colors) {
    if (c === 'red' || c === 'purple' || c === 'orange') hasR = true;
    if (c === 'blue' || c === 'purple' || c === 'green') hasB = true;
    if (c === 'yellow' || c === 'orange' || c === 'green') hasY = true;
  }

  const count = (hasR ? 1 : 0) + (hasB ? 1 : 0) + (hasY ? 1 : 0);
  if (count === 0 || count === 3) return 'white';
  if (hasR && hasB) return 'purple';
  if (hasR && hasY) return 'orange';
  if (hasB && hasY) return 'green';
  if (hasR) return 'red';
  if (hasB) return 'blue';
  return 'yellow';
}

export function getColorRecipeLabel(color: BeamColor): string | null {
  switch (color) {
    case 'purple':
      return 'Red + Blue';
    case 'orange':
      return 'Red + Yellow';
    case 'green':
      return 'Blue + Yellow';
    default:
      return null;
  }
}

export const BEAM_PALETTES: Record<BeamColor, BeamPalette> = {
  white: {
    name: 'Cyan',
    outerGlow: 'rgba(0, 150, 255, 0.17)',
    midGlow: 'rgba(0, 232, 255, 0.38)',
    arc: 'rgba(165, 245, 255, 0.92)',
    arcSub: 'rgba(56, 189, 248, 0.74)',
    hex: '#00E5FF',
    brightHex: '#9CF8FF',
    rgb: '0, 232, 255',
    strokeHex: '#7DF6FF',
  },
  red: {
    name: 'Red',
    outerGlow: 'rgba(255, 36, 72, 0.2)',
    midGlow: 'rgba(255, 68, 102, 0.44)',
    arc: 'rgba(255, 178, 192, 0.94)',
    arcSub: 'rgba(255, 64, 96, 0.78)',
    hex: '#FF3B5C',
    brightHex: '#FFA8B7',
    rgb: '255, 64, 96',
    strokeHex: '#FF7D94',
  },
  blue: {
    name: 'Blue',
    outerGlow: 'rgba(42, 108, 255, 0.22)',
    midGlow: 'rgba(68, 138, 255, 0.46)',
    arc: 'rgba(178, 212, 255, 0.94)',
    arcSub: 'rgba(72, 142, 255, 0.8)',
    hex: '#3B82FF',
    brightHex: '#A6CBFF',
    rgb: '59, 130, 255',
    strokeHex: '#7BB2FF',
  },
  yellow: {
    name: 'Yellow',
    outerGlow: 'rgba(255, 196, 0, 0.2)',
    midGlow: 'rgba(255, 214, 59, 0.44)',
    arc: 'rgba(255, 244, 176, 0.95)',
    arcSub: 'rgba(255, 204, 38, 0.78)',
    hex: '#FFD43B',
    brightHex: '#FFF1A6',
    rgb: '255, 212, 59',
    strokeHex: '#FFE27A',
  },
  purple: {
    name: 'Purple',
    outerGlow: 'rgba(172, 62, 255, 0.22)',
    midGlow: 'rgba(196, 98, 255, 0.46)',
    arc: 'rgba(232, 194, 255, 0.94)',
    arcSub: 'rgba(182, 82, 255, 0.8)',
    hex: '#C05BFF',
    brightHex: '#E6BDFF',
    rgb: '192, 91, 255',
    strokeHex: '#D699FF',
  },
  orange: {
    name: 'Orange',
    outerGlow: 'rgba(255, 118, 0, 0.22)',
    midGlow: 'rgba(255, 148, 36, 0.46)',
    arc: 'rgba(255, 222, 168, 0.94)',
    arcSub: 'rgba(255, 138, 24, 0.8)',
    hex: '#FF8C1A',
    brightHex: '#FFD399',
    rgb: '255, 140, 26',
    strokeHex: '#FFB466',
  },
  green: {
    name: 'Green',
    outerGlow: 'rgba(20, 210, 128, 0.2)',
    midGlow: 'rgba(46, 232, 138, 0.44)',
    arc: 'rgba(182, 255, 216, 0.94)',
    arcSub: 'rgba(38, 214, 124, 0.78)',
    hex: '#2EE88A',
    brightHex: '#A8FFD2',
    rgb: '46, 232, 138',
    strokeHex: '#7DF5B8',
  },
};

export const PORTAL_PALETTES: Record<string, { main: string; glow: string; soft: string }> = {
  A: { main: '#A855F7', glow: 'rgba(168, 85, 247, 0.42)', soft: '#E2C2FF' },
  B: { main: '#14B8A6', glow: 'rgba(20, 184, 166, 0.42)', soft: '#9EF5EB' },
  C: { main: '#F472B6', glow: 'rgba(244, 114, 182, 0.42)', soft: '#FBCFE8' },
};

export function getPortalPalette(pairId: string): { main: string; glow: string; soft: string } {
  return PORTAL_PALETTES[pairId] ?? PORTAL_PALETTES.A;
}

export function targetAcceptsColor(requiredColor: BeamColor | undefined, beamColor: BeamColor): boolean {
  if (!requiredColor || requiredColor === 'white') {
    return true;
  }
  return requiredColor === beamColor;
}
