import React from 'react';
import { useMapStore } from '../store/mapStore';
import { exampleMaps } from '../data/exampleMaps';

export const ExampleMaps: React.FC = () => {
  const { setMapData } = useMapStore();

  const loadExample = (index: number) => {
    setMapData(exampleMaps[index]);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-5 border border-slate-700/50">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
          <span className="text-base">📚</span>
        </div>
        <h3 className="text-base font-bold text-white">예제 템플릿</h3>
      </div>

      <div className="space-y-2">
        {exampleMaps.map((map, index) => (
          <button
            key={index}
            onClick={() => loadExample(index)}
            className="w-full group relative overflow-hidden"
          >
            <div className="relative bg-gradient-to-r from-slate-700/50 to-slate-700/30 hover:from-indigo-600/30 hover:to-purple-600/30 p-4 rounded-xl text-left transition-all border border-slate-600/30 hover:border-purple-500/50">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{index === 0 ? '🏫' : '🏢'}</span>
                    <span className="text-white font-semibold text-sm">{map.name}</span>
                  </div>
                  <p className="text-slate-400 text-xs font-medium">{map.description}</p>
                </div>
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center group-hover:from-purple-500/30 group-hover:to-pink-500/30 transition-colors">
                  <svg className="w-4 h-4 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 p-3 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-lg border border-blue-500/20">
        <div className="flex items-start gap-2">
          <span className="text-sm">💡</span>
          <p className="text-[11px] text-blue-300 font-medium">
            예제 템플릿을 불러온 후 자유롭게 수정할 수 있습니다
          </p>
        </div>
      </div>
    </div>
  );
};
