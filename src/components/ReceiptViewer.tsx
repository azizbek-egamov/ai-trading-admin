import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { getMediaBaseUrl } from '../services/api';

interface ReceiptViewerProps {
  imageUrl: string | null;
  title?: string;
  onClose: () => void;
}

export const ReceiptViewer: React.FC<ReceiptViewerProps> = ({ imageUrl, title, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  if (!imageUrl) return null;

  const normalized = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${getMediaBaseUrl()}${normalized}`;

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header Controls */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
          <span className="text-sm font-bold text-slate-900">
            {title || "To‘lov Cheki Skrinshoti"}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.25, 2.5))}
              className="rounded-lg p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              title="Kattalashtirish"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.25, 0.75))}
              className="rounded-lg p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              title="Kichiklashtirish"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="rounded-lg p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              title="Aylantirish"
            >
              <RotateCw className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              title="Yopish"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Image Container with Zoom & Rotate */}
        <div className="flex-1 overflow-auto flex items-center justify-center rounded-2xl bg-slate-50 border border-slate-200 p-4 min-h-[300px]">
          <img
            src={fullUrl}
            alt="Chek"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: 'transform 0.2s ease',
            }}
            className="max-h-[65vh] max-w-full object-contain rounded-xl shadow-sm select-none"
          />
        </div>

      </div>
    </div>
  );
};
