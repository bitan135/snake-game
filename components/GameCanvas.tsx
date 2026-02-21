"use client";

import { useEffect, useRef, useMemo } from "react";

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

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default function GameCanvas({ gameState, gridSize, tileCount }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const foodPulseRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const shakeRef = useRef(0);

  const canvasSize = useMemo(() => tileCount * gridSize, [tileCount, gridSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = 0;
    let accumulator = 0;
    const targetFrameTime = 1000 / 60;

    const gameLoop = (timestamp: number) => {
      const deltaTime = timestamp - lastTime;
      lastTime = timestamp;
      accumulator += deltaTime;

      while (accumulator >= targetFrameTime) {
        if (shakeRef.current > 0) {
          shakeRef.current *= 0.9;
          if (shakeRef.current < 0.1) shakeRef.current = 0;
        }
        
        particlesRef.current = particlesRef.current.filter(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.1;
          p.life -= 0.02;
          return p.life > 0;
        });
        
        accumulator -= targetFrameTime;
      }

      ctx.save();
      
      if (shakeRef.current > 0) {
        const shakeX = (Math.random() - 0.5) * shakeRef.current;
        const shakeY = (Math.random() - 0.5) * shakeRef.current;
        ctx.translate(shakeX, shakeY);
      }

      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawGrid(ctx, canvas.width, canvas.height, gridSize, tileCount);
      
      if (gameState.gameStarted && !gameState.gameOver) {
        foodPulseRef.current += 0.08;
        drawFood(ctx, gameState.food, gridSize, foodPulseRef.current);
        drawSnake(ctx, gameState.snake, gameState.direction, gridSize);
      } else if (!gameState.gameStarted && !gameState.gameOver) {
        drawIdleSnake(ctx, gridSize);
      } else if (gameState.gameOver) {
        drawDeadSnake(ctx, gameState.snake, gridSize);
      }

      drawParticles(ctx, particlesRef.current);

      ctx.restore();
      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState, gridSize, tileCount, canvasSize]);

  useEffect(() => {
    if (gameState.gameOver && gameState.snake.length > 0) {
      shakeRef.current = 12;
      const head = gameState.snake[0];
      for (let i = 0; i < 20; i++) {
        particlesRef.current.push({
          x: head.x * gridSize + gridSize / 2,
          y: head.y * gridSize + gridSize / 2,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          life: 1,
          color: Math.random() > 0.5 ? "#f43f5e" : "#10b981",
        });
      }
    }
  }, [gameState.gameOver, gameState.snake, gridSize]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasSize}
      height={canvasSize}
      className="w-full max-w-[340px] aspect-square rounded-2xl shadow-2xl shadow-black/40 bg-zinc-950 border border-zinc-800/50"
    />
  );
}

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number, gridSize: number, tileCount: number) {
  ctx.strokeStyle = "#18181b";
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

function drawFood(ctx: CanvasRenderingContext2D, food: { x: number; y: number }, gridSize: number, pulse: number) {
  const bounce = Math.abs(Math.sin(pulse)) * 2;
  const size = gridSize / 2 - 2;
  const centerX = food.x * gridSize + gridSize / 2;
  const centerY = food.y * gridSize + gridSize / 2 - bounce;

  ctx.shadowColor = "#f43f5e";
  ctx.shadowBlur = 15;
  
  ctx.beginPath();
  ctx.arc(centerX, centerY, size + bounce * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = "#f43f5e";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(centerX - size * 0.3, centerY - size * 0.3, size * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.fill();

  ctx.shadowBlur = 0;
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: { x: number; y: number }[],
  direction: { x: number; y: number },
  gridSize: number
) {
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    const size = gridSize - 3;
    const offset = 1.5;

    if (isHead) {
      ctx.shadowColor = "#10b981";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#10b981";
    } else {
      ctx.shadowBlur = 0;
      const alpha = 1 - (index / snake.length) * 0.6;
      ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`;
    }

    ctx.beginPath();
    ctx.roundRect(
      segment.x * gridSize + offset,
      segment.y * gridSize + offset,
      size,
      size,
      5
    );
    ctx.fill();

    if (isHead) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#09090b";
      
      const eyeSize = 2.5;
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
    { x: 10, y: 9 },
    { x: 10, y: 10 },
    { x: 10, y: 11 },
  ];
  
  const direction = { x: 0, y: -1 };
  
  segments.forEach((segment, index) => {
    const isHead = index === 0;
    const size = gridSize - 3;
    const offset = 1.5;

    ctx.fillStyle = isHead ? "#10b981" : `rgba(16, 185, 129, ${1 - index * 0.15})`;

    ctx.beginPath();
    ctx.roundRect(
      segment.x * gridSize + offset,
      segment.y * gridSize + offset,
      size,
      size,
      5
    );
    ctx.fill();

    if (isHead) {
      ctx.fillStyle = "#09090b";
      
      const eyeSize = 2.5;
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

function drawDeadSnake(ctx: CanvasRenderingContext2D, snake: { x: number; y: number }[], gridSize: number) {
  const size = gridSize - 3;
  const offset = 1.5;
  
  ctx.fillStyle = "#3f3f46";
  
  snake.forEach((segment) => {
    ctx.beginPath();
    ctx.roundRect(
      segment.x * gridSize + offset,
      segment.y * gridSize + offset,
      size,
      size,
      5
    );
    ctx.fill();
  });
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach((p) => {
    ctx.globalAlpha = p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}
