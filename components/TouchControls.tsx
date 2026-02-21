"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface TouchControlsProps {
  onDirectionChange: (dir: { x: number; y: number }) => void;
  disabled: boolean;
}

export default function TouchControls({ onDirectionChange, disabled }: TouchControlsProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [activeDir, setActiveDir] = useState<string | null>(null);

  const triggerHaptic = useCallback(() => {
    if (navigator.vibrate) {
      navigator.vibrate(8);
    }
  }, []);

  const handleMove = useCallback(
    (dir: { x: number; y: number }) => {
      if (disabled) return;
      onDirectionChange(dir);
      triggerHaptic();
    },
    [disabled, onDirectionChange, triggerHaptic]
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

  const handleTouchStart = (e: React.TouchEvent, dir: { x: number; y: number }) => {
    if (disabled) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setActiveDir(dir.x === 0 && dir.y === -1 ? "up" : dir.x === -1 && dir.y === 0 ? "left" : dir.x === 0 && dir.y === 1 ? "down" : "right");
    handleMove(dir);
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
    setActiveDir(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (disabled || !touchStartRef.current) return;

    const deltaX = e.touches[0].clientX - touchStartRef.current.x;
    const deltaY = e.touches[0].clientY - touchStartRef.current.y;
    const threshold = 40;

    if (Math.abs(deltaX) > threshold || Math.abs(deltaY) > threshold) {
      let dir: { x: number; y: number };
      
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        dir = deltaX > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 };
      } else {
        dir = deltaY > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 };
      }

      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      handleMove(dir);
    }
  };

  const getButtonClass = (dir: string) => {
    const base = `
      w-[72px] h-[72px] sm:w-20 sm:h-20
      flex items-center justify-center
      rounded-2xl
      transition-all duration-100 ease-out
      disabled:opacity-20 disabled:cursor-not-allowed
      select-none touch-manipulation
      focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500
    `;

    const isActive = activeDir === dir;
    
    if (disabled) {
      return `${base} bg-zinc-800/30`;
    }

    if (isActive) {
      return `${base} bg-zinc-100 scale-95 shadow-inner`;
    }

    return `${base} bg-zinc-800/60 border border-zinc-700/30 active:bg-zinc-700 active:scale-95`;
  };

  const getIconClass = (dir: string) => {
    const base = "w-8 h-8 sm:w-9 sm:h-9 transition-colors duration-100";
    const isActive = activeDir === dir;
    return isActive ? `${base} text-zinc-900` : `${base} text-zinc-400`;
  };

  return (
    <div 
      className="w-full max-w-[280px] mt-3 select-none"
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex justify-center mb-1">
        <button
          onTouchStart={(e) => handleTouchStart(e, { x: 0, y: -1 })}
          onTouchEnd={handleTouchEnd}
          onClick={() => handleMove({ x: 0, y: -1 })}
          disabled={disabled}
          aria-label="Up"
          className={getButtonClass("up")}
        >
          <svg className={getIconClass("up")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      <div className="flex justify-center gap-2 sm:gap-3">
        <button
          onTouchStart={(e) => handleTouchStart(e, { x: -1, y: 0 })}
          onTouchEnd={handleTouchEnd}
          onClick={() => handleMove({ x: -1, y: 0 })}
          disabled={disabled}
          aria-label="Left"
          className={getButtonClass("left")}
        >
          <svg className={getIconClass("left")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onTouchStart={(e) => handleTouchStart(e, { x: 0, y: 1 })}
          onTouchEnd={handleTouchEnd}
          onClick={() => handleMove({ x: 0, y: 1 })}
          disabled={disabled}
          aria-label="Down"
          className={getButtonClass("down")}
        >
          <svg className={getIconClass("down")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </button>

        <button
          onTouchStart={(e) => handleTouchStart(e, { x: 1, y: 0 })}
          onTouchEnd={handleTouchEnd}
          onClick={() => handleMove({ x: 1, y: 0 })}
          disabled={disabled}
          aria-label="Right"
          className={getButtonClass("right")}
        >
          <svg className={getIconClass("right")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
