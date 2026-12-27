import { TutorialDef, TutorialId } from './types';

export const TUTORIALS: Record<TutorialId, TutorialDef> = {
  mirrors: {
    id: 'mirrors',
    title: 'Rotate Mirrors',
    body: 'Tap any white mirror to flip its angle and redirect the laser into the target.',
    caption: 'Tap mirror · Press Play to fire',
  },
  obstacles: {
    id: 'obstacles',
    title: 'Obstacles Block Beams',
    body: 'Solid charcoal blocks stop laser light completely. Route your beam around them.',
    caption: 'Find an open path around blocks',
  },
  'absorber-charge': {
    id: 'absorber-charge',
    title: 'Absorber Blocks',
    body: 'Guide a laser into an absorber block to charge its energy core from empty to full.',
    caption: 'Watch the ring fill when hit',
  },
  'absorber-source': {
    id: 'absorber-source',
    title: 'Chain Reactions',
    body: 'Once charged, an absorber fires a new beam from its marked nozzle. Redirect it or chain multiple absorbers.',
    caption: 'Charged absorbers become sources',
  },
  circuits: {
    id: 'circuits',
    title: 'Multi-Target Circuits',
    body: 'Targets let beams pass straight through. Combine mirrors and absorbers to light every target.',
    caption: 'Light all targets in one run',
  },
  'fixed-mirrors': {
    id: 'fixed-mirrors',
    title: 'Fixed Mirrors',
    body: 'Mirrors pinned at the corners cannot be rotated. Work around them using open mirrors and dual absorbers.',
    caption: 'Pinned mirrors stay locked',
  },
};
