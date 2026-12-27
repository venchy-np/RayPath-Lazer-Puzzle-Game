import { useState } from 'react';
import { X } from 'lucide-react';
import { TOTAL_LEVELS } from '../game/levels';
import { GameSettings, TutorialDef } from '../game/types';
import { StarIcon } from './StarRating';
import { TutorialDiagram } from './TutorialDiagram';

/* ---------- Tutorial Modal ---------- */
interface TutorialModalProps {
  tutorial: TutorialDef;
  onDismiss: () => void;
}

export function TutorialModal({ tutorial, onDismiss }: TutorialModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0B0C0E]/75 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="w-full max-w-[360px] rounded-2xl bg-[#1B1D22] border border-[#2E333D] p-6 flex flex-col gap-4 animate-modal-enter">
        <TutorialDiagram id={tutorial.id} />

        <div>
          <h2
            id="tutorial-title"
            className="text-[18px] font-semibold tracking-tight text-[#F4F5F7] mb-1.5"
          >
            {tutorial.title}
          </h2>
          <p className="text-[14px] leading-relaxed text-[#9AA1AD]">
            {tutorial.body}
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          data-testid="tutorial-dismiss"
          className="mt-1 w-full h-11 rounded-xl bg-[#F4F5F7] text-[#141517] font-semibold text-[14px] hover:bg-white active:scale-[0.985] transition-all cursor-pointer"
        >
          Start
        </button>
      </div>
    </div>
  );
}

/* ---------- Level Complete Victory Modal ---------- */
interface VictoryModalProps {
  levelId: number;
  stars: number;
  moves: number;
  parMoves: number;
  onNext: () => void;
  onReplay: () => void;
  onLevels: () => void;
}

export function VictoryModal({
  levelId,
  stars,
  moves,
  parMoves,
  onNext,
  onReplay,
  onLevels,
}: VictoryModalProps) {
  const isFinal = levelId >= TOTAL_LEVELS;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0B0C0E]/78 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      data-testid="victory-modal"
    >
      <div className="w-full max-w-[340px] rounded-2xl bg-[#1B1D22] border border-[#2F343E] p-7 flex flex-col items-center text-center animate-modal-enter">
        <p className="text-[13px] text-[#8E96A4] tabular-nums mb-1">
          Level {String(levelId).padStart(2, '0')}
        </p>
        <h2
          id="victory-title"
          className="text-[22px] font-semibold tracking-tight text-[#F4F5F7] mb-5"
        >
          {isFinal ? 'All Levels Complete' : 'Level Complete'}
        </h2>

        {/* Animated 3-Star Display */}
        <div className="flex items-center gap-3 mb-5" aria-label={`Earned ${stars} of 3 stars`}>
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="animate-star-pop"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <StarIcon filled={idx <= stars} size={34} />
            </div>
          ))}
        </div>

        {/* Unboxed tabular stats */}
        <div className="flex items-center gap-2.5 text-[14px] text-[#9AA1AD] tabular-nums mb-7">
          <span>
            {moves} {moves === 1 ? 'move' : 'moves'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Par {parMoves}</span>
        </div>

        <button
          type="button"
          data-start="true"
          data-testid="btn-next-level"
          onClick={isFinal ? onLevels : onNext}
          className="w-full h-12 rounded-xl bg-[#F4F5F7] text-[#141517] font-semibold text-[15px] hover:bg-white active:scale-[0.985] transition-all cursor-pointer mb-3"
        >
          {isFinal ? 'Level Select' : 'Next Level'}
        </button>

        <div className="flex items-center gap-6 text-[13px] font-medium text-[#9AA1AD]">
          <button
            type="button"
            onClick={onReplay}
            className="min-h-[40px] px-2 hover:text-white transition-colors cursor-pointer"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={onLevels}
            className="min-h-[40px] px-2 hover:text-white transition-colors cursor-pointer"
          >
            Levels
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Settings Modal ---------- */
interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetTutorials: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onUpdateSettings,
  onResetTutorials,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [tutorialsResetMsg, setTutorialsResetMsg] = useState(false);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0B0C0E]/75 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-[360px] rounded-2xl bg-[#1B1D22] border border-[#2E333D] p-6 animate-modal-enter">
        <div className="flex items-center justify-between mb-5">
          <h2
            id="settings-title"
            className="text-[18px] font-semibold tracking-tight text-[#F4F5F7]"
          >
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#9AA1AD] hover:bg-[#252930] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.9} />
          </button>
        </div>

        <div className="flex flex-col divide-y divide-[#272B33]">
          {/* Sound Toggle */}
          <div className="py-3.5 flex items-center justify-between">
            <span className="text-[14px] text-[#E6E8EC]">Sound effects</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.sound}
              aria-label="Sound effects"
              onClick={() => onUpdateSettings({ ...settings, sound: !settings.sound })}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.sound ? 'bg-[#F4F5F7]' : 'bg-[#2E333D]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${
                  settings.sound ? 'translate-x-5 bg-[#141517]' : 'translate-x-0 bg-[#8C94A3]'
                }`}
              />
            </button>
          </div>

          {/* Haptics Toggle */}
          <div className="py-3.5 flex items-center justify-between">
            <span className="text-[14px] text-[#E6E8EC]">Haptic feedback</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.haptics}
              aria-label="Haptic feedback"
              onClick={() => onUpdateSettings({ ...settings, haptics: !settings.haptics })}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.haptics ? 'bg-[#F4F5F7]' : 'bg-[#2E333D]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${
                  settings.haptics ? 'translate-x-5 bg-[#141517]' : 'translate-x-0 bg-[#8C94A3]'
                }`}
              />
            </button>
          </div>

          {/* Beam Speed */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <span className="text-[14px] text-[#E6E8EC]">Beam speed</span>
            <div className="flex items-center p-1 rounded-lg bg-[#141517] border border-[#282C34]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, beamSpeed: 'normal' })}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                  settings.beamSpeed === 'normal'
                    ? 'bg-[#252930] text-white'
                    : 'text-[#8C94A3] hover:text-[#D0D5DD]'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, beamSpeed: 'fast' })}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                  settings.beamSpeed === 'fast'
                    ? 'bg-[#252930] text-white'
                    : 'text-[#8C94A3] hover:text-[#D0D5DD]'
                }`}
              >
                Fast
              </button>
            </div>
          </div>

          {/* Replay Tutorials */}
          <div className="py-3.5 flex items-center justify-between">
            <span className="text-[14px] text-[#E6E8EC]">Mechanic tutorials</span>
            <button
              type="button"
              onClick={() => {
                onResetTutorials();
                setTutorialsResetMsg(true);
              }}
              className="text-[13px] font-medium text-[#9AA1AD] hover:text-white transition-colors cursor-pointer"
            >
              {tutorialsResetMsg ? 'Restored' : 'Show again'}
            </button>
          </div>

          {/* Reset Progress (safe inline confirm) */}
          <div className="pt-4 pb-1 flex items-center justify-between">
            <span className="text-[14px] text-[#E6E8EC]">Saved progress</span>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 text-[12px] font-medium text-[#9AA1AD] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FF3B4E]/15 text-[#FF6B79] border border-[#FF3B4E]/35 text-[12px] font-semibold hover:bg-[#FF3B4E]/25 cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-[13px] font-medium text-[#FF6B79] hover:text-[#FF8590] transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
