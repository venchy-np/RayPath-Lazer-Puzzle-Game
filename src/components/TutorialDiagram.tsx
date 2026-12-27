import { TutorialId } from '../game/types';

interface TutorialDiagramProps {
  id: TutorialId;
}

/** Minimalist animated SVG diagrams introducing each puzzle mechanic visually. */
export function TutorialDiagram({ id }: TutorialDiagramProps) {
  return (
    <div className="flex items-center justify-center rounded-xl bg-[#141517] border border-[#282C34] p-4">
      <svg
        viewBox="0 0 260 110"
        className="w-full max-w-[260px] h-auto"
        aria-hidden="true"
      >
        {/* Subtle background grid */}
        <g stroke="#24272E" strokeWidth="1">
          <line x1="20" y1="55" x2="240" y2="55" />
          <line x1="65" y1="15" x2="65" y2="95" />
          <line x1="130" y1="15" x2="130" y2="95" />
          <line x1="195" y1="15" x2="195" y2="95" />
        </g>

        {id === 'mirrors' && (
          <g>
            {/* Beam path: Emitter -> Mirror -> Target */}
            <path d="M 42 55 L 130 55 L 130 22" fill="none" stroke="#FF3B4E" strokeWidth="5" strokeOpacity="0.28" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 42 55 L 130 55 L 130 22" fill="none" stroke="#FF3B4E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 12" className="animate-tutorial-dash" />
            {/* Emitter */}
            <rect x="26" y="42" width="22" height="26" rx="4" fill="#252930" stroke="#454B57" strokeWidth="1.5" />
            <circle cx="48" cy="55" r="3" fill="#FF3B4E" />
            {/* Mirror '/' */}
            <circle cx="130" cy="55" r="18" fill="none" stroke="#3A404B" strokeWidth="1.2" strokeDasharray="3 3" />
            <line x1="116" y1="69" x2="144" y2="41" stroke="#F4F5F7" strokeWidth="4.5" strokeLinecap="round" />
            {/* Target */}
            <circle cx="130" cy="20" r="9" fill="#FF3B4E" fillOpacity="0.22" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="130" cy="20" r="3.5" fill="#FFFFFF" />
            {/* Subtle rotation hint arc */}
            <path d="M 150 48 A 22 22 0 0 1 149 65" fill="none" stroke="#9AA1AD" strokeWidth="1.3" strokeLinecap="round" />
            <polyline points="146,61 149,66 153,62" fill="none" stroke="#9AA1AD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {id === 'obstacles' && (
          <g>
            {/* Beam hits obstacle and stops */}
            <path d="M 42 55 L 114 55" fill="none" stroke="#FF3B4E" strokeWidth="5" strokeOpacity="0.28" strokeLinecap="round" />
            <path d="M 42 55 L 114 55" fill="none" stroke="#FF3B4E" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            {/* Emitter */}
            <rect x="26" y="42" width="22" height="26" rx="4" fill="#252930" stroke="#454B57" strokeWidth="1.5" />
            <circle cx="48" cy="55" r="3" fill="#FF3B4E" />
            {/* Obstacle */}
            <rect x="115" y="38" width="32" height="34" rx="4" fill="#2B2F37" stroke="#4A5160" strokeWidth="1.5" />
            <line x1="121" y1="44" x2="141" y2="66" stroke="#3E4450" strokeWidth="1.4" />
            <line x1="141" y1="44" x2="121" y2="66" stroke="#3E4450" strokeWidth="1.4" />
            {/* Unlit target behind block */}
            <circle cx="205" cy="55" r="10" fill="none" stroke="#656C78" strokeWidth="2" />
            <circle cx="205" cy="55" r="2.5" fill="#656C78" />
          </g>
        )}

        {id === 'absorber-charge' && (
          <g>
            {/* Incoming beam */}
            <path d="M 42 55 L 112 55" fill="none" stroke="#FF3B4E" strokeWidth="5" strokeOpacity="0.28" strokeLinecap="round" />
            <path d="M 42 55 L 112 55" fill="none" stroke="#FF3B4E" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            {/* Emitter */}
            <rect x="26" y="42" width="22" height="26" rx="4" fill="#252930" stroke="#454B57" strokeWidth="1.5" />
            <circle cx="48" cy="55" r="3" fill="#FF3B4E" />
            {/* Absorber charging */}
            <rect x="112" y="35" width="40" height="40" rx="6" fill="#22252C" stroke="#535A68" strokeWidth="1.5" />
            <circle cx="132" cy="55" r="13" fill="none" stroke="#383E49" strokeWidth="3" />
            <circle cx="132" cy="55" r="13" fill="none" stroke="#FFB020" strokeWidth="3" strokeDasharray="58 24" strokeLinecap="round" transform="rotate(-90 132 55)" />
            <rect x="128" y="51" width="8" height="8" rx="1.5" transform="rotate(45 132 55)" fill="#FFB020" />
            {/* Output arrow */}
            <polyline points="154,50 162,55 154,60" fill="none" stroke="#FFB020" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Target ahead */}
            <circle cx="205" cy="55" r="10" fill="none" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="205" cy="55" r="2.5" fill="#F4F5F7" />
          </g>
        )}

        {id === 'absorber-source' && (
          <g>
            {/* Primary red beam into absorber */}
            <path d="M 38 55 L 92 55" fill="none" stroke="#FF3B4E" strokeWidth="5" strokeOpacity="0.28" strokeLinecap="round" />
            <path d="M 38 55 L 92 55" fill="none" stroke="#FF3B4E" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            {/* Emitter */}
            <rect x="22" y="42" width="20" height="26" rx="4" fill="#252930" stroke="#454B57" strokeWidth="1.5" />
            <circle cx="42" cy="55" r="3" fill="#FF3B4E" />
            {/* Secondary amber beam out of absorber -> mirror -> target */}
            <path d="M 130 55 L 185 55 L 185 24" fill="none" stroke="#FFB020" strokeWidth="5" strokeOpacity="0.28" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 130 55 L 185 55 L 185 24" fill="none" stroke="#FFB020" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            {/* Absorber charged */}
            <rect x="92" y="37" width="36" height="36" rx="6" fill="#262520" stroke="#FFB020" strokeWidth="1.5" />
            <circle cx="110" cy="55" r="11" fill="none" stroke="#FFB020" strokeWidth="2.5" />
            <rect x="106.5" y="51.5" width="7" height="7" rx="1" transform="rotate(45 110 55)" fill="#FFB020" />
            {/* Mirror */}
            <line x1="173" y1="67" x2="197" y2="43" stroke="#F4F5F7" strokeWidth="4" strokeLinecap="round" />
            {/* Target */}
            <circle cx="185" cy="20" r="8" fill="#FFB020" fillOpacity="0.26" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="185" cy="20" r="3" fill="#FFFFFF" />
          </g>
        )}

        {id === 'circuits' && (
          <g>
            {/* Straight beam passing through target 1 into absorber splitting to target 2 */}
            <path d="M 38 55 L 130 55" fill="none" stroke="#FF3B4E" strokeWidth="4.5" strokeOpacity="0.3" strokeLinecap="round" />
            <path d="M 38 55 L 130 55" fill="none" stroke="#FF3B4E" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            <path d="M 148 55 L 214 55" fill="none" stroke="#FFB020" strokeWidth="4.5" strokeOpacity="0.3" strokeLinecap="round" />
            <path d="M 148 55 L 214 55" fill="none" stroke="#FFB020" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            {/* Emitter */}
            <rect x="22" y="43" width="20" height="24" rx="4" fill="#252930" stroke="#454B57" strokeWidth="1.5" />
            <circle cx="42" cy="55" r="3" fill="#FF3B4E" />
            {/* Pass-through Target 1 */}
            <circle cx="84" cy="55" r="9" fill="#FF3B4E" fillOpacity="0.25" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="84" cy="55" r="3" fill="#FFFFFF" />
            {/* Absorber */}
            <rect x="122" y="38" width="32" height="34" rx="5" fill="#262520" stroke="#FFB020" strokeWidth="1.5" />
            <circle cx="138" cy="55" r="9" fill="none" stroke="#FFB020" strokeWidth="2.2" />
            {/* Target 2 */}
            <circle cx="216" cy="55" r="9" fill="#FFB020" fillOpacity="0.25" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="216" cy="55" r="3" fill="#FFFFFF" />
          </g>
        )}

        {id === 'fixed-mirrors' && (
          <g>
            {/* Beam reflecting off a pinned mirror */}
            <path d="M 42 55 L 130 55 L 130 22" fill="none" stroke="#FF3B4E" strokeWidth="5" strokeOpacity="0.28" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 42 55 L 130 55 L 130 22" fill="none" stroke="#FF3B4E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 10" className="animate-tutorial-dash" />
            <rect x="26" y="42" width="22" height="26" rx="4" fill="#252930" stroke="#454B57" strokeWidth="1.5" />
            <circle cx="48" cy="55" r="3" fill="#FF3B4E" />
            {/* Fixed pinned plate */}
            <rect x="110" y="35" width="40" height="40" rx="5" fill="#22252B" stroke="#3D434E" strokeWidth="1.5" />
            <circle cx="116" cy="41" r="2" fill="#6F7785" />
            <circle cx="144" cy="41" r="2" fill="#6F7785" />
            <circle cx="116" cy="69" r="2" fill="#6F7785" />
            <circle cx="144" cy="69" r="2" fill="#6F7785" />
            <line x1="118" y1="67" x2="142" y2="43" stroke="#C7CDD6" strokeWidth="4" strokeLinecap="round" />
            <circle cx="130" cy="20" r="8" fill="#FF3B4E" fillOpacity="0.24" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="130" cy="20" r="3" fill="#FFFFFF" />
          </g>
        )}
      </svg>
    </div>
  );
}
