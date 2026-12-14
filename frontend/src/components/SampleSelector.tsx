import React, { useRef, useState } from 'react';
import { Upload, FileUp, Sparkles, Loader2, FileCheck2, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { SampleDoc, DocumentItem } from '../types';

interface SampleSelectorProps {
  samples: SampleDoc[];
  onSelectSample: (sampleId: string) => void;
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  isUploading?: boolean;
  activeDoc?: DocumentItem | null;
}

export const SampleSelector: React.FC<SampleSelectorProps> = ({
  samples,
  onSelectSample,
  onFileUpload,
  isLoading,
  isUploading = false,
  activeDoc,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm space-y-4">
      {/* Top Header & Upload Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Select Document Scan or Upload</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Choose a legacy banking test sample to reproduce damage restoration or ingest your own scanned passbook/cheque.
          </p>
        </div>

        {/* Upload Button */}
        <div className="flex items-center space-x-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                onFileUpload(e.target.files[0]);
                // reset value so same file can be re-uploaded if desired
                e.target.value = '';
              }
            }}
            accept="image/*,application/pdf"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isUploading}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading Document...</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Scan (Image / PDF)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4 Sample Document Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {samples.map((sample) => {
          const isSelected = activeDoc?.filename?.toLowerCase().includes(sample.filename.toLowerCase().replace('.png', ''));
          return (
            <button
              key={sample.id}
              onClick={() => onSelectSample(sample.id)}
              disabled={isLoading || isUploading}
              className={`text-left group relative rounded-xl p-3.5 transition-all border disabled:opacity-50 ${
                isSelected
                  ? 'bg-blue-950/40 border-blue-500/80 shadow-md shadow-blue-500/10'
                  : 'bg-slate-950/70 border-slate-800 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/5'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {sample.expected_type}
                </span>
                <span className="text-[11px] text-slate-500 group-hover:text-blue-400 transition-colors flex items-center">
                  {isSelected ? (
                    <span className="text-emerald-400 font-bold flex items-center">
                      <Check className="w-3 h-3 mr-0.5" /> Active
                    </span>
                  ) : (
                    <>
                      Load <ArrowRight className="w-3 h-3 ml-0.5" />
                    </>
                  )}
                </span>
              </div>

              <h3 className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                {sample.title}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {sample.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Drag & Drop Target Area with Live Upload Status */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
          isUploading
            ? 'border-blue-500 bg-blue-500/10 animate-pulse'
            : dragOver
            ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
            : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
        }`}
      >
        {isUploading ? (
          <div className="flex items-center justify-center space-x-2 text-xs text-blue-400 font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Ingesting document into secure sandbox & calculating SHA-256 fingerprint...</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
            <FileUp className="w-4 h-4 text-slate-500" />
            <span>Drag & drop passbook scans, cheques, or multi-page PDFs here</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-500">Supports PNG, JPG, JPEG, TIFF, WEBP, PDF</span>
          </div>
        )}
      </div>

      {/* Active Document Info Bar */}
      {activeDoc && (
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 truncate">
            <span className="text-slate-500 font-medium">Active Scan:</span>
            <span className="font-bold text-slate-200 truncate">{activeDoc.filename}</span>
            {activeDoc.document_type && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {activeDoc.document_type}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3 text-[11px] font-mono">
            {activeDoc.original_hash && (
              <span className="text-slate-400 flex items-center space-x-1" title={activeDoc.original_hash}>
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>SHA: {activeDoc.original_hash.slice(0, 12)}...</span>
              </span>
            )}
            {activeDoc.restored_url ? (
              <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                Restored
              </span>
            ) : (
              <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-medium">
                Restoration Pending
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
