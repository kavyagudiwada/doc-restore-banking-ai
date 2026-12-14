export interface QualityMetrics {
  psnr: number;
  ssim: number;
  original_sharpness: number;
  enhanced_sharpness: number;
  sharpness_gain_percent: number;
  contrast_gain_percent: number;
  readability_score: number;
}

export interface AccuracyMetrics {
  original_confidence: number;
  restored_confidence: number;
  confidence_gain_points: number;
  confidence_gain_percent: number;
  cer: number;
  wer: number;
  characters_recovered: number;
  ocr_readiness_status: string;
}

export interface OCRToken {
  text: string;
  conf: number;
  x: number;
  y: number;
  width: number;
  height: number;
  line_num: number;
  block_num: number;
  confidence_tier: 'high' | 'medium' | 'low';
}

export interface OCRLine {
  line_num: number;
  text: string;
  confidence: number;
  token_count: number;
  box: { x: number; y: number; width: number; height: number };
}

export interface OCRResult {
  full_text: string;
  tokens: OCRToken[];
  lines: OCRLine[];
  token_count: number;
  average_confidence: number;
  confidence_distribution: {
    high: number;
    medium: number;
    low: number;
  };
  heatmap_regions: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    score: number;
    tier: string;
  }>;
}

export interface VerifiedField {
  value?: string | number | null;
  is_valid: boolean;
  status: string;
  length?: number;
  bank_name?: string;
  branch_code?: string;
  city_code?: string;
  is_masked?: boolean;
}

export interface BankingIntelligence {
  document_classification: {
    document_type: string;
    confidence: number;
    type_scores: Record<string, number>;
  };
  fields: {
    account_number: VerifiedField;
    ifsc_code: VerifiedField;
    micr_code: VerifiedField;
    cheque_number: VerifiedField;
    transaction_dates: Array<{ raw: string; is_valid: boolean }>;
    monetary_amounts: {
      primary_amount: number | null;
      formatted: string | null;
      detected_amounts: number[];
      amount_in_words: string | null;
      discrepancy_detected: boolean;
      discrepancy_note: string;
    };
    kyc_identifiers: {
      pan: { value: string | null; is_valid: boolean; is_masked?: boolean };
      aadhaar: { value: string | null; is_valid: boolean; is_masked?: boolean };
    };
  };
  authenticity: {
    authenticity_score: number;
    risk_level: string;
    risk_color: string;
    audit_checks: string[];
  };
  compliance: {
    format_valid: boolean;
    fraud_risk_level: string;
    verification_passed: boolean;
    audit_ready: boolean;
  };
}

export interface DamageReport {
  overall_damage_score: number;
  damage_severity: string;
  status_color: string;
  metrics: {
    fading: { fading_score: number; contrast_dynamic_range: number; is_faded: boolean };
    stains: { stain_score: number; stained_area_percent: number; has_stains: boolean };
    blur: { blur_score: number; laplacian_variance: number; is_degraded: boolean };
    folds_tears: { fold_tear_score: number; crease_count: number; has_tears_or_folds: boolean };
    noise: { noise_score: number; noise_variance: number; has_high_noise: boolean };
  };
  recommendations: string[];
  defect_regions: Array<{
    type: string;
    label: string;
    bbox: [number, number, number, number];
    confidence: number;
  }>;
}

export interface DocumentItem {
  id: string;
  filename: string;
  original_path?: string;
  restored_path?: string;
  original_url?: string;
  restored_url?: string;
  original_hash?: string;
  restored_hash?: string;
  document_type?: string;
  damage_score?: number;
  damage_severity?: string;
  enhancement_mode?: string;
  psnr?: number;
  ssim?: number;
  original_confidence?: number;
  restored_confidence?: number;
  ocr_text?: string;
  verified_fields?: any;
  created_at?: string;
}

export interface AuditLog {
  id: number;
  document_id: string;
  action: string;
  operator: string;
  sha256_fingerprint?: string;
  details?: any;
  timestamp: string;
}

export interface SampleDoc {
  id: string;
  filename: string;
  title: string;
  description: string;
  url: string;
  expected_type: string;
}

export type PipelineStage = 'idle' | 'uploading' | 'analyzing' | 'restoring' | 'completed' | 'error';

export interface PipelineStep {
  id: number;
  label: string;
  sublabel: string;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  metric?: string;
}

export interface PipelineStatus {
  stage: PipelineStage;
  currentStep: number; // 0: idle, 1: uploaded, 2: analyzed, 3: restored, 4: complete
  totalSteps: number;
  statusMessage: string;
  progressPercent: number;
  error?: string;
  activeFilename?: string;
  activeDocId?: string;
  activeSha256?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  timestamp: number;
}
