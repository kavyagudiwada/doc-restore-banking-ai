import React, { useState } from 'react';
import { Layers, Play, CheckCircle2, Clock, AlertCircle, Trash2, FileText, ArrowRight } from 'lucide-react';
import { DocumentItem } from '../types';

interface BatchQueueViewProps {
  documents: DocumentItem[];
  onBatchProcess: (docIds: string[], mode: string) => void;
  isProcessing: boolean;
  onSelectDocument: (docId: string) => void;
  canBatch: boolean;
}

export const BatchQueueView: React.FC<BatchQueueViewProps> = ({
  documents,
  onBatchProcess,
  isProcessing,
  onSelectDocument,
  canBatch,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchMode, setBatchMode] = useState('comprehensive');

  const toggleSelect = (id: string) => {
    if (!canBatch) return;
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectAll = () => {
    if (!canBatch) return;
    if (selectedIds.length === documents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(documents.map((d) => d.id));
    }
  };

  const handleRunBatch = () => {
    if (!canBatch || selectedIds.length === 0) return;
    onBatchProcess(selectedIds, batchMode);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">Batch Document Ingestion Queue</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Queue legacy passbooks, cheques, and KYC forms for automated batch restoration and bulk OCR extraction.
          </p>
          {!canBatch && (
            <p className="text-[11px] text-amber-400 mt-1">
              Restricted: batch processing requires the Operations Officer role.
            </p>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={batchMode}
            onChange={(e) => setBatchMode(e.target.value)}
            disabled={!canBatch}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="comprehensive">Comprehensive AI Pipeline</option>
            <option value="faded_text_recovery">Faded Ink Recovery</option>
            <option value="stain_removal">Stain & Bleed Inpainting</option>
            <option value="binarization_ocr">Sauvola Binarization</option>
            <option value="deep_restoration">NAFNet Deep Restoration</option>
          </select>

          <button
            onClick={handleRunBatch}
            disabled={isProcessing || selectedIds.length === 0 || !canBatch}
            title={canBatch ? undefined : 'Batch Queue requires Operations Officer role'}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isProcessing ? 'Processing Queue...' : `Process Selected (${selectedIds.length})`}</span>
          </button>
        </div>
      </div>

      {/* Queue Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-3">
            <button
              onClick={selectAll}
              disabled={!canBatch}
              className="text-blue-400 hover:text-blue-300 font-semibold disabled:text-slate-600 disabled:cursor-not-allowed"
            >
              {selectedIds.length === documents.length ? 'Deselect All' : 'Select All'}
            </button>
            <span>Total Queue: <strong className="text-white">{documents.length}</strong> items</span>
          </div>
        </div>

        {documents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No documents in queue. Upload scans or load test samples in Restoration Studio.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3 w-10"></th>
                  <th className="p-3">Document</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Damage</th>
                  <th className="p-3">OCR Confidence</th>
                  <th className="p-3">Quality (PSNR/SSIM)</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {documents.map((doc) => {
                  const isSelected = selectedIds.includes(doc.id);
                  const isRestored = !!doc.restored_path;
                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-blue-600/10' : ''
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(doc.id)}
                          disabled={!canBatch}
                          className="rounded bg-slate-900 border-slate-700 text-blue-600 w-3.5 h-3.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                        />
                      </td>
                      <td className="p-3 font-semibold text-white flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                        <span className="truncate max-w-xs">{doc.filename}</span>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-medium text-slate-300">
                          {doc.document_type || 'Bank Document'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="text-[11px] font-bold text-amber-400">
                          {doc.damage_severity || 'Low'} ({doc.damage_score || 0}%)
                        </span>
                      </td>
                      <td className="p-3 font-mono">
                        {isRestored ? (
                          <span className="text-emerald-400 font-bold">
                            {doc.restored_confidence}% (+{Math.round((doc.restored_confidence || 0) - (doc.original_confidence || 0))}%)
                          </span>
                        ) : (
                          <span className="text-slate-500">Pending</span>
                        )}
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        {isRestored ? (
                          <span>{doc.psnr} dB / {doc.ssim}</span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>
                      <td className="p-3">
                        {isRestored ? (
                          <span className="flex items-center text-emerald-400 text-[11px] font-semibold space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Restored</span>
                          </span>
                        ) : (
                          <span className="flex items-center text-slate-400 text-[11px] space-x-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Queued</span>
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onSelectDocument(doc.id)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[11px] font-semibold transition-all"
                        >
                          Open in Studio
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
