import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapEditor } from '../components/MapEditor';
import { HeatmapOverlay } from '../components/HeatmapOverlay';
import { ObjectPalette } from '../components/ObjectPalette';
import { PropertyEditor } from '../components/PropertyEditor';
import { SimulationControls } from '../components/SimulationControls';
import { SignalAnalysis } from '../components/SignalAnalysis';
import { ShareControls } from '../components/ShareControls';
import { SaveMapModal } from '../components/SaveMapModal';
import { MapGallery } from '../components/MapGallery';
import { useMapStore } from '../store/mapStore';
import type { CreateStep, AnalyzeStep } from '../store/mapStore';

export const Editor: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mapName, setMapName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const {
    gameMode, setGameMode, createStep, analyzeStep, nextStep, prevStep,
    setCreateStep, setAnalyzeStep, setDrawingMode, drawingMode, objects, setObjects,
    undo, redo, canUndo, canRedo, mapData
  } = useMapStore();

  const createSteps: { step: CreateStep; title: string; emoji: string; description: string }[] = [
    { step: 'welcome', title: '시작', emoji: '🎯', description: '직관적인 도구로 교실 WiFi 환경을 설계하세요' },
    { step: 'draw-walls', title: '벽', emoji: '🏗️', description: '마우스로 드래그하여 벽을 그려보세요' },
    { step: 'add-doors', title: '문', emoji: '🚪', description: '클릭하여 문과 창문을 배치하세요' },
    { step: 'add-furniture', title: '가구', emoji: '🪑', description: '교실 가구를 자유롭게 배치하세요' },
    { step: 'place-router', title: '라우터', emoji: '📡', description: 'WiFi 라우터를 최적의 위치에 배치하세요' },
    { step: 'complete', title: '완료', emoji: '✅', description: '축하합니다! 맵 제작이 완료되었습니다' },
  ];

  const analyzeSteps: { step: AnalyzeStep; title: string; emoji: string; description: string }[] = [
    { step: 'view-signal', title: '분석', emoji: '📊', description: '실시간 신호 강도를 확인하세요' },
    { step: 'adjust-settings', title: '최적화', emoji: '⚙️', description: '라우터 설정을 조정하세요' },
    { step: 'optimize', title: '개선', emoji: '✨', description: '최적의 배치를 찾아보세요' },
    { step: 'share', title: '공유', emoji: '🔗', description: '결과를 공유하세요' },
  ];

  const currentCreateStepInfo = createSteps.find(s => s.step === createStep);
  const currentCreateStepIndex = createSteps.findIndex(s => s.step === createStep);
  const currentAnalyzeStepInfo = analyzeSteps.find(s => s.step === analyzeStep);
  const currentAnalyzeStepIndex = analyzeSteps.findIndex(s => s.step === analyzeStep);

  // URL 파라미터에서 맵 로드 및 모드 설정
  useEffect(() => {
    const mapId = searchParams.get('loadMap');
    const mode = searchParams.get('mode');

    if (mapId) {
      const savedMap = localStorage.getItem(`wifi_map_${mapId}`);
      if (savedMap) {
        try {
          const mapData = JSON.parse(savedMap);
          setObjects(mapData.objects || []);
          setMapName(mapData.name || '');

          // mode 파라미터에 따라 적절한 모드 설정
          if (mode === 'analyze') {
            setGameMode('analyze');
            setAnalyzeStep('view-signal');
          } else if (mapData.objects && mapData.objects.length > 0) {
            setGameMode('create');
            setCreateStep('place-router'); // 적절한 단계로 이동
          }
        } catch (e) {
          console.error('맵 로드 실패:', e);
        }
      }
    }
  }, [searchParams, setObjects, setGameMode, setCreateStep, setAnalyzeStep]);

  // 단계별 도구 자동 선택
  useEffect(() => {
    if (gameMode === 'create' && createStep !== 'welcome' && createStep !== 'complete') {
      switch (createStep) {
        case 'draw-walls':
          setDrawingMode('wall');
          break;
        case 'add-doors':
          setDrawingMode('door');
          break;
        case 'add-furniture':
          setDrawingMode('desk');
          break;
        case 'place-router':
          setDrawingMode('router');
          break;
      }
    }
  }, [createStep, gameMode, setDrawingMode]);

  // 맵 저장 함수
  const saveMap = () => {
    if (!mapName.trim()) {
      alert('맵 이름을 입력해주세요!');
      return;
    }

    const mapId = Date.now().toString();
    const mapData = {
      id: mapId,
      name: mapName,
      objects: objects,
      rooms: objects.filter((o: any) => o.type === 'wall'),
      routers: objects.filter((o: any) => o.type === 'router'),
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(`wifi_map_${mapId}`, JSON.stringify(mapData));
    alert('맵이 저장되었습니다!');
    setShowSaveDialog(false);
  };

  // 빠른 도구 선택
  const quickTools = [
    { id: 'select', icon: '👆', name: '선택', key: '1' },
    { id: 'wall', icon: '🧱', name: '벽', key: '2' },
    { id: 'door', icon: '🚪', name: '문', key: '3' },
    { id: 'window', icon: '🪟', name: '창문', key: '4' },
    { id: 'desk', icon: '🪑', name: '책상', key: '5' },
    { id: 'router', icon: '📡', name: '라우터', key: '6' },
  ];

  // 키보드 단축키
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Z: Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo()) undo();
        return;
      }

      // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z: Redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (canRedo()) redo();
        return;
      }

      if (gameMode === 'create' && createStep !== 'welcome' && createStep !== 'complete') {
        const tool = quickTools.find(t => t.key === e.key);
        if (tool) {
          setDrawingMode(tool.id as any);
        }
        // Delete 키로 선택된 객체 삭제
        if (e.key === 'Delete' || e.key === 'Backspace') {
          // 삭제 기능은 mapStore에서 처리
        }
        // Esc로 선택 모드
        if (e.key === 'Escape') {
          setDrawingMode('select');
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameMode, createStep, setDrawingMode, undo, redo, canUndo, canRedo]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 overflow-hidden">
       {/* 애니메이션 배경 - 완전히 제거 */}
       <div className="fixed inset-0">
         <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50"></div>
       </div>

      {/* 메인 컨테이너 */}
      <div className="relative z-10">
        {/* 헤더 - 컴팩트 */}
        <header className="bg-white/90 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50">
          <div className="w-full px-4 py-2">
            <div className="flex items-center justify-between">
              {/* 좌측: 로고 */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate('/')}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                  title="메인 메뉴로"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </button>
                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center shadow">
                  <span className="text-white text-base">📶</span>
                </div>
                <div>
                  <h1 className="text-base font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                    WiFi Predictor
                  </h1>
                </div>
              </div>

              {/* 우측: 컨트롤 */}
              <div className="flex items-center gap-3">
                {/* 모드 스위치 버튼 */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setGameMode('create')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      gameMode === 'create'
                        ? 'bg-violet-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    맵 제작
                  </button>
                  <button
                    onClick={() => setGameMode('analyze')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      gameMode === 'analyze'
                        ? 'bg-violet-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    신호 분석
                  </button>
                </div>

                {/* 불러오기 버튼 */}
                <button
                  onClick={() => {
                    console.log('불러오기 버튼 클릭됨, 현재 상태:', showGallery);
                    setShowGallery(true);
                    console.log('setShowGallery(true) 호출됨');
                  }}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  📂 불러오기 {showGallery ? '(열림)' : '(닫힘)'}
                </button>

                {/* 저장 버튼 */}
                <button
                  onClick={() => {
                    console.log('저장 버튼 클릭됨, 현재 상태:', showSaveModal);
                    setShowSaveModal(true);
                    console.log('setShowSaveModal(true) 호출됨');
                  }}
                  className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  💾 저장하기 {showSaveModal ? '(열림)' : '(닫힘)'}
                </button>

                {/* 진행 표시 */}
                <div className="hidden lg:flex items-center space-x-2">
                  {(gameMode === 'create' ? createSteps : analyzeSteps).map((step, index) => {
                    const isActive = gameMode === 'create'
                      ? index === currentCreateStepIndex
                      : index === currentAnalyzeStepIndex;
                    const isPassed = gameMode === 'create'
                      ? index < currentCreateStepIndex
                      : index < currentAnalyzeStepIndex;

                    return (
                      <div
                        key={index}
                        className={`h-2 rounded-full transition-all ${
                          isActive ? 'w-8 bg-violet-500' :
                          isPassed ? 'w-2 bg-green-400' : 'w-2 bg-gray-300'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* 콘텐츠 영역 - 전체 화면 활용 */}
        <main className="w-full px-4 lg:px-6 py-4">
          {gameMode === 'create' ? (
            <>
               {createStep === 'welcome' ? (
                 /* 시작 화면 - 적절한 크기로 조정 */
                 <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
                   <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
                     {/* 아이콘 - 크기 줄임 */}
                     <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-3">
                       <span className="text-white text-lg">📶</span>
                     </div>

                     {/* 메인 타이틀 - 크기 줄임 */}
                     <h1 className="text-lg font-bold text-center mb-2 text-gray-800">
                       WiFi 신호 예측 도구
                     </h1>

                     <p className="text-xs text-gray-600 text-center mb-4 leading-relaxed">
                       교실이나 사무실의 WiFi 신호 강도를 시뮬레이션하고 최적의 라우터 배치를 찾아보세요
                     </p>

                     {/* 기능 목록 - 간소화 */}
                     <div className="space-y-1.5 mb-4">
                       <div className="flex items-center gap-2 text-xs text-gray-700">
                         <span className="text-green-500 text-sm">✓</span>
                         <span>실시간 신호 강도 히트맵</span>
                       </div>
                       <div className="flex items-center gap-2 text-xs text-gray-700">
                         <span className="text-green-500 text-sm">✓</span>
                         <span>벽과 장애물 영향 분석</span>
                       </div>
                       <div className="flex items-center gap-2 text-xs text-gray-700">
                         <span className="text-green-500 text-sm">✓</span>
                         <span>최적 라우터 위치 제안</span>
                       </div>
                     </div>

                     {/* 시작 버튼 - 크기 줄임 */}
                     <button
                       onClick={nextStep}
                       className="w-full px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold text-sm rounded-lg shadow hover:shadow-md transition-all"
                     >
                       맵 만들기 시작
                     </button>
                   </div>
                 </div>
              ) : createStep === 'complete' ? (
                /* 완료 화면 - 크기 조정 */
                <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
                  <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
                    {/* 축하 아이콘 - 크기 줄임 */}
                    <div className="text-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center mx-auto shadow">
                        <span className="text-xl">🎉</span>
                      </div>
                    </div>

                    {/* 메인 텍스트 - 크기 줄임 */}
                    <h1 className="text-lg font-bold text-center mb-2 text-gray-800">
                      맵 제작 완료!
                    </h1>

                    <p className="text-xs text-gray-600 text-center mb-4">
                      성공적으로 맵을 만들었습니다
                    </p>

                    {/* 완료 통계 카드들 - 간소화 */}
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {[
                        { icon: '🧱', label: '벽', count: objects.filter(o => o.type === 'wall').length },
                        { icon: '🚪', label: '문', count: objects.filter(o => o.type === 'door').length },
                        { icon: '🪟', label: '창문', count: objects.filter(o => o.type === 'window').length },
                        { icon: '📡', label: '라우터', count: objects.filter(o => o.type === 'router').length }
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="bg-gray-50 rounded-lg p-2 text-center"
                        >
                          <div className="text-sm mb-1">{item.icon}</div>
                          <div className="text-sm font-bold text-gray-800">{item.count}</div>
                          <div className="text-xs text-gray-600">{item.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* 액션 버튼들 - 간소화 */}
                    <div className="flex gap-2">
                      <button
                        onClick={prevStep}
                        className="flex-1 px-3 py-2 bg-white text-gray-700 font-semibold text-xs rounded-lg shadow hover:shadow-md transition-all border border-gray-200"
                      >
                        <span className="flex items-center justify-center gap-1">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                          맵 수정
                        </span>
                      </button>
                      <button
                        onClick={() => setShowSaveModal(true)}
                        className="flex-1 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-xs rounded-lg shadow hover:shadow-md transition-all"
                      >
                        <span className="flex items-center justify-center gap-1">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V2" />
                          </svg>
                          저장하기
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* 메인 에디터 - 가로 레이아웃 */
                <div className="h-[calc(100vh-150px)] flex flex-col">
                  {/* 상단 도구 바 */}
                  <div className="hidden lg:block bg-white rounded-xl shadow p-3 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-700">도구:</span>
                          <ObjectPalette />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{currentCreateStepInfo?.emoji}</span>
                        <div>
                          <h3 className="text-sm font-bold text-gray-900">{currentCreateStepInfo?.title}</h3>
                          <p className="text-xs text-gray-600">{currentCreateStepInfo?.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={prevStep} className="px-3 py-1.5 bg-gray-100 text-gray-700 font-medium text-xs rounded-lg hover:bg-gray-200 transition-colors">← 이전</button>
                        <button onClick={nextStep} className="px-3 py-1.5 bg-violet-600 text-white font-medium text-xs rounded-lg hover:bg-violet-700 transition-colors">다음 →</button>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 flex gap-4">
                    <div className="hidden lg:block w-64 space-y-3">
                      <div className="bg-white rounded-xl p-3 shadow-lg h-fit">
                        <h3 className="text-sm font-bold text-gray-900 mb-2">⚙️ 속성</h3>
                        <PropertyEditor />
                      </div>
                    </div>
                    <div className="lg:hidden mb-3">
                      <div className="bg-white rounded-xl p-3 shadow-lg">
                        <ObjectPalette />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="bg-white rounded-xl shadow-xl h-full relative border-2 border-violet-100" style={{ overflow: 'visible' }}>
                        <HeatmapOverlay />
                        <MapEditor />
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur rounded-xl px-4 py-2 shadow-lg" style={{ zIndex: 200 }}>
                          <span className="text-sm font-semibold text-gray-700">
                            현재 도구: <span className="text-violet-600">{quickTools.find(t => t.id === drawingMode)?.name || '선택'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* 분석 모드 - 세로 레이아웃 */
            <div className="space-y-4">
              {/* 분석 패널 - 상단, 넓게 */}
              <div className="bg-white rounded-xl p-4 shadow-lg">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* 신호 분석 */}
                  <div className="lg:col-span-2">
                    <h3 className="text-base font-bold text-gray-900 mb-3">📊 신호 분석</h3>
                    <SignalAnalysis />
                  </div>

                  {/* 시뮬레이션 컨트롤 */}
                  <div>
                    <h3 className="text-base font-bold text-gray-900 mb-3">⚙️ 시뮬레이션</h3>
                    <SimulationControls />
                  </div>
                </div>
              </div>

              {/* 맵 뷰어 */}
              <div className="bg-white rounded-xl p-4 shadow-lg">
                <h3 className="text-base font-bold text-gray-900 mb-3">🗺️ 맵 (클릭하여 신호 확인)</h3>
                <div style={{
                  position: 'relative',
                  height: '500px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '0.5rem',
                  border: '2px solid #ddd6fe',
                  overflow: 'visible'
                }}>
                  <HeatmapOverlay />
                  <MapEditor />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* 저장 다이얼로그 모달 - 로컬 저장용 (유지) */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">맵 저장하기</h2>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">맵 이름</label>
              <input
                type="text"
                value={mapName}
                onChange={(e) => setMapName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-violet-500 focus:outline-none transition-colors"
                placeholder="예: 우리 교실 WiFi 맵"
                autoFocus
              />
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-700 mb-2">현재 맵 정보</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p>• 벽: {objects.filter(o => o.type === 'wall').length}개</p>
                <p>• 문: {objects.filter(o => o.type === 'door').length}개</p>
                <p>• 창문: {objects.filter(o => o.type === 'window').length}개</p>
                <p>• 라우터: {objects.filter(o => o.type === 'router').length}개</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors"
              >
                취소
              </button>
              <button
                onClick={saveMap}
                className="flex-1 px-4 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg transition-colors"
              >
                저장
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supabase 맵 저장 모달 - 인라인 */}
      {showSaveModal && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '28rem', width: '100%', margin: '0 1rem'}}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">💾 맵 저장하기</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">맵 이름 *</label>
                <input
                  type="text"
                  placeholder="예: 우리 학교 1층"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  id="inline-map-name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">맵 설명 *</label>
                <textarea
                  placeholder="맵에 대한 간단한 설명"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  id="inline-description"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">제작자 (선택)</label>
                <input
                  type="text"
                  placeholder="익명"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  id="inline-author"
                />
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={async () => {
                  const name = (document.getElementById('inline-map-name') as HTMLInputElement).value;
                  const desc = (document.getElementById('inline-description') as HTMLTextAreaElement).value;
                  const author = (document.getElementById('inline-author') as HTMLInputElement).value || 'Anonymous';
                  
                  if (!name.trim() || !desc.trim()) {
                    alert('맵 이름과 설명을 모두 입력해주세요');
                    return;
                  }
                  
                  const { saveMap } = await import('../lib/supabase');
                  const result = await saveMap(name, desc, { ...mapData, objects }, author);
                  
                  if (result.success) {
                    alert('맵이 저장되었습니다!');
                    setShowSaveModal(false);
                  } else {
                    alert('저장 실패. 콘솔을 확인하세요.');
                  }
                }}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                저장하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 맵 갤러리 모달 - 인라인 */}
      {showGallery && <MapGallery isOpen={showGallery} onClose={() => setShowGallery(false)} onMapLoad={() => { setGameMode('analyze'); setAnalyzeStep('view-signal'); setShowGallery(false); }} />}

      {/* 애니메이션 스타일 */}
      <style>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};