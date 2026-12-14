import React, { useState } from 'react';
import { History, Shield, Lock, Search, Filter, RefreshCw, FileText } from 'lucide-react';
import { AuditLog } from '../types';

interface AuditLogsViewProps {
  logs: AuditLog[];
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ logs, onRefresh, isRefreshing }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      log.operator.toLowerCase().includes(q) ||
      log.document_id.toLowerCase().includes(q) ||
      (log.sha256_fingerprint && log.sha256_fingerprint.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Immutable Compliance Audit Log</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tamper-evident record of all document ingestion, damage scans, AI restorations, and manual edits for regulatory compliance.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center space-x-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center space-x-3 bg-slate-900/60 border border-slate-800 rounded-xl px-3.5 py-2">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter audit logs by action, operator, or document ID..."
          className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
        />
        <span className="text-[11px] text-slate-500 whitespace-nowrap">
          {filteredLogs.length} events
        </span>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Timestamp (UTC)</th>
                <th className="p-3">Action</th>
                <th className="p-3">Operator</th>
                <th className="p-3">Document ID</th>
                <th className="p-3">SHA-256 Fingerprint</th>
                <th className="p-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredLogs.map((log) => {
                const actionColor =
                  log.action === 'DOCUMENT_RESTORED'
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                    : log.action === 'DAMAGE_ANALYZED'
                    ? 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                    : log.action === 'OCR_TEXT_EDITED'
                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                    : log.action === 'PDF_REPORT_EXPORTED'
                    ? 'text-purple-400 bg-purple-500/10 border-purple-500/20'
                    : 'text-slate-300 bg-slate-800 border-slate-700';

                return (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono text-[11px] text-slate-400">
                      {log.timestamp ? log.timestamp.replace('T', ' ').slice(0, 19) : '-'}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${actionColor}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-slate-200">{log.operator}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-400">
                      {log.document_id.slice(0, 10)}...
                    </td>
                    <td className="p-3 font-mono text-[10px] text-slate-500 truncate max-w-[140px]" title={log.sha256_fingerprint}>
                      {log.sha256_fingerprint ? `${log.sha256_fingerprint.slice(0, 16)}...` : '-'}
                    </td>
                    <td className="p-3 text-[11px] text-slate-400 font-mono truncate max-w-xs">
                      {log.details ? JSON.stringify(log.details) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
