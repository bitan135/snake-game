"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import ScoreBoard from "@/components/ScoreBoard";
import TouchControls from "@/components/TouchControls";
import Button from "@/components/Button";
import Modal from "@/components/Modal";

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

interface Stats {
  gamesPlayed: number;
  totalScore: number;
}

interface GameRef {
  snake: { x: number; y: number }[];
  food: { x: number; y: number };
  direction: { x: number; y: number };
  nextDirection: { x: number; y: number };
  score: number;
  gameStarted: boolean;
  gameOver: boolean;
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
  const [stats, setStats] = useState<Stats>({ gamesPlayed: 0, totalScore: 0 });
  const [showStats, setShowStats] = useState(false);
  
  const gameRef = useRef<GameRef>({
    snake: [
      { x: 10, y: 9 },
      { x: 10, y: 10 },
      { x: 10, y: 11 },
    ],
    food: { x: 5, y: 5 },
    direction: { x: 0, y: -1 },
    nextDirection: { x: 0, y: -1 },
    score: 0,
    gameStarted: false,
    gameOver: false,
  });
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const highScoreRef = useRef(0);
  const statsRef = useRef<Stats>({ gamesPlayed: 0, totalScore: 0 });

  useEffect(() => {
    const storedHighScore = localStorage.getItem("snakeHighScore");
    const storedStats = localStorage.getItem("snakeStats");
    
    if (storedHighScore) {
      const hs = parseInt(storedHighScore, 10);
      setHighScore(hs);
      highScoreRef.current = hs;
    }
    if (storedStats) {
      const s = JSON.parse(storedStats);
      setStats(s);
      statsRef.current = s;
    }
    
    initGame();
  }, []);

  const saveStats = useCallback((newStats: Stats) => {
    setStats(newStats);
    statsRef.current = newStats;
    localStorage.setItem("snakeStats", JSON.stringify(newStats));
  }, []);

