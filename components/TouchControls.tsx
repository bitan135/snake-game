"use client";

import { useCallback, useEffect } from "react";

interface TouchControlsProps {
  onDirectionChange: (dir: { x: number; y: number }) => void;
  disabled: boolean;
}

export default function TouchControls({ onDirectionChange, disabled }: TouchControlsProps) {
  const handleMove = useCallback(
    (dir: { x: number; y: number }) => {
      if (disabled) return;
      onDirectionChange(dir);
      if (navigator.vibrate) {
        navigator.vibrate(10);
      }
    },
    [disabled, onDirectionChange]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;

      const keyMap: Record<string, { x: number; y: number }> = {
        ArrowUp: { x: 0, y: -1 },
        w: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        d: { x: 1, y: 0 },
      };

      if (keyMap[e.key]) {
        e.preventDefault();
        handleMove(keyMap[e.key]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, handleMove]);

  const btnClass = `
    w-20 h-20 
    bg-zinc-800/60 
    border border-zinc-700/50
    rounded-2xl 
    flex items-center justify-center
    transition-all duration-100
    active:bg-zinc-700 active:scale-95
    disabled:opacity-25 disabled:cursor-not-allowed
    select-none touch-manipulation
  `;

  return (
    <div className="w-full max-w-[280px] mt-2 select-none">
      <div className="flex justify-center mb-1">
        <button
          onClick={() => handleMove({ x: 0, y: -1 })}
          onTouchStart={(e) => { e.preventDefault(); handleMove({ x: 0, y: -1 }); }}
          disabled={disabled}
          aria-label="Up"
          className={btnClass}
        >
          <svg className="w-8 h-8 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => handleMove({ x: -1, y: 0 })}
          onTouchStart={(e) => { e.preventDefault(); handleMove({ x: -1, y: 0 }); }}
          disabled={disabled}
          aria-label="Left"
          className={btnClass}
        >
          <svg className="w-8 h-8 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={() => handleMove({ x: 0, y: 1 })}
          onTouchStart={(e) => { e.preventDefault(); handleMove({ x: 0, y: 1 }); }}
          disabled={disabled}
          aria-label="Down"
          className={btnClass}
        >
          <svg className="w-8 h-8 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </button>

        <button
          onClick={() => handleMove({ x: 1, y: 0 })}
          onTouchStart={(e) => { e.preventDefault(); handleMove({ x: 1, y: 0 }); }}
          disabled={disabled}
          aria-label="Right"
          className={btnClass}
        >
          <svg className="w-8 h-8 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
