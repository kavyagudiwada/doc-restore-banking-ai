import React from 'react';
import {
  Wand2,
  Sparkles,
  Droplet,
  FileSpreadsheet,
  RotateCcw,
  Cpu,
  ZoomIn,
  Sliders,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface EnhancementControlsProps {
  selectedMode: string;
  setSelectedMode: (mode: string) => void;
  clipLimit: number;
  setClipLimit: (val: number) => void;
  gamma: number;
  setGamma: (val: number) => void;
  stainSensitivity: number;
  setStainSensitivity: (val: number) => void;
  aiStrength: number;
  setAiStrength: (val: number) => void;
  maskSensitive: boolean;
  setMaskSensitive: (val: boolean) => void;
  onRestore: () => void;
  isRestoring: boolean;
  disabled: boolean;
  canRestore: boolean;
  canUnmask: boolean;
}

export const EnhancementControls: React.FC<EnhancementControlsProps> = ({
  selectedMode,
  setSelectedMode,
  clipLimit,
  setClipLimit,
  gamma,
  setGamma,
  stainSensitivity,
  setStainSensitivity,
  aiStrength,
  setAiStrength,
  maskSensitive,
  setMaskSensitive,
  onRestore,
  isRestoring,
  disabled,
  canRestore,
  canUnmask,
}) => {
  const modes = [
    {
      id: 'comprehensive',
      name: 'Comprehensive AI Pipeline',
      desc: 'All-in-one: Deskew + Stain Removal + NAFNet Deblur + Faded Text CLAHE',
      icon: Wand2,
      badge: 'Recommended',
    },
    {
      id: 'faded_text_recovery',
      name: 'Faded Ink Recovery',
      desc: 'CLAHE & gamma dynamic range boost for faint ballpoint or dot-matrix print',
      icon: Sparkles,
      badge: 'Fast',
    },
    {
      id: 'stain_removal',
      name: 'Stain & Bleed Inpainting',
      desc: 'Removes coffee, tea, moisture rings, and ink seeping via telea inpainting',
      icon: Droplet,
    },
    {
      id: 'binarization_ocr',
      name: 'Sauvola Binarization',
      desc: 'Document adaptive binarization maximizing character boundary contrast',
      icon: FileSpreadsheet,
    },
    {
      id: 'deep_restoration',
      name: 'NAFNet Deep Restoration',
      desc: 'Neural activation free CNN architecture for deblurring & denoising',
      icon: Cpu,
      badge: 'PyTorch AI',
    },
    {
      id: 'deskew_flatten',
      name: 'Deskew & Border Trim',
      desc: 'Hough transform automatic straightener and margins cleanup',
      icon: RotateCcw,
    },
    {
      id: 'super_resolution',
      name: 'Super-Resolution (2x)',
      desc: 'Upscales fine MICR codes and transaction interest numbers',
      icon: ZoomIn,
    },
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-blue-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Enhancement Engine & AI Pipeline
          </h3>
        </div>
        <span className="text-[11px] text-slate-400">Select pipeline preset</span>
      </div>

      {/* Mode Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {modes.map((m) => {
          const Icon = m.icon;
          const isSelected = selectedMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedMode(m.id)}
              className={`text-left p-3 rounded-xl border transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-blue-600/15 border-blue-500 shadow-md shadow-blue-500/10'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-1.5">
                    <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                      {m.name}
                    </span>
                  </div>
                  {m.badge && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {m.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {m.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Advanced Fine-Tuning Drawer / Sliders */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span className="flex items-center space-x-1.5">
            <Sliders className="w-3.5 h-3.5 text-blue-400" />
            <span>Pipeline Hyperparameters</span>
          </span>
          <span className="text-[11px] text-slate-500">Fine-tune parameters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* CLAHE Clip Limit */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Faded Ink CLAHE Limit:</span>
              <span className="font-mono text-slate-200">{clipLimit.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="5.0"
              step="0.2"
              value={clipLimit}
              onChange={(e) => setClipLimit(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Gamma Darkness */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Text Gamma Darkness:</span>
              <span className="font-mono text-slate-200">{gamma.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="1.8"
              step="0.05"
              value={gamma}
              onChange={(e) => setGamma(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Stain Sensitivity */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Stain Bleed Sensitivity:</span>
              <span className="font-mono text-slate-200">{Math.round(stainSensitivity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="0.9"
              step="0.05"
              value={stainSensitivity}
              onChange={(e) => setStainSensitivity(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* AI Strength */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>NAFNet Deblur Strength:</span>
              <span className="font-mono text-slate-200">{Math.round(aiStrength * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.0"
              step="0.05"
              value={aiStrength}
              onChange={(e) => setAiStrength(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Sensitive Field Masking Toggle (RBAC-protected) */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-xs font-semibold text-slate-200">Redact Sensitive Banking Data</span>
              <p className="text-[10px] text-slate-400">
                {canUnmask
                  ? 'Masks Account numbers (XXXX-1234) and PAN IDs for privacy compliance'
                  : 'Mandatory for this role — redaction cannot be disabled'}
              </p>
            </div>
          </div>
          <label className={`relative inline-flex items-center ${canUnmask ? 'cursor-pointer' : 'cursor-not-allowed opacity-70'}`}>
            <input
              type="checkbox"
              checked={canUnmask ? maskSensitive : true}
              disabled={!canUnmask}
              onChange={(e) => setMaskSensitive(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={onRestore}
        disabled={disabled || isRestoring || !canRestore}
        title={canRestore ? undefined : 'Restoration is not permitted for this role'}
        className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:via-indigo-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isRestoring ? (
          <>
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            <span>Restoring Document & Executing OCR...</span>
          </>
        ) : (
          <>
            <Wand2 className="w-4 h-4" />
            <span>Apply AI Restoration & OCR Extraction</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </>
        )}
      </button>
    </div>
  );
};
