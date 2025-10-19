import React from 'react';
import { useMapStore } from '../store/mapStore';
import type { Wall, Router, WallMaterial, DoorMaterial } from '../types';

export const PropertyEditor: React.FC = () => {
  const { selectedObjectId, objects, updateObject, deleteObject } = useMapStore();

  const selectedObject = objects.find((obj) => obj.id === selectedObjectId);

  if (!selectedObject) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border-2 border-purple-200">
        <div className="text-center">
          <div className="text-5xl mb-3">✨</div>
          <h3 className="text-lg font-black text-gray-800 mb-2">속성 편집기</h3>
          <p className="text-sm text-gray-600">객체를 선택하면 속성을 편집할 수 있습니다</p>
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

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border-2 border-purple-200">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-black text-gray-800 mb-1">⚙️ 속성 편집</h3>
          <span className="inline-block px-3 py-1 bg-purple-200 text-purple-800 text-sm font-bold rounded-lg">
            {typeNames[selectedObject.type] || selectedObject.type}
          </span>
        </div>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white text-sm font-bold rounded-lg hover:from-red-600 hover:to-pink-700 transition-all shadow-md"
        >
          🗑️ 삭제
        </button>
      </div>

      {/* 입력 필드 */}
      <div className="space-y-3">
        {selectedObject.type === 'wall' && (
          <>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 block">재질</label>
              <select
                value={(selectedObject as Wall).material}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    material: e.target.value as WallMaterial,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white text-gray-800 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 font-semibold"
              >
                <option value="concrete">🏢 콘크리트 (15 dB)</option>
                <option value="brick">🧱 벽돌 (10 dB)</option>
                <option value="wood">🪵 나무 (3 dB)</option>
              </select>
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 flex justify-between">
                <span>두께</span>
                <span className="text-purple-600">{(selectedObject as Wall).thickness}px</span>
              </label>
              <input
                type="range"
                value={(selectedObject as Wall).thickness}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    thickness: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg cursor-pointer accent-purple-600"
                min="1"
                max="20"
              />
            </div>
          </>
        )}

        {selectedObject.type === 'door' && (
          <>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 block">재질</label>
              <select
                value={(selectedObject as any).material}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    material: e.target.value as DoorMaterial,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white text-gray-800 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 font-semibold"
              >
                <option value="wood">🪵 나무 (3 dB)</option>
                <option value="glass">🪟 유리 (2 dB)</option>
              </select>
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 flex justify-between">
                <span>너비</span>
                <span className="text-purple-600">{(selectedObject as any).width}px</span>
              </label>
              <input
                type="range"
                value={(selectedObject as any).width}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    width: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg cursor-pointer accent-purple-600"
                min="20"
                max="200"
              />
            </div>
          </>
        )}

        {selectedObject.type === 'router' && (
          <>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 block">라우터 이름</label>
              <input
                type="text"
                value={(selectedObject as Router).name}
                onChange={(e) =>
                  updateObject(selectedObject.id, { name: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-white text-gray-800 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 font-semibold placeholder-gray-400"
                placeholder="라우터 이름"
              />
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 flex justify-between">
                <span>출력</span>
                <span className="text-purple-600">{(selectedObject as Router).power} dBm</span>
              </label>
              <input
                type="range"
                value={(selectedObject as Router).power}
                onChange={(e) =>
                  updateObject(selectedObject.id, {
                    power: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg cursor-pointer accent-green-600"
                min="20"
                max="30"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1 font-semibold">
                <span>약함</span>
                <span>강함</span>
              </div>
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-300">
              <label className="text-sm font-bold text-gray-800 mb-2 block">주파수</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => updateObject(selectedObject.id, { frequency: 2.4 })}
                  className={`px-3 py-2 rounded-lg font-bold text-sm transition-all ${
                    (selectedObject as Router).frequency === 2.4
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300'
                  }`}
                >
                  2.4 GHz
                </button>
                <button
                  onClick={() => updateObject(selectedObject.id, { frequency: 5 })}
                  className={`px-3 py-2 rounded-lg font-bold text-sm transition-all ${
                    (selectedObject as Router).frequency === 5
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300'
                  }`}
                >
                  5 GHz
                </button>
              </div>
            </div>
          </>
        )}

        {('rotation' in selectedObject) && (
          <div className="bg-white p-3 rounded-lg border border-gray-300">
            <label className="text-sm font-bold text-gray-800 mb-2 flex justify-between">
              <span>회전</span>
              <span className="text-purple-600">{(selectedObject as any).rotation || 0}°</span>
            </label>
            <input
              type="range"
              value={(selectedObject as any).rotation || 0}
              onChange={(e) =>
                updateObject(selectedObject.id, {
                  rotation: Number(e.target.value),
                })
              }
              className="w-full h-2 bg-gray-200 rounded-lg cursor-pointer accent-blue-600"
              min="0"
              max="360"
            />
          </div>
        )}
      </div>
    </div>
  );
};
