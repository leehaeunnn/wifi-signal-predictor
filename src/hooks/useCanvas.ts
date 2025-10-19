import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, frameCount: number) => void,
  options: { animate?: boolean } = {}
): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameCountRef = useRef<number>(0);
  const animationIdRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const render = () => {
      draw(context, frameCountRef.current);
      frameCountRef.current++;

      if (options.animate) {
        animationIdRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.animate]);

  return canvasRef;
}

export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

export function getMousePos(
  canvas: HTMLCanvasElement,
  event: MouseEvent | React.MouseEvent
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}
