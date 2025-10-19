import React from 'react';
import { useMapStore } from '../store/mapStore';

export const ObjectPalette: React.FC = () => {
  const { drawingMode, setDrawingMode } = useMapStore();

  const tools = [
    { id: 'select', name: '선택', icon: '👆', desc: '객체 선택/편집', color: 'from-gray-400 to-gray-600' },
    { id: 'delete', name: '삭제', icon: '🗑️', desc: '객체 삭제', color: 'from-red-500 to-red-600' },
    { id: 'router', name: '라우터', icon: '📡', desc: 'WiFi 라우터 배치', color: 'from-green-500 to-emerald-600' },
    { id: 'wall', name: '벽', icon: '🧱', desc: '벽 블록 배치', color: 'from-blue-500 to-indigo-600' },
    { id: 'door', name: '문', icon: '🚪', desc: '문 배치', color: 'from-amber-500 to-orange-600' },
    { id: 'window', name: '창문', icon: '🪟', desc: '창문 배치', color: 'from-cyan-500 to-blue-500' },
    { id: 'desk', name: '책상', icon: '🪑', desc: '책상 배치', color: 'from-purple-500 to-pink-600' },
    { id: 'chair', name: '의자', icon: '💺', desc: '의자 배치', color: 'from-pink-500 to-rose-600' },
    { id: 'locker', name: '사물함', icon: '🗄️', desc: '사물함 배치', color: 'from-slate-500 to-gray-600' },
    { id: 'misc', name: '기타', icon: '📦', desc: '기타 오브젝트 배치', color: 'from-teal-500 to-cyan-600' },
  ];

  return (
    <div className="space-y-2">
      {/* 도구 선택 - 컴팩트 버전 */}
      <div className="flex flex-wrap gap-1">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => setDrawingMode(tool.id as any)}
            className={`group flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
              drawingMode === tool.id
                ? 'bg-violet-600 text-white shadow-md'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            title={tool.desc}
          >
            <span className="text-base">{tool.icon}</span>
            <span className="text-xs font-medium">{tool.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};