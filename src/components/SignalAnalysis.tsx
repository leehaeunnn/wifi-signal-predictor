import React, { useMemo } from 'react';
import { useMapStore } from '../store/mapStore';

export const SignalAnalysis: React.FC = () => {
  const { getRouters, objects, heatmapData, clickedLocation } = useMapStore();
  const routers = getRouters();

  const walls = objects.filter((obj) => obj.type === 'wall');
  const furniture = objects.filter((obj) =>
    ['desk', 'chair', 'locker'].includes(obj.type)
  );

  // Analyze heatmap for best/worst locations
  const signalLocations = useMemo(() => {
    if (!heatmapData || heatmapData.length === 0) {
      return { best: [], worst: [] };
    }

    const locations: Array<{ x: number; y: number; strength: number }> = [];

    heatmapData.forEach((row, y) => {
      row.forEach((strength, x) => {
        if (strength > -200) { // Valid signal
          locations.push({ x: x * 20, y: y * 20, strength });
        }
      });
    });

    locations.sort((a, b) => b.strength - a.strength);

    return {
      best: locations.slice(0, 5),
      worst: locations.slice(-5).reverse()
    };
  }, [heatmapData]);

  // Get quality label for clicked location
  const getQuality = (strength: number) => {
    if (strength > -40) return { label: '매우 강함', color: 'from-emerald-500 to-green-500', textColor: 'text-emerald-400' };
    if (strength > -60) return { label: '강함', color: 'from-blue-500 to-cyan-500', textColor: 'text-blue-400' };
    if (strength > -70) return { label: '보통', color: 'from-yellow-500 to-amber-500', textColor: 'text-yellow-400' };
    if (strength > -80) return { label: '약함', color: 'from-orange-500 to-red-500', textColor: 'text-orange-400' };
    return { label: '매우 약함', color: 'from-red-600 to-red-800', textColor: 'text-red-400' };
  };

  return (
    <div className="space-y-4">
      {/* 클릭한 위치 신호 정보 - 가장 크게 표시 */}
      {clickedLocation && (
        <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-xl p-5 border-2 border-purple-500/50 shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">📍</span>
            <h3 className="text-base font-bold text-white">선택한 위치</h3>
          </div>

          <div className="bg-black/30 rounded-lg p-4 mb-3">
            <div className="text-center mb-3">
              <p className="text-xs text-slate-300 mb-2">좌표</p>
              <p className="text-lg font-bold text-white">
                ({Math.round(clickedLocation.x)}, {Math.round(clickedLocation.y)})
              </p>
            </div>

            <div className="text-center">
              <p className="text-xs text-slate-300 mb-2">신호 강도</p>
              <div className={`inline-block bg-gradient-to-r ${getQuality(clickedLocation.strength).color} px-6 py-3 rounded-xl mb-2`}>
                <p className="text-2xl font-bold text-white">
                  {clickedLocation.strength.toFixed(1)} dBm
                </p>
              </div>
              <p className={`text-sm font-bold ${getQuality(clickedLocation.strength).textColor}`}>
                {getQuality(clickedLocation.strength).label}
              </p>
            </div>
          </div>

          <div className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/30">
            <p className="text-xs text-purple-200 text-center">
              💡 맵을 다시 클릭하면 다른 위치의 신호를 확인할 수 있습니다
            </p>
          </div>
        </div>
      )}

      {!clickedLocation && routers.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 backdrop-blur-sm rounded-xl p-5 border-2 border-indigo-500/50">
          <div className="text-center">
            <p className="text-3xl mb-3">👆</p>
            <p className="text-sm font-bold text-white mb-2">맵을 클릭하세요!</p>
            <p className="text-xs text-slate-300">
              원하는 위치를 클릭하면 해당 위치의 신호 강도를 확인할 수 있습니다
            </p>
          </div>
        </div>
      )}

      {/* 맵 통계 */}
      <div>
        <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
          <span>📊</span>
          <span>맵 정보</span>
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: '📡', label: '라우터', count: routers.length, colors: 'from-purple-500 to-pink-500' },
            { icon: '🧱', label: '벽', count: walls.length, colors: 'from-blue-500 to-indigo-500' },
            { icon: '🪑', label: '가구', count: furniture.length, colors: 'from-emerald-500 to-teal-500' }
          ].map((stat, i) => (
            <div key={i} className="bg-slate-900/50 backdrop-blur-sm rounded-lg p-3 text-center border border-slate-700/50">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <p className="text-xs text-slate-400 font-semibold mb-1">{stat.label}</p>
              <div className={`inline-block bg-gradient-to-r ${stat.colors} px-2 py-1 rounded`}>
                <span className="text-white text-sm font-bold">{stat.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 신호 강도 범례 */}
      <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg">📶</span>
          <p className="text-sm font-bold text-white">신호 강도 범례</p>
        </div>

        <div className="space-y-2">
          {[
            { label: '매우 강함', color: 'from-emerald-500 to-green-500', range: '> -40 dBm' },
            { label: '강함', color: 'from-blue-500 to-cyan-500', range: '-60 ~ -40 dBm' },
            { label: '보통', color: 'from-yellow-500 to-amber-500', range: '-70 ~ -60 dBm' },
            { label: '약함', color: 'from-orange-500 to-red-500', range: '-80 ~ -70 dBm' },
            { label: '매우 약함', color: 'from-red-600 to-red-800', range: '< -80 dBm' }
          ].map((level, i) => (
            <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-3 bg-gradient-to-r ${level.color} rounded`}></div>
                <span className="text-xs text-white font-medium">{level.label}</span>
              </div>
              <span className="text-[10px] text-slate-400">{level.range}</span>
            </div>
          ))}
        </div>
      </div>

      {routers.length > 0 && (
        <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">📡</span>
            <p className="text-sm font-bold text-white">라우터 정보</p>
          </div>

          <div className="space-y-2">
            {routers.map((router) => (
              <div key={router.id} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-white">{router.name || '라우터'}</span>
                  <span className="text-xs px-2 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-md font-bold">
                    {router.power} dBm
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span>📡 {router.frequency} GHz</span>
                  <span>📍 ({Math.round(router.position.x)}, {Math.round(router.position.y)})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Best Signal Locations */}
      {signalLocations.best.length > 0 && (
        <div className="bg-green-900/30 backdrop-blur-sm rounded-xl p-4 border border-green-500/30">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">✓</span>
            <p className="text-sm font-bold text-white">신호 강한 위치 TOP 5</p>
          </div>
          <div className="space-y-2">
            {signalLocations.best.map((loc, i) => (
              <div key={i} className="bg-green-800/30 rounded-lg p-2 border border-green-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white">
                    <span className="font-bold text-green-400">#{i + 1}</span> 좌표: ({Math.round(loc.x)}, {Math.round(loc.y)})
                  </span>
                  <span className="text-xs px-2 py-1 bg-green-500 text-white rounded font-bold">
                    {loc.strength.toFixed(1)} dBm
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Worst Signal Locations */}
      {signalLocations.worst.length > 0 && (
        <div className="bg-red-900/30 backdrop-blur-sm rounded-xl p-4 border border-red-500/30">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">⚠</span>
            <p className="text-sm font-bold text-white">신호 약한 위치 TOP 5</p>
          </div>
          <div className="space-y-2">
            {signalLocations.worst.map((loc, i) => (
              <div key={i} className="bg-red-800/30 rounded-lg p-2 border border-red-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white">
                    <span className="font-bold text-red-400">#{i + 1}</span> 좌표: ({Math.round(loc.x)}, {Math.round(loc.y)})
                  </span>
                  <span className="text-xs px-2 py-1 bg-red-500 text-white rounded font-bold">
                    {loc.strength.toFixed(1)} dBm
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-3 border border-purple-500/20">
        <div className="flex items-start gap-2">
          <span className="text-sm">💡</span>
          <div>
            <p className="text-xs text-purple-300 font-medium mb-1">
              맵을 클릭하면 해당 위치의 신호 강도를 확인할 수 있습니다
            </p>
            <p className="text-xs text-purple-300/70">
              녹색/빨간색 마커로 최적/취약 위치를 표시합니다
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
