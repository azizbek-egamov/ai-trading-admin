import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { getMediaBaseUrl } from '../services/api';
import { useModalAnimation } from '../hooks/useModalAnimation';

interface ReceiptViewerProps {
  imageUrl: string | null;
  title?: string;
  onClose: () => void;
}

export const ReceiptViewer: React.FC<ReceiptViewerProps> = ({ imageUrl, title, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen: Boolean(imageUrl),
    onClose,
  });

  const activeImageRef = React.useRef(imageUrl);
  if (imageUrl) activeImageRef.current = imageUrl;
  const currentImage = imageUrl || activeImageRef.current;

  if (!isRendered || !currentImage) return null;

  const normalized = currentImage.startsWith('/') ? currentImage : `/${currentImage}`;
  const fullUrl = currentImage.startsWith('http') ? currentImage : `${getMediaBaseUrl()}${normalized}`;

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) triggerClose(); }}
      className={backdropClasses}
    >
      <div className={`${cardClasses} relative w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-4 sm:p-6 shadow-2xl flex flex-col max-h-[90vh] my-auto`}>
        
        {/* Header Controls */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <span className="text-sm font-bold text-white font-['Unbounded',sans-serif]">
            {title || "To‘lov Cheki Skrinshoti"}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.25, 2.5))}
              className="rounded-lg p-2 text-[#8fa2c6] hover:text-white hover:bg-white/10 cursor-pointer transition"
              title="Kattalashtirish"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.25, 0.75))}
              className="rounded-lg p-2 text-[#8fa2c6] hover:text-white hover:bg-white/10 cursor-pointer transition"
              title="Kichiklashtirish"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="rounded-lg p-2 text-[#8fa2c6] hover:text-white hover:bg-white/10 cursor-pointer transition"
              title="Aylantirish"
            >
              <RotateCw className="h-4 w-4" />
            </button>
            <button
              onClick={triggerClose}
              className="rounded-lg p-2 text-[#8fa2c6] hover:text-white hover:bg-white/10 cursor-pointer transition"
              title="Yopish"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Image Container with Zoom & Rotate */}
        <div className="flex-1 overflow-auto flex items-center justify-center rounded-2xl bg-[#080d1a] border border-white/10 p-4 min-h-[300px]">
          <img
            src={fullUrl}
            alt="Chek"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: 'transform 0.2s ease',
            }}
            className="max-h-[65vh] max-w-full object-contain rounded-xl shadow-lg select-none"
          />
        </div>

      </div>
    </div>
  );
};
