import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSupabase } from '../hooks/useSupabase';
import { useMapStore } from '../store/mapStore';
import { MapEditor } from '../components/MapEditor';
import { HeatmapOverlay } from '../components/HeatmapOverlay';
import { SignalAnalysis } from '../components/SignalAnalysis';

export const SharedMap: React.FC = () => {
  const { shareId } = useParams<{ shareId: string }>();
  const { getMapFromShareLink } = useSupabase();
  const { setMapData } = useMapStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSharedMap = async () => {
      if (!shareId) {
        setError('Invalid share link');
        setLoading(false);
        return;
      }

      const mapData = await getMapFromShareLink(shareId);

      if (!mapData) {
        setError('Failed to load map. The link may be expired or invalid.');
        setLoading(false);
        return;
      }

      setMapData(mapData);
      setLoading(false);
    };

    loadSharedMap();
  }, [shareId, getMapFromShareLink, setMapData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">맵을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-200 shadow-lg p-10">
          <p className="text-red-600 text-lg mb-6 font-medium">{error}</p>
          <a href="/" className="text-violet-600 hover:text-violet-700 underline font-semibold">
            에디터로 이동
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative">
      {/* Light background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-violet-200/40 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-fuchsia-200/40 to-transparent rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-80 bg-white/90 backdrop-blur-xl border-r border-gray-200 shadow-lg p-6 overflow-y-auto">
        <h2 className="text-lg font-bold mb-4 text-gray-800">공유된 맵 (읽기 전용)</h2>
        <SignalAnalysis />
        <div className="mt-6">
          <a
            href="/"
            className="block w-full px-4 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-center rounded-full hover:shadow-lg hover:shadow-purple-400/40 transition-all font-semibold"
          >
            내 맵 만들기
          </a>
        </div>
      </div>

      <div className="relative flex-1 overflow-auto p-8">
        <div className="h-full bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
          <MapEditor />
          <HeatmapOverlay />
        </div>
      </div>
    </div>
  );
};
