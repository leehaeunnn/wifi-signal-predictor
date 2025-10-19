import React, { useState } from 'react';
import { useMapStore } from '../store/mapStore';
import { saveMap } from '../lib/supabase';

interface SaveMapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SaveMapModal: React.FC<SaveMapModalProps> = ({ isOpen, onClose }) => {
  const [mapName, setMapName] = useState('');
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { mapData, objects } = useMapStore();

  console.log('SaveMapModal rendered, isOpen:', isOpen);

  if (!isOpen) return null;

  const handleSave = async () => {
    // 유효성 검사
    if (!mapName.trim()) {
      setError('맵 이름을 입력해주세요');
      return;
    }

    if (!description.trim()) {
      setError('맵 설명을 입력해주세요');
      return;
    }

    setIsSaving(true);
    setError('');

    // 맵 데이터 준비
    const fullMapData = {
      ...mapData,
      objects,
    };

    // Supabase에 저장
    const result = await saveMap(
      mapName.trim(),
      description.trim(),
      fullMapData,
      author.trim() || 'Anonymous'
    );

    setIsSaving(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        // 폼 초기화
        setMapName('');
        setDescription('');
        setAuthor('');
      }, 2000);
    } else {
      setError('맵 저장에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleClose = () => {
    if (!isSaving) {
      setMapName('');
      setDescription('');
      setAuthor('');
      setError('');
      setSuccess(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">📥 맵 저장하기</h2>
          <button
            onClick={handleClose}
            disabled={isSaving}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            ✅ 맵이 성공적으로 저장되었습니다!
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {/* Map Name */}
          <div>
            <label htmlFor="mapName" className="block text-sm font-medium text-gray-700 mb-2">
              맵 이름 *
            </label>
            <input
              id="mapName"
              type="text"
              value={mapName}
              onChange={(e) => setMapName(e.target.value)}
              placeholder="예: 우리 학교 1층"
              disabled={isSaving}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
              maxLength={50}
            />
            <p className="mt-1 text-xs text-gray-500">{mapName.length}/50</p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              맵 설명 *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="맵에 대한 간단한 설명을 입력해주세요"
              disabled={isSaving}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100 resize-none"
              maxLength={200}
            />
            <p className="mt-1 text-xs text-gray-500">{description.length}/200</p>
          </div>

          {/* Author */}
          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-2">
              제작자 (선택)
            </label>
            <input
              id="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="익명"
              disabled={isSaving}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
              maxLength={30}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleClose}
            disabled={isSaving}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isSaving ? '저장 중...' : '저장하기'}
          </button>
        </div>
      </div>
    </div>
  );
};
