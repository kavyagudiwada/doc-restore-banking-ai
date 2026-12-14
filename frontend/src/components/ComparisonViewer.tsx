import React, { useState, useRef, useEffect } from 'react';
import {
  Columns,
  Split,
  Eye,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ShieldCheck,
  Check,
  Lock,
  Layers,
  Sparkles,
  RefreshCw,
  Scan,
  Wand2
} from 'lucide-react';
import { DamageReport, OCRResult } from '../types';

interface ComparisonViewerProps {
  originalUrl?: string;
  restoredUrl?: string;
  originalHash?: string;
  restoredHash?: string;
  damageReport?: DamageReport | null;
  ocrResult?: OCRResult | null;
  showDefects: boolean;
  showOcrHeatmap: boolean;
  setShowOcrHeatmap: (show: boolean) => void;
  documentType?: string;
  isRestoring?: boolean;
  isAnalyzing?: boolean;
  onTriggerRestore?: () => void;
}

export const ComparisonViewer: React.FC<ComparisonViewerProps> = ({
  originalUrl,
  restoredUrl,
  originalHash,
  restoredHash,
  damageReport,
  ocrResult,
  showDefects,
  showOcrHeatmap,
  setShowOcrHeatmap,
  documentType,
  isRestoring = false,
  isAnalyzing = false,
  onTriggerRestore,
}) => {
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side' | 'restored' | 'original'>('slider');
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasRestored = Boolean(restoredUrl);

  // Dragging slider
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current || !hasRestored) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = Math.max(5, Math.min(95, (x / rect.width) * 100));
    setSliderPos(percent);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !containerRef.current || !hasRestored) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    const percent = Math.max(5, Math.min(95, (x / rect.width) * 100));
    setSliderPos(percent);
  };

  useEffect(() => {
    const stopDrag = () => setIsDragging(false);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('touchend', stopDrag);
    return () => {
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('touchend', stopDrag);
    };
  }, []);

  if (!originalUrl) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl h-[460px] flex flex-col items-center justify-center text-center p-6 text-slate-500">
        <Split className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
        <p className="text-sm font-semibold text-slate-400">Document Canvas Ready</p>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Upload a scanned document or select a banking test case above to inspect before/after restoration.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col space-y-3">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center space-x-2">
          {documentType && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {documentType}
            </span>
          )}

          {/* Mode Switcher - only active if restoredUrl is present */}
          {hasRestored ? (
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setViewMode('slider')}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'slider' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Interactive Wipe Slider"
              >
                <Split className="w-3.5 h-3.5" />
                <span>Split Wipe</span>
              </button>
              <button
                onClick={() => setViewMode('side-by-side')}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'side-by-side' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Side by Side"
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Side-by-Side</span>
              </button>
              <button
                onClick={() => setViewMode('restored')}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'restored' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Restored Only"
              >
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span>Restored</span>
              </button>
              <button
                onClick={() => setViewMode('original')}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'original' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Original Baseline"
              >
                <Eye className="w-3.5 h-3.5 text-slate-400" />
                <span>Original</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-medium">Original Ingested Scan (Awaiting AI Restoration)</span>
            </div>
          )}
        </div>

        {/* Zoom & Overlay Toggles */}
        <div className="flex items-center space-x-2 text-xs">
          {/* OCR Heatmap Toggle (only when restored OCR result exists) */}
          {ocrResult && (
            <label className="flex items-center space-x-1.5 cursor-pointer px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 hover:text-white">
              <input
                type="checkbox"
                checked={showOcrHeatmap}
                onChange={(e) => setShowOcrHeatmap(e.target.checked)}
                className="rounded bg-slate-900 border-slate-700 text-blue-600 w-3.5 h-3.5 focus:ring-0"
              />
              <span className="text-[11px] font-medium">Confidence Heatmap</span>
            </label>
          )}

          {/* Zoom Buttons */}
          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 p-0.5 rounded-lg text-slate-300">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.2))}
              className="p-1 hover:text-white rounded"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono px-1">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.2))}
              className="p-1 hover:text-white rounded"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-1 hover:text-white rounded text-slate-400"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Viewport Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative w-full h-[460px] md:h-[500px] bg-slate-950 rounded-xl overflow-hidden select-none border border-slate-800/80 flex items-center justify-center"
      >
        {/* CASE A: DOCUMENT RESTORED - SHOW RICH COMPARISON VIEWS */}
        {hasRestored && (
          <>
            {/* VIEW MODE 1: INTERACTIVE SPLIT SLIDER */}
            {viewMode === 'slider' && (
              <div
                className="relative w-full h-full overflow-hidden flex items-center justify-center cursor-ew-resize"
                onMouseDown={() => setIsDragging(true)}
                onTouchStart={() => setIsDragging(true)}
              >
                {/* Restored Image Layer (Underneath full width) */}
                <div
                  className="absolute inset-0 flex items-center justify-center transition-transform"
                  style={{ transform: `scale(${zoomLevel})` }}
                >
                  <img
                    src={restoredUrl}
                    alt="Restored Document"
                    className="max-w-full max-h-full object-contain pointer-events-none"
                  />
                  <span className="absolute bottom-3 right-4 text-[10px] font-bold px-2.5 py-1 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 backdrop-blur-sm">
                    Enhanced & Restored
                  </span>
                </div>

                {/* Original Image Layer (Clipped to slider position) */}
                <div
                  className="absolute inset-0 flex items-center justify-center overflow-hidden transition-transform pointer-events-none"
                  style={{
                    clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`,
                    transform: `scale(${zoomLevel})`,
                  }}
                >
                  <img
                    src={originalUrl}
                    alt="Original Scan"
                    className="max-w-full max-h-full object-contain"
                  />
                  <span className="absolute bottom-3 left-4 text-[10px] font-bold px-2.5 py-1 rounded-md bg-amber-950/80 text-amber-400 border border-amber-800/80 backdrop-blur-sm">
                    Original Degraded Scan
                  </span>
                </div>

                {/* Draggable Divider Handle */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-blue-500 shadow-[0_0_14px_rgba(59,130,246,0.9)] pointer-events-none"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-600 border-2 border-white text-white flex items-center justify-center shadow-xl cursor-grab active:cursor-grabbing pointer-events-auto">
                    <Split className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            )}

            {/* VIEW MODE 2: SIDE BY SIDE */}
            {viewMode === 'side-by-side' && (
              <div className="w-full h-full grid grid-cols-2 gap-2 p-2 overflow-auto">
                <div className="relative border border-slate-800 rounded-lg overflow-hidden flex items-center justify-center bg-slate-900/40">
                  <img
                    src={originalUrl}
                    alt="Original"
                    className="max-w-full max-h-full object-contain transition-transform"
                    style={{ transform: `scale(${zoomLevel})` }}
                  />
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/80 text-amber-400 border border-amber-800/80">
                    Original Scan
                  </span>
                </div>

                <div className="relative border border-slate-800 rounded-lg overflow-hidden flex items-center justify-center bg-slate-900/40">
                  <img
                    src={restoredUrl}
                    alt="Restored"
                    className="max-w-full max-h-full object-contain transition-transform"
                    style={{ transform: `scale(${zoomLevel})` }}
                  />
                  <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
                    Restored Output
                  </span>
                </div>
              </div>
            )}

            {/* VIEW MODE 3: RESTORED ONLY */}
            {viewMode === 'restored' && (
              <div className="w-full h-full flex items-center justify-center relative p-3">
                <img
                  src={restoredUrl}
                  alt="Restored"
                  className="max-w-full max-h-full object-contain transition-transform"
                  style={{ transform: `scale(${zoomLevel})` }}
                />
                <span className="absolute bottom-3 right-4 text-[10px] font-bold px-2.5 py-1 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
                  Restored Scan
                </span>
              </div>
            )}

            {/* VIEW MODE 4: ORIGINAL ONLY */}
            {viewMode === 'original' && (
              <div className="w-full h-full flex items-center justify-center relative p-3">
                <img
                  src={originalUrl}
                  alt="Original"
                  className="max-w-full max-h-full object-contain transition-transform"
                  style={{ transform: `scale(${zoomLevel})` }}
                />
                <span className="absolute bottom-3 left-4 text-[10px] font-bold px-2.5 py-1 rounded-md bg-amber-950/80 text-amber-400 border border-amber-800/80">
                  Degraded Original
                </span>
              </div>
            )}
          </>
        )}

        {/* CASE B: RESTORATION NOT YET RUN - SHOW ORIGINAL SCAN + LIVE SCANNER/CALLOUT */}
        {!hasRestored && (
          <div className="relative w-full h-full flex items-center justify-center p-3">
            <img
              src={originalUrl}
              alt="Original Scan"
              className="max-w-full max-h-full object-contain transition-transform"
              style={{ transform: `scale(${zoomLevel})` }}
            />

            {/* Live AI Restoration Scanning Laser Overlay */}
            {isRestoring && (
              <div className="absolute inset-0 bg-blue-950/20 pointer-events-none flex flex-col items-center justify-center">
                {/* Glowing Scanning Line */}
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#22d3ee] animate-bounce" />
                <div className="px-4 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/50 shadow-2xl backdrop-blur-md flex items-center space-x-2 text-cyan-300 text-xs font-bold animate-pulse">
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                  <span>PyTorch NAFNet Deep Restoration & Character Stroke Deblurring...</span>
                </div>
              </div>
            )}

            {/* Live Damage Diagnostics Overlay */}
            {isAnalyzing && !isRestoring && (
              <div className="absolute inset-0 bg-amber-950/10 pointer-events-none flex flex-col items-center justify-center">
                <div className="px-4 py-2 rounded-xl bg-slate-900/90 border border-amber-500/50 shadow-2xl backdrop-blur-md flex items-center space-x-2 text-amber-300 text-xs font-bold animate-pulse">
                  <Scan className="w-4 h-4 text-amber-400 animate-spin" />
                  <span>Scanning Document for Ink Fading, Stains, and Fold Creases...</span>
                </div>
              </div>
            )}

            {/* Unrestored Idle Banner */}
            {!isRestoring && !isAnalyzing && (
              <div className="absolute bottom-4 inset-x-4 max-w-md mx-auto p-3.5 rounded-xl bg-slate-900/95 border border-blue-500/40 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 text-xs">
                <div>
                  <h5 className="font-bold text-white flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                    <span>Document Ingested & Ready</span>
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Click to enhance faded ink, remove stains, and extract OCR tokens.
                  </p>
                </div>
                {onTriggerRestore && (
                  <button
                    onClick={onTriggerRestore}
                    className="flex-shrink-0 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-md shadow-blue-500/20 transition-all text-xs flex items-center space-x-1 cursor-pointer"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Restore Now</span>
                  </button>
                )}
              </div>
            )}

            <span className="absolute bottom-3 left-4 text-[10px] font-bold px-2.5 py-1 rounded-md bg-amber-950/80 text-amber-400 border border-amber-800/80 backdrop-blur-sm">
              Original Degraded Scan
            </span>
          </div>
        )}
      </div>

      {/* Cryptographic Hash & Original Preservation Compliance Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-1">
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800/80 font-mono text-slate-400">
          <span className="flex items-center space-x-1.5 text-slate-300 font-sans">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Original Immutable Hash (SHA-256):</span>
          </span>
          <span className="text-[10px] text-amber-300 font-mono truncate max-w-[170px]" title={originalHash}>
            {originalHash ? `${originalHash.slice(0, 18)}...` : 'Computing...'}
          </span>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800/80 font-mono text-slate-400">
          <span className="flex items-center space-x-1.5 text-slate-300 font-sans">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Restored Artifact Hash (SHA-256):</span>
          </span>
          <span className="text-[10px] text-emerald-300 font-mono truncate max-w-[170px]" title={restoredHash}>
            {restoredHash ? `${restoredHash.slice(0, 18)}...` : (hasRestored ? 'Restoring...' : 'Pending Restoration')}
          </span>
        </div>
      </div>
    </div>
  );
};
