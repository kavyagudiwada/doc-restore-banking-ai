import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building,
  CreditCard,
  Hash,
  Calendar,
  IndianRupee,
  Edit3,
  Save,
  Lock,
  Eye,
  FileCheck,
} from 'lucide-react';
import { BankingIntelligence, OCRResult } from '../types';

interface BankingIntelligencePanelProps {
  bankingInfo: BankingIntelligence | null;
  ocrResult: OCRResult | null;
  onUpdateOCRText: (newText: string) => void;
  isUpdatingText: boolean;
  maskSensitive: boolean;
  setMaskSensitive: (mask: boolean) => void;
  canEditOCR: boolean;
}

export const BankingIntelligencePanel: React.FC<BankingIntelligencePanelProps> = ({
  bankingInfo,
  ocrResult,
  onUpdateOCRText,
  isUpdatingText,
  maskSensitive,
  setMaskSensitive,
  canEditOCR,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState('');

  useEffect(() => {
    if (ocrResult?.full_text) {
      setEditedText(ocrResult.full_text);
    }
  }, [ocrResult?.full_text]);

  useEffect(() => {
    if (!canEditOCR) setIsEditing(false);
  }, [canEditOCR]);

  const handleSaveText = () => {
    onUpdateOCRText(editedText);
    setIsEditing(false);
  };

  if (!bankingInfo) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col items-center justify-center text-center min-h-[300px] text-slate-500">
        <CreditCard className="w-10 h-10 text-slate-700 mb-2 animate-pulse" />
        <p className="text-xs font-semibold text-slate-400">Banking Intelligence & Verification</p>
        <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
          Run restoration to extract and verify account numbers, IFSC codes, MICR bands, and transaction figures.
        </p>
      </div>
    );
  }

  const { document_classification, fields, authenticity, compliance } = bankingInfo;
  const acc = fields.account_number;
  const ifsc = fields.ifsc_code;
  const micr = fields.micr_code;
  const chq = fields.cheque_number;
  const amt = fields.monetary_amounts;

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
      {/* Classification & Authenticity Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {document_classification.document_type}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Confidence: {Math.round(document_classification.confidence * 100)}%
            </span>
          </div>
        </div>

        {/* Authenticity Badge */}
        <div className="flex items-center space-x-2">
          <span
            className="text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center space-x-1"
            style={{
              backgroundColor: `${authenticity.risk_color}15`,
              color: authenticity.risk_color,
              borderColor: `${authenticity.risk_color}35`,
            }}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{authenticity.risk_level} ({authenticity.authenticity_score}/100)</span>
          </span>
        </div>
      </div>

      {/* Verified Banking Key Fields Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        {/* Account Number */}
        <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center space-x-1">
              <CreditCard className="w-3.5 h-3.5 text-blue-400" />
              <span>Account Number</span>
            </span>
            {acc.is_valid ? (
              <span className="flex items-center text-emerald-400 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3 mr-0.5" /> Valid
              </span>
            ) : (
              <span className="flex items-center text-slate-500 text-[10px]">
                {acc.value ? 'Suspect' : 'N/A'}
              </span>
            )}
          </div>
          <div className="font-mono text-sm font-bold text-white tracking-wider">
            {acc.value || 'Not Detected'}
          </div>
          <div className="text-[10px] text-slate-500">{acc.status}</div>
        </div>

        {/* IFSC Code */}
        <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center space-x-1">
              <Building className="w-3.5 h-3.5 text-indigo-400" />
              <span>IFSC Routing</span>
            </span>
            {ifsc.is_valid ? (
              <span className="flex items-center text-emerald-400 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3 mr-0.5" /> RBI Verified
              </span>
            ) : (
              <span className="flex items-center text-slate-500 text-[10px]">
                {ifsc.value ? 'Invalid Format' : 'N/A'}
              </span>
            )}
          </div>
          <div className="font-mono text-sm font-bold text-white tracking-wider">
            {ifsc.value || 'Not Detected'}
          </div>
          <div className="text-[10px] text-indigo-300 truncate">
            {ifsc.bank_name || 'Bank prefix search pending'}
          </div>
        </div>

        {/* Cheque Number / MICR Band */}
        <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center space-x-1">
              <Hash className="w-3.5 h-3.5 text-cyan-400" />
              <span>MICR / Cheque Band</span>
            </span>
            {micr.is_valid || chq.is_valid ? (
              <span className="flex items-center text-emerald-400 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3 mr-0.5" /> Verified
              </span>
            ) : (
              <span className="text-[10px] text-slate-500">N/A</span>
            )}
          </div>
          <div className="font-mono text-sm font-bold text-white tracking-wider truncate">
            {chq.value ? `Chq: ${chq.value}` : (micr.value ? `MICR: ${micr.value}` : 'Not Detected')}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            {micr.status || chq.status || 'Transit format check'}
          </div>
        </div>

        {/* Monetary Amount */}
        <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center space-x-1">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
              <span>Monetary Value</span>
            </span>
            {amt.discrepancy_detected ? (
              <span className="flex items-center text-red-400 text-[10px] font-bold">
                <AlertTriangle className="w-3 h-3 mr-0.5" /> Discrepancy
              </span>
            ) : amt.formatted ? (
              <span className="flex items-center text-emerald-400 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3 mr-0.5" /> Reconciled
              </span>
            ) : (
              <span className="text-[10px] text-slate-500">N/A</span>
            )}
          </div>
          <div className="font-mono text-sm font-bold text-emerald-400">
            {amt.formatted || 'No Currency Detected'}
          </div>
          <div className="text-[10px] text-slate-400 truncate">
            {amt.amount_in_words ? `Words: "${amt.amount_in_words}"` : amt.discrepancy_note}
          </div>
        </div>
      </div>

      {/* Discrepancy Alert Banner */}
      {amt.discrepancy_detected && (
        <div className="bg-red-950/40 border border-red-800/80 rounded-xl p-3 flex items-start space-x-2 text-xs text-red-300">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Fraud / Tampering Alert:</span>
            <p className="text-[11px] mt-0.5">{amt.discrepancy_note}. Document requires manual supervisor verification.</p>
          </div>
        </div>
      )}

      {/* Interactive OCR Text Editing & Inspection (Supporting Feature 3.2) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Edit3 className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-bold text-slate-200">Extracted OCR Text & Interactive Correction</span>
          </div>

          <div className="flex items-center space-x-2">
            {canEditOCR ? (
              isEditing ? (
                <button
                  onClick={handleSaveText}
                  disabled={isUpdatingText}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-semibold transition-all"
                >
                  <Save className="w-3 h-3" />
                  <span>{isUpdatingText ? 'Re-verifying...' : 'Save & Re-Verify'}</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-medium px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20"
                >
                  Edit Text
                </button>
              )
            ) : (
              <span
                title="OCR correction requires Compliance Auditor or Operations Officer role"
                className="text-[10px] text-slate-500 bg-slate-900 border border-slate-800 px-2 py-1 rounded"
              >
                Read-only for this role
              </span>
            )}
          </div>
        </div>

        {isEditing ? (
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            rows={5}
            className="w-full bg-slate-900 border border-blue-500/60 rounded-lg p-2.5 font-mono text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Edit document OCR text..."
          />
        ) : (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5 max-h-36 overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap selection:bg-blue-600">
            {ocrResult?.full_text || 'No text extracted.'}
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
          <span>Tokens: {ocrResult?.token_count || 0}</span>
          <span>OCR Confidence: {ocrResult?.average_confidence || 0}%</span>
        </div>
      </div>
    </div>
  );
};
