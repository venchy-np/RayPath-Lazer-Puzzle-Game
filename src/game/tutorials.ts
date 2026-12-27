import { TutorialDef, TutorialId } from './types';

export const TUTORIALS: Record<TutorialId, TutorialDef> = {
  mirrors: {
    id: 'mirrors',
    title: 'Rotate Mirrors',
    body: 'Tap any triangular mirror to rotate it 90°. Only the bright silver hypotenuse reflects beams — the dark back sides block light.',
    caption: 'Silver edge reflects · Tap to rotate',
  },
  obstacles: {
    id: 'obstacles',
    title: 'Solid Obstacles',
    body: 'Solid deflector pylons absorb and stop laser beams. Route your beam cleanly around them using mirrors.',
    caption: 'Route around blocked paths',
  },
  'absorber-charge': {
    id: 'absorber-charge',
    title: 'Absorber Blocks',
    body: 'Hit an absorber from any side to charge it with energy. Once full, it fires a new amber laser from its chevron.',
    caption: 'Hit to charge the core',
  },
  'absorber-source': {
    id: 'absorber-source',
    title: 'Chain Reactions',
    body: 'Charged absorbers become new laser sources. Aim their secondary beams through mirrors or other absorbers.',
    caption: 'Absorbers power new chains',
  },
  circuits: {
    id: 'circuits',
    title: 'Multiple Targets',
    body: 'Beams pass straight through crystal targets without stopping. Activate every target in one firing to clear the level.',
    caption: 'Targets are pass-through',
  },
  'fixed-mirrors': {
    id: 'fixed-mirrors',
    title: 'Fixed Mirrors',
    body: 'Pinned mirrors cannot be rotated. Route beams cleanly onto their silver hypotenuse and steer around their dark back sides.',
    caption: 'Pinned mirrors stay locked',
  },
  filters: {
    id: 'filters',
    title: 'Color Filters',
    body: 'Colored targets only activate when struck by the matching beam color. Tap a glass color filter to cycle Red, Blue, and Yellow.',
    caption: 'Tap filter to cycle R · B · Y',
  },
  portals: {
    id: 'portals',
    title: 'Quantum Portals',
    body: 'Beams entering one portal ring instantly emerge from its matching pair traveling in the same direction and color.',
    caption: 'Matching rings stay linked',
  },
  overcharge: {
    id: 'overcharge',
    title: 'Overcharged Absorber',
    body: 'Rings with multiple charge sockets need two or more separate laser beams before they burst and fire forward.',
    caption: 'Route 2+ beams into the core',
  },
  combiner: {
    id: 'combiner',
    title: 'Color Combiner',
    body: 'Feed two primary colors into a combiner prism to blend a new beam: Red + Blue = Purple, Red + Yellow = Orange, Blue + Yellow = Green.',
    caption: 'Blend two beams into one',
  },
  placement: {
    id: 'placement',
    title: 'Place Optical Items',
    body: 'Some pieces wait in your tray below the grid. Tap or drag an item onto any empty cell, rotate mirrors anytime, and right-click or drag back to return it — even while the beam is live.',
    caption: 'Tap tray item · Tap empty cell',
  },
};
