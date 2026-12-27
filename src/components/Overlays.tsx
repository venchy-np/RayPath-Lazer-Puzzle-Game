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
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#05070B]/76 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="w-full max-w-[366px] rounded-2xl hardware-panel p-6 flex flex-col gap-4 animate-modal-enter">
        <TutorialDiagram id={tutorial.id} />

        <div>
          <h2
            id="tutorial-title"
            className="text-[18px] font-semibold tracking-tight text-[#F4F7FB] mb-1.5"
          >
            {tutorial.title}
          </h2>
          <p className="text-[14px] leading-relaxed text-[#98A6BD]">
            {tutorial.body}
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          data-testid="tutorial-dismiss"
          className="mt-1 w-full h-11 rounded-xl btn-optical-primary font-semibold text-[14px] active:scale-[0.985] transition-all cursor-pointer"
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
  streak: number;
  isNewBest: boolean;
  nextChapterTitle?: string;
  onNext: () => void;
  onReplay: () => void;
  onLevels: () => void;
}

export function VictoryModal({
  levelId,
  stars,
  moves,
  parMoves,
  streak,
  isNewBest,
  nextChapterTitle,
  onNext,
  onReplay,
  onLevels,
}: VictoryModalProps) {
  const isFinal = levelId >= TOTAL_LEVELS;
  const heading = isFinal
    ? 'All Levels Complete'
    : stars === 3
      ? 'Perfect Alignment'
      : stars === 2
        ? 'Sharp Solution'
        : 'Level Cleared';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#05070B]/74 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      data-testid="victory-modal"
    >
      <div className="relative w-full max-w-[360px] rounded-2xl hardware-panel p-7 flex flex-col items-center text-center animate-modal-enter overflow-hidden">
        {/* Soft radiant celebration halo */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-48 rounded-full"
          style={{
            background:
              stars === 3
                ? 'radial-gradient(circle, rgba(255, 209, 102, 0.26) 0%, rgba(0, 229, 255, 0.16) 45%, transparent 72%)'
                : 'radial-gradient(circle, rgba(0, 229, 255, 0.24) 0%, rgba(255, 174, 43, 0.12) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <p className="relative text-[12px] font-medium tracking-[0.08em] uppercase text-[#7D90B0] tabular-nums mb-1">
          Level {String(levelId).padStart(2, '0')}
          {streak >= 2 && (
            <span className="text-[#FFD166] ml-2">· {streak} streak</span>
          )}
        </p>
        <h2
          id="victory-title"
          className="relative text-[23px] font-semibold tracking-tight text-[#F4F7FB] mb-5"
        >
          {heading}
        </h2>

        {/* Animated 3-Star Display */}
        <div
          className="relative flex items-center gap-3.5 mb-4"
          aria-label={`Earned ${stars} of 3 stars`}
        >
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="animate-star-pop"
              style={{ animationDelay: `${idx * 105}ms` }}
            >
              <StarIcon filled={idx <= stars} size={38} />
            </div>
          ))}
        </div>

        {/* Unboxed tabular stats */}
        <div className="relative flex items-center gap-2.5 text-[14px] text-[#98A6BD] tabular-nums mb-6">
          <span>
            {moves} {moves === 1 ? 'move' : 'moves'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Par {parMoves}</span>
          {isNewBest && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#7BF3FF] font-medium">New best</span>
            </>
          )}
        </div>

        {/* Subtle one-more-puzzle preview */}
        {!isFinal && nextChapterTitle && (
          <p className="relative text-[12px] text-[#6E7F9B] mb-2.5 tabular-nums">
            Up next · Level {String(levelId + 1).padStart(2, '0')} · {nextChapterTitle}
          </p>
        )}

        <button
          type="button"
          data-start="true"
          data-testid="btn-next-level"
          onClick={isFinal ? onLevels : onNext}
          className="relative w-full h-12 rounded-xl btn-optical-primary font-semibold text-[15px] active:scale-[0.985] transition-all cursor-pointer mb-3"
        >
          {isFinal ? 'Journey Map' : 'Next Level'}
        </button>

        <div className="relative flex items-center gap-6 text-[13px] font-medium text-[#98A6BD]">
          <button
            type="button"
            onClick={onReplay}
            className="min-h-[40px] px-2 hover:text-white transition-colors cursor-pointer"
          >
            {stars < 3 ? 'Try for 3 ★' : 'Replay'}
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
  onTestSound: () => void;
  onResetTutorials: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onUpdateSettings,
  onTestSound,
  onResetTutorials,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [tutorialsResetMsg, setTutorialsResetMsg] = useState(false);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#05070B]/74 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-[366px] rounded-2xl hardware-panel p-6 animate-modal-enter">
        <div className="flex items-center justify-between mb-5">
          <h2
            id="settings-title"
            className="text-[18px] font-semibold tracking-tight text-[#F4F7FB]"
          >
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#98A6BD] hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.9} />
          </button>
        </div>

        <div className="flex flex-col divide-y divide-white/[0.07]">
          {/* Sound Master Toggle */}
          <div className="py-3.5 flex items-center justify-between">
            <span className="text-[14px] text-[#E6ECF6]">Sound effects</span>
            <button
              type="button"
              role="switch"
              data-sound="custom"
              aria-checked={settings.sound}
              aria-label="Sound effects"
              onClick={() => onUpdateSettings({ ...settings, sound: !settings.sound })}
              className={`w-11 h-6 rounded-full transition-all relative cursor-pointer ${
                settings.sound
                  ? 'bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]'
                  : 'bg-[#263145]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${
                  settings.sound ? 'translate-x-5 bg-[#090E16]' : 'translate-x-0 bg-[#8C9BB5]'
                }`}
              />
            </button>
          </div>

          {/* Volume Slider + Test */}
          <div
            className={`py-3.5 flex flex-col gap-2.5 transition-opacity ${
              settings.sound ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <div className="flex items-center justify-between">
              <label htmlFor="settings-volume" className="text-[14px] text-[#E6ECF6]">
                Volume
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  data-sound="custom"
                  disabled={!settings.sound}
                  onClick={onTestSound}
                  className="text-[12px] font-medium text-[#7FE8FF] hover:text-white disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  Test
                </button>
                <span className="text-[12px] text-[#98A6BD] tabular-nums w-8 text-right">
                  {Math.round(settings.volume * 100)}%
                </span>
              </div>
            </div>
            <input
              id="settings-volume"
              type="range"
              min={0}
              max={100}
              step={5}
              disabled={!settings.sound}
              value={Math.round(settings.volume * 100)}
              onChange={(e) => {
                const nextVol = Number(e.target.value) / 100;
                onUpdateSettings({ ...settings, volume: nextVol });
              }}
              onPointerUp={() => {
                if (settings.sound && settings.volume > 0) {
                  onTestSound();
                }
              }}
              className="optical-slider"
              aria-label="Master sound volume"
              style={{
                background: `linear-gradient(to right, ${
                  settings.sound ? '#00E5FF' : '#4B5B76'
                } 0%, ${settings.sound ? '#00E5FF' : '#4B5B76'} ${Math.round(
                  settings.volume * 100
                )}%, #232E42 ${Math.round(settings.volume * 100)}%, #232E42 100%)`,
              }}
            />
          </div>

          {/* Button Touch Sound Toggle */}
          <div
            className={`py-3 flex items-center justify-between transition-opacity ${
              settings.sound ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <span className="text-[14px] text-[#E6ECF6]">Button touch sound</span>
            <button
              type="button"
              role="switch"
              disabled={!settings.sound}
              aria-checked={settings.buttonSounds}
              aria-label="Button touch sound"
              onClick={() =>
                onUpdateSettings({ ...settings, buttonSounds: !settings.buttonSounds })
              }
              className={`w-11 h-6 rounded-full transition-all relative cursor-pointer disabled:cursor-not-allowed ${
                settings.buttonSounds && settings.sound
                  ? 'bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]'
                  : 'bg-[#263145]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${
                  settings.buttonSounds ? 'translate-x-5 bg-[#090E16]' : 'translate-x-0 bg-[#8C9BB5]'
                }`}
              />
            </button>
          </div>

          {/* Background Music Toggle + Volume */}
          <div className="py-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-[#E6ECF6]">Background music</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.music}
                aria-label="Background music"
                onClick={() => onUpdateSettings({ ...settings, music: !settings.music })}
                className={`w-11 h-6 rounded-full transition-all relative cursor-pointer ${
                  settings.music
                    ? 'bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]'
                    : 'bg-[#263145]'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${
                    settings.music ? 'translate-x-5 bg-[#090E16]' : 'translate-x-0 bg-[#8C9BB5]'
                  }`}
                />
              </button>
            </div>
            <div
              className={`flex items-center gap-3 transition-opacity ${
                settings.music ? 'opacity-100' : 'opacity-45'
              }`}
            >
              <input
                id="settings-music-volume"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!settings.music}
                value={Math.round(settings.musicVolume * 100)}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    musicVolume: Number(e.target.value) / 100,
                  })
                }
                className="optical-slider"
                aria-label="Background music volume"
                style={{
                  background: `linear-gradient(to right, ${
                    settings.music ? '#00E5FF' : '#4B5B76'
                  } 0%, ${settings.music ? '#00E5FF' : '#4B5B76'} ${Math.round(
                    settings.musicVolume * 100
                  )}%, #232E42 ${Math.round(settings.musicVolume * 100)}%, #232E42 100%)`,
                }}
              />
              <span className="text-[12px] text-[#98A6BD] tabular-nums w-8 text-right shrink-0">
                {Math.round(settings.musicVolume * 100)}%
              </span>
            </div>
          </div>

          {/* Haptics Toggle */}
          <div className="py-3.5 flex items-center justify-between">
            <span className="text-[14px] text-[#E6ECF6]">Haptic feedback</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.haptics}
              aria-label="Haptic feedback"
              onClick={() => onUpdateSettings({ ...settings, haptics: !settings.haptics })}
              className={`w-11 h-6 rounded-full transition-all relative cursor-pointer ${
                settings.haptics
                  ? 'bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]'
                  : 'bg-[#263145]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${
                  settings.haptics ? 'translate-x-5 bg-[#090E16]' : 'translate-x-0 bg-[#8C9BB5]'
                }`}
              />
            </button>
          </div>

          {/* Beam Speed */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <span className="text-[14px] text-[#E6ECF6]">Beam speed</span>
            <div className="flex items-center p-1 rounded-lg bg-[#0A0E16] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, beamSpeed: 'normal' })}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                  settings.beamSpeed === 'normal'
                    ? 'bg-[#1D283A] text-white'
                    : 'text-[#8C9BB5] hover:text-[#DCE6F5]'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, beamSpeed: 'fast' })}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                  settings.beamSpeed === 'fast'
                    ? 'bg-[#1D283A] text-white'
                    : 'text-[#8C9BB5] hover:text-[#DCE6F5]'
                }`}
              >
                Fast
              </button>
            </div>
          </div>

          {/* Replay Tutorials */}
          <div className="py-3.5 flex items-center justify-between">
            <span className="text-[14px] text-[#E6ECF6]">Mechanic tutorials</span>
            <button
              type="button"
              onClick={() => {
                onResetTutorials();
                setTutorialsResetMsg(true);
              }}
              className="text-[13px] font-medium text-[#98A6BD] hover:text-white transition-colors cursor-pointer"
            >
              {tutorialsResetMsg ? 'Restored' : 'Show again'}
            </button>
          </div>

          {/* Reset Progress */}
          <div className="pt-4 pb-1 flex items-center justify-between">
            <span className="text-[14px] text-[#E6ECF6]">Saved progress</span>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 text-[12px] font-medium text-[#98A6BD] hover:text-white cursor-pointer"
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
                  className="px-3 py-1.5 rounded-lg bg-[#FF3B5C]/18 text-[#FF7B93] border border-[#FF3B5C]/40 text-[12px] font-semibold hover:bg-[#FF3B5C]/28 cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-[13px] font-medium text-[#FF7B93] hover:text-[#FF9AAD] transition-colors cursor-pointer"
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
