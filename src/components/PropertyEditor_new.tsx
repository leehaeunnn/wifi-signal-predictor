import React from 'react';
import { useMapStore } from '../store/mapStore';
import type { Wall, Router, WallMaterial, DoorMaterial } from '../types';

export const PropertyEditor: React.FC = () => {
  const { selectedObjectId, objects, updateObject, deleteObject } = useMapStore();

  const selectedObject = objects.find((obj) => obj.id === selectedObjectId);

  if (!selectedObject) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">✨</span>
          </div>
          <h3 className="text-base font-bold text-white mb-2">
            속성 편집기
          </h3>
          <p className="text-xs text-slate-400">객체를 선택하면 속성을 편집할 수 있습니다</p>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (selectedObjectId) {
      deleteObject(selectedObjectId);
    }
  };

  const typeNames: Record<string, string> = {
    wall: '벽',
    door: '문',
    window: '창문',
    desk: '책상',
    chair: '의자',
    locker: '사물함',
    router: '라우터'
  };

  const typeIcons: Record<string, string> = {
    wall: '🧱',
    door: '🚪',
    window: '🪟',
    desk: '🪑',
    chair: '💺',
    locker: '🗄️',
    router: '📡'
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-5 border border-slate-700/50">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-5">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-base">⚙️</span>
            </div>
            <h3 className="text-base font-bold text-white">속성 편집</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl">{typeIcons[selectedObject.type] || '📦'}</span>
            <span className="px-2 py-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 text-xs font-semibold rounded-lg border border-purple-500/30">
              {typeNames[selectedObject.type] || selectedObject.type}
            </span>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="group px-4 py-2 bg-gradient-to-r from-red-500/20 to-pink-500/20 hover:from-red-500 hover:to-pink-500 text-red-400 hover:text-white text-sm font-semibold rounded-lg transition-all border border-red-500/30 hover:border-red-500"
        >
          <span className="flex items-center gap-1.5">
            <span>🗑️</span>
            <span>삭제</span>
          </span>
        </button>
      </div>

      {/* 입력 필드 */}
      <div className="space-y-3">
        {selectedObject.type === 'wall' && (
          <>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-2 block flex items-center gap-2">
                <span className="text-base">🏗️</span>
                재질 선택
              </label>
              <select
                value={(selectedObject as Wall).material}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    material: e.target.value as WallMaterial,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600/50 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500 font-medium"
              >
                <option value="concrete">🏢 콘크리트 (15 dB)</option>
                <option value="brick">🧱 벽돌 (10 dB)</option>
                <option value="wood">🪵 나무 (3 dB)</option>
              </select>
            </div>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-3 flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="text-base">📏</span>
                  두께
                </span>
                <span className="px-2 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs rounded-md font-bold">
                  {(selectedObject as Wall).thickness}px
                </span>
              </label>
              <input
                type="range"
                value={(selectedObject as Wall).thickness}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    thickness: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-purple-500"
                min="1"
                max="20"
              />
            </div>
          </>
        )}

        {selectedObject.type === 'door' && (
          <>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-2 block flex items-center gap-2">
                <span className="text-base">🚪</span>
                재질 선택
              </label>
              <select
                value={(selectedObject as any).material}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    material: e.target.value as DoorMaterial,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600/50 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500 font-medium"
              >
                <option value="wood">🪵 나무 (3 dB)</option>
                <option value="glass">🪟 유리 (2 dB)</option>
              </select>
            </div>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-3 flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="text-base">📐</span>
                  너비
                </span>
                <span className="px-2 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs rounded-md font-bold">
                  {(selectedObject as any).width}px
                </span>
              </label>
              <input
                type="range"
                value={(selectedObject as any).width}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    width: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-purple-500"
                min="20"
                max="200"
              />
            </div>
          </>
        )}

        {selectedObject.type === 'router' && (
          <>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-2 block flex items-center gap-2">
                <span className="text-base">📡</span>
                라우터 이름
              </label>
              <input
                type="text"
                value={(selectedObject as Router).name}
                onChange={(e) =>
                  updateObject(selectedObject.id, { name: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600/50 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500 font-medium placeholder-slate-500"
                placeholder="라우터 이름 입력"
              />
            </div>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-3 flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="text-base">🔋</span>
                  출력 강도
                </span>
                <span className="px-2 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs rounded-md font-bold">
                  {(selectedObject as Router).power} dBm
                </span>
              </label>
              <input
                type="range"
                value={(selectedObject as Router).power}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    power: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-green-500"
                min="20"
                max="30"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-medium">
                <span>약함</span>
                <span>보통</span>
                <span>강함</span>
              </div>
            </div>
            <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
              <label className="text-xs font-semibold text-slate-300 mb-3 block flex items-center gap-2">
                <span className="text-base">📶</span>
                주파수 대역
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => updateObject(selectedObject.id, { frequency: 2.4 })}
                  className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                    (selectedObject as Router).frequency === 2.4
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 border border-slate-600/50'
                  }`}
                >
                  2.4 GHz
                </button>
                <button
                  onClick={() => updateObject(selectedObject.id, { frequency: 5 })}
                  className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                    (selectedObject as Router).frequency === 5
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 border border-slate-600/50'
                  }`}
                >
                  5 GHz
                </button>
              </div>
            </div>
          </>
        )}

        {('rotation' in selectedObject) && (
          <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30">
            <label className="text-xs font-semibold text-slate-300 mb-3 flex justify-between items-center">
              <span className="flex items-center gap-2">
                <span className="text-base">🔄</span>
                회전 각도
              </span>
              <span className="px-2 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs rounded-md font-bold">
                {(selectedObject as any).rotation || 0}°
              </span>
            </label>
            <input
              type="range"
              value={(selectedObject as any).rotation || 0}
              onChange={(e) =>
                updateObject(selectedObject.id, {
                  rotation: Number(e.target.value),
                })
              }
              className="w-full h-2 bg-slate-700 rounded-lg cursor-pointer accent-indigo-500"
              min="0"
              max="360"
              step="15"
            />
          </div>
        )}
      </div>
    </div>
  );
};