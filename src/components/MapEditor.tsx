import React, { useRef, useState, useEffect } from 'react';
import { useMapStore } from '../store/mapStore';
import type { Wall, Door, Window, Furniture, Router, Point } from '../types';
import { GRID_SIZE } from '../types';
import { snapToGrid, getMousePos } from '../hooks/useCanvas';
import { calculateSignalStrength } from '../utils/signalCalculation';

export const MapEditor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoverPoint, setHoverPoint] = useState<Point | null>(null);
  const [wallPoints, setWallPoints] = useState<Point[]>([]);
  const [previewPoint, setPreviewPoint] = useState<Point | null>(null);
  const prevDrawingModeRef = useRef<string | null>(null);

  // Wall drawing states for block mode
  const [isDrawingWall, setIsDrawingWall] = useState(false);
  const [wallStartPoint, setWallStartPoint] = useState<Point | null>(null);
  const [wallEndPoint, setWallEndPoint] = useState<Point | null>(null);

  // Drag to place/delete multiple objects
  const [isDragging, setIsDragging] = useState(false);
  const [lastActionPos, setLastActionPos] = useState<Point | null>(null);
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());

  // Dragging selected object
  const [isDraggingObject, setIsDraggingObject] = useState(false);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });

  // Pan and zoom states
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 1920, height: 1080 });

  // Fixed zoom levels
  const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3];
  const [showZoomControls, setShowZoomControls] = useState(false);

  const {
    objects,
    drawingMode,
    addObject,
    deleteObject,
    updateObject,
    selectObject,
    selectedObjectId,
    mapData,
    scale,
    offset,
    setScale,
    setOffset,
    getRouters,
    simulationParams,
    setClickedLocation,
  } = useMapStore();

  // Draw grid with enhanced visibility
  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Major grid lines (every 100px)
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;

    for (let x = 0; x <= width; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += 100) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Minor grid lines (every 20px)
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= width; x += GRID_SIZE) {
      if (x % 100 !== 0) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    }

    for (let y = 0; y <= height; y += GRID_SIZE) {
      if (y % 100 !== 0) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }
  };

  // Draw snap point indicator
  const drawSnapIndicator = (ctx: CanvasRenderingContext2D) => {
    if (!hoverPoint || drawingMode === 'select') return;

    // Draw crosshair at snap point
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);

    // Vertical line
    ctx.beginPath();
    ctx.moveTo(hoverPoint.x, hoverPoint.y - 20);
    ctx.lineTo(hoverPoint.x, hoverPoint.y + 20);
    ctx.stroke();

    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(hoverPoint.x - 20, hoverPoint.y);
    ctx.lineTo(hoverPoint.x + 20, hoverPoint.y);
    ctx.stroke();

    ctx.setLineDash([]);

    // Draw snap point circle
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(hoverPoint.x, hoverPoint.y, 6, 0, 2 * Math.PI);
    ctx.fill();

    // Draw coordinates tooltip
    ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
    ctx.fillRect(hoverPoint.x + 15, hoverPoint.y - 30, 80, 25);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Pretendard';
    ctx.fillText(`(${hoverPoint.x}, ${hoverPoint.y})`, hoverPoint.x + 20, hoverPoint.y - 13);
  };

  // Draw wall preview - square block placement
  const drawWallPreview = (ctx: CanvasRenderingContext2D) => {
    if (drawingMode !== 'wall') return;

    if (hoverPoint) {
      // Draw square wall block preview at hover position
      const blockSize = GRID_SIZE * 2; // 40px square block

      // Draw wall block preview
      ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;

      // Draw a square block
      ctx.fillRect(hoverPoint.x - blockSize/2, hoverPoint.y - blockSize/2, blockSize, blockSize);
      ctx.strokeRect(hoverPoint.x - blockSize/2, hoverPoint.y - blockSize/2, blockSize, blockSize);

      // Draw grid alignment guides
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);

      // Vertical guide
      ctx.beginPath();
      ctx.moveTo(hoverPoint.x, hoverPoint.y - blockSize);
      ctx.lineTo(hoverPoint.x, hoverPoint.y + blockSize);
      ctx.stroke();

      // Horizontal guide
      ctx.beginPath();
      ctx.moveTo(hoverPoint.x - blockSize, hoverPoint.y);
      ctx.lineTo(hoverPoint.x + blockSize, hoverPoint.y);
      ctx.stroke();

      ctx.setLineDash([]);
    }
  };

  // Draw delete mode preview
  const drawDeletePreview = (ctx: CanvasRenderingContext2D) => {
    if (drawingMode !== 'delete' || !hoverPoint) return;

    // Find object at hover position
    const targetObject = findObjectAtPoint(hoverPoint);

    if (targetObject) {
      // Highlight object to be deleted
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);

      // Draw red outline based on object type
      if (targetObject.type === 'wall') {
        const wall = targetObject as Wall;
        ctx.beginPath();
        ctx.moveTo(wall.start.x, wall.start.y);
        ctx.lineTo(wall.end.x, wall.end.y);
        ctx.stroke();
      } else if (targetObject.type === 'router') {
        const router = targetObject as Router;
        ctx.beginPath();
        ctx.arc(router.position.x, router.position.y, 25, 0, 2 * Math.PI);
        ctx.stroke();
      } else {
        // For furniture, doors, windows
        const obj = targetObject as any;
        const halfWidth = (obj.width || 40) / 2;
        const halfHeight = (obj.height || 40) / 2;
        ctx.strokeRect(
          obj.position.x - halfWidth - 5,
          obj.position.y - halfHeight - 5,
          (obj.width || 40) + 10,
          (obj.height || 40) + 10
        );
      }

      ctx.setLineDash([]);

      // Show delete indicator
      ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.fillRect(hoverPoint.x + 20, hoverPoint.y - 30, 120, 25);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Pretendard';
      ctx.fillText('🗑️ 클릭하여 삭제', hoverPoint.x + 30, hoverPoint.y - 13);
    }
  };

  // Draw placement preview for other objects
  const drawPlacementPreview = (ctx: CanvasRenderingContext2D) => {
    if (!hoverPoint || !drawingMode || drawingMode === 'select' || drawingMode === 'wall' || drawingMode === 'delete') return;

    ctx.globalAlpha = 0.6;

    if (drawingMode === 'router') {
      // Preview router
      const gradient = ctx.createRadialGradient(
        hoverPoint.x, hoverPoint.y, 0,
        hoverPoint.x, hoverPoint.y, 20
      );
      gradient.addColorStop(0, '#10b981');
      gradient.addColorStop(1, '#059669');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(hoverPoint.x, hoverPoint.y, 18, 0, 2 * Math.PI);
      ctx.fill();
    } else if (drawingMode === 'door') {
      // Preview door
      ctx.fillStyle = 'rgba(120, 53, 15, 0.8)';
      ctx.fillRect(hoverPoint.x - 30, hoverPoint.y - 10, 60, 20);
    } else if (drawingMode === 'window') {
      // Preview window
      ctx.fillStyle = 'rgba(191, 219, 254, 0.5)';
      ctx.fillRect(hoverPoint.x - 30, hoverPoint.y - 20, 60, 40);
    } else if (drawingMode === 'desk') {
      // Preview desk (학교 책상 크기)
      ctx.fillStyle = '#d4a574';
      ctx.fillRect(hoverPoint.x - 35, hoverPoint.y - 25, 70, 50);
    } else if (drawingMode === 'chair') {
      // Preview chair
      ctx.fillStyle = '#92400e';
      ctx.fillRect(hoverPoint.x - 20, hoverPoint.y - 20, 40, 40);
    } else if (drawingMode === 'locker') {
      // Preview locker
      ctx.fillStyle = '#475569';
      ctx.fillRect(hoverPoint.x - 20, hoverPoint.y - 30, 40, 60);
    } else if (drawingMode === 'misc') {
      // Preview misc object
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(hoverPoint.x - 25, hoverPoint.y - 25, 50, 50);
    }

    ctx.globalAlpha = 1;

    // Draw placement hint
    ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
    ctx.fillRect(hoverPoint.x + 30, hoverPoint.y - 40, 120, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Pretendard';
    ctx.fillText('🖱️ 클릭하여 배치', hoverPoint.x + 40, hoverPoint.y - 20);
  };

  // Draw all objects
  const drawObjects = (ctx: CanvasRenderingContext2D) => {
    objects.forEach((obj) => {
      const isSelected = obj.id === selectedObjectId;

      if (obj.type === 'wall') {
        drawWall(ctx, obj as Wall, isSelected);
      } else if (obj.type === 'door') {
        drawDoor(ctx, obj as Door, isSelected);
      } else if (obj.type === 'window') {
        drawWindow(ctx, obj as Window, isSelected);
      } else if (obj.type === 'desk' || obj.type === 'chair' || obj.type === 'locker' || obj.type === 'misc') {
        drawFurniture(ctx, obj as Furniture, isSelected);
      } else if (obj.type === 'router') {
        drawRouter(ctx, obj as Router, isSelected);
      }
    });
  };

  const drawWall = (ctx: CanvasRenderingContext2D, wall: Wall & { isBlock?: boolean }, isSelected: boolean) => {
    const materialColors: Record<string, string> = {
      concrete: '#71717a',
      brick: '#b91c1c',
      wood: '#78350f'
    };

    const wallColor = materialColors[wall.material] || '#71717a';

    // Check if this is a wall block (filled square)
    if (wall.isBlock) {
      // Draw filled square block
      const x = Math.min(wall.start.x, wall.end.x);
      const y = Math.min(wall.start.y, wall.end.y);
      const width = Math.abs(wall.end.x - wall.start.x);
      const height = Math.abs(wall.end.y - wall.start.y);

      // Base fill with gradient
      const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
      if (wall.material === 'brick') {
        gradient.addColorStop(0, '#dc2626');
        gradient.addColorStop(1, '#991b1b');
      } else if (wall.material === 'concrete') {
        gradient.addColorStop(0, '#9ca3af');
        gradient.addColorStop(1, '#6b7280');
      } else {
        gradient.addColorStop(0, '#92400e');
        gradient.addColorStop(1, '#78350f');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, width, height);

      // Draw brick pattern for brick walls
      if (wall.material === 'brick') {
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1;
        const brickHeight = 10;
        const brickWidth = 20;

        for (let by = y; by < y + height; by += brickHeight) {
          const offset = ((by - y) / brickHeight) % 2 === 0 ? 0 : brickWidth / 2;
          for (let bx = x + offset; bx < x + width; bx += brickWidth) {
            ctx.strokeRect(bx, by, Math.min(brickWidth, x + width - bx), Math.min(brickHeight, y + height - by));
          }
        }
      } else if (wall.material === 'concrete') {
        // Concrete texture
        ctx.fillStyle = 'rgba(156, 163, 175, 0.3)';
        for (let i = 0; i < 15; i++) {
          const rx = x + Math.random() * width;
          const ry = y + Math.random() * height;
          ctx.fillRect(rx, ry, 2, 2);
        }
      } else {
        // Wood grain
        ctx.strokeStyle = 'rgba(120, 53, 15, 0.5)';
        ctx.lineWidth = 1;
        for (let wy = y + 5; wy < y + height; wy += 8) {
          ctx.beginPath();
          ctx.moveTo(x, wy);
          ctx.lineTo(x + width, wy);
          ctx.stroke();
        }
      }

      // Draw border
      ctx.strokeStyle = isSelected ? '#8b5cf6' : wallColor;
      ctx.lineWidth = isSelected ? 4 : 3;

      if (isSelected) {
        ctx.shadowColor = '#8b5cf6';
        ctx.shadowBlur = 15;
      }

      ctx.strokeRect(x, y, width, height);
      ctx.shadowBlur = 0;
    } else {
      // Draw regular wall line
      ctx.strokeStyle = isSelected ? '#8b5cf6' : wallColor;
      ctx.lineWidth = wall.thickness || 8;
      ctx.lineCap = 'round';

      if (isSelected) {
        ctx.shadowColor = '#8b5cf6';
        ctx.shadowBlur = 15;
      }

      ctx.beginPath();
      ctx.moveTo(wall.start.x, wall.start.y);
      ctx.lineTo(wall.end.x, wall.end.y);
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Draw selection handles
      if (isSelected) {
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.arc(wall.start.x, wall.start.y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(wall.end.x, wall.end.y, 6, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  };

  const drawDoor = (ctx: CanvasRenderingContext2D, door: Door, isSelected: boolean) => {
    ctx.save();
    ctx.translate(door.position.x, door.position.y);
    ctx.rotate(((door.rotation || 0) * Math.PI) / 180);

    if (isSelected) {
      ctx.shadowColor = '#8b5cf6';
      ctx.shadowBlur = 15;
    }

    const doorThickness = 12;

    if (door.material === 'glass') {
      // Glass door - clean and modern
      const gradient = ctx.createLinearGradient(-door.width, 0, 0, 0);
      gradient.addColorStop(0, 'rgba(191, 219, 254, 0.4)');
      gradient.addColorStop(0.5, 'rgba(147, 197, 253, 0.6)');
      gradient.addColorStop(1, 'rgba(191, 219, 254, 0.4)');
      ctx.fillStyle = gradient;
      ctx.strokeStyle = isSelected ? '#8b5cf6' : '#3b82f6';
      ctx.lineWidth = 3;

      // Door body
      ctx.fillRect(-door.width, -doorThickness/2, door.width, doorThickness);
      ctx.strokeRect(-door.width, -doorThickness/2, door.width, doorThickness);

      // Glass frame
      ctx.strokeStyle = isSelected ? '#8b5cf6' : '#1d4ed8';
      ctx.lineWidth = 2;
      ctx.strokeRect(-door.width + 3, -doorThickness/2 + 3, door.width - 6, doorThickness - 6);

      // Glass shine effect
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-door.width + 8, -doorThickness/2 + 3);
      ctx.lineTo(-door.width + 20, -doorThickness/2 + 3);
      ctx.stroke();
    } else {
      // Wood door - simple and clean
      const gradient = ctx.createLinearGradient(-door.width, -doorThickness/2, -door.width, doorThickness/2);
      gradient.addColorStop(0, '#a16207');
      gradient.addColorStop(0.5, '#d97706');
      gradient.addColorStop(1, '#92400e');
      ctx.fillStyle = gradient;
      ctx.strokeStyle = isSelected ? '#8b5cf6' : '#78350f';
      ctx.lineWidth = 3;

      // Door body
      ctx.fillRect(-door.width, -doorThickness/2, door.width, doorThickness);
      ctx.strokeRect(-door.width, -doorThickness/2, door.width, doorThickness);

      // Single panel inset
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-door.width + 6, -doorThickness/2 + 3, door.width - 12, doorThickness - 6);

      // Wood grain (subtle)
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.3)';
      ctx.lineWidth = 1;
      for (let i = -door.width + 10; i < -5; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i, -doorThickness/2 + 2);
        ctx.lineTo(i, doorThickness/2 - 2);
        ctx.stroke();
      }
    }

    // Door handle (larger and clearer)
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    const handleX = -door.width * 0.15;
    ctx.beginPath();
    ctx.ellipse(handleX, 0, 6, 3, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Handle highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(handleX - 1, -1, 3, 1.5, 0, 0, 2 * Math.PI);
    ctx.fill();

    // Opening arc (subtle)
    ctx.strokeStyle = isSelected ? 'rgba(139, 92, 246, 0.4)' : 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, door.width * 0.95, -Math.PI / 12, Math.PI / 2 + Math.PI / 12, false);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
    ctx.shadowBlur = 0;
  };

  const drawWindow = (ctx: CanvasRenderingContext2D, window: Window, isSelected: boolean) => {
    ctx.fillStyle = 'rgba(191, 219, 254, 0.6)';
    ctx.strokeStyle = isSelected ? '#8b5cf6' : '#1e40af';
    ctx.lineWidth = 3;

    if (isSelected) {
      ctx.shadowColor = '#8b5cf6';
      ctx.shadowBlur = 15;
    }

    ctx.save();
    ctx.translate(window.position.x, window.position.y);
    ctx.rotate(((window.rotation || 0) * Math.PI) / 180);
    ctx.fillRect(-window.width / 2, -window.height / 2, window.width, window.height);
    ctx.strokeRect(-window.width / 2, -window.height / 2, window.width, window.height);

    // Draw window cross
    ctx.strokeStyle = isSelected ? '#8b5cf6' : '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-window.width / 2, 0);
    ctx.lineTo(window.width / 2, 0);
    ctx.moveTo(0, -window.height / 2);
    ctx.lineTo(0, window.height / 2);
    ctx.stroke();

    ctx.restore();
    ctx.shadowBlur = 0;
  };

  const drawFurniture = (ctx: CanvasRenderingContext2D, furniture: Furniture, isSelected: boolean) => {
    ctx.save();
    ctx.translate(furniture.position.x, furniture.position.y);
    ctx.rotate(((furniture.rotation || 0) * Math.PI) / 180);

    if (isSelected) {
      ctx.shadowColor = '#8b5cf6';
      ctx.shadowBlur = 15;
    }

    if (furniture.type === 'desk') {
      // 학교 책상 - 단순하고 실용적인 디자인
      // 책상 상판 (밝은 나무색)
      const gradient = ctx.createLinearGradient(-furniture.width / 2, -furniture.height / 2, furniture.width / 2, furniture.height / 2);
      gradient.addColorStop(0, '#d4a574');
      gradient.addColorStop(1, '#b8956a');
      ctx.fillStyle = gradient;
      ctx.strokeStyle = isSelected ? '#8b5cf6' : '#8b7355';
      ctx.lineWidth = 3;

      // 책상 상판 (메인 표면)
      ctx.fillRect(-furniture.width / 2, -furniture.height / 2, furniture.width, furniture.height);
      ctx.strokeRect(-furniture.width / 2, -furniture.height / 2, furniture.width, furniture.height);

      // 책상 테두리 (테두리 강조)
      ctx.strokeStyle = '#8b7355';
      ctx.lineWidth = 2;
      ctx.strokeRect(-furniture.width / 2 + 3, -furniture.height / 2 + 3, furniture.width - 6, furniture.height - 6);

      // 책상 다리 (4개, 실제 학교 책상처럼)
      ctx.fillStyle = '#8b7355';
      ctx.strokeStyle = '#6b5d45';
      ctx.lineWidth = 1;
      const legWidth = 5;
      const legHeight = 10;
      const legInset = 8;

      // 앞쪽 왼쪽 다리
      ctx.fillRect(-furniture.width / 2 + legInset, furniture.height / 2 - 3, legWidth, legHeight);
      ctx.strokeRect(-furniture.width / 2 + legInset, furniture.height / 2 - 3, legWidth, legHeight);

      // 앞쪽 오른쪽 다리
      ctx.fillRect(furniture.width / 2 - legInset - legWidth, furniture.height / 2 - 3, legWidth, legHeight);
      ctx.strokeRect(furniture.width / 2 - legInset - legWidth, furniture.height / 2 - 3, legWidth, legHeight);

      // 뒤쪽 왼쪽 다리
      ctx.fillRect(-furniture.width / 2 + legInset, -furniture.height / 2 + 3, legWidth, legHeight);
      ctx.strokeRect(-furniture.width / 2 + legInset, -furniture.height / 2 + 3, legWidth, legHeight);

      // 뒤쪽 오른쪽 다리
      ctx.fillRect(furniture.width / 2 - legInset - legWidth, -furniture.height / 2 + 3, legWidth, legHeight);
      ctx.strokeRect(furniture.width / 2 - legInset - legWidth, -furniture.height / 2 + 3, legWidth, legHeight);

      // 책 수납 공간 (앞쪽 하단)
      ctx.fillStyle = 'rgba(107, 93, 69, 0.3)';
      ctx.fillRect(-furniture.width / 2 + 10, furniture.height / 2 - 20, furniture.width - 20, 15);
      ctx.strokeStyle = '#6b5d45';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-furniture.width / 2 + 10, furniture.height / 2 - 20, furniture.width - 20, 15);

    } else if (furniture.type === 'chair') {
      // Modern chair with legs and backrest
      const chairColor = '#ef4444';
      const chairDark = '#991b1b';

      // Seat with gradient
      const seatGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, furniture.width / 2);
      seatGradient.addColorStop(0, '#f87171');
      seatGradient.addColorStop(1, chairColor);
      ctx.fillStyle = seatGradient;
      ctx.strokeStyle = isSelected ? '#8b5cf6' : chairDark;
      ctx.lineWidth = 2;

      // Seat (rounded square)
      ctx.beginPath();
      ctx.roundRect(-furniture.width / 2 + 4, -furniture.width / 2 + 4, furniture.width - 8, furniture.width - 8, 4);
      ctx.fill();
      ctx.stroke();

      // Seat cushion detail
      ctx.strokeStyle = 'rgba(127, 29, 29, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-furniture.width / 2 + 8, -furniture.width / 2 + 8, furniture.width - 16, furniture.width - 16);

      // Backrest
      ctx.fillStyle = chairColor;
      ctx.strokeStyle = isSelected ? '#8b5cf6' : chairDark;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-furniture.width / 2 + 6, -furniture.height / 2, furniture.width - 12, 10, 3);
      ctx.fill();
      ctx.stroke();

      // Chair legs (4 legs visible from top-down view)
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      const legSize = 3;
      const legOffset = furniture.width / 2 - 8;
      // Front left
      ctx.fillRect(-legOffset, -legOffset, legSize, legSize);
      // Front right
      ctx.fillRect(legOffset - legSize, -legOffset, legSize, legSize);
      // Back left
      ctx.fillRect(-legOffset, legOffset - legSize, legSize, legSize);
      // Back right
      ctx.fillRect(legOffset - legSize, legOffset - legSize, legSize, legSize);

    } else if (furniture.type === 'locker') {
      // Draw locker with compartments
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = isSelected ? '#8b5cf6' : '#1e293b';
      ctx.lineWidth = 3;

      // Main locker body
      ctx.fillRect(-furniture.width / 2, -furniture.height / 2, furniture.width, furniture.height);
      ctx.strokeRect(-furniture.width / 2, -furniture.height / 2, furniture.width, furniture.height);

      // Draw compartment divisions
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;

      // Vertical divider
      ctx.beginPath();
      ctx.moveTo(0, -furniture.height / 2);
      ctx.lineTo(0, furniture.height / 2);
      ctx.stroke();

      // Horizontal dividers
      for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-furniture.width / 2, -furniture.height / 2 + (furniture.height / 3) * i);
        ctx.lineTo(furniture.width / 2, -furniture.height / 2 + (furniture.height / 3) * i);
        ctx.stroke();
      }

      // Draw handles
      ctx.fillStyle = '#9ca3af';
      for (let x = -1; x <= 1; x += 2) {
        for (let y = -1; y <= 1; y++) {
          ctx.beginPath();
          ctx.arc(x * furniture.width / 4, y * furniture.height / 3, 2, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    } else if (furniture.type === 'misc') {
      // Draw misc object (generic box)
      ctx.fillStyle = '#14b8a6';
      ctx.strokeStyle = isSelected ? '#8b5cf6' : '#0f766e';
      ctx.lineWidth = 3;

      // Main body
      ctx.fillRect(-furniture.width / 2, -furniture.height / 2, furniture.width, furniture.height);
      ctx.strokeRect(-furniture.width / 2, -furniture.height / 2, furniture.width, furniture.height);

      // Add diagonal stripes for visual distinction
      ctx.strokeStyle = 'rgba(15, 118, 110, 0.3)';
      ctx.lineWidth = 2;
      for (let i = -furniture.width; i < furniture.width; i += 10) {
        ctx.beginPath();
        ctx.moveTo(-furniture.width / 2 + i, -furniture.height / 2);
        ctx.lineTo(-furniture.width / 2 + i + furniture.height, furniture.height / 2);
        ctx.stroke();
      }
    }

    ctx.restore();
    ctx.shadowBlur = 0;
  };

  const drawRouter = (ctx: CanvasRenderingContext2D, router: Router, isSelected: boolean) => {
    if (isSelected) {
      ctx.shadowColor = '#8b5cf6';
      ctx.shadowBlur = 20;
    }

    const gradient = ctx.createRadialGradient(
      router.position.x, router.position.y, 0,
      router.position.x, router.position.y, 20
    );
    gradient.addColorStop(0, '#10b981');
    gradient.addColorStop(1, '#059669');

    ctx.fillStyle = gradient;
    ctx.strokeStyle = isSelected ? '#8b5cf6' : '#047857';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(router.position.x, router.position.y, 20, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Draw WiFi waves - 크기 대폭 축소
    ctx.strokeStyle = isSelected ? '#8b5cf6' : '#ffffff';
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 3; i++) {
      ctx.globalAlpha = 1 - (i * 0.25);
      ctx.beginPath();
      ctx.arc(router.position.x, router.position.y, 20 + i * 6, 0, Math.PI, true);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Draw label
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 14px Pretendard';
    ctx.textAlign = 'center';
    ctx.fillText(router.name || 'Router', router.position.x, router.position.y + 45);
  };

  // Main render function with infinite canvas
  const render = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear entire canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context state
    ctx.save();

    // Apply transformations (pan and zoom)
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // Calculate visible area in world coordinates
    const visibleBounds = {
      left: -offset.x / scale,
      top: -offset.y / scale,
      right: (canvas.width - offset.x) / scale,
      bottom: (canvas.height - offset.y) / scale
    };

    // Draw infinite grid
    drawInfiniteGrid(ctx, visibleBounds);

    // Draw all objects
    drawObjects(ctx);

    // Draw wall preview
    drawWallPreview(ctx);

    // Draw placement preview
    drawPlacementPreview(ctx);

    // Draw delete preview
    drawDeletePreview(ctx);

    // Draw snap indicator
    drawSnapIndicator(ctx);

    // Draw rotation button for selected object
    drawRotationButton(ctx);

    // Restore context state
    ctx.restore();

    // Draw UI elements (not affected by transform)
    drawUIElements(ctx);
  };

  // Draw infinite grid based on visible bounds
  const drawInfiniteGrid = (ctx: CanvasRenderingContext2D, bounds: any) => {
    // Calculate grid boundaries (snap to grid)
    const startX = Math.floor(bounds.left / 100) * 100;
    const endX = Math.ceil(bounds.right / 100) * 100;
    const startY = Math.floor(bounds.top / 100) * 100;
    const endY = Math.ceil(bounds.bottom / 100) * 100;

    // Major grid lines (every 100px)
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;

    for (let x = startX; x <= endX; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, bounds.top - 100);
      ctx.lineTo(x, bounds.bottom + 100);
      ctx.stroke();
    }

    for (let y = startY; y <= endY; y += 100) {
      ctx.beginPath();
      ctx.moveTo(bounds.left - 100, y);
      ctx.lineTo(bounds.right + 100, y);
      ctx.stroke();
    }

    // Minor grid lines (every 20px)
    const minorStartX = Math.floor(bounds.left / GRID_SIZE) * GRID_SIZE;
    const minorEndX = Math.ceil(bounds.right / GRID_SIZE) * GRID_SIZE;
    const minorStartY = Math.floor(bounds.top / GRID_SIZE) * GRID_SIZE;
    const minorEndY = Math.ceil(bounds.bottom / GRID_SIZE) * GRID_SIZE;

    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 0.5;

    for (let x = minorStartX; x <= minorEndX; x += GRID_SIZE) {
      if (x % 100 !== 0) {
        ctx.beginPath();
        ctx.moveTo(x, bounds.top - 100);
        ctx.lineTo(x, bounds.bottom + 100);
        ctx.stroke();
      }
    }

    for (let y = minorStartY; y <= minorEndY; y += GRID_SIZE) {
      if (y % 100 !== 0) {
        ctx.beginPath();
        ctx.moveTo(bounds.left - 100, y);
        ctx.lineTo(bounds.right + 100, y);
        ctx.stroke();
      }
    }
  };

  // Draw rotation button for selected object
  const drawRotationButton = (ctx: CanvasRenderingContext2D) => {
    if (!selectedObjectId || drawingMode !== 'select') return;

    const selectedObject = objects.find(obj => obj.id === selectedObjectId);
    if (!selectedObject) return;

    // Don't show rotation for walls and routers
    if (selectedObject.type === 'wall' || selectedObject.type === 'router') return;

    let buttonX = 0;
    let buttonY = 0;

    // Calculate button position based on object type
    if (selectedObject.type === 'door') {
      const door = selectedObject as Door;
      buttonX = door.position.x + 30;
      buttonY = door.position.y - 30;
    } else if (selectedObject.type === 'window') {
      const window = selectedObject as Window;
      buttonX = window.position.x + 40;
      buttonY = window.position.y - 40;
    } else if (selectedObject.type === 'desk' || selectedObject.type === 'chair' || selectedObject.type === 'locker') {
      const furniture = selectedObject as Furniture;
      buttonX = furniture.position.x + furniture.width / 2 + 20;
      buttonY = furniture.position.y - furniture.height / 2 - 20;
    }

    // Draw rotation button
    const buttonSize = 32;
    ctx.fillStyle = '#8b5cf6';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(buttonX, buttonY, buttonSize / 2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Draw rotation icon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';

    // Circular arrow
    ctx.beginPath();
    ctx.arc(buttonX, buttonY, buttonSize / 4, 0, Math.PI * 1.5);
    ctx.stroke();

    // Arrow head
    ctx.beginPath();
    ctx.moveTo(buttonX, buttonY - buttonSize / 4);
    ctx.lineTo(buttonX - 4, buttonY - buttonSize / 4 - 6);
    ctx.moveTo(buttonX, buttonY - buttonSize / 4);
    ctx.lineTo(buttonX + 4, buttonY - buttonSize / 4 - 2);
    ctx.stroke();

    // Restore line cap
    ctx.lineCap = 'butt';
  };

  // Draw UI elements that should not be transformed
  const drawUIElements = (ctx: CanvasRenderingContext2D) => {
    // Clear the UI area first to prevent overdraw
    ctx.clearRect(15, 15, 330, 250);

    // Draw zoom control panel
    const zoomPanelWidth = 300;
    const zoomPanelHeight = 220;

    // Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.beginPath();
    ctx.roundRect(20, 20, zoomPanelWidth, zoomPanelHeight, 10);
    ctx.fill();

    // Border
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(20, 20, zoomPanelWidth, zoomPanelHeight, 10);
    ctx.stroke();

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Pretendard';
    ctx.fillText('🎮 조작 방법', 35, 45);

    // Current zoom level
    ctx.font = '14px Pretendard';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`📏 현재 줌: ${Math.round(scale * 100)}%`, 35, 70);

    // Zoom slider
    const sliderY = 90;
    const sliderLeft = 35;
    const sliderRight = 285;
    const sliderWidth = sliderRight - sliderLeft;

    // Slider track
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sliderLeft, sliderY);
    ctx.lineTo(sliderRight, sliderY);
    ctx.stroke();

    // Slider position
    const minZoom = 0.25;
    const maxZoom = 3;
    const sliderPos = sliderLeft + ((scale - minZoom) / (maxZoom - minZoom)) * sliderWidth;

    // Slider handle
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.arc(sliderPos, sliderY, 8, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Zoom level indicators
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Pretendard';
    ctx.textAlign = 'center';
    ctx.fillText('25%', sliderLeft, sliderY + 20);
    ctx.fillText('100%', sliderLeft + sliderWidth / 2, sliderY + 20);
    ctx.fillText('300%', sliderRight, sliderY + 20);
    ctx.textAlign = 'left';

    // Fixed zoom level buttons
    const buttonY = 120;
    const buttonHeight = 25;
    const buttonsPerRow = 4;
    const buttonWidth = 60;
    const buttonSpacing = 10;

    zoomLevels.forEach((level, index) => {
      const row = Math.floor(index / buttonsPerRow);
      const col = index % buttonsPerRow;
      const buttonX = 35 + col * (buttonWidth + buttonSpacing);
      const buttonYPos = buttonY + row * (buttonHeight + 8);

      // Button background
      if (Math.abs(scale - level) < 0.01) {
        ctx.fillStyle = '#8b5cf6';
      } else {
        ctx.fillStyle = '#334155';
      }

      ctx.beginPath();
      ctx.roundRect(buttonX, buttonYPos, buttonWidth, buttonHeight, 5);
      ctx.fill();

      // Button text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Pretendard';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(level * 100)}%`, buttonX + buttonWidth / 2, buttonYPos + 16);
    });
    ctx.textAlign = 'left';

    // Controls info
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px Pretendard';
    ctx.fillText('🖱️ 선택모드: 빈 곳 드래그로 이동', 35, 190);
    ctx.fillText('⌨️ Shift + 드래그: 언제나 화면 이동', 35, 205);
    ctx.fillText('⌨️ Ctrl + 클릭: 신호 강도 확인', 35, 220);
    ctx.fillText('🖱️ 마우스휠: 확대/축소', 35, 235);

    // Reset view button (positioned separately)
    if (scale !== 1 || offset.x !== 0 || offset.y !== 0) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.beginPath();
      ctx.roundRect(230, 265, 90, 30, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Pretendard';
      ctx.textAlign = 'center';
      ctx.fillText('🔄 초기화', 275, 285);
      ctx.textAlign = 'left';
    }
  };

  useEffect(() => {
    render();
  }, [objects, selectedObjectId, hoverPoint, isDrawingWall, wallStartPoint, drawingMode, mapData, scale, offset]);

  // Convert screen coordinates to world coordinates
  const screenToWorld = (screenX: number, screenY: number) => {
    return {
      x: (screenX - offset.x) / scale,
      y: (screenY - offset.y) / scale,
    };
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const screenPos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    // Check if zoom slider was clicked
    const sliderY = 90;
    const sliderLeft = 35;
    const sliderRight = 285;
    const sliderWidth = sliderRight - sliderLeft;

    if (screenPos.y >= sliderY - 10 && screenPos.y <= sliderY + 10 &&
        screenPos.x >= sliderLeft && screenPos.x <= sliderRight) {
      // Calculate new scale from slider position
      const minZoom = 0.25;
      const maxZoom = 3;
      const ratio = (screenPos.x - sliderLeft) / sliderWidth;
      const newScale = minZoom + ratio * (maxZoom - minZoom);
      setScale(newScale);
      return;
    }

    // Check if zoom level buttons were clicked
    const buttonY = 120;
    const buttonHeight = 25;
    const buttonsPerRow = 4;
    const buttonWidth = 60;
    const buttonSpacing = 10;

    for (let index = 0; index < zoomLevels.length; index++) {
      const row = Math.floor(index / buttonsPerRow);
      const col = index % buttonsPerRow;
      const buttonX = 35 + col * (buttonWidth + buttonSpacing);
      const buttonYPos = buttonY + row * (buttonHeight + 8);

      if (screenPos.x >= buttonX && screenPos.x <= buttonX + buttonWidth &&
          screenPos.y >= buttonYPos && screenPos.y <= buttonYPos + buttonHeight) {
        setScale(zoomLevels[index]);
        return;
      }
    }

    // Check if reset button was clicked (new position)
    if (screenPos.x >= 230 && screenPos.x <= 320 && screenPos.y >= 265 && screenPos.y <= 295) {
      if (scale !== 1 || offset.x !== 0 || offset.y !== 0) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
        return;
      }
    }

    // Check if Ctrl is held for signal strength check
    if (e.ctrlKey && e.button === 0) {
      const worldPos = screenToWorld(screenPos.x, screenPos.y);
      const routers = getRouters();
      
      if (routers.length === 0) {
        // No routers available
        console.warn('No routers available for signal calculation');
        return;
      }

      // Calculate signal strength from all routers and pick the strongest
      let maxSignalStrength = -Infinity;
      
      routers.forEach(router => {
        const strength = calculateSignalStrength(router, worldPos, objects, simulationParams);
        if (strength > maxSignalStrength) {
          maxSignalStrength = strength;
        }
      });

      // Update clicked location with signal strength
      setClickedLocation({
        x: worldPos.x,
        y: worldPos.y,
        strength: maxSignalStrength
      });

      return;
    }

    // Check if shift is held for panning
    if (e.shiftKey || e.button === 1) { // Middle mouse button
      setIsPanning(true);
      setPanStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
      return;
    }

    const worldPos = screenToWorld(screenPos.x, screenPos.y);
    const snappedPos = {
      x: snapToGrid(worldPos.x, GRID_SIZE),
      y: snapToGrid(worldPos.y, GRID_SIZE),
    };

    // Check if rotation button was clicked
    if (selectedObjectId && drawingMode === 'select') {
      const selectedObject = objects.find(obj => obj.id === selectedObjectId);
      if (selectedObject && selectedObject.type !== 'wall' && selectedObject.type !== 'router') {
        let buttonX = 0;
        let buttonY = 0;

        // Calculate button position based on object type
        if (selectedObject.type === 'door') {
          const door = selectedObject as Door;
          buttonX = door.position.x + 30;
          buttonY = door.position.y - 30;
        } else if (selectedObject.type === 'window') {
          const window = selectedObject as Window;
          buttonX = window.position.x + 40;
          buttonY = window.position.y - 40;
        } else if (selectedObject.type === 'desk' || selectedObject.type === 'chair' || selectedObject.type === 'locker' || selectedObject.type === 'misc') {
          const furniture = selectedObject as Furniture;
          buttonX = furniture.position.x + furniture.width / 2 + 20;
          buttonY = furniture.position.y - furniture.height / 2 - 20;
        }

        // Check if click is within button radius
        const buttonRadius = 16;
        const distToButton = Math.sqrt(
          Math.pow(worldPos.x - buttonX, 2) + Math.pow(worldPos.y - buttonY, 2)
        );

        if (distToButton <= buttonRadius) {
          // Rotate the object by 90 degrees
          const currentRotation = (selectedObject as any).rotation || 0;
          const newRotation = (currentRotation + 90) % 360;
          updateObject(selectedObjectId, { rotation: newRotation });
          return; // Don't process other click actions
        }
      }
    }

    // Right click - delete or cancel
    if (e.button === 2) {
      e.preventDefault();
      // Cancel wall drawing if in progress
      if (isDrawingWall) {
        setIsDrawingWall(false);
        setWallStartPoint(null);
        setWallEndPoint(null);
        return;
      }
      // Delete object at point
      const clickedObject = findObjectAtPoint(worldPos);
      if (clickedObject) {
        deleteObject(clickedObject.id);
      }
      return;
    }

    // Left click
    if (e.button === 0) {
      if (drawingMode === 'select') {
        const clickedObject = findObjectAtPoint(worldPos);

        if (clickedObject) {
          selectObject(clickedObject.id);

          // Start dragging the selected object
          setIsDraggingObject(true);

          // Calculate offset from object position to mouse position
          if (clickedObject.type === 'wall') {
            const wall = clickedObject as Wall;
            const centerX = (wall.start.x + wall.end.x) / 2;
            const centerY = (wall.start.y + wall.end.y) / 2;
            setDragOffset({
              x: centerX - worldPos.x,
              y: centerY - worldPos.y
            });
          } else if (clickedObject.type === 'router') {
            const router = clickedObject as Router;
            setDragOffset({
              x: router.position.x - worldPos.x,
              y: router.position.y - worldPos.y
            });
          } else {
            const obj = clickedObject as any;
            setDragOffset({
              x: obj.position.x - worldPos.x,
              y: obj.position.y - worldPos.y
            });
          }
        } else {
          // No object clicked in select mode - start panning
          selectObject(null);
          setIsPanning(true);
          setPanStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
        }
      } else if (drawingMode === 'delete') {
        // Start delete dragging
        setIsDragging(true);
        setLastActionPos(worldPos);
        setDeletedIds(new Set());

        // Delete first object
        const clickedObject = findObjectAtPoint(worldPos);
        if (clickedObject) {
          deleteObject(clickedObject.id);
          setDeletedIds(new Set([clickedObject.id]));
        }
      } else if (drawingMode === 'wall') {
        // Start dragging to place blocks
        setIsDragging(true);
        setLastActionPos(snappedPos);

        // Place first block
        placeWallBlock(snappedPos);
      } else if (drawingMode) {
        // Start dragging to place other objects
        setIsDragging(true);
        setLastActionPos(snappedPos);

        // Place first object
        placeObject(snappedPos);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    // Handle panning
    if (isPanning) {
      setOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
      return;
    }

    const rect = canvasRef.current.getBoundingClientRect();
    const screenPos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    const worldPos = screenToWorld(screenPos.x, screenPos.y);
    const snappedPos = {
      x: snapToGrid(worldPos.x, GRID_SIZE),
      y: snapToGrid(worldPos.y, GRID_SIZE),
    };

    setHoverPoint(snappedPos);

    // Handle dragging selected object
    if (isDraggingObject && selectedObjectId && drawingMode === 'select') {
      const selectedObject = objects.find(obj => obj.id === selectedObjectId);
      if (selectedObject) {
        const newPos = {
          x: worldPos.x + dragOffset.x,
          y: worldPos.y + dragOffset.y
        };

        // Update object position based on type
        if (selectedObject.type === 'wall') {
          const wall = selectedObject as Wall;
          const width = wall.end.x - wall.start.x;
          const height = wall.end.y - wall.start.y;
          const snappedNewPos = {
            x: snapToGrid(newPos.x, GRID_SIZE),
            y: snapToGrid(newPos.y, GRID_SIZE)
          };

          updateObject(selectedObjectId, {
            start: {
              x: snappedNewPos.x - width / 2,
              y: snappedNewPos.y - height / 2
            },
            end: {
              x: snappedNewPos.x + width / 2,
              y: snappedNewPos.y + height / 2
            }
          });
        } else if (selectedObject.type === 'router') {
          const snappedNewPos = {
            x: snapToGrid(newPos.x, GRID_SIZE),
            y: snapToGrid(newPos.y, GRID_SIZE)
          };

          updateObject(selectedObjectId, {
            position: snappedNewPos
          });
        } else {
          // For furniture, doors, windows
          const snappedNewPos = {
            x: snapToGrid(newPos.x, GRID_SIZE),
            y: snapToGrid(newPos.y, GRID_SIZE)
          };

          updateObject(selectedObjectId, {
            position: snappedNewPos
          });
        }
      }
      return; // Don't process other drag actions
    }

    // Handle dragging actions for placing/deleting
    if (isDragging && lastActionPos) {
      if (drawingMode === 'delete') {
        // Delete objects along the path
        const objectAtPoint = findObjectAtPoint(worldPos);
        if (objectAtPoint && !deletedIds.has(objectAtPoint.id)) {
          deleteObject(objectAtPoint.id);
          setDeletedIds(prev => new Set([...prev, objectAtPoint.id]));
        }
      } else if (drawingMode === 'wall') {
        // Place wall blocks along the path
        const blockSize = GRID_SIZE * 2;
        const distance = Math.abs(snappedPos.x - lastActionPos.x) + Math.abs(snappedPos.y - lastActionPos.y);

        if (distance >= blockSize) {
          // Place intermediate blocks along the path
          const steps = Math.max(
            Math.abs(snappedPos.x - lastActionPos.x) / blockSize,
            Math.abs(snappedPos.y - lastActionPos.y) / blockSize
          );

          for (let i = 1; i <= steps; i++) {
            const intermediateX = lastActionPos.x + (snappedPos.x - lastActionPos.x) * (i / steps);
            const intermediateY = lastActionPos.y + (snappedPos.y - lastActionPos.y) * (i / steps);

            const intermediatePos = {
              x: snapToGrid(intermediateX, GRID_SIZE),
              y: snapToGrid(intermediateY, GRID_SIZE),
            };

            // Check if block already exists at this position
            if (!hasBlockAtPosition(intermediatePos)) {
              placeWallBlock(intermediatePos);
            }
          }

          setLastActionPos(snappedPos);
        }
      } else if (drawingMode) {
        // Place other objects along the path with spacing
        const minSpacing = getObjectSpacing(drawingMode);
        const distance = Math.sqrt(
          Math.pow(snappedPos.x - lastActionPos.x, 2) +
          Math.pow(snappedPos.y - lastActionPos.y, 2)
        );

        if (distance >= minSpacing) {
          placeObject(snappedPos);
          setLastActionPos(snappedPos);
        }
      }
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsPanning(false);
    setIsDragging(false);
    setIsDraggingObject(false);
    setLastActionPos(null);
    setDeletedIds(new Set());
  };

  const handleMouseLeave = () => {
    setHoverPoint(null);
    setIsPanning(false);
    setIsDragging(false);
    setIsDraggingObject(false);
    setLastActionPos(null);
    setDeletedIds(new Set());
  };

  // Handle wheel zoom with fixed levels - using native event for passive: false
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const worldX = (mouseX - offset.x) / scale;
      const worldY = (mouseY - offset.y) / scale;

      // Find current zoom level index
      let currentIndex = zoomLevels.findIndex(level => Math.abs(level - scale) < 0.01);
      if (currentIndex === -1) {
        // If current scale is not a fixed level, find the closest one
        currentIndex = zoomLevels.reduce((prev, curr, index) =>
          Math.abs(curr - scale) < Math.abs(zoomLevels[prev] - scale) ? index : prev, 0);
      }

      // Determine new zoom level
      let newIndex = currentIndex;
      if (e.deltaY > 0) {
        // Zoom out
        newIndex = Math.max(0, currentIndex - 1);
      } else {
        // Zoom in
        newIndex = Math.min(zoomLevels.length - 1, currentIndex + 1);
      }

      const newScale = zoomLevels[newIndex];

      // Adjust offset to zoom towards mouse position
      const newOffset = {
        x: mouseX - worldX * newScale,
        y: mouseY - worldY * newScale,
      };

      setScale(newScale);
      setOffset(newOffset);
    };

    // Add wheel event listener with passive: false to allow preventDefault
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [scale, offset, zoomLevels]);

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Double click is not used in block mode
  };

  const placeObject = (pos: Point) => {
    const id = `${drawingMode}-${Date.now()}`;
    let newObject: any = null;

    if (drawingMode === 'door') {
      newObject = {
        id,
        type: 'door',
        position: pos,
        width: 60,
        material: 'wood',
        rotation: 0,
      } as Door;
    } else if (drawingMode === 'window') {
      newObject = {
        id,
        type: 'window',
        position: pos,
        width: 60,
        height: 40,
        rotation: 0,
      } as Window;
    } else if (drawingMode === 'desk') {
      newObject = {
        id,
        type: 'desk',
        position: pos,
        width: 70, // 의자와 비율 맞춤
        height: 50,
        rotation: 0,
      } as Furniture;
    } else if (drawingMode === 'chair') {
      newObject = {
        id,
        type: 'chair',
        position: pos,
        width: 40,
        height: 40,
        rotation: 0,
      } as Furniture;
    } else if (drawingMode === 'locker') {
      newObject = {
        id,
        type: 'locker',
        position: pos,
        width: 40,
        height: 60,
        rotation: 0,
      } as Furniture;
    } else if (drawingMode === 'misc') {
      newObject = {
        id,
        type: 'misc',
        position: pos,
        width: 50,
        height: 50,
        rotation: 0,
      } as Furniture;
    } else if (drawingMode === 'router') {
      newObject = {
        id,
        type: 'router',
        position: pos,
        power: 20,
        frequency: 2.4,
        name: `Router ${objects.filter(o => o.type === 'router').length + 1}`,
      } as Router;
    }

    if (newObject) {
      addObject(newObject);
    }
  };

  const findObjectAtPoint = (point: Point) => {
    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];

      if (obj.type === 'router') {
        const router = obj as Router;
        const dist = Math.sqrt(
          Math.pow(point.x - router.position.x, 2) + Math.pow(point.y - router.position.y, 2)
        );
        if (dist <= 20) return obj;
      } else if (obj.type === 'wall') {
        const wall = obj as Wall;
        const dist = distanceToLineSegment(point, wall.start, wall.end);
        if (dist <= 8) return obj;
      } else if (obj.type === 'door' || obj.type === 'window' || obj.type === 'desk' || obj.type === 'chair' || obj.type === 'locker' || obj.type === 'misc') {
        const furniture = obj as any;
        const halfWidth = furniture.width / 2;
        const halfHeight = (furniture.height || 20) / 2;

        if (Math.abs(point.x - furniture.position.x) <= halfWidth &&
            Math.abs(point.y - furniture.position.y) <= halfHeight) {
          return obj;
        }
      }
    }

    return null;
  };

  // Helper function to place a wall block at a position
  const placeWallBlock = (pos: Point) => {
    const blockSize = GRID_SIZE * 2; // 40px square block
    const timestamp = Date.now();

    // Create a wall block (filled square)
    const wallBlock = {
      id: `wall-block-${timestamp}-${Math.random()}`,
      type: 'wall' as const,
      start: { x: pos.x - blockSize/2, y: pos.y - blockSize/2 },
      end: { x: pos.x + blockSize/2, y: pos.y + blockSize/2 },
      material: 'concrete' as const,
      thickness: blockSize,
      isBlock: true, // Flag to identify this as a block
    };

    addObject(wallBlock);
  };

  // Get minimum spacing for each object type
  const getObjectSpacing = (type: string): number => {
    switch (type) {
      case 'router':
        return 100; // Routers need more space
      case 'desk':
        return 100;
      case 'chair':
        return 60;
      case 'locker':
        return 60;
      case 'misc':
        return 60;
      case 'door':
        return 80;
      case 'window':
        return 80;
      default:
        return 60;
    }
  };

  // Check if a block already exists at a position
  const hasBlockAtPosition = (pos: Point): boolean => {
    const blockSize = GRID_SIZE * 2;
    const tolerance = blockSize / 2;

    return objects.some(obj => {
      if (obj.type === 'wall') {
        const wall = obj as Wall & { isBlock?: boolean };
        if (wall.isBlock) {
          const centerX = (wall.start.x + wall.end.x) / 2;
          const centerY = (wall.start.y + wall.end.y) / 2;
          return Math.abs(centerX - pos.x) < tolerance && Math.abs(centerY - pos.y) < tolerance;
        }
      }
      return false;
    });
  };

  const distanceToLineSegment = (point: Point, start: Point, end: Point): number => {
    const A = point.x - start.x;
    const B = point.y - start.y;
    const C = end.x - start.x;
    const D = end.y - start.y;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;

    if (param < 0) {
      xx = start.x;
      yy = start.y;
    } else if (param > 1) {
      xx = end.x;
      yy = end.y;
    } else {
      xx = start.x + param * C;
      yy = start.y + param * D;
    }

    const dx = point.x - xx;
    const dy = point.y - yy;

    return Math.sqrt(dx * dx + dy * dy);
  };

  // Check if two line segments intersect
  const doSegmentsIntersect = (p1: Point, p2: Point, p3: Point, p4: Point): boolean => {
    const ccw = (A: Point, B: Point, C: Point): number => {
      return (C.y - A.y) * (B.x - A.x) - (B.y - A.y) * (C.x - A.x);
    };

    const intersect = (A: Point, B: Point, C: Point, D: Point): boolean => {
      return ccw(A, C, D) !== ccw(B, C, D) && ccw(A, B, C) !== ccw(A, B, D);
    };

    return intersect(p1, p2, p3, p4);
  };

  // Check if object collides with existing objects
  const checkCollision = (newObject: any): boolean => {
    // Check wall collisions
    if (newObject.type === 'wall') {
      for (const obj of objects) {
        if (obj.type === 'wall') {
          const wall = obj as Wall;
          if (doSegmentsIntersect(newObject.start, newObject.end, wall.start, wall.end)) {
            return true;
          }
        } else if (obj.type === 'door' || obj.type === 'window') {
          // Check if wall passes through door/window
          const furniture = obj as any;
          const halfWidth = furniture.width / 2;
          const halfHeight = (furniture.height || 20) / 2;
          const corners = [
            { x: furniture.position.x - halfWidth, y: furniture.position.y - halfHeight },
            { x: furniture.position.x + halfWidth, y: furniture.position.y - halfHeight },
            { x: furniture.position.x + halfWidth, y: furniture.position.y + halfHeight },
            { x: furniture.position.x - halfWidth, y: furniture.position.y + halfHeight },
          ];

          for (let i = 0; i < 4; i++) {
            if (doSegmentsIntersect(newObject.start, newObject.end, corners[i], corners[(i + 1) % 4])) {
              return true;
            }
          }
        }
      }
    } else if (newObject.type === 'door' || newObject.type === 'window') {
      // Check if door/window overlaps with walls or other doors/windows
      const halfWidth = newObject.width / 2;
      const halfHeight = (newObject.height || 20) / 2;
      const newCorners = [
        { x: newObject.position.x - halfWidth, y: newObject.position.y - halfHeight },
        { x: newObject.position.x + halfWidth, y: newObject.position.y - halfHeight },
        { x: newObject.position.x + halfWidth, y: newObject.position.y + halfHeight },
        { x: newObject.position.x - halfWidth, y: newObject.position.y + halfHeight },
      ];

      for (const obj of objects) {
        if (obj.type === 'wall') {
          const wall = obj as Wall;
          for (let i = 0; i < 4; i++) {
            if (doSegmentsIntersect(wall.start, wall.end, newCorners[i], newCorners[(i + 1) % 4])) {
              return true;
            }
          }
        } else if (obj.type === 'door' || obj.type === 'window') {
          // Check overlap with other doors/windows
          const furniture = obj as any;
          const otherHalfWidth = furniture.width / 2;
          const otherHalfHeight = (furniture.height || 20) / 2;

          if (Math.abs(newObject.position.x - furniture.position.x) < (halfWidth + otherHalfWidth) &&
              Math.abs(newObject.position.y - furniture.position.y) < (halfHeight + otherHalfHeight)) {
            return true;
          }
        }
      }
    }

    return false;
  };

  // Cancel wall drawing on ESC
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawingWall) {
        setIsDrawingWall(false);
        setWallStartPoint(null);
        setWallEndPoint(null);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isDrawingWall]);

  // Cancel wall drawing when switching tools
  useEffect(() => {
    if (drawingMode !== 'wall') {
      setIsDrawingWall(false);
      setWallStartPoint(null);
      setWallEndPoint(null);
    }
  }, [drawingMode]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setCanvasSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden" style={{ background: 'transparent' }}>
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
        className={`${isPanning ? 'cursor-move' : 'cursor-crosshair'} bg-transparent`}
        style={{
          imageRendering: 'crisp-edges',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 6
        }}
      />

      {/* Mode instructions */}
      {drawingMode === 'select' && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-gray-600 to-gray-700 text-white px-8 py-4 rounded-2xl shadow-2xl">
          <div className="text-center">
            <h3 className="text-xl font-black mb-2">👆 선택 모드</h3>
            <p className="text-base">
              {isDraggingObject
                ? '드래그하여 객체 위치 이동 중...'
                : isPanning
                ? '드래그하여 화면 이동 중...'
                : '객체 클릭: 선택/이동 | 빈 곳 드래그: 화면 이동 | Ctrl+클릭: 신호 강도 확인'}
            </p>
          </div>
        </div>
      )}

      {drawingMode === 'wall' && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl shadow-2xl">
          <div className="text-center">
            <h3 className="text-xl font-black mb-2">🧱 벽 블록 모드</h3>
            <p className="text-base">
              {isDragging ? '드래그하여 연속 배치 중...' : '클릭 또는 드래그하여 벽 블록 배치'}
            </p>
          </div>
        </div>
      )}

      {drawingMode === 'delete' && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-2xl shadow-2xl">
          <div className="text-center">
            <h3 className="text-xl font-black mb-2">🗑️ 삭제 모드</h3>
            <p className="text-base">
              {isDragging ? '드래그하여 연속 삭제 중...' : '클릭 또는 드래그하여 객체 삭제'}
            </p>
          </div>
        </div>
      )}

      {drawingMode && drawingMode !== 'wall' && drawingMode !== 'delete' && drawingMode !== 'select' && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-2xl shadow-2xl">
          <div className="text-center">
            <h3 className="text-xl font-black mb-2">
              {drawingMode === 'router' && '📡 라우터 모드'}
              {drawingMode === 'door' && '🚪 문 모드'}
              {drawingMode === 'window' && '🪟 창문 모드'}
              {drawingMode === 'desk' && '🪑 책상 모드'}
              {drawingMode === 'chair' && '💺 의자 모드'}
              {drawingMode === 'locker' && '🗄️ 사물함 모드'}
            </h3>
            <p className="text-base">
              {isDragging ? '드래그하여 연속 배치 중...' : '클릭 또는 드래그하여 배치'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};