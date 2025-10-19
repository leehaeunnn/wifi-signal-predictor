import React, { useState, useEffect } from 'react';
import { useMapStore } from '../store/mapStore';
import { getAllMaps, likeMap } from '../lib/supabase';
import type { SavedMap } from '../lib/supabase';

interface MapGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onMapLoad?: () => void; // 맵 로드 후 콜백
}

export const MapGallery: React.FC<MapGalleryProps> = ({ isOpen, onClose, onMapLoad }) => {
  const [maps, setMaps] = useState<SavedMap[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMap, setSelectedMap] = useState<SavedMap | null>(null);

  const { setMapData, setObjects } = useMapStore();

  useEffect(() => {
    if (isOpen) {
      loadMaps();
    }
  }, [isOpen]);

  const loadMaps = async () => {
    setIsLoading(true);
    setError('');

    const result = await getAllMaps();

    if (result.success && result.data) {
      setMaps(result.data);
    } else {
      setError('맵을 불러오는데 실패했습니다.');
    }

    setIsLoading(false);
  };

  const handleLoadMap = (map: SavedMap) => {
    try {
      const mapData = JSON.parse(map.map_data);
      setMapData(mapData);
      setObjects(mapData.objects || []);
      onClose();
      // 맵 로드 후 콜백 호출 (분석 모드로 전환)
      if (onMapLoad) {
        onMapLoad();
      }
    } catch (err) {
      setError('맵 데이터를 불러오는데 실패했습니다.');
    }
  };

  const handleLike = async (mapId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const result = await likeMap(mapId);
    if (result.success) {
      // 좋아요 수 업데이트
      setMaps(maps.map(m =>
        m.id === mapId ? { ...m, likes: m.likes + 1 } : m
      ));
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)'}}>
      {/* Modal */}
      <div style={{position: 'relative', backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', maxWidth: '72rem', width: '100%', margin: '0 1rem', padding: '1.5rem', maxHeight: '90vh', display: 'flex', flexDirection: 'column'}}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">🗺️ 맵 갤러리</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            ⚠️ {error}
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600">맵을 불러오는 중...</p>
            </div>
          </div>
        )}

        {/* Gallery Grid */}
        {!isLoading && maps.length > 0 && (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {maps.map((map) => (
                <div
                  key={map.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer bg-white"
                  onClick={() => setSelectedMap(map)}
                >
                  {/* Map Info */}
                  <div className="mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-1">
                      {map.name}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {map.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>👤 {map.author}</span>
                      <span>{new Date(map.created_at).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLoadMap(map);
                      }}
                      className="flex-1 px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      불러오기
                    </button>
                    <button
                      onClick={(e) => handleLike(map.id, e)}
                      className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1"
                    >
                      ❤️ {map.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && maps.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-600 text-lg mb-2">아직 저장된 맵이 없습니다</p>
              <p className="text-gray-500 text-sm">첫 번째 맵을 만들어보세요!</p>
            </div>
          </div>
        )}

        {/* Map Detail Modal */}
        {selectedMap && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center" onClick={() => setSelectedMap(null)}>
            <div className="absolute inset-0 bg-black bg-opacity-50" />
            <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 p-6" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setSelectedMap(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <h3 className="text-2xl font-bold text-gray-900 mb-4">{selectedMap.name}</h3>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">설명</p>
                  <p className="text-gray-600">{selectedMap.description}</p>
                </div>

                <div className="flex gap-4 text-sm">
                  <div>
                    <p className="font-medium text-gray-700">제작자</p>
                    <p className="text-gray-600">{selectedMap.author}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">생성일</p>
                    <p className="text-gray-600">{new Date(selectedMap.created_at).toLocaleDateString('ko-KR')}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">좋아요</p>
                    <p className="text-gray-600">❤️ {selectedMap.likes}</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setSelectedMap(null)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    닫기
                  </button>
                  <button
                    onClick={() => handleLoadMap(selectedMap)}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    이 맵 불러오기
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
