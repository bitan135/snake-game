"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import ScoreBoard from "@/components/ScoreBoard";
import TouchControls from "@/components/TouchControls";

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });

const GRID_SIZE = 16;
const TILE_COUNT = 20;

interface GameState {
  snake: { x: number; y: number }[];
  food: { x: number; y: number };
  direction: { x: number; y: number };
  nextDirection: { x: number; y: number };
  score: number;
  gameOver: boolean;
  gameStarted: boolean;
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>({
    snake: [],
    food: { x: 10, y: 10 },
    direction: { x: 0, y: -1 },
    nextDirection: { x: 0, y: -1 },
    score: 0,
    gameOver: false,
    gameStarted: false,
  });
  const [highScore, setHighScore] = useState(0);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("snakeHighScore");
    if (stored) setHighScore(parseInt(stored, 10));
    initGame();
  }, []);

  const initGame = useCallback(() => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    
    setGameState({
      snake: [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 },
      ],
      food: { x: 5, y: 5 },
      direction: { x: 0, y: -1 },
      nextDirection: { x: 0, y: -1 },
      score: 0,
      gameOver: false,
      gameStarted: false,
    });
  }, []);

  const spawnFood = useCallback((snake: { x: number; y: number }[]): { x: number; y: number } => {
    let food: { x: number; y: number };
    let validPosition = false;
    while (!validPosition) {
      food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT),
      };
      validPosition = !snake.some((seg) => seg.x === food.x && seg.y === food.y);
    }
    return food!;
  }, []);

  const startGame = useCallback(() => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);

    const speed = 140;
    
    setGameState((prev) => ({
      ...prev,
      gameStarted: true,
      gameOver: false,
      direction: { x: 0, y: -1 },
      nextDirection: { x: 0, y: -1 },
    }));

    gameLoopRef.current = setInterval(() => {
      setGameState((prev) => {
        if (!prev.gameStarted || prev.gameOver) return prev;

        const direction = prev.nextDirection;
        const head = {
          x: prev.snake[0].x + direction.x,
          y: prev.snake[0].y + direction.y,
        };

        if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
          clearInterval(gameLoopRef.current!);
          if (prev.score > highScore) {
            setHighScore(prev.score);
            localStorage.setItem("snakeHighScore", prev.score.toString());
          }
          return { ...prev, gameOver: true, gameStarted: false };
        }

        if (prev.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
          clearInterval(gameLoopRef.current!);
          if (prev.score > highScore) {
            setHighScore(prev.score);
            localStorage.setItem("snakeHighScore", prev.score.toString());
          }
          return { ...prev, gameOver: true, gameStarted: false };
        }

        const newSnake = [head, ...prev.snake];
        
        if (head.x === prev.food.x && head.y === prev.food.y) {
          const newScore = prev.score + 10;
          const newFood = spawnFood(newSnake);
          return { ...prev, snake: newSnake, food: newFood, score: newScore, direction: direction };
        } else {
          newSnake.pop();
          return { ...prev, snake: newSnake, direction: direction };
        }
      });
    }, speed);

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [highScore, spawnFood]);

  const handleDirectionChange = useCallback((dir: { x: number; y: number }) => {
    setGameState((prev) => {
      if (!prev.gameStarted || prev.gameOver) return prev;
      
      // Prevent reversing direction
      if (dir.x === -prev.nextDirection.x && dir.y === -prev.nextDirection.y && (dir.x !== 0 || dir.y !== 0)) {
        return prev;
      }
      return { ...prev, nextDirection: dir };
    });
  }, []);

  const handleRestart = useCallback(() => {
    initGame();
    setTimeout(startGame, 100);
  }, [initGame, startGame]);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-zinc-950 p-3 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-[360px] gap-3">
        <ScoreBoard score={gameState.score} highScore={highScore} />

        <div className="relative">
          <GameCanvas gameState={gameState} gridSize={GRID_SIZE} tileCount={TILE_COUNT} />

          {!gameState.gameStarted && !gameState.gameOver && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={startGame}
                className="px-12 py-4 text-lg font-semibold bg-zinc-100 text-zinc-900 rounded-2xl hover:bg-white transition-all active:scale-95 shadow-lg"
              >
                Play
              </button>
            </div>
          )}

          {gameState.gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-zinc-100 mb-1">Game Over</h2>
              <p className="text-zinc-400 mb-4">{gameState.score} pts</p>
              <button
                onClick={handleRestart}
                className="px-10 py-3 text-sm font-semibold bg-zinc-100 text-zinc-900 rounded-xl hover:bg-white transition-all active:scale-95"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        <TouchControls
          onDirectionChange={handleDirectionChange}
          disabled={!gameState.gameStarted || gameState.gameOver}
        />

        <p className="mt-2 text-xs text-zinc-500">
          Arrow keys or tap to move
        </p>
      </div>
    </main>
  );
}
