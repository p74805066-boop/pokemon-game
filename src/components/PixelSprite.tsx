import React, { useEffect, useRef } from 'react';
import { getGen5Sprites } from '../game/gen5Sprites';

interface PixelSpriteProps {
  speciesId: string;
  size?: number;
  flipX?: boolean;
  animate?: boolean;
  className?: string;
}

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  speciesId,
  size = 84,
  flipX = false,
  animate = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const sprites = getGen5Sprites();
    const draw = (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pair = sprites.monsters[speciesId] || sprites.monsters.leafkit;
      const frame = animate ? Math.floor(t / 240) % 2 : 0;
      const sprite = pair[frame];

      ctx.save();
      if (flipX) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      if (animate) {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [speciesId, flipX, animate]);

  return (
    <canvas
      ref={canvasRef}
      width={28}
      height={28}
      className={`pixelated ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
