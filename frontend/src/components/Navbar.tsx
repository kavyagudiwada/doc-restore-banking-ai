import React from 'react';
import { ShieldCheck, FileText, BarChart3, History, Layers, Cpu, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  activeTab: 'studio' | 'batch' | 'dashboard' | 'audit';
  setActiveTab: (tab: 'studio' | 'batch' | 'dashboard' | 'audit') => void;
  operatorRole: string;
  setOperatorRole: (role: string) => void;
  systemHealth: any;
  canBatch: boolean;
  canAudit: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  operatorRole,
  setOperatorRole,
  systemHealth,
  canBatch,
  canAudit,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                PassbookRestore
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                AI 2.0
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Legacy Banking Document Restorer & Compliance Digitization Suite
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center space-x-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveTab('studio')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'studio'
                ? 'bg-blue-600 text-white shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Restoration Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('batch')}
            disabled={!canBatch}
            title={canBatch ? 'Batch Queue' : 'Batch Queue requires Operations Officer role'}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              activeTab === 'batch'
                ? 'bg-blue-600 text-white shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Batch Queue</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            disabled={!canAudit}
            title={canAudit ? 'Audit Trail' : 'Audit Trail requires Compliance Auditor role'}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              activeTab === 'audit'
                ? 'bg-blue-600 text-white shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail</span>
          </button>
        </nav>

        {/* Telemetry & Role Switcher */}
        <div className="flex items-center space-x-3 text-xs">
          {/* Engine Status Pill */}
          <div className="hidden xl:flex items-center space-x-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>NAFNet & OCR:</span>
            <span className="flex items-center text-emerald-400 font-semibold space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Online</span>
            </span>
          </div>

          {/* Role selector */}
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
            <span className="text-slate-500 text-[11px]">Operator:</span>
            <select
              value={operatorRole}
              onChange={(e) => setOperatorRole(e.target.value)}
              title="Role-based access control is enforced by the backend"
              className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer text-xs"
            >
              <option value="Compliance Auditor" className="bg-slate-900 text-white">Compliance Auditor</option>
              <option value="Operations Officer" className="bg-slate-900 text-white">Operations Officer</option>
              <option value="Archival Specialist" className="bg-slate-900 text-white">Archival Specialist</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