  const initGame = useCallback(() => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    
    const initialState: GameRef = {
      snake: [
        { x: 10, y: 9 },
        { x: 10, y: 10 },
        { x: 10, y: 11 },
      ],
      food: { x: 5, y: 5 },
      direction: { x: 0, y: -1 },
      nextDirection: { x: 0, y: -1 },
      score: 0,
      gameStarted: false,
      gameOver: false,
    };
    
    gameRef.current = initialState;
    
    setGameState({
      snake: initialState.snake,
      food: initialState.food,
      direction: initialState.direction,
      nextDirection: initialState.nextDirection,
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

    gameRef.current.gameStarted = true;
    gameRef.current.gameOver = false;
    gameRef.current.direction = { x: 0, y: -1 };
    gameRef.current.nextDirection = { x: 0, y: -1 };
    gameRef.current.score = 0;
    
    setGameState(prev => ({
      ...prev,
      gameStarted: true,
      gameOver: false,
      direction: { x: 0, y: -1 },
      nextDirection: { x: 0, y: -1 },
      score: 0,
    }));

    const speed = 130;
    
    gameLoopRef.current = setInterval(() => {
      const game = gameRef.current;
      
      if (!game.gameStarted || game.gameOver) {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        return;
      }

      const direction = game.nextDirection;
      const head = {
        x: game.snake[0].x + direction.x,
        y: game.snake[0].y + direction.y,
      };

      // Check wall collision
      if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        game.gameOver = true;
        game.gameStarted = false;
        
        // Update high score
        if (game.score > highScoreRef.current) {
          highScoreRef.current = game.score;
          setHighScore(game.score);
          localStorage.setItem("snakeHighScore", game.score.toString());
        }
        
        // Update stats
        const newStats = {
          gamesPlayed: statsRef.current.gamesPlayed + 1,
          totalScore: statsRef.current.totalScore + game.score,
        };
        saveStats(newStats);
        
        setGameState(prev => ({ ...prev, gameOver: true, gameStarted: false }));
        return;
      }

      // Check self collision
      if (game.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        game.gameOver = true;
        game.gameStarted = false;
        
        if (game.score > highScoreRef.current) {
          highScoreRef.current = game.score;
          setHighScore(game.score);
          localStorage.setItem("snakeHighScore", game.score.toString());
        }
        
        const newStats = {
          gamesPlayed: statsRef.current.gamesPlayed + 1,
          totalScore: statsRef.current.totalScore + game.score,
        };
        saveStats(newStats);
        
        setGameState(prev => ({ ...prev, gameOver: true, gameStarted: false }));
        return;
      }

      // Add new head
      const newSnake = [head, ...game.snake];
      
      // Check if ate food
      if (head.x === game.food.x && head.y === game.food.y) {
        // ATE FOOD - grow snake (don't pop tail)
        game.score += 10;
        game.food = spawnFood(newSnake);
        game.snake = newSnake;
        game.direction = direction;
        
        setGameState(prev => ({
          ...prev,
          snake: newSnake,
          food: game.food,
          score: game.score,
          direction: direction,
        }));
      } else {
        // DIDN'T EAT - pop tail to maintain size
        newSnake.pop();
        game.snake = newSnake;
        game.direction = direction;
        
        setGameState(prev => ({
          ...prev,
          snake: newSnake,
          direction: direction,
        }));
      }
    }, speed);

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [spawnFood, saveStats]);

  const handleDirectionChange = useCallback((dir: { x: number; y: number }) => {
    const game = gameRef.current;
    
    if (!game.gameStarted || game.gameOver) return;
    
    // Prevent reversing direction
    if (dir.x === -game.nextDirection.x && dir.y === -game.nextDirection.y && (dir.x !== 0 || dir.y !== 0)) {
      return;
    }
    
    game.nextDirection = dir;
    
    setGameState(prev => ({
      ...prev,
      nextDirection: dir,
    }));
  }, []);

  const handleRestart = useCallback(() => {
    initGame();
    setTimeout(startGame, 100);
  }, [initGame, startGame]);

  return (
    <main className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-zinc-950 px-4 overflow-hidden pb-safe">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-b from-zinc-800/20 to-transparent blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-[380px]">
        <div className="w-full flex justify-end mb-2">
          <button
            onClick={() => setShowStats(true)}
            className="p-2 rounded-xl text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-colors"
            aria-label="Statistics"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 21h16M4 14h16M4 7h10M4 3h2" />
            </svg>
          </button>
        </div>

        <ScoreBoard score={gameState.score} highScore={highScore} />

        <div className="relative w-full flex justify-center">
          <GameCanvas gameState={gameState} gridSize={GRID_SIZE} tileCount={TILE_COUNT} />

          {!gameState.gameStarted && !gameState.gameOver && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <Button onClick={startGame} size="lg" className="animate-pulse">
                  Play
                </Button>
              </div>
            </div>
          )}
        </div>

        <Modal isOpen={gameState.gameOver} onClose={() => setShowStats(false)}>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-800/50 mb-4">
              <svg className="w-8 h-8 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-zinc-100 mb-1">Game Over</h2>
            <p className="text-zinc-400 mb-6">{gameState.score} points</p>
            
            <div className="flex gap-3 justify-center">
              <Button onClick={handleRestart} size="md">
                Play Again
              </Button>
              <Button onClick={() => setShowStats(true)} variant="secondary" size="md">
                Stats
              </Button>
            </div>
          </div>
        </Modal>

        <TouchControls
          onDirectionChange={handleDirectionChange}
          disabled={!gameState.gameStarted || gameState.gameOver}
        />

        <p className="mt-3 text-xs text-zinc-500">
          Arrow keys • WASD • Swipe to move
        </p>
      </div>

      <Modal isOpen={showStats} onClose={() => setShowStats(false)}>
        <div className="text-center">
          <h2 className="text-xl font-bold text-zinc-100 mb-6">Statistics</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-zinc-800/30 rounded-2xl p-4">
              <div className="text-2xl font-bold text-zinc-100">{highScore}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-wider">Best Score</div>
            </div>
            <div className="bg-zinc-800/30 rounded-2xl p-4">
              <div className="text-2xl font-bold text-zinc-100">{stats.gamesPlayed}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-wider">Games Played</div>
            </div>
            <div className="bg-zinc-800/30 rounded-2xl p-4 col-span-2">
              <div className="text-2xl font-bold text-zinc-100">{stats.totalScore}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-wider">Total Score</div>
            </div>
          </div>

          <Button onClick={() => setShowStats(false)} variant="ghost" size="sm">
            Close
          </Button>
        </div>
      </Modal>
    </main>
  );
}
