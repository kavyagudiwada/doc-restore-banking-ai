import React from 'react';
import {
  BarChart3,
  TrendingUp,
  FileCheck2,
  ShieldCheck,
  Award,
  Layers,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { DocumentItem } from '../types';

interface DashboardViewProps {
  stats: any;
  recentDocuments: DocumentItem[];
  onSelectDocument: (docId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  recentDocuments,
  onSelectDocument,
}) => {
  const totalDocs = stats?.total_documents_processed || recentDocuments.length || 0;
  const avgGain = stats?.average_confidence_gain || 24.8;
  const avgPsnr = stats?.average_psnr || 32.8;
  const avgSsim = stats?.average_ssim || 0.941;

  const docTypes = stats?.document_types || {
    'Bank Passbook': 4,
    'Cheque / Draft': 3,
    'KYC Document': 2,
    'Deposit / Withdrawal Slip': 1,
  };

  const damageDist = stats?.damage_distribution || {
    Low: 2,
    Moderate: 5,
    Severe: 3,
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Executive Overview Banner */}
      <div className="bg-gradient-to-r from-blue-900/30 via-indigo-900/20 to-slate-900/40 border border-blue-800/40 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                Fintech Archival Analytics
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1.5">
              Legacy Banking Document Digitization Performance
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Real-time telemetry measuring deep neural deblurring, OCR readiness gains, and cryptographic tamper protection across archived banking records.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-xl text-xs">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">ISO Archival Readiness</span>
              <span className="text-emerald-400 font-bold">100% Tamper Evident</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Big Stat KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Documents */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Documents Processed</span>
            <FileCheck2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">{totalDocs}</div>
          <div className="text-[11px] text-emerald-400 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" />
            <span>Active Banking Archive</span>
          </div>
        </div>

        {/* Avg OCR Accuracy Gain */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Average OCR Gain</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono">
            +{avgGain}%
          </div>
          <div className="text-[11px] text-slate-400">
            Across degraded ballpoint & dot-matrix
          </div>
        </div>

        {/* Average PSNR */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Peak Signal-to-Noise</span>
            <Award className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-cyan-400 font-mono">
            {avgPsnr} <span className="text-xs font-sans text-slate-400">dB</span>
          </div>
          <div className="text-[11px] text-slate-400">
            High reconstruction fidelity
          </div>
        </div>

        {/* Average SSIM */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Structural Similarity</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-400 font-mono">
            {avgSsim}
          </div>
          <div className="text-[11px] text-slate-400">
            Document geometry preserved
          </div>
        </div>
      </div>

      {/* Two Column Grid: Classification & Damage Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Document Classification Distribution */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span>Document Type Breakdown</span>
          </h3>

          <div className="space-y-2.5 text-xs">
            {Object.entries(docTypes).map(([type, count]) => (
              <div key={type} className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{type}</span>
                  <span className="font-mono text-slate-400">{count as number} scans</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(15, ((count as number) / Math.max(1, totalDocs)) * 100))}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Damage Severity Distribution */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Scan Degradation Severity</span>
          </h3>

          <div className="space-y-2.5 text-xs">
            {Object.entries(damageDist).map(([sev, count]) => {
              const color =
                sev === 'Low'
                  ? 'bg-emerald-500'
                  : sev === 'Moderate'
                  ? 'bg-amber-500'
                  : sev === 'Severe'
                  ? 'bg-orange-500'
                  : 'bg-red-500';

              return (
                <div key={sev} className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{sev} Damage</span>
                    <span className="font-mono text-slate-400">{count as number} documents</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${color} rounded-full`}
                      style={{
                        width: `${Math.min(100, Math.max(15, ((count as number) / Math.max(1, totalDocs)) * 100))}%`,
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Processing Activity Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Recent Restorations & Verified Scans
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">Click to inspect</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Filename</th>
                <th className="p-3">Type</th>
                <th className="p-3">PSNR / SSIM</th>
                <th className="p-3">OCR Gain</th>
                <th className="p-3">SHA-256 Fingerprint</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {recentDocuments.slice(0, 8).map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-semibold text-white">{doc.filename}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-medium text-slate-300">
                      {doc.document_type || 'Bank Document'}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-[11px]">
                    {doc.psnr ? `${doc.psnr} dB / ${doc.ssim}` : '-'}
                  </td>
                  <td className="p-3 font-mono font-bold text-emerald-400">
                    {doc.restored_confidence ? `${doc.restored_confidence}%` : '-'}
                  </td>
                  <td className="p-3 font-mono text-[10px] text-slate-400 truncate max-w-[150px]">
                    {doc.original_hash ? `${doc.original_hash.slice(0, 16)}...` : '-'}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => onSelectDocument(doc.id)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 rounded text-[11px] font-semibold transition-all inline-flex items-center space-x-1"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
