import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { WifiIcon, MapIcon, FolderOpenIcon, PlusCircleIcon, TrashIcon } from '@heroicons/react/24/outline';
import { MapGallery } from '../components/MapGallery';
import { useMapStore } from '../store/mapStore';

interface SavedMap {
  id: string;
  name: string;
  createdAt: Date;
  data: any;
}

export function MainMenu() {
  const navigate = useNavigate();
  const [savedMaps, setSavedMaps] = useState<SavedMap[]>([]);
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const { setGameMode, setAnalyzeStep } = useMapStore();

  useEffect(() => {
    // 로컬 스토리지에서 저장된 맵 목록 불러오기
    loadSavedMaps();
  }, []);

  const loadSavedMaps = () => {
    const maps: SavedMap[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('wifi_map_')) {
        try {
          const mapData = JSON.parse(localStorage.getItem(key) || '{}');
          maps.push({
            id: key.replace('wifi_map_', ''),
            name: mapData.name || '이름 없는 맵',
            createdAt: new Date(mapData.createdAt || Date.now()),
            data: mapData
          });
        } catch (e) {
          console.error('맵 로드 실패:', key, e);
        }
      }
    }
    maps.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    setSavedMaps(maps);
  };

  const handleNewMap = () => {
    navigate('/editor');
  };

  const handleLoadMap = (mapId: string) => {
    navigate(`/editor?loadMap=${mapId}`);
  };

  const handleDeleteMap = (mapId: string) => {
    if (confirm('이 맵을 삭제하시겠습니까?')) {
      localStorage.removeItem(`wifi_map_${mapId}`);
      loadSavedMaps();
      if (selectedMapId === mapId) {
        setSelectedMapId(null);
      }
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-auto relative">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply opacity-10"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center py-12 px-4">
        {/* 헤더 - 더 크고 임팩트 있게 */}
        <div className="mb-16 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <WifiIcon className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-800 mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            WiFi 신호 예측 시스템
          </h1>
          <p className="text-gray-600 text-lg max-w-md mx-auto">
            실내 공간의 WiFi 신호 강도를 예측하고 최적의 라우터 배치를 찾아보세요
          </p>
        </div>

        {/* 메인 액션 버튼들 - 더 세련되고 모던하게 */}
        <div className="flex flex-col md:flex-row gap-5 mb-12">
          <button
            onClick={handleNewMap}
            className="group relative flex items-center gap-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-5 rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
          >
            {/* 배경 효과 */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            {/* 컨텐츠 */}
            <div className="relative z-10 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur rounded-xl group-hover:bg-white/30 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div className="text-left">
                <h2 className="text-xl font-bold mb-1">새 맵 만들기</h2>
                <p className="text-blue-100 text-sm">공간을 디자인하고 WiFi 신호를 분석하세요</p>
              </div>
            </div>

            {/* 화살표 아이콘 */}
            <svg className="w-6 h-6 ml-auto relative z-10 group-hover:translate-x-1 transition-transform"
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>

          <button
            onClick={() => setShowGallery(true)}
            className="group relative flex items-center gap-4 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-8 py-5 rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
          >
            {/* 배경 효과 */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-700 to-emerald-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            {/* 컨텐츠 */}
            <div className="relative z-10 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur rounded-xl group-hover:bg-white/30 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </div>
              <div className="text-left">
                <h2 className="text-xl font-bold mb-1">저장된 맵 열기</h2>
                <p className="text-emerald-100 text-sm">이전에 작업한 맵을 불러와서 편집하세요</p>
              </div>
            </div>

            {/* 화살표 아이콘 */}
            <svg className="w-6 h-6 ml-auto relative z-10 group-hover:translate-x-1 transition-transform"
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>

        {/* 스크롤 인디케이터 */}
        <div className="animate-bounce">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>

      {/* 저장된 맵 목록 - 별도 섹션으로 분리 */}
      <div className="relative z-10 py-16 px-4">
        <div id="mapList" className="max-w-5xl mx-auto">
          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-xl p-8">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b">
              <MapIcon className="w-6 h-6 text-gray-700" />
              <h2 className="text-lg font-semibold text-gray-800">저장된 맵 목록</h2>
              <span className="ml-auto bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-sm font-medium">
                {savedMaps.length}개
              </span>
            </div>

            {savedMaps.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                  <MapIcon className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-500 text-base mb-4">아직 저장된 맵이 없습니다</p>
                <button
                  onClick={handleNewMap}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition-all transform hover:scale-105"
                >
                  첫 번째 맵 만들기
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {savedMaps.map((map) => (
                  <div
                    key={map.id}
                    className={`group border-2 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer ${
                      selectedMapId === map.id ? 'border-blue-400 bg-gradient-to-r from-blue-50 to-indigo-50' : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                    onClick={() => setSelectedMapId(map.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-1">{map.name}</h3>
                        <p className="text-sm text-gray-500">생성일: {formatDate(map.createdAt)}</p>
                        {map.data.rooms && (
                          <div className="flex gap-4 mt-2">
                            <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              방 {map.data.rooms?.length || 0}개
                            </span>
                            <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              라우터 {map.data.routers?.length || 0}개
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLoadMap(map.id);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold transition-all transform hover:scale-105"
                        >
                          편집
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/editor?loadMap=${map.id}&mode=analyze`);
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-semibold transition-all transform hover:scale-105"
                        >
                          분석
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMap(map.id);
                          }}
                          className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-lg transition-all transform hover:scale-105"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 빠른 시작 가이드 - 하단에 배치 */}
      <div className="relative z-10 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
            {/* 배경 장식 */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-32 translate-x-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full translate-y-24 -translate-x-24"></div>

            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                빠른 시작 가이드
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex gap-3 items-start">
                    <div className="bg-white/20 rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-bold text-sm">1</span>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">맵 생성</p>
                      <p className="text-white/80 text-sm">새 맵 만들기로 에디터 시작</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="bg-white/20 rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-bold text-sm">2</span>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">공간 디자인</p>
                      <p className="text-white/80 text-sm">방과 벽을 그려 실내 구조 생성</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="bg-white/20 rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-bold text-sm">3</span>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">라우터 배치</p>
                      <p className="text-white/80 text-sm">WiFi 라우터 위치 설정</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-3 items-start">
                    <div className="bg-white/20 rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-bold text-sm">4</span>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">시뮬레이션</p>
                      <p className="text-white/80 text-sm">신호 강도 분석 실행</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="bg-white/20 rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-bold text-sm">5</span>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">최적화</p>
                      <p className="text-white/80 text-sm">라우터 위치 조정으로 개선</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="bg-white/20 rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="font-bold text-sm">6</span>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">저장 & 공유</p>
                      <p className="text-white/80 text-sm">작업 저장 및 결과 공유</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 맵 갤러리 모달 */}
      {showGallery && (
        <MapGallery 
          isOpen={showGallery} 
          onClose={() => setShowGallery(false)} 
          onMapLoad={() => {
            setGameMode('analyze');
            setAnalyzeStep('view-signal');
            setShowGallery(false);
            navigate('/editor');
          }} 
        />
      )}
    </div>
  );
}