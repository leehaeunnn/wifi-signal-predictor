import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useMapStore } from '../store/mapStore';
import { generateHeatmap, calculateSignalStrength } from '../utils/signalCalculation';
import { signalToColor, getQualityLabel } from '../utils/colorScale';
import type { Point } from '../types';
import { getMousePos } from '../hooks/useCanvas';

export const HeatmapOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [heatmapData, setHeatmapData] = useState<number[][] | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [clickedPoint, setClickedPoint] = useState<Point | null>(null);
  const [signalInfo, setSignalInfo] = useState<{ strength: number; quality: string } | null>(null);
  const [isCtrlPressed, setIsCtrlPressed] = useState(false);

  const {
    mapData,
    objects,
    getRouters,
    showHeatmap,
    showContours,
    showLocationMarkers,
    heatmapOpacity,
    simulationParams,
    signalRangeFilter,
    setClickedLocation,
    scale,
    offset,
    gameMode
  } = useMapStore();

  const routers = getRouters();
  const signalLocations = useMemo(() => ({
    best: [] as Point[],
    worst: [] as Point[]
  }), []);

  // 히트맵 시작 위치 계산
  const heatmapOffset = useMemo(() => {
    if (routers.length === 0) return { x: 0, y: 0 };
    const firstRouter = routers[0];
    return {
      x: firstRouter.position.x - mapData.width / 2,
      y: firstRouter.position.y - mapData.height / 2
    };
  }, [routers, mapData.width, mapData.height]);

  // Generate heatmap when routers or objects change
  useEffect(() => {
    // Don't generate heatmap in create mode
    if (gameMode === 'create') {
      setHeatmapData(null);
      setIsCalculating(false);
      return;
    }

    if (routers.length === 0) {
      setHeatmapData(null);
      setIsCalculating(false);
      return;
    }

    setIsCalculating(true);
    // Small delay to show loading state
    const timer = setTimeout(() => {
      // 라우터 중심으로 히트맵 생성
      const firstRouter = routers[0]; // 첫 번째 라우터 기준
      const centerX = firstRouter.position.x;
      const centerY = firstRouter.position.y;

      // 라우터를 중심으로 mapData.width x mapData.height 영역 생성
      const startX = centerX - mapData.width / 2;
      const startY = centerY - mapData.height / 2;

      const data = generateHeatmap(
        mapData.width,
        mapData.height,
        routers,
        objects,
        20,
        simulationParams,
        startX,
        startY
      );
      setHeatmapData(data);
      setIsCalculating(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [heatmapData, routers.length, objects.length, mapData.width, mapData.height, gameMode]);

  // Clear heatmap when no routers
  useEffect(() => {
    if (routers.length === 0 && heatmapData && heatmapData.length > 0) {
      setHeatmapData([]);
    }
  }, [routers.length, heatmapData]);

  // Track Ctrl key for signal checking
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        setIsCtrlPressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        setIsCtrlPressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Draw heatmap
  const drawHeatmap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.log('❌ Canvas not found');
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('❌ Context not found');
      return;
    }

    // Set canvas size to match parent container
    const parent = canvas.parentElement;
    if (parent) {
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    // Always clear first
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    console.log('🎨 Drawing heatmap:', {
      showHeatmap,
      hasData: !!heatmapData,
      dataSize: heatmapData ? `${heatmapData.length}x${heatmapData[0]?.length}` : 'none',
      canvasSize: `${canvas.width}x${canvas.height}`,
      opacity: heatmapOpacity
    });

    // If no heatmap data or heatmap is off, just return
    // Also don't show heatmap in create mode
    if (!heatmapData || !showHeatmap || gameMode === 'create') {
      console.log('⚠️ Not drawing heatmap:', !heatmapData ? 'No data' : gameMode === 'create' ? 'Create mode' : 'Heatmap off');
      return;
    }

    const cellSize = 20;
    let cellsDrawn = 0;

    // Apply zoom and pan transformations
    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // Helper function to check if a point is inside an object
    const isPointInObject = (px: number, py: number): boolean => {
      for (const obj of objects) {
        if (obj.type === 'wall') {
          const wall = obj as any;
          // Check distance to wall line segment
          const dx = wall.end.x - wall.start.x;
          const dy = wall.end.y - wall.start.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const nx = dx / length;
          const ny = dy / length;
          
          const vx = px - wall.start.x;
          const vy = py - wall.start.y;
          const proj = vx * nx + vy * ny;
          
          if (proj >= 0 && proj <= length) {
            const perpDist = Math.abs(vx * (-ny) + vy * nx);
            if (perpDist < 5) return true; // Wall thickness
          }
        } else if (obj.type === 'router' || obj.type === 'door' || obj.type === 'window' || 
                   obj.type === 'desk' || obj.type === 'chair' || obj.type === 'locker' || obj.type === 'misc') {
          const objWithPos = obj as any;
          const objX = objWithPos.position.x;
          const objY = objWithPos.position.y;
          const objWidth = objWithPos.width || 40;
          const objHeight = objWithPos.height || 40;
          
          if (px >= objX - objWidth / 2 && px <= objX + objWidth / 2 &&
              py >= objY - objHeight / 2 && py <= objY + objHeight / 2) {
            return true;
          }
        }
      }
      return false;
    };

    // Draw heatmap cells with adjustable opacity
    heatmapData.forEach((row, y) => {
      row.forEach((strength, x) => {
        // Check if signal is within filter range
        const inRange = !signalRangeFilter?.enabled ||
          (strength >= (signalRangeFilter?.min ?? -100) && strength <= (signalRangeFilter?.max ?? -30));

        let color;
        if (inRange) {
          color = signalToColor(strength, heatmapOpacity);
        } else {
          // Out of range - show as semi-transparent gray
          color = `rgba(128, 128, 128, ${heatmapOpacity * 0.2})`;
        }

        ctx.fillStyle = color;
        // 히트맵 오프셋 적용 (라우터 중심으로 그리기)
        const drawX = heatmapOffset.x + x * cellSize;
        const drawY = heatmapOffset.y + y * cellSize;
        const drawWidth = cellSize;
        const drawHeight = cellSize;
        ctx.fillRect(drawX, drawY, drawWidth, drawHeight);
        cellsDrawn++;
      });
    });

    ctx.restore();

    console.log(`✅ Drew ${cellsDrawn} heatmap cells`);

    // Draw contours if enabled
    if (showContours) {
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(scale, scale);
      drawContours(ctx, heatmapData, cellSize);
      ctx.restore();
    }

    // Draw location markers
    if (showLocationMarkers) {
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(scale, scale);
      drawLocationMarkers(ctx);
      ctx.restore();
    }

    // Draw clicked point info
    if (clickedPoint && signalInfo) {
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(scale, scale);
      drawSignalInfo(ctx, clickedPoint, signalInfo);
      ctx.restore();
    }
  }, [heatmapData, showHeatmap, showContours, clickedPoint, signalInfo, showLocationMarkers, heatmapOpacity, signalLocations, signalRangeFilter, scale, offset, objects, heatmapOffset, gameMode]);

  useEffect(() => {
    drawHeatmap();
  }, [drawHeatmap]);

  const drawLocationMarkers = (ctx: CanvasRenderingContext2D) => {
    // Draw best locations (green)
    signalLocations.best.forEach((loc, i) => {
      ctx.save();
      
      // Outer glow
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 15;
      
      // Draw marker
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(loc.x, loc.y, 10, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      
      // Draw rank number
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((i + 1).toString(), loc.x, loc.y);
      
      ctx.restore();
    });

    // Draw worst locations (red)
    signalLocations.worst.forEach((loc, i) => {
      ctx.save();
      
      // Outer glow
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 15;
      
      // Draw marker
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(loc.x, loc.y, 10, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      
      // Draw X
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(loc.x - 4, loc.y - 4);
      ctx.lineTo(loc.x + 4, loc.y + 4);
      ctx.moveTo(loc.x + 4, loc.y - 4);
      ctx.lineTo(loc.x - 4, loc.y + 4);
      ctx.stroke();
      
      ctx.restore();
    });
  };

  const drawContours = (
    ctx: CanvasRenderingContext2D,
    data: number[][],
    cellSize: number
  ) => {
    const levels = [-50, -70, -90];
    const colors = ['#00ff00', '#ffaa00', '#ff0000'];

    levels.forEach((level, idx) => {
      ctx.strokeStyle = colors[idx];
      ctx.lineWidth = 2;

      data.forEach((row, y) => {
        row.forEach((strength, x) => {
          if (Math.abs(strength - level) < 5) {
            ctx.strokeRect(x * cellSize, y * cellSize, cellSize, cellSize);
          }
        });
      });
    });
  };

  const drawSignalInfo = (
    ctx: CanvasRenderingContext2D,
    point: Point,
    info: { strength: number; quality: string }
  ) => {
    const x = point.x;
    const y = point.y;

    // Draw marker
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();

    // Draw info box
    const text = `${info.strength.toFixed(1)} dBm (${info.quality})`;
    ctx.font = '14px sans-serif';
    const metrics = ctx.measureText(text);
    const boxWidth = metrics.width + 20;
    const boxHeight = 30;

    let boxX = x + 15;
    let boxY = y - 15;

    // Keep box in bounds
    if (boxX + boxWidth > mapData.width) boxX = x - boxWidth - 15;
    if (boxY - boxHeight < 0) boxY = y + 15;

    // Draw box background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

    // Draw text
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, boxX + 10, boxY + boxHeight / 2);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Only respond to Ctrl+Click for signal checking
    if (!e.ctrlKey) return;
    
    if (!canvasRef.current || routers.length === 0) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;
    
    // Convert canvas coordinates to world coordinates (considering zoom and pan)
    const worldX = (canvasX - offset.x) / scale;
    const worldY = (canvasY - offset.y) / scale;
    
    const pos = { x: worldX, y: worldY };
    setClickedPoint(pos);

    // Calculate signal at this point
    let maxStrength = -Infinity;
    for (const router of routers) {
      const strength = calculateSignalStrength(router, pos, objects, simulationParams);
      maxStrength = Math.max(maxStrength, strength);
    }

    const quality = getQualityLabel(maxStrength);
    setSignalInfo({ strength: maxStrength, quality });
    
    // Store in global state for analysis panel
    setClickedLocation({ x: pos.x, y: pos.y, strength: maxStrength });
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        zIndex: 5,
        pointerEvents: 'none'
      }}
    >
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          pointerEvents: isCtrlPressed ? 'auto' : 'none',
          cursor: isCtrlPressed ? 'crosshair' : 'default'
        }}
      />
      {isCalculating && (
        <div className="absolute top-4 left-4 bg-blue-500/90 backdrop-blur-sm text-white px-4 py-2 rounded-lg shadow-lg pointer-events-none">
          <div className="flex items-center gap-2">
            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
            <span className="font-semibold">신호 강도 계산 중...</span>
          </div>
        </div>
      )}
      {routers.length === 0 && !isCalculating && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg pointer-events-none text-center">
          <div className="text-4xl mb-2">📡</div>
          <p className="text-gray-700 font-semibold mb-1">라우터를 배치해주세요</p>
          <p className="text-sm text-gray-500">라우터를 추가하면 신호 강도 히트맵이 표시됩니다</p>
        </div>
      )}

    </div>
  );
};
