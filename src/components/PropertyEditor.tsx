import React from 'react';
import { useMapStore } from '../store/mapStore';
import type { Wall, Router, WallMaterial, DoorMaterial } from '../types';

export const PropertyEditor: React.FC = () => {
  const { selectedObjectId, objects, updateObject, deleteObject } = useMapStore();

  const selectedObject = objects.find((obj) => obj.id === selectedObjectId);

  if (!selectedObject) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl animate-pulse">
            <span className="text-4xl">✨</span>
          </div>
          <h3 className="text-lg font-black text-gray-800">
            속성 편집기
          </h3>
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
    <div className="bg-white rounded-2xl p-5 shadow-lg border-2 border-gray-100">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-5">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-xl text-white">⚙️</span>
            </div>
            <h3 className="text-lg font-black text-gray-800">속성 편집</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{typeIcons[selectedObject.type] || '📦'}</span>
            <span className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold rounded-full">
              {typeNames[selectedObject.type] || selectedObject.type}
            </span>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="group px-4 py-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-red-400/40 transform hover:scale-105 transition-all"
        >
          <span className="flex items-center gap-2">
            <span>🗑️</span>
            <span>삭제</span>
          </span>
        </button>
      </div>

      {/* 입력 필드 */}
      <div className="space-y-4">
        {selectedObject.type === 'wall' && (
          <>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border-2 border-blue-200">
              <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                <span className="text-lg">🏗️</span>
                재질 선택
              </label>
              <select
                value={(selectedObject as Wall).material}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    material: e.target.value as WallMaterial,
                  })
                }
                className="w-full px-3 py-2.5 text-sm bg-white text-gray-700 border-2 border-blue-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-300 font-semibold"
              >
                <option value="concrete">🏢 콘크리트</option>
                <option value="brick">🧱 벽돌</option>
                <option value="wood">🪵 나무</option>
              </select>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border-2 border-purple-200">
              <label className="text-sm font-bold text-gray-700 mb-3 flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="text-lg">📏</span>
                  두께
                </span>
                <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs rounded-full font-black">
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
                className="w-full h-2 bg-gradient-to-r from-blue-300 to-indigo-300 rounded-lg cursor-pointer accent-purple-500"
                min="1"
                max="20"
              />
            </div>
          </>
        )}

        {selectedObject.type === 'door' && (
          <>
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl border-2 border-amber-200">
              <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                <span className="text-lg">🚪</span>
                재질 선택
              </label>
              <select
                value={(selectedObject as any).material}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    material: e.target.value as DoorMaterial,
                  })
                }
                className="w-full px-3 py-2.5 text-sm bg-white text-gray-700 border-2 border-amber-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-300 font-semibold"
              >
                <option value="wood">🪵 나무</option>
                <option value="glass">🪟 유리</option>
              </select>
            </div>
            <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-4 rounded-xl border-2 border-cyan-200">
              <label className="text-sm font-bold text-gray-700 mb-3 flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="text-lg">📐</span>
                  너비
                </span>
                <span className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs rounded-full font-black">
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
                className="w-full h-2 bg-gradient-to-r from-cyan-300 to-blue-300 rounded-lg cursor-pointer accent-blue-500"
                min="20"
                max="200"
              />
            </div>
          </>
        )}

        {selectedObject.type === 'router' && (
          <>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-200">
              <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                <span className="text-lg">📡</span>
                라우터 이름
              </label>
              <input
                type="text"
                value={(selectedObject as Router).name}
                onChange={(e) =>
                  updateObject(selectedObject.id, { name: e.target.value })
                }
                className="w-full px-3 py-2.5 text-sm bg-white text-gray-700 border-2 border-green-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-300 font-semibold placeholder-gray-400"
                placeholder="라우터 이름 입력"
              />
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-4 rounded-xl border-2 border-yellow-200">
              <label className="text-sm font-bold text-gray-700 mb-3 flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="text-lg">🔋</span>
                  출력 강도
                </span>
                <span className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs rounded-full font-black">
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
                className="w-full h-2 bg-gradient-to-r from-yellow-300 to-amber-300 rounded-lg cursor-pointer accent-green-500"
                min="20"
                max="30"
              />

            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border-2 border-purple-200">
              <label className="text-sm font-bold text-gray-700 mb-3 block flex items-center gap-2">
                <span className="text-lg">📶</span>
                주파수 대역
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => updateObject(selectedObject.id, { frequency: 2.4 })}
                  className={`px-4 py-2.5 rounded-lg font-bold text-sm transition-all transform hover:scale-105 ${
                    (selectedObject as Router).frequency === 2.4
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200'
                  }`}
                >
                  2.4 GHz
                </button>
                <button
                  onClick={() => updateObject(selectedObject.id, { frequency: 5 })}
                  className={`px-4 py-2.5 rounded-lg font-bold text-sm transition-all transform hover:scale-105 ${
                    (selectedObject as Router).frequency === 5
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200'
                  }`}
                >
                  5 GHz
                </button>
              </div>
            </div>
          </>
        )}

        {('rotation' in selectedObject) && (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-xl border-2 border-indigo-200">
            <label className="text-sm font-bold text-gray-700 mb-3 flex justify-between items-center">
              <span className="flex items-center gap-2">
                <span className="text-lg">🔄</span>
                회전 각도
              </span>
              <span className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs rounded-full font-black">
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
              className="w-full h-2 bg-gradient-to-r from-indigo-300 to-purple-300 rounded-lg cursor-pointer accent-indigo-500"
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