import { useEffect, useState } from 'react';

interface LaunchSplashProps {
  skip?: boolean;
  onDone: () => void;
}

export function LaunchSplash({ skip = false, onDone }: LaunchSplashProps) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (skip || prefersReduced) {
      onDone();
      return;
    }

    const fadeTimer = window.setTimeout(() => setFadingOut(true), 520);
    const doneTimer = window.setTimeout(() => onDone(), 820);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080A0F] optical-room transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 optical-grid-bg opacity-65" />

      <div className="relative flex flex-col items-center animate-modal-enter">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[26%] overflow-hidden shadow-[0_18px_46px_rgba(0,0,0,0.7),0_0_38px_rgba(0,229,255,0.16)]">
          <img
            src="/assets/aistudio/file_00000000ba5c921199b7a6cb83eb9f6e_1ba209a0.png"
            alt=""
            className="w-full h-full object-cover scale-[1.20] select-none pointer-events-none"
            draggable={false}
          />
        </div>

        <h2 className="mt-5 text-[28px] font-bold tracking-[-0.03em] text-[#F4F7FB] leading-none">
          Raypath
        </h2>
        <span className="mt-1.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#7E90AE] leading-none">
          Laser Puzzle Game
        </span>

        {/* Thin optical beam loader */}
        <div className="mt-6 w-28 h-[2px] rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full animate-splash-beam"
            style={{
              background: 'linear-gradient(90deg, #0088FF 0%, #00E5FF 65%, #FFFFFF 100%)',
              boxShadow: '0 0 10px rgba(0, 229, 255, 0.8)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
