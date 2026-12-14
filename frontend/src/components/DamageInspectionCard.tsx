import React from 'react';
import { AlertTriangle, Droplets, EyeOff, Layers, Scan, Sparkles, CheckCircle2 } from 'lucide-react';
import { DamageReport } from '../types';

interface DamageInspectionCardProps {
  damageReport: DamageReport | null;
  isAnalyzing: boolean;
  onReAnalyze: () => void;
  showDefects: boolean;
  setShowDefects: (show: boolean) => void;
}

export const DamageInspectionCard: React.FC<DamageInspectionCardProps> = ({
  damageReport,
  isAnalyzing,
  onReAnalyze,
  showDefects,
  setShowDefects,
}) => {
  if (!damageReport) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col items-center justify-center text-center min-h-[220px]">
        <Scan className="w-8 h-8 text-slate-600 mb-2 animate-pulse" />
        <p className="text-xs font-semibold text-slate-300">Document Damage Diagnostics</p>
        <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
          Analyze document to detect ink fading, moisture stains, soft blur, paper fold lines, and torn margins.
        </p>
        <button
          onClick={onReAnalyze}
          disabled={isAnalyzing}
          className="mt-3 px-3 py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold transition-all"
        >
          {isAnalyzing ? 'Scanning Document...' : 'Run Damage Inspection'}
        </button>
      </div>
    );
  }

  const { overall_damage_score, damage_severity, status_color, metrics, recommendations, defect_regions } = damageReport;

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
      {/* Header with Severity Meter */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div
            className="w-2.5 h-2.5 rounded-full animate-ping"
            style={{ backgroundColor: status_color }}
          ></div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Document Damage Diagnostics
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <span
            className="text-xs font-extrabold px-2.5 py-0.5 rounded-full border"
            style={{
              backgroundColor: `${status_color}15`,
              color: status_color,
              borderColor: `${status_color}35`,
            }}
          >
            {damage_severity} Damage ({overall_damage_score}%)
          </span>
          <button
            onClick={onReAnalyze}
            disabled={isAnalyzing}
            className="text-[11px] text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 transition-colors"
          >
            {isAnalyzing ? 'Scanning...' : 'Re-scan'}
          </button>
        </div>
      </div>

      {/* 4 Metric Breakdown Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        {/* Fading */}
        <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px]">Ink Fading</span>
            <EyeOff className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-sm font-bold text-slate-100">
            {metrics.fading.fading_score}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Range: {metrics.fading.contrast_dynamic_range}
          </div>
        </div>

        {/* Stains & Bleed */}
        <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px]">Stains & Bleed</span>
            <Droplets className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="text-sm font-bold text-slate-100">
            {metrics.stains.stain_score}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Area: {metrics.stains.stained_area_percent}%
          </div>
        </div>

        {/* Blur & Degradation */}
        <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px]">Soft Blur</span>
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="text-sm font-bold text-slate-100">
            {metrics.blur.blur_score}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Laplacian: {metrics.blur.laplacian_variance}
          </div>
        </div>

        {/* Folds & Creases */}
        <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px]">Folds & Tears</span>
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-sm font-bold text-slate-100">
            {metrics.folds_tears.fold_tear_score}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Lines: {metrics.folds_tears.crease_count} detected
          </div>
        </div>
      </div>

      {/* Recommendations Banner */}
      {recommendations && recommendations.length > 0 && (
        <div className="bg-blue-950/30 border border-blue-900/50 rounded-xl p-3">
          <div className="flex items-center space-x-1.5 text-blue-400 text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommended AI Restoration Strategy:</span>
          </div>
          <ul className="text-[11px] text-slate-300 space-y-0.5 pl-4 list-disc">
            {recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Defect Overlay Toggle */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-xs">
        <span className="text-slate-400 text-[11px]">
          Identified Defect Zones: <strong className="text-slate-200">{defect_regions.length}</strong>
        </span>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showDefects}
            onChange={(e) => setShowDefects(e.target.checked)}
            className="rounded bg-slate-950 border-slate-700 text-blue-600 focus:ring-0 w-3.5 h-3.5"
          />
          <span className="text-slate-300 text-[11px] font-medium">Highlight Damage Regions on Scan</span>
        </label>
      </div>
    </div>
  );
};
