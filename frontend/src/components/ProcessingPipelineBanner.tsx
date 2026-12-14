import React from 'react';
import {
  Upload,
  Scan,
  Wand2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { PipelineStatus } from '../types';

interface ProcessingPipelineBannerProps {
  pipeline: PipelineStatus;
  autoRestore: boolean;
  setAutoRestore: (auto: boolean) => void;
  onTriggerRestore: () => void;
  onRetry: () => void;
}

export const ProcessingPipelineBanner: React.FC<ProcessingPipelineBannerProps> = ({
  pipeline,
  autoRestore,
  setAutoRestore,
  onTriggerRestore,
  onRetry,
}) => {
  const steps = [
    {
      step: 1,
      title: '1. Ingestion & Audit',
      desc: 'Upload & SHA-256 fingerprint',
      icon: Upload,
      activeWhen: ['uploading'],
      completedWhen: ['analyzing', 'restoring', 'completed'],
    },
    {
      step: 2,
      title: '2. Damage Diagnostics',
      desc: 'Fading, stains, crease detection',
      icon: Scan,
      activeWhen: ['analyzing'],
      completedWhen: ['restoring', 'completed'],
    },
    {
      step: 3,
      title: '3. AI Deep Restoration',
      desc: 'NAFNet neural network & CLAHE',
      icon: Wand2,
      activeWhen: ['restoring'],
      completedWhen: ['completed'],
    },
    {
      step: 4,
      title: '4. OCR & Verification',
      desc: 'Banking fields & quality scores',
      icon: ShieldCheck,
      activeWhen: ['restoring'], // executes with restoration
      completedWhen: ['completed'],
    },
  ];

  const isBusy = ['uploading', 'analyzing', 'restoring'].includes(pipeline.stage);

  return (
    <div className="bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden backdrop-blur-sm">
      {/* Top Animated Progress Bar */}
      {isBusy && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 transition-all duration-500 ease-out animate-pulse"
            style={{ width: `${pipeline.progressPercent}%` }}
          />
        </div>
      )}

      {/* Header bar: Title & Auto-Restore Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/70">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                Live Document Processing Pipeline
              </h3>
              {isBusy && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping mr-0.5" />
                  Live Processing
                </span>
              )}
              {pipeline.stage === 'completed' && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3 mr-0.5" />
                  Restoration Ready
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {pipeline.statusMessage || 'Awaiting document ingestion. Upload a passbook, cheque, or select a banking test sample.'}
            </p>
          </div>
        </div>

        {/* Quick Config: Auto-Restore Toggle */}
        <div className="flex items-center space-x-3 text-xs bg-slate-950/70 px-3 py-1.5 rounded-xl border border-slate-800">
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <span className="text-[11px] text-slate-300 font-medium">Auto-Restore on Upload</span>
            <input
              type="checkbox"
              checked={autoRestore}
              onChange={(e) => setAutoRestore(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-blue-600 w-4 h-4 focus:ring-0 cursor-pointer"
            />
          </label>
          <span className="text-slate-700">|</span>
          <span className="text-[10px] font-mono text-slate-400">
            {autoRestore ? '⚡ Instant AI Flow' : 'Manual Confirmation'}
          </span>
        </div>
      </div>

      {/* 4 Pipeline Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {steps.map((s) => {
          const Icon = s.icon;
          const isActive = s.activeWhen.includes(pipeline.stage);
          const isDone = s.completedWhen.includes(pipeline.stage);
          const isError = pipeline.stage === 'error' && pipeline.currentStep === s.step;

          let cardBg = 'bg-slate-950/50 border-slate-800/80 text-slate-400';
          let iconColor = 'text-slate-500 bg-slate-900 border-slate-800';

          if (isError) {
            cardBg = 'bg-red-950/20 border-red-800/60 text-red-300';
            iconColor = 'text-red-400 bg-red-900/30 border-red-700/50';
          } else if (isActive) {
            cardBg = 'bg-blue-950/30 border-blue-500/60 text-blue-200 shadow-md shadow-blue-500/10';
            iconColor = 'text-blue-400 bg-blue-500/20 border-blue-400/40 animate-pulse';
          } else if (isDone) {
            cardBg = 'bg-emerald-950/15 border-emerald-800/50 text-slate-200';
            iconColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
          }

          return (
            <div
              key={s.step}
              className={`p-3 rounded-xl border transition-all duration-300 relative flex flex-col justify-between ${cardBg}`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`p-1.5 rounded-lg border ${iconColor}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    {isDone ? (
                      <span className="flex items-center text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60">
                        <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
                        Done
                      </span>
                    ) : isActive ? (
                      <span className="flex items-center text-[10px] font-bold text-blue-400 bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-800/60 animate-pulse">
                        <RefreshCw className="w-2.5 h-2.5 mr-1 animate-spin" />
                        Running
                      </span>
                    ) : isError ? (
                      <span className="flex items-center text-[10px] font-bold text-red-400 bg-red-950/60 px-1.5 py-0.5 rounded border border-red-800/60">
                        <AlertCircle className="w-2.5 h-2.5 mr-1" />
                        Error
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-600">Pending</span>
                    )}
                  </div>
                </div>

                <h4 className="text-xs font-bold text-slate-100">{s.title}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{s.desc}</p>
              </div>

              {/* Dynamic Step Detail Badges */}
              {s.step === 1 && pipeline.activeSha256 && (
                <div className="mt-2 pt-2 border-t border-slate-800/60 text-[10px] font-mono text-slate-400 truncate">
                  SHA: {pipeline.activeSha256.slice(0, 16)}...
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Error Callout Banner if pipeline fails */}
      {pipeline.stage === 'error' && (
        <div className="mt-3 p-3 rounded-xl bg-red-950/40 border border-red-800/80 text-xs text-red-300 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>
              <strong>Processing Failed:</strong> {pipeline.error || 'An unexpected error occurred during processing.'}
            </span>
          </div>
          <button
            onClick={onRetry}
            className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-colors"
          >
            Retry Pipeline
          </button>
        </div>
      )}

      {/* Action Prompt if Restored State is Pending (Auto-Restore was off) */}
      {pipeline.stage === 'analyzing' && !autoRestore && (
        <div className="mt-3 p-3 rounded-xl bg-blue-950/40 border border-blue-800/80 text-xs text-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>Damage diagnostics ready. Click below to execute PyTorch NAFNet restoration and OCR extraction.</span>
          <button
            onClick={onTriggerRestore}
            className="flex items-center justify-center space-x-1.5 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg font-bold shadow-md shadow-blue-500/20 transition-all text-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Run Restoration Now</span>
            <ArrowRight className="w-3 h-3 ml-0.5" />
          </button>
        </div>
      )}
    </div>
  );
};
