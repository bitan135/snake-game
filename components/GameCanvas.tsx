"use client";

import { useEffect, useRef } from "react";

export interface GameState {
  snake: { x: number; y: number }[];
  food: { x: number; y: number };
  direction: { x: number; y: number };
  nextDirection: { x: number; y: number };
  score: number;
  gameOver: boolean;
  gameStarted: boolean;
}

interface GameCanvasProps {
  gameState: GameState;
  gridSize: number;
  tileCount: number;
}

export default function GameCanvas({ gameState, gridSize, tileCount }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const foodPulseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawGrid(ctx, canvas.width, canvas.height, gridSize, tileCount);
      
      if (gameState.gameStarted && !gameState.gameOver) {
        drawFood(ctx, gameState.food, gridSize, foodPulseRef);
        drawSnake(ctx, gameState.snake, gameState.direction, gridSize);
      } else if (!gameState.gameStarted && !gameState.gameOver) {
        drawIdleSnake(ctx, gridSize);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    animationRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState, gridSize, tileCount]);

  return (
    <canvas
      ref={canvasRef}
      width={tileCount * gridSize}
      height={tileCount * gridSize}
      className="w-full aspect-square rounded-2xl shadow-xl bg-zinc-950"
    />
  );
}

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number, gridSize: number, tileCount: number) {
  ctx.strokeStyle = "#27272a";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * gridSize, 0);
    ctx.lineTo(i * gridSize, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * gridSize);
    ctx.lineTo(width, i * gridSize);
    ctx.stroke();
  }
}

function drawFood(ctx: CanvasRenderingContext2D, food: { x: number; y: number }, gridSize: number, pulseRef: React.MutableRefObject<number>) {
  pulseRef.current += 0.1;
  const pulse = Math.sin(pulseRef.current) * 1.5;

  ctx.beginPath();
  ctx.arc(
    food.x * gridSize + gridSize / 2,
    food.y * gridSize + gridSize / 2,
    gridSize / 2 - 3 + pulse,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "#f43f5e";
  ctx.fill();
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: { x: number; y: number }[],
  direction: { x: number; y: number },
  gridSize: number
) {
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    const size = gridSize - 2;
    const offset = 1;

    if (isHead) {
      ctx.fillStyle = "#10b981";
    } else {
      const alpha = 1 - (index / snake.length) * 0.5;
      ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`;
    }

    ctx.beginPath();
    ctx.roundRect(
      segment.x * gridSize + offset,
      segment.y * gridSize + offset,
      size,
      size,
      4
    );
    ctx.fill();

    if (isHead) {
      ctx.fillStyle = "#09090b";
      const eyeSize = 2.5;
      const eyeOffset = 4;

      let eye1X: number, eye1Y: number, eye2X: number, eye2Y: number;

      if (direction.x === 1) {
        eye1X = segment.x * gridSize + 10;
        eye1Y = segment.y * gridSize + 4;
        eye2X = segment.x * gridSize + 10;
        eye2Y = segment.y * gridSize + 12;
      } else if (direction.x === -1) {
        eye1X = segment.x * gridSize + 4;
        eye1Y = segment.y * gridSize + 4;
        eye2X = segment.x * gridSize + 4;
        eye2Y = segment.y * gridSize + 12;
      } else if (direction.y === -1) {
        eye1X = segment.x * gridSize + 4;
        eye1Y = segment.y * gridSize + 4;
        eye2X = segment.x * gridSize + 12;
        eye2Y = segment.y * gridSize + 4;
      } else {
        eye1X = segment.x * gridSize + 4;
        eye1Y = segment.y * gridSize + 10;
        eye2X = segment.x * gridSize + 12;
        eye2Y = segment.y * gridSize + 10;
      }

      ctx.beginPath();
      ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
      ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawIdleSnake(ctx: CanvasRenderingContext2D, gridSize: number) {
  const segments = [
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ];
  
  segments.forEach((segment, index) => {
    const isHead = index === 0;
    const size = gridSize - 2;
    const offset = 1;

    ctx.fillStyle = isHead ? "#10b981" : `rgba(16, 185, 129, ${1 - index * 0.15})`;

    ctx.beginPath();
    ctx.roundRect(
      segment.x * gridSize + offset,
      segment.y * gridSize + offset,
      size,
      size,
      4
    );
    ctx.fill();
  });
}
