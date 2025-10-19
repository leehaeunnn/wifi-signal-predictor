import React from 'react';
import { ObjectPalette } from './ObjectPalette';
import { PropertyEditor } from './PropertyEditor';
import { ExampleMaps } from './ExampleMaps';
import { useMapStore } from '../store/mapStore';

export const Sidebar: React.FC = () => {
  const { resetMap } = useMapStore();

  const handleReset = () => {
    if (window.confirm('맵을 초기화하시겠습니까? 되돌릴 수 없습니다.')) {
      resetMap();
    }
  };

  return (
    <div className="w-96 bg-slate-900/95 backdrop-blur-xl flex flex-col h-full overflow-hidden shadow-2xl border-r border-slate-700/50">
      {/* 헤더 */}
      <div className="relative p-6 border-b border-slate-700/50 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20"></div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <span className="text-2xl">📡</span>
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">
                WiFi 분석기
              </h2>
            </div>
          </div>
          <p className="text-sm text-slate-300 font-medium">실시간 신호 강도 예측 시스템</p>
        </div>
      </div>

      {/* 스크롤 영역 */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <div className="p-5 space-y-5">
          <ObjectPalette />
          <PropertyEditor />
          <ExampleMaps />
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="p-5 border-t border-slate-700/50 bg-slate-900/50">
        <button
          onClick={handleReset}
          className="w-full group relative px-6 py-3.5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-base font-bold rounded-xl hover:from-red-600 hover:to-pink-600 transition-all duration-300 shadow-lg hover:shadow-red-500/25 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
          <span className="relative flex items-center justify-center gap-2">
            <span>🔄</span>
            <span>맵 초기화</span>
          </span>
        </button>
      </div>
    </div>
  );
};
