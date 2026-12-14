# PassbookRestore AI: Legacy Banking Document Restorer & Compliance Digitization Suite

[![Python](https://img.shields.io/badge/Python-3.14-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Uvicorn-009688.svg)](https://fastapi.tiangolo.com)
[![PyTorch](https://img.shields.io/badge/Deep%20Learning-PyTorch%20%7C%20NAFNet-EE4C2C.svg)](https://pytorch.org)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20TypeScript-61DAFB.svg)](https://reactjs.org)
[![Tailwind CSS](https://img.shields.io/badge/Styles-Tailwind%20CSS-38B2AC.svg)](https://tailwindcss.com)
[![OCR](https://img.shields.io/badge/OCR-Tesseract%20v5.5-blue.svg)](https://github.com/tesseract-ocr/tesseract)
[![ReportLab](https://img.shields.io/badge/PDF-ReportLab%20Audit%20Report-yellow.svg)](https://www.reportlab.com)

**PassbookRestore AI** is an enterprise-grade AI restoration, enhancement, and compliance verification system designed for banks and financial institutions digitizing decades-old passbooks, cheques, KYC forms, and deposit slips. Originals are frequently degraded by ink fading, tea/coffee stains, blur, moisture creases, and photocopier noise. PassbookRestore AI restores these documents to peak visual clarity and high OCR confidence, calculating quantitative image quality metrics (PSNR, SSIM) and OCR accuracy benchmarks (CER, WER via `jiwer`) while guaranteeing original preservation via cryptographic SHA-256 auditing.

---

## 📸 Screenshots

![Screenshot 1](screenshots/screenshot-1.png)

![Screenshot 2](screenshots/screenshot-2.png)

![Screenshot 3](screenshots/screenshot-3.png)

![Screenshot 4](screenshots/screenshot-4.png)

![Screenshot 5](screenshots/screenshot-5.png)

![Screenshot 6](screenshots/screenshot-6.png)

![Screenshot 7](screenshots/screenshot-7.png)

![Screenshot 8](screenshots/screenshot-8.png)

![Screenshot 9](screenshots/screenshot-9.png)

---

## 🏛 Key Features

### 3.1 Core Features (Must)
* **Document Damage Detection Engine**: Diagnostics for ink fading, dynamic contrast range, moisture/stain bleed percentage, Laplacian blur, fold creases, and margin tears with damage severity grading (*Low / Moderate / Severe / Critical*).
* **Multiple Enhancement Modes**:
  * `comprehensive`: Unified multi-stage pipeline combining deskew, stain elimination, NAFNet deep restoration, and CLAHE faded ink recovery.
  * `faded_text_recovery`: Adaptive illumination division, CLAHE on luminance, and gamma darkening for ballpoint/dot-matrix ink.
  * `stain_removal`: Morphological background normalization and Navier-Stokes / Telea inpainting for moisture spots and coffee rings.
  * `binarization_ocr`: Sauvola & Wolf adaptive binarization maximizing character stroke contrast.
  * `deskew_flatten`: Hough line skew detection (-35° to +35°) and perspective boundary trimming.
  * `deep_restoration`: Neural Activation Free Network (NAFNet) deep deblurring and denoising architecture.
  * `super_resolution`: 2x/4x edge-preserving super-resolution for minute transaction numbers and MICR bands.
* **AI-Based Restoration (NAFNet in PyTorch)**: SOTA Nonlinear Activation Free Network with SimpleGate, Simplified Channel Attention (SCA), and identity-preserving restoration priors.
* **High-Fidelity OCR Extraction**: Tesseract OCR v5.5 engine outputting word-level tokens, bounding box coordinates `[x, y, w, h]`, and confidence percentages.
* **OCR Confidence Scoring**: Overall document score plus per-token confidence tiers (*High >= 80%, Medium 60-80%, Low < 60%*).
* **Interactive Before/After Comparison**:
  * Real-time draggable split-wipe slider
  * Synchronized Side-by-Side view
  * Restored Only & Original Baseline views
  * Zoom and Pan controls
  * Confidence Heatmap and defect region bounding box overlays.
* **Banking Information Verification**:
  * **Account Number**: Luhn & format length checks (9-18 digits).
  * **IFSC Code**: RBI format verification (`^[A-Z]{4}0[A-Z0-9]{6}$`) mapped to bank directories (State Bank of India, HDFC, ICICI, PNB, etc.).
  * **MICR Band**: 9-digit city, bank, and branch transit routing checks.
  * **Cheque Number**: 6-digit cheque extraction.
  * **Monetary Values**: Reconciliation between numerical currency figures and words (e.g. "One Lakh Twenty Five Thousand Only") with discrepancy tamper alerts.
  * **KYC Identifiers**: PAN and Aadhaar number extraction.
* **Original Preservation**:
  * Original scans are read-only and immutable.
  * SHA-256 cryptographic fingerprints computed on ingestion and stored alongside restored artifact hashes.
* **Bank-Grade PDF Restoration Audit Report**: Multi-page PDF generated via `reportlab` with embedded before/after high-res renders, damage metrics, PSNR/SSIM scores, extracted banking intelligence, and compliance seal.

### 3.2 Supporting Features (Should)
* **Interactive OCR Text Editor**: Real-time human-in-the-loop editing interface with instant re-verification of banking intelligence.
* **Document Type Classifier**: Automated categorization (*Bank Passbook, Cheque / Draft, KYC Document, Deposit / Withdrawal Slip*).
* **Scientific Quality Report**: Peak Signal-to-Noise Ratio (PSNR), Structural Similarity (SSIM), blur reduction ratio, and contrast dynamic range gain.
* **Immutable Compliance Audit Log**: SQLite-backed audit trail logging all actions (*Ingestion, Damage Scan, Enhancement, OCR Extraction, Manual Edit, Export*) with timestamps, operator roles, and SHA-256 hashes.
* **Sensitive Data Protection**: 1-click toggle redacting account numbers (`XXXX-XXXX-1234`) and PAN IDs for privacy compliance.
* **Authenticity Safeguard & Fraud Warning**: Reconciles figures and checks for discrepancies between written amounts and numerical totals.

### 3.3 Additional Features (Modern & Comprehensive)
* **Batch Processing Queue**: Queue multiple documents for bulk restoration, live status tracking, and aggregate export.
* **Export Extracted Data**: Export in structured JSON and CSV formats.
* **Token Confidence Heatmap**: Visual overlay coloring tokens by confidence level.
* **Multi-Page PDF Ingestion**: Handles multi-page PDFs using PyMuPDF (`pymupdf`), converting pages and allowing page-by-page restoration.
* **Executive Analytics Dashboard**: Telemetry tracking total documents processed, average OCR accuracy gain (+24.8%), average PSNR/SSIM, document type breakdown, and recent history.
* **Pre-Generated Realistic Banking Test Samples**:
  1. *1994 Savings Bank Passbook (SBI)* — Faded dot-matrix text, teller stamp, and coffee stain.
  2. *1998 Business Cheque (HDFC)* — Dark coffee ring, MICR band, and payee handwriting.
  3. *Aged KYC / PAN Identity Document* — Severe photocopy fading and fold crease.
  4. *1995 Cash Deposit Slip (PNB)* — Ink bleed, denomination grid, and moisture fading.

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Lucide React, Vite |
| **Backend API** | Python 3.14, FastAPI, Uvicorn, SQLite3 |
| **Image Processing** | OpenCV (`cv2`), NumPy, Pillow |
| **Deep Learning** | PyTorch (`torch`), NAFNet (Nonlinear Activation Free Network) |
| **OCR Engine** | Tesseract OCR v5.5 (`pytesseract`) |
| **Accuracy Metrics** | Character Error Rate (CER) and Word Error Rate (WER) using `jiwer` |
| **Image Quality Metrics** | PSNR & SSIM (`scikit-image`) |
| **PDF Generation** | ReportLab Enterprise PDF Engine |
| **PDF Extraction** | PyMuPDF (`pymupdf`) |

---

## 🚀 Quick Start Guide

### 1. Launch All (Backend + Frontend)
Double-click `run_all.bat` or run:
```powershell
.\run_all.bat
```
* **Frontend UI**: [http://localhost:5173](http://localhost:5173)
* **Backend API / Swagger Docs**: [http://localhost:8011/docs](http://localhost:8011/docs)

### 2. Manual Start

#### Backend:
```powershell
py -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8011 --reload
```

#### Frontend:
```powershell
cd frontend
npm run dev
```

---

## 📡 API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | System health, PyTorch device, and capabilities status |
| `GET` | `/api/samples` | Lists realistic banking test cases |
| `POST` | `/api/load-sample/{sample_id}` | Loads a test sample into the active restoration queue |
| `POST` | `/api/upload` | Ingests document scan (PNG, JPG, TIFF, or Multi-page PDF) |
| `POST` | `/api/analyze-damage/{doc_id}` | Runs damage detection and generates defect diagnostics |
| `POST` | `/api/restore` | Applies enhancement pipeline, runs OCR, and verifies banking data |
| `POST` | `/api/batch-restore` | Sequentially processes a queue of document IDs |
| `POST` | `/api/verify-banking` | Re-verifies fields with optional sensitive data masking |
| `POST` | `/api/update-ocr-text` | Human-in-the-loop OCR text editing and audit logging |
| `GET` | `/api/download-report/{doc_id}` | Compiles and downloads bank-grade compliance PDF report |
| `GET` | `/api/export-data/{doc_id}` | Exports extracted fields in JSON or CSV format |
| `GET` | `/api/documents` | Retrieves processing history of all restored documents |
| `GET` | `/api/audit-logs` | Fetches immutable compliance audit trail |
| `GET` | `/api/dashboard-stats` | Aggregated executive KPIs and metrics |

---

## 🛡 Regulatory & Compliance Design

* **Immutable Raw Scan**: Uploaded scans are stored unaltered. SHA-256 cryptographic hashes are computed at the ingestion boundary.
* **Audit Trail**: Every action taken on any document (upload, restoration, field editing, report export) is permanently appended to the SQLite audit log with operator role and UTC timestamp.
* **Sensitive Field Protection**: One-click redaction masks sensitive account numbers (`XXXX-XXXX-1234`) and PAN numbers for privacy compliance.
* **ISO 19005-1 Compatibility**: ReportLab PDF reports are built with complete provenance metadata suitable for long-term banking record archival.
