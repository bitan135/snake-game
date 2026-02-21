"use client";

interface ScoreBoardProps {
  score: number;
  highScore: number;
}

export default function ScoreBoard({ score, highScore }: ScoreBoardProps) {
  return (
    <div className="w-full flex justify-between items-end px-1">
      <div className="text-left">
        <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-0.5">Score</div>
        <div className="text-3xl font-bold text-zinc-100">{score}</div>
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-zinc-100">SNAKE</h1>

      <div className="text-right">
        <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-0.5">Best</div>
        <div className="text-3xl font-bold text-zinc-400">{highScore}</div>
      </div>
    </div>
  );
}
