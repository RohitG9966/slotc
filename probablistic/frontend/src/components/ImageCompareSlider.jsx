import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Columns, SplitSquareVertical, Download } from 'lucide-react';

export default function ImageCompareSlider({
  leftImage,
  rightImage,
  leftLabel = 'Noisy Input',
  rightLabel = 'SVD Denoised',
  onDownload,
  title = 'Image Comparison'
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState('split');
  const containerRef = useRef(null);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  }, [isDragging, handleMove]);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  }, [isDragging, handleMove]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-800">{title}</span>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setViewMode('split')}
              className={`px-2.5 py-1 rounded-md flex items-center space-x-1 cursor-pointer transition-colors ${
                viewMode === 'split' ? 'bg-teal-50 text-teal-800 font-medium' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <SplitSquareVertical className="w-3.5 h-3.5" />
              <span>Interactive Split</span>
            </button>
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`px-2.5 py-1 rounded-md flex items-center space-x-1 cursor-pointer transition-colors ${
                viewMode === 'side-by-side' ? 'bg-teal-50 text-teal-800 font-medium' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
          </div>

          {onDownload && (
            <button
              onClick={onDownload}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Download image"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {viewMode === 'split' ? (
        <div
          ref={containerRef}
          onMouseDown={() => setIsDragging(true)}
          onTouchStart={() => setIsDragging(true)}
          className="relative w-full aspect-square max-h-[460px] bg-slate-950 select-none overflow-hidden cursor-ew-resize flex items-center justify-center"
        >
          <img
            src={rightImage}
            alt={rightLabel}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
          <div className="absolute top-3 right-3 bg-teal-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded shadow-xs">
            {rightLabel}
          </div>

          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ width: `${sliderPos}%` }}
          >
            <img
              src={leftImage}
              alt={leftLabel}
              className="absolute inset-0 w-full h-full object-contain"
              style={{ width: containerRef.current?.offsetWidth || '100%', maxWidth: 'none' }}
            />
            <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded shadow-xs">
              {leftLabel}
            </div>
          </div>

          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white shadow-md border border-slate-300 flex items-center justify-center">
              <div className="w-1.5 h-3 border-x border-slate-400"></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200">
          <div className="relative bg-slate-950 aspect-square max-h-[380px] flex items-center justify-center p-2">
            <img src={leftImage} alt={leftLabel} className="max-w-full max-h-full object-contain" />
            <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded">
              {leftLabel}
            </div>
          </div>
          <div className="relative bg-slate-950 aspect-square max-h-[380px] flex items-center justify-center p-2">
            <img src={rightImage} alt={rightLabel} className="max-w-full max-h-full object-contain" />
            <div className="absolute top-2 left-2 bg-teal-900/80 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded">
              {rightLabel}
            </div>
          </div>
        </div>
      )}

      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
        <span>{viewMode === 'split' ? 'Drag divider left/right to compare recovery' : 'Side-by-side diagnostic inspection'}</span>
        <span className="font-mono text-[10px] text-slate-400">Matrix Rank Evaluation</span>
      </div>
    </div>
  );
}
