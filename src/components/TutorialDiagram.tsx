import { TutorialId } from '../game/types';

interface TutorialDiagramProps {
  id: TutorialId;
}

/** Minimal non-square SVG diagrams matching the updated optical shapes. */
export function TutorialDiagram({ id }: TutorialDiagramProps) {
  return (
    <div className="flex items-center justify-center rounded-xl bg-[#090D15] border border-white/[0.08] p-4 shadow-inner">
      <svg
        viewBox="0 0 260 112"
        className="w-full max-w-[260px] h-auto"
        aria-hidden="true"
      >
        <defs>
          <filter id="tut-glow-cyan" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="tut-glow-amber" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g stroke="#182030" strokeWidth="1">
          <line x1="20" y1="56" x2="240" y2="56" />
          <line x1="65" y1="14" x2="65" y2="98" />
          <line x1="130" y1="14" x2="130" y2="98" />
          <line x1="195" y1="14" x2="195" y2="98" />
        </g>

        {id === 'mirrors' && (
          <g>
            <path d="M 42 56 L 130 56 L 130 22" fill="none" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.22" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 42 56 L 130 56 L 130 22" fill="none" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="16 16" className="animate-tutorial-dash" filter="url(#tut-glow-cyan)" />
            <path d="M 42 56 L 130 56 L 130 22" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.9" />
            {/* Tapered circular emitter */}
            <path d="M 32 45 L 48 50 L 48 62 L 32 67 Z" fill="#1D2636" stroke="#4D6185" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="30" cy="56" r="11" fill="#1D2636" stroke="#00E5FF" strokeWidth="1.5" />
            <circle cx="30" cy="56" r="4" fill="#FFFFFF" />
            {/* Minimal floating mirror blade */}
            <circle cx="130" cy="56" r="18" fill="none" stroke="#2D3C57" strokeWidth="1" />
            <line x1="115" y1="71" x2="145" y2="41" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.35" strokeLinecap="round" />
            <line x1="115" y1="71" x2="145" y2="41" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
            {/* Crystal prism target */}
            <polygon points="130,10 140,20 130,30 120,20" fill="#00E5FF" fillOpacity="0.4" stroke="#FFFFFF" strokeWidth="1.5" filter="url(#tut-glow-cyan)" />
            <circle cx="130" cy="20" r="2.8" fill="#FFFFFF" />
          </g>
        )}

        {id === 'obstacles' && (
          <g>
            <path d="M 42 56 L 112 56" fill="none" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.22" strokeLinecap="round" />
            <path d="M 42 56 L 112 56" fill="none" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="14 14" className="animate-tutorial-dash" filter="url(#tut-glow-cyan)" />
            <path d="M 32 45 L 48 50 L 48 62 L 32 67 Z" fill="#1D2636" stroke="#4D6185" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="30" cy="56" r="11" fill="#1D2636" stroke="#00E5FF" strokeWidth="1.5" />
            {/* Hexagonal deflector obstacle */}
            <polygon points="130,35 148,45.5 148,66.5 130,77 112,66.5 112,45.5" fill="#1C2433" stroke="#4A5A78" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="130,44 140,50 140,62 130,68 120,62 120,50" fill="#10151F" stroke="#2D394F" strokeWidth="1" strokeLinejoin="round" />
            <polygon points="205,44 217,56 205,68 193,56" fill="#151C28" stroke="#53627D" strokeWidth="1.5" />
          </g>
        )}

        {id === 'absorber-charge' && (
          <g>
            <path d="M 42 56 L 110 56" fill="none" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.22" strokeLinecap="round" />
            <path d="M 42 56 L 110 56" fill="none" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="14 14" className="animate-tutorial-dash" filter="url(#tut-glow-cyan)" />
            <path d="M 32 45 L 48 50 L 48 62 L 32 67 Z" fill="#1D2636" stroke="#4D6185" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="30" cy="56" r="11" fill="#1D2636" stroke="#00E5FF" strokeWidth="1.5" />
            {/* Circular orbital fusion absorber */}
            <circle cx="132" cy="56" r="18" fill="#141A24" stroke="#3B4963" strokeWidth="1.4" />
            <circle cx="132" cy="56" r="15" fill="none" stroke="#FFAE2B" strokeWidth="3" strokeDasharray="66 32" strokeLinecap="round" transform="rotate(-90 132 56)" filter="url(#tut-glow-amber)" />
            <circle cx="132" cy="56" r="6" fill="#FFD166" />
            <polygon points="153,51 162,56 153,61" fill="#FFAE2B" />
            <polygon points="205,44 217,56 205,68 193,56" fill="#151C28" stroke="#8598B8" strokeWidth="1.5" />
          </g>
        )}

        {id === 'absorber-source' && (
          <g>
            <path d="M 38 56 L 92 56" fill="none" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.22" strokeLinecap="round" />
            <path d="M 38 56 L 92 56" fill="none" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="12 12" className="animate-tutorial-dash" filter="url(#tut-glow-cyan)" />
            <path d="M 28 45 L 44 50 L 44 62 L 28 67 Z" fill="#1D2636" stroke="#4D6185" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="26" cy="56" r="10" fill="#1D2636" stroke="#00E5FF" strokeWidth="1.5" />
            <path d="M 128 56 L 185 56 L 185 24" fill="none" stroke="#FFAE2B" strokeWidth="7" strokeOpacity="0.24" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 128 56 L 185 56 L 185 24" fill="none" stroke="#FFAE2B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 12" className="animate-tutorial-dash" filter="url(#tut-glow-amber)" />
            <circle cx="110" cy="56" r="17" fill="#291E0D" stroke="#FFAE2B" strokeWidth="2" filter="url(#tut-glow-amber)" />
            <circle cx="110" cy="56" r="6.5" fill="#FFFFFF" />
            <line x1="172" y1="69" x2="198" y2="43" stroke="#FFAE2B" strokeWidth="6" strokeOpacity="0.4" strokeLinecap="round" />
            <line x1="172" y1="69" x2="198" y2="43" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <polygon points="185,11 195,21 185,31 175,21" fill="#FFAE2B" fillOpacity="0.42" stroke="#FFFFFF" strokeWidth="1.5" filter="url(#tut-glow-amber)" />
          </g>
        )}

        {id === 'circuits' && (
          <g>
            <path d="M 38 56 L 122 56" fill="none" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.24" strokeLinecap="round" />
            <path d="M 38 56 L 122 56" fill="none" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="12 12" className="animate-tutorial-dash" filter="url(#tut-glow-cyan)" />
            <path d="M 154 56 L 210 56" fill="none" stroke="#FFAE2B" strokeWidth="7" strokeOpacity="0.24" strokeLinecap="round" />
            <path d="M 154 56 L 210 56" fill="none" stroke="#FFAE2B" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="12 12" className="animate-tutorial-dash" filter="url(#tut-glow-amber)" />
            <circle cx="28" cy="56" r="10" fill="#1D2636" stroke="#00E5FF" strokeWidth="1.5" />
            <polygon points="81,45 92,56 81,67 70,56" fill="#00E5FF" fillOpacity="0.38" stroke="#FFFFFF" strokeWidth="1.5" filter="url(#tut-glow-cyan)" />
            <circle cx="138" cy="56" r="15" fill="#291E0D" stroke="#FFAE2B" strokeWidth="2" />
            <polygon points="214,45 225,56 214,67 203,56" fill="#FFAE2B" fillOpacity="0.38" stroke="#FFFFFF" strokeWidth="1.5" filter="url(#tut-glow-amber)" />
          </g>
        )}

        {id === 'fixed-mirrors' && (
          <g>
            <path d="M 42 56 L 130 56 L 130 22" fill="none" stroke="#00E5FF" strokeWidth="7" strokeOpacity="0.22" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 42 56 L 130 56 L 130 22" fill="none" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 12" className="animate-tutorial-dash" filter="url(#tut-glow-cyan)" />
            <circle cx="30" cy="56" r="10" fill="#1D2636" stroke="#00E5FF" strokeWidth="1.5" />
            {/* Minimal pinned fixed mirror blade (no square plate) */}
            <line x1="115" y1="71" x2="145" y2="41" stroke="#00E5FF" strokeWidth="6" strokeOpacity="0.35" strokeLinecap="round" />
            <line x1="115" y1="71" x2="145" y2="41" stroke="#D1E1F5" strokeWidth="4" strokeLinecap="round" />
            <circle cx="115" cy="71" r="3.5" fill="#242E40" stroke="#9BB0CF" strokeWidth="1.3" />
            <circle cx="145" cy="41" r="3.5" fill="#242E40" stroke="#9BB0CF" strokeWidth="1.3" />
            <polygon points="130,10 140,20 130,30 120,20" fill="#00E5FF" fillOpacity="0.38" stroke="#FFFFFF" strokeWidth="1.5" filter="url(#tut-glow-cyan)" />
          </g>
        )}
      </svg>
    </div>
  );
}
