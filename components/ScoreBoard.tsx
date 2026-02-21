"use client";

import { useEffect, useState, useRef } from "react";

interface ScoreBoardProps {
  score: number;
  highScore: number;
}

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValue = useRef(value);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (value !== prevValue.current) {
      setIsAnimating(true);
      setDisplayValue(value);
      
      const timeout = setTimeout(() => {
        setIsAnimating(false);
      }, 150);
      
      prevValue.current = value;
      return () => clearTimeout(timeout);
    }
  }, [value]);

  return (
    <span
      className={`
        inline-block transition-transform duration-150
        ${isAnimating ? "scale-125" : "scale-100"}
        ${className}
      `}
    >
      {displayValue}
    </span>
  );
}

export default function ScoreBoard({ score, highScore }: ScoreBoardProps) {
  return (
    <div className="w-full flex justify-between items-center px-2">
      <div className="text-left">
        <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-medium mb-0.5">
          Score
        </div>
        <div className="text-4xl font-bold text-zinc-100 tracking-tight">
          <AnimatedNumber value={score} />
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-medium mb-1">
          Snake
        </div>
        <div className="text-2xl font-black text-zinc-100 tracking-widest">
          SNAKE
        </div>
      </div>

      <div className="text-right">
        <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-medium mb-0.5">
          Best
        </div>
        <div className="text-4xl font-bold text-zinc-400 tracking-tight">
          <AnimatedNumber value={highScore} />
        </div>
      </div>
    </div>
  );
}
