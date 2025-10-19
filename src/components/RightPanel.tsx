import React from 'react';
import { SimulationControls } from './SimulationControls';
import { SignalAnalysis } from './SignalAnalysis';
import { ShareControls } from './ShareControls';

export const RightPanel: React.FC = () => {
  return (
    <div className="w-80 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-600 flex flex-col h-full overflow-y-auto shadow-2xl">
      <SimulationControls />
      <SignalAnalysis />
      <ShareControls />

      <div className="mt-auto p-5 border-t border-white/20 bg-gradient-to-br from-orange-500 via-red-600 to-pink-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(255,255,255,0.2),transparent_50%)]"></div>
        <div className="relative z-10">
          <p className="font-black mb-2 text-lg drop-shadow-lg">📡 WiFi 신호 분석기</p>
          <p className="text-sm opacity-95 leading-relaxed font-semibold drop-shadow">
            물리 기반 계산으로 WiFi 신호 전파를 시뮬레이션합니다.
            다양한 재질과 장애물의 영향을 실시간으로 확인하세요.
          </p>
          <div className="mt-3 pt-3 border-t border-white/30">
            <p className="text-xs opacity-90 font-bold">
              ⚡ React + TypeScript + Tailwind CSS로 제작
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
