import React, { useState } from 'react';
import { useMapStore } from '../store/mapStore';
import { useSupabase } from '../hooks/useSupabase';
import { QRCodeSVG } from 'qrcode.react';

export const ShareControls: React.FC = () => {
  const { mapData } = useMapStore();
  const { saveMap, createShareLink } = useSupabase();
  const [shareUrl, setShareUrl] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const handleShare = async () => {
    setIsSaving(true);

    try {
      const mapId = await saveMap(mapData);

      if (!mapId) {
        alert('맵 저장 실패. Supabase 설정을 확인해주세요.');
        setIsSaving(false);
        return;
      }

      const shareId = await createShareLink(mapId);

      if (!shareId) {
        alert('공유 링크 생성 실패.');
        setIsSaving(false);
        return;
      }

      const url = `${window.location.origin}/map/${shareId}`;
      setShareUrl(url);
    } catch (error) {
      console.error('Error sharing map:', error);
      alert('맵 공유 실패');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    alert('링크가 클립보드에 복사되었습니다! ✅');
  };

  return (
    <div className="space-y-4">
      {!shareUrl ? (
        <button
          onClick={handleShare}
          disabled={isSaving}
          className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⏳</span>
              <span>저장 중...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>📤</span>
              <span>맵 공유하기</span>
            </span>
          )}
        </button>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 border border-emerald-500/50">
            <p className="text-xs text-emerald-400 font-semibold mb-3">✅ 공유 링크가 생성되었습니다!</p>
            <div className="bg-slate-800 rounded-lg p-3 break-all">
              <code className="text-xs text-slate-300">{shareUrl}</code>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopyLink}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-emerald-500/25 transition-all text-sm"
            >
              <span className="flex items-center justify-center gap-2">
                <span>📋</span>
                <span>복사</span>
              </span>
            </button>
            <button
              onClick={() => setShowQR(!showQR)}
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-purple-500/25 transition-all text-sm"
            >
              <span className="flex items-center justify-center gap-2">
                <span>📱</span>
                <span>QR 코드</span>
              </span>
            </button>
          </div>

          {showQR && (
            <div className="bg-white p-4 rounded-xl text-center">
              <QRCodeSVG value={shareUrl} size={200} className="mx-auto" />
              <p className="text-xs text-gray-600 mt-3">스마트폰으로 스캔하세요</p>
            </div>
          )}

          <button
            onClick={() => {
              setShareUrl('');
              setShowQR(false);
            }}
            className="w-full px-4 py-2.5 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-600 transition-all border border-slate-600 text-sm"
          >
            새 공유 링크 만들기
          </button>
        </div>
      )}
    </div>
  );
};