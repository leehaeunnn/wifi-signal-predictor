import React from 'react';
import { useMapStore } from '../store/mapStore';

export const SimulationControls: React.FC = () => {
  const {
    simulationParams,
    updateSimulationParams,
    showHeatmap,
    setShowHeatmap,
    showContours,
    setShowContours,
    showLocationMarkers,
    setShowLocationMarkers,
    heatmapOpacity,
    setHeatmapOpacity,
    clearHeatmapCache,
    signalRangeFilter,
    setSignalRangeFilter,
    mapData,
    setMapSize,
  } = useMapStore();

  const handleRecalculate = () => {
    clearHeatmapCache();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
          <label className="text-xs font-bold text-white mb-2 block flex items-center justify-between">
            <span>👥 사용자</span>
            <span className="bg-gradient-to-r from-green-500 to-emerald-500 px-2 py-1 rounded text-white text-xs font-bold">
              {simulationParams.connectedUsers}명
            </span>
          </label>
          <input
            type="range"
            value={simulationParams.connectedUsers}
            onChange={(e) =>
              updateSimulationParams({ connectedUsers: Number(e.target.value) })
            }
            className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-emerald-500"
            min="0"
            max="100"
          />
        </div>

        <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
          <label className="text-xs font-bold text-white mb-2 block flex items-center justify-between">
            <span>🕐 시간대</span>
            <span className="bg-gradient-to-r from-blue-500 to-purple-500 px-2 py-1 rounded text-white text-xs font-bold">
              {simulationParams.timeOfDay}시
            </span>
          </label>
          <input
            type="range"
            value={simulationParams.timeOfDay}
            onChange={(e) =>
              updateSimulationParams({ timeOfDay: Number(e.target.value) })
            }
            className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-purple-500"
            min="0"
            max="23"
          />
        </div>
      </div>

      <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
        <label className="text-xs font-bold text-white mb-2 block flex items-center justify-between">
          <span>🌍 환경 간섭</span>
          <span className="bg-gradient-to-r from-orange-500 to-red-500 px-2 py-1 rounded text-white text-xs font-bold">
            {(simulationParams.interference ?? 0) < 33 ? '낮음' :
             (simulationParams.interference ?? 0) < 66 ? '중간' : '높음'}
          </span>
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={simulationParams.interference ?? 0}
          onChange={(e) =>
            updateSimulationParams({ interference: parseInt(e.target.value) })
          }
          className="w-full"
        />
      </div>

      {/* 히트맵 범위 설정 */}
      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 space-y-3">
        <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
          <span>📏</span>
          <span>히트맵 범위 설정</span>
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-300 mb-2 block">
              가로 (너비)
            </label>
            <input
              type="number"
              value={mapData.width}
              onChange={(e) => setMapSize(Number(e.target.value), mapData.height)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm font-semibold focus:ring-2 focus:ring-purple-500 focus:outline-none"
              min="400"
              max="5000"
              step="100"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 mb-2 block">
              세로 (높이)
            </label>
            <input
              type="number"
              value={mapData.height}
              onChange={(e) => setMapSize(mapData.width, Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm font-semibold focus:ring-2 focus:ring-purple-500 focus:outline-none"
              min="400"
              max="5000"
              step="100"
            />
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-2 text-xs text-slate-300">
          <p>현재 크기: <span className="font-bold text-white">{mapData.width} × {mapData.height}px</span></p>
          <p className="mt-1 text-slate-400">히트맵이 생성될 영역의 크기입니다</p>
        </div>
      </div>

      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 space-y-3">
        <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
          <span>🎨</span>
          <span>시각화 설정</span>
        </h4>

        <label className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-all">
          <input
            type="checkbox"
            checked={showHeatmap}
            onChange={(e) => setShowHeatmap(e.target.checked)}
            className="w-5 h-5 text-purple-500 bg-slate-800 border-slate-600 rounded focus:ring-purple-500"
          />
          <span className="text-sm font-semibold text-white">🌡️ 히트맵 표시</span>
        </label>

        {showHeatmap && (
          <div className="pl-8 pr-2">
            <label className="text-xs font-bold text-slate-300 mb-2 block flex items-center justify-between">
              <span>투명도</span>
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 px-2 py-1 rounded text-white text-xs font-bold">
                {Math.round(heatmapOpacity * 100)}%
              </span>
            </label>
            <input
              type="range"
              value={heatmapOpacity}
              onChange={(e) => setHeatmapOpacity(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-purple-500"
              min="0.1"
              max="1"
              step="0.1"
            />
          </div>
        )}

        <label className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-all">
          <input
            type="checkbox"
            checked={showContours}
            onChange={(e) => setShowContours(e.target.checked)}
            className="w-5 h-5 text-purple-500 bg-slate-800 border-slate-600 rounded focus:ring-purple-500"
          />
          <span className="text-sm font-semibold text-white">📐 등고선 표시</span>
        </label>

        <label className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-all">
          <input
            type="checkbox"
            checked={showLocationMarkers}
            onChange={(e) => setShowLocationMarkers(e.target.checked)}
            className="w-5 h-5 text-purple-500 bg-slate-800 border-slate-600 rounded focus:ring-purple-500"
          />
          <span className="text-sm font-semibold text-white">📍 위치 마커 표시</span>
        </label>

        <div className="pt-2 text-xs text-slate-400">
          <p className="flex items-center gap-2">
            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
            <span>최적 위치 (신호 강함)</span>
          </p>
          <p className="flex items-center gap-2 mt-1">
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span>취약 위치 (신호 약함)</span>
          </p>
        </div>
      </div>

      {/* 신호 강도 범위 필터 */}
      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 space-y-3">
        <label className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-all">
          <input
            type="checkbox"
            checked={signalRangeFilter.enabled}
            onChange={(e) => setSignalRangeFilter({ ...signalRangeFilter, enabled: e.target.checked })}
            className="w-5 h-5 text-purple-500 bg-slate-800 border-slate-600 rounded focus:ring-purple-500"
          />
          <span className="text-sm font-semibold text-white">📶 신호 강도 범위 필터</span>
        </label>

        {signalRangeFilter.enabled && (
          <div className="pl-2 pr-2 space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-300 mb-2 block flex items-center justify-between">
                <span>최소 신호 강도</span>
                <span className="bg-gradient-to-r from-orange-500 to-red-500 px-2 py-1 rounded text-white text-xs font-bold">
                  {signalRangeFilter.min} dBm
                </span>
              </label>
              <input
                type="range"
                value={signalRangeFilter.min}
                onChange={(e) => setSignalRangeFilter({ ...signalRangeFilter, min: Number(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-orange-500"
                min="-100"
                max="-30"
                step="5"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 mb-2 block flex items-center justify-between">
                <span>최대 신호 강도</span>
                <span className="bg-gradient-to-r from-green-500 to-emerald-500 px-2 py-1 rounded text-white text-xs font-bold">
                  {signalRangeFilter.max} dBm
                </span>
              </label>
              <input
                type="range"
                value={signalRangeFilter.max}
                onChange={(e) => setSignalRangeFilter({ ...signalRangeFilter, max: Number(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-green-500"
                min="-100"
                max="-30"
                step="5"
              />
            </div>

            <div className="bg-slate-800/50 rounded-lg p-2 text-xs text-slate-300">
              <p>현재 범위: <span className="font-bold text-white">{signalRangeFilter.min} ~ {signalRangeFilter.max} dBm</span></p>
              <p className="mt-1 text-slate-400">이 범위의 신호 강도만 히트맵에 표시됩니다</p>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleRecalculate}
        className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-purple-500/25 transition-all"
      >
        <span className="flex items-center justify-center gap-2">
          <span>🔄</span>
          <span>재계산</span>
        </span>
      </button>
    </div>
  );
};