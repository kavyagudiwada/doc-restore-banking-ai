"""
PassbookRestore AI: Legacy Banking Document Restorer & Compliance Backend API.
FastAPI + Uvicorn server providing:
- Multi-format document upload (PNG, JPG, TIFF, Multi-page PDF)
- Damage Detection & Diagnostics
- Multi-mode Image Restoration (NAFNet, CLAHE, Stain Removal, Deskew, Sauvola, Upscaling)
- High-fidelity OCR Extraction & Confidence Heatmaps
- Banking Information Verification (Luhn, IFSC, MICR, Amount reconciliation)
- Sensitive Field Masking & Fraud Authenticity Safeguards
- Scientific Quality Metrics (PSNR, SSIM, CER, WER)
- Bank-grade PDF Audit Report Generation
- Persistent History & Immutable Audit Logs
"""
import os
import uuid
import shutil
import cv2
import numpy as np
from datetime import datetime
from typing import Dict, Any, List, Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

import pymupdf

from damage_detector import DamageDetector
from enhancement import DocumentEnhancer
from ocr_engine import OCREngine
from banking_verifier import BankingVerifier
from history_store import HistoryStore
from pdf_generator import PDFReportGenerator
from sample_generator import SampleDocumentGenerator
from rbac import (
    DEFAULT_ROLE,
    describe_role,
    has_permission,
    normalize_role,
    permissions_for,
    role_catalog,
)

# Initialize directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
SAMPLES_DIR = os.path.join(BASE_DIR, "samples")
REPORTS_DIR = os.path.join(BASE_DIR, "reports")

for d in [UPLOAD_DIR, SAMPLES_DIR, REPORTS_DIR]:
    os.makedirs(d, exist_ok=True)

# Initialize engines
damage_detector = DamageDetector()
enhancer = DocumentEnhancer()
ocr_engine = OCREngine()
banking_verifier = BankingVerifier()
history_store = HistoryStore(os.path.join(BASE_DIR, "history.db"))
pdf_generator = PDFReportGenerator(REPORTS_DIR)
sample_gen = SampleDocumentGenerator(SAMPLES_DIR)

# Generate samples if empty
sample_gen.generate_all_samples()

app = FastAPI(
    title="PassbookRestore AI",
    description="Legacy Banking Document Restoration & Compliance API",
    version="2.0.0"
)

# Enable CORS for frontend development and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static folders for images and PDF downloads
app.mount("/static/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/static/samples", StaticFiles(directory=SAMPLES_DIR), name="samples")
app.mount("/static/reports", StaticFiles(directory=REPORTS_DIR), name="reports")


# ---------------------------------------------------------------------------
# Demo RBAC helpers. The frontend sends X-Operator-Role on every API request;
# protected endpoints still verify permission here before doing any work.
# ---------------------------------------------------------------------------
def resolve_operator_role(header_role: Optional[str], body_role: Optional[str] = None,
                          required: bool = True) -> str:
    """
    Resolve a canonical role from the request header.

    `body_role` is accepted for backwards-compatible audit payloads but is
    deliberately ignored for authorization: only the header selects the role.
    """
    role = normalize_role(header_role)
    if role:
        return role
    if not required:
        return DEFAULT_ROLE
    allowed = ", ".join(item["name"] for item in role_catalog())
    raise HTTPException(
        status_code=403,
        detail=f"Operator role required. Send X-Operator-Role header: {allowed}."
    )


def enforce_permission(role: str, permission: str, document_id: str = "SYSTEM",
                       action: Optional[str] = None,
                       details: Optional[Dict[str, Any]] = None) -> str:
    """Raise 403 (and record it) when the role lacks the required permission."""
    if has_permission(role, permission):
        return role

    denial_details = {
        "permission": permission,
        "action": action or permission,
        "role": role,
        **(details or {}),
    }
    history_store.log_action(
        document_id,
        "RBAC_ACCESS_DENIED",
        operator=role,
        details=denial_details,
    )
    raise HTTPException(
        status_code=403,
        detail=f"Access denied: {role} is not permitted to {action or permission}."
    )


# Request Schemas
class RestoreRequest(BaseModel):
    document_id: str
    mode: str = "comprehensive"
    clip_limit: Optional[float] = 2.8
    gamma: Optional[float] = 1.15
    stain_sensitivity: Optional[float] = 0.6
    ai_strength: Optional[float] = 0.85
    scale: Optional[int] = 2
    mask_sensitive: Optional[bool] = False
    operator: Optional[str] = DEFAULT_ROLE


class BatchRestoreRequest(BaseModel):
    document_ids: List[str]
    mode: str = "comprehensive"
    mask_sensitive: Optional[bool] = False
    operator: Optional[str] = DEFAULT_ROLE


class UpdateOCRTextRequest(BaseModel):
    document_id: str
    edited_text: str
    operator: Optional[str] = DEFAULT_ROLE


class VerifyBankingRequest(BaseModel):
    document_id: str
    text: Optional[str] = None
    mask_sensitive: Optional[bool] = False


@app.get("/api/health")
def health():
    return {
        "status": "online",
        "service": "PassbookRestore AI",
        "version": "2.0.0",
        "device": str(enhancer.nafnet_pipeline.device),
        "capabilities": [
            "Damage Detection", "NAFNet Deep Restoration", "Sauvola Binarization",
            "Auto Deskew", "Stain & Bleed Removal", "Tesseract OCR",
            "Banking Verification", "PDF Audit Report", "Multi-page PDF Ingestion"
        ]
    }


@app.get("/api/rbac/permissions")
def rbac_permissions():
    """Public catalog so the UI/tests can explain which role can do what."""
    return {
        "header": "X-Operator-Role",
        "default_role": DEFAULT_ROLE,
        "roles": role_catalog(),
    }


@app.get("/api/samples")
def list_samples():
    """Lists the pre-generated realistic legacy banking test documents."""
    sample_items = [
        {
            "id": "sample-passbook",
            "filename": "faded_passbook.png",
            "title": "1994 Savings Bank Passbook (SBI)",
            "description": "Faded dot-matrix text, non-uniform paper yellowing, official teller stamp, and coffee stain.",
            "url": "/static/samples/faded_passbook.png",
            "expected_type": "Bank Passbook"
        },
        {
            "id": "sample-cheque",
            "filename": "stained_cheque.png",
            "title": "1998 Business Cheque with Coffee Stain",
            "description": "Water moisture crease, dark coffee ring, MICR routing band, and payee handwriting.",
            "url": "/static/samples/stained_cheque.png",
            "expected_type": "Cheque / Draft"
        },
        {
            "id": "sample-kyc",
            "filename": "degraded_kyc.png",
            "title": "Aged KYC / PAN Identity Document",
            "description": "Severe photocopy fading, diagonal fold crease, low illumination contrast.",
            "url": "/static/samples/degraded_kyc.png",
            "expected_type": "KYC Document"
        },
        {
            "id": "sample-slip",
            "filename": "deposit_slip.png",
            "title": "1995 Cash Deposit Slip (PNB)",
            "description": "Ink bleed, denomination grid, moisture fading, and handwritten totals.",
            "url": "/static/samples/deposit_slip.png",
            "expected_type": "Deposit / Withdrawal Slip"
        }
    ]
    return {"samples": sample_items}


@app.post("/api/load-sample/{sample_id}")
def load_sample(sample_id: str,
                x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Copies a pre-generated sample into the active document queue for instant testing."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role),
        "ingest",
        document_id="SYSTEM",
        action="load a sample document",
    )

    sample_mapping = {
        "sample-passbook": "faded_passbook.png",
        "sample-cheque": "stained_cheque.png",
        "sample-kyc": "degraded_kyc.png",
        "sample-slip": "deposit_slip.png"
    }

    if sample_id not in sample_mapping:
        raise HTTPException(status_code=404, detail="Sample not found")

    sample_filename = sample_mapping[sample_id]
    src_path = os.path.join(SAMPLES_DIR, sample_filename)
    if not os.path.exists(src_path):
        sample_gen.generate_all_samples()

    new_doc_id = str(uuid.uuid4())
    dest_filename = f"{new_doc_id}_{sample_filename}"
    dest_path = os.path.join(UPLOAD_DIR, dest_filename)
    shutil.copyfile(src_path, dest_path)

    sha256 = history_store.compute_sha256(dest_path)

    # Initial document record
    doc_data = {
        "id": new_doc_id,
        "filename": sample_filename,
        "original_path": dest_path,
        "original_hash": sha256,
        "document_type": "Bank Document",
        "damage_score": 0.0,
        "damage_severity": "Pending Scan"
    }
    history_store.save_document(doc_data)
    history_store.log_action(
        new_doc_id,
        "SAMPLE_LOADED",
        operator=role,
        sha256=sha256,
        details={"sample_id": sample_id, "original_filename": sample_filename}
    )

    return {
        "document_id": new_doc_id,
        "filename": sample_filename,
        "original_url": f"/static/uploads/{dest_filename}",
        "sha256_hash": sha256
    }


@app.post("/api/upload")
async def upload_document(
    file: UploadFile = File(...),
    x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role"),
):
    """
    Accepts banking scan upload (PNG, JPG, JPEG, TIFF, WEBP, or Multi-page PDF).
    PDF files are automatically converted to images page-by-page.
    """
    role = enforce_permission(
        resolve_operator_role(x_operator_role),
        "ingest",
        document_id="SYSTEM",
        action="upload a document scan",
    )
    ext = os.path.splitext(file.filename)[1].lower()
    doc_id = str(uuid.uuid4())

    if ext == ".pdf":
        # Handle PDF
        temp_pdf_path = os.path.join(UPLOAD_DIR, f"{doc_id}_temp.pdf")
        with open(temp_pdf_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        pdf_doc = pymupdf.open(temp_pdf_path)
        page_results = []

        for page_idx in range(len(pdf_doc)):
            page = pdf_doc.load_page(page_idx)
            pix = page.get_pixmap(dpi=200)
            page_doc_id = f"{doc_id}_p{page_idx + 1}"
            page_filename = f"{page_doc_id}.png"
            page_path = os.path.join(UPLOAD_DIR, page_filename)
            pix.save(page_path)

            sha256 = history_store.compute_sha256(page_path)
            doc_data = {
                "id": page_doc_id,
                "filename": f"{file.filename} (Page {page_idx + 1})",
                "original_path": page_path,
                "original_hash": sha256,
                "document_type": "Multi-page PDF Scan"
            }
            history_store.save_document(doc_data)
            history_store.log_action(
                page_doc_id,
                "PDF_PAGE_INGESTED",
                operator=role,
                sha256=sha256,
                details={"source_pdf": file.filename, "page_number": page_idx + 1}
            )

            page_results.append({
                "document_id": page_doc_id,
                "page_number": page_idx + 1,
                "filename": f"{file.filename} (Page {page_idx + 1})",
                "original_url": f"/static/uploads/{page_filename}",
                "sha256_hash": sha256
            })

        pdf_doc.close()
        os.remove(temp_pdf_path)

        return {
            "is_multipage_pdf": True,
            "total_pages": len(page_results),
            "pages": page_results,
            "primary_document_id": page_results[0]["document_id"]
        }

    # Standard Image Upload
    save_filename = f"{doc_id}{ext}"
    save_path = os.path.join(UPLOAD_DIR, save_filename)

    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Validate image readable
    test_img = cv2.imread(save_path)
    if test_img is None:
        if os.path.exists(save_path):
            os.remove(save_path)
        raise HTTPException(
            status_code=400,
            detail=f"Uploaded file '{file.filename}' is corrupt or not a recognized image format. Supported formats: PNG, JPG, JPEG, TIFF, WEBP, and PDF."
        )

    sha256 = history_store.compute_sha256(save_path)
    filesize = os.path.getsize(save_path)

    doc_data = {
        "id": doc_id,
        "filename": file.filename,
        "original_path": save_path,
        "original_hash": sha256,
        "document_type": "Bank Document Scan"
    }
    history_store.save_document(doc_data)
    history_store.log_action(
        doc_id,
        "DOCUMENT_UPLOADED",
        operator=role,
        sha256=sha256,
        details={"original_filename": file.filename, "filesize_bytes": filesize}
    )

    return {
        "is_multipage_pdf": False,
        "document_id": doc_id,
        "filename": file.filename,
        "original_url": f"/static/uploads/{save_filename}",
        "sha256_hash": sha256,
        "filesize_bytes": filesize,
        "status": "uploaded"
    }


@app.post("/api/analyze-damage/{document_id}")
def analyze_damage(document_id: str,
                   x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Runs automated damage detection on document scan."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role),
        "scan",
        document_id=document_id,
        action="run damage diagnostics",
    )
    doc = history_store.get_document(document_id)
    if not doc or not os.path.exists(doc["original_path"]):
        raise HTTPException(status_code=404, detail="Document not found")

    img_bgr = cv2.imread(doc["original_path"])
    if img_bgr is None:
        raise HTTPException(status_code=400, detail="Unable to read document image")

    damage_report = damage_detector.analyze(img_bgr)

    # Update document in history
    doc["damage_score"] = damage_report["overall_damage_score"]
    doc["damage_severity"] = damage_report["damage_severity"]
    history_store.save_document(doc)

    history_store.log_action(
        document_id,
        "DAMAGE_ANALYZED",
        operator=role,
        sha256=doc["original_hash"],
        details={
            "damage_score": damage_report["overall_damage_score"],
            "severity": damage_report["damage_severity"]
        }
    )

    return damage_report


@app.post("/api/restore")
def restore_document(req: RestoreRequest,
                     x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """
    Executes selected restoration mode, runs OCR extraction before vs after,
    computes PSNR, SSIM, CER, WER, extracts banking intelligence, and logs to audit.
    """
    role = enforce_permission(
        resolve_operator_role(x_operator_role, req.operator),
        "restore",
        document_id=req.document_id,
        action="run restoration",
    )

    # Roles without the unmask permission always process with redaction on.
    effective_mask = bool(req.mask_sensitive) or not has_permission(role, "unmask")
    forced_mask = effective_mask and not bool(req.mask_sensitive)

    doc = history_store.get_document(req.document_id)
    if not doc or not os.path.exists(doc["original_path"]):
        raise HTTPException(status_code=404, detail="Document not found")

    orig_bgr = cv2.imread(doc["original_path"])
    if orig_bgr is None:
        raise HTTPException(status_code=400, detail="Corrupted image file")

    # 1. OCR on Original Image (Baseline degraded OCR)
    orig_ocr = ocr_engine.extract_text_and_tokens(orig_bgr)

    # 2. Run Restoration Pipeline
    params = {
        "clip_limit": req.clip_limit if req.clip_limit is not None else 2.8,
        "gamma": req.gamma if req.gamma is not None else 1.15,
        "stain_sensitivity": req.stain_sensitivity if req.stain_sensitivity is not None else 0.6,
        "ai_strength": req.ai_strength if req.ai_strength is not None else 0.85,
        "scale": req.scale if req.scale is not None else 2
    }

    enhanced_bgr, quality_metrics = enhancer.enhance(orig_bgr, mode=req.mode, params=params)

    # 3. Save Restored Image
    restored_filename = f"{req.document_id}_restored.png"
    restored_path = os.path.join(UPLOAD_DIR, restored_filename)
    cv2.imwrite(restored_path, enhanced_bgr)

    restored_hash = history_store.compute_sha256(restored_path)

    # 4. OCR on Restored Image
    restored_ocr = ocr_engine.extract_text_and_tokens(enhanced_bgr)

    # 5. Compute CER, WER & OCR Readiness Gain
    accuracy_metrics = ocr_engine.compute_accuracy_gain(orig_ocr, restored_ocr)

    # 6. Extract & Verify Banking Information
    banking_info = banking_verifier.verify_and_extract_fields(
        restored_ocr["full_text"],
        mask_sensitive=effective_mask
    )

    doc_type = banking_info["document_classification"]["document_type"]

    # 7. Update History Record
    doc.update({
        "restored_path": restored_path,
        "restored_hash": restored_hash,
        "document_type": doc_type,
        "enhancement_mode": req.mode,
        "psnr": quality_metrics["psnr"],
        "ssim": quality_metrics["ssim"],
        "original_confidence": orig_ocr["average_confidence"],
        "restored_confidence": restored_ocr["average_confidence"],
        "ocr_text": restored_ocr["full_text"],
        "verified_fields": banking_info["fields"]
    })
    history_store.save_document(doc)

    # 8. Log Immutable Audit Record
    history_store.log_action(
        req.document_id,
        "DOCUMENT_RESTORED",
        operator=role,
        sha256=restored_hash,
        details={
            "mode": req.mode,
            "psnr": quality_metrics["psnr"],
            "ssim": quality_metrics["ssim"],
            "confidence_gain": accuracy_metrics["confidence_gain_points"],
            "authenticity_score": banking_info["authenticity"]["authenticity_score"],
            "mask_sensitive": effective_mask,
            "rbac_forced_mask": forced_mask,
        }
    )

    return {
        "document_id": req.document_id,
        # Cache-bust with the artifact hash so the browser reloads the new scan
        # whenever options change and produce a different restored image.
        "restored_url": f"/static/uploads/{restored_filename}?v={restored_hash[:12]}",
        "original_hash": doc["original_hash"],
        "restored_hash": restored_hash,
        "enhancement_mode": req.mode,
        "quality_metrics": quality_metrics,
        "accuracy_metrics": accuracy_metrics,
        "original_ocr": {
            "average_confidence": orig_ocr["average_confidence"],
            "token_count": orig_ocr["token_count"],
            "confidence_distribution": orig_ocr["confidence_distribution"]
        },
        "restored_ocr": restored_ocr,
        "banking_intelligence": banking_info
    }


@app.post("/api/batch-restore")
def batch_restore(req: BatchRestoreRequest,
                  x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Processes multiple queued documents sequentially."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role, req.operator),
        "batch",
        document_id="SYSTEM",
        action="run the batch restoration queue",
        details={"document_count": len(req.document_ids)},
    )

    results = []
    for doc_id in req.document_ids:
        try:
            restore_req = RestoreRequest(
                document_id=doc_id,
                mode=req.mode,
                mask_sensitive=req.mask_sensitive,
                operator=role,
            )
            res = restore_document(restore_req, x_operator_role=role)
            results.append({"document_id": doc_id, "status": "success", "data": res})
        except Exception as e:
            results.append({"document_id": doc_id, "status": "error", "error": str(e)})

    return {"batch_size": len(req.document_ids), "results": results}


@app.post("/api/verify-banking")
def verify_banking(req: VerifyBankingRequest,
                   x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Re-analyzes banking intelligence with optional sensitive field masking."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role),
        "verify",
        document_id=req.document_id,
        action="re-verify banking fields",
    )
    doc = history_store.get_document(req.document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    text_to_verify = req.text if req.text else doc.get("ocr_text", "")
    effective_mask = bool(req.mask_sensitive) or not has_permission(role, "unmask")
    banking_info = banking_verifier.verify_and_extract_fields(
        text_to_verify,
        mask_sensitive=effective_mask
    )

    doc["verified_fields"] = banking_info["fields"]
    doc["document_type"] = banking_info["document_classification"]["document_type"]
    history_store.save_document(doc)

    history_store.log_action(
        req.document_id,
        "BANKING_FIELDS_VERIFIED",
        operator=role,
        details={"mask_sensitive": effective_mask}
    )

    return banking_info


@app.post("/api/update-ocr-text")
def update_ocr_text(req: UpdateOCRTextRequest,
                    x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Enables interactive human-in-the-loop OCR correction."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role, req.operator),
        "edit_ocr",
        document_id=req.document_id,
        action="edit extracted OCR text",
    )
    doc = history_store.get_document(req.document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    doc["ocr_text"] = req.edited_text
    # Re-verify fields with edited text
    banking_info = banking_verifier.verify_and_extract_fields(req.edited_text)
    doc["verified_fields"] = banking_info["fields"]
    history_store.save_document(doc)

    history_store.log_action(
        req.document_id,
        "OCR_TEXT_EDITED",
        operator=role,
        details={"char_length": len(req.edited_text)}
    )

    return {
        "status": "updated",
        "banking_intelligence": banking_info
    }


@app.get("/api/download-report/{document_id}")
def download_pdf_report(document_id: str,
                        x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Generates and serves a bank-grade compliance PDF report."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role),
        "export_pdf",
        document_id=document_id,
        action="download the PDF audit report",
    )
    doc = history_store.get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    pdf_filename = f"Compliance_Audit_Report_{document_id[:8]}.pdf"
    pdf_path = pdf_generator.generate_report(doc, output_filename=pdf_filename)

    history_store.log_action(
        document_id,
        "PDF_REPORT_EXPORTED",
        operator=role,
        details={"report_filename": pdf_filename}
    )

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=pdf_filename
    )


@app.get("/api/export-data/{document_id}")
def export_data(document_id: str, format: str = "json",
                x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Exports structured banking extraction in JSON or CSV format."""
    role = enforce_permission(
        resolve_operator_role(x_operator_role),
        "export_data",
        document_id=document_id,
        action="export document data",
    )
    history_store.log_action(
        document_id,
        "DATA_EXPORTED",
        operator=role,
        details={"format": format.lower()}
    )
    doc = history_store.get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if format.lower() == "csv":
        fields = doc.get("verified_fields", {})
        acc = fields.get("account_number", {}).get("value", "")
        ifsc = fields.get("ifsc_code", {}).get("value", "")
        bank = fields.get("ifsc_code", {}).get("bank_name", "")
        micr = fields.get("micr_code", {}).get("value", "")
        chq = fields.get("cheque_number", {}).get("value", "")
        amt = fields.get("monetary_amounts", {}).get("formatted", "")

        csv_content = "DocumentID,Filename,DocumentType,AccountNumber,IFSC,BankName,MICR,ChequeNumber,Amount,OriginalHash,RestoredHash\n"
        csv_content += f'"{doc["id"]}","{doc.get("filename")}","{doc.get("document_type")}","{acc}","{ifsc}","{bank}","{micr}","{chq}","{amt}","{doc.get("original_hash")}","{doc.get("restored_hash")}"\n'

        return JSONResponse(
            content={"csv": csv_content, "filename": f"export_{document_id[:8]}.csv"}
        )

    return JSONResponse(content=doc)


def enrich_doc_urls(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Enriches document dict with verified web-accessible URLs."""
    if not doc:
        return doc
    orig_path = doc.get("original_path")
    if orig_path:
        doc["original_url"] = f"/static/uploads/{os.path.basename(orig_path)}"
    rest_path = doc.get("restored_path")
    if rest_path:
        doc["restored_url"] = f"/static/uploads/{os.path.basename(rest_path)}"
    return doc


@app.get("/api/documents")
def list_documents(limit: int = 50,
                   x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Returns processing history of all restored documents."""
    enforce_permission(
        resolve_operator_role(x_operator_role),
        "view",
        document_id="SYSTEM",
        action="view the document queue",
    )
    docs = history_store.list_documents(limit=limit)
    return {"documents": [enrich_doc_urls(d) for d in docs]}


@app.get("/api/documents/{document_id}")
def get_document_details(document_id: str,
                         x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Returns full details and state of a single document."""
    enforce_permission(
        resolve_operator_role(x_operator_role),
        "view",
        document_id=document_id,
        action="view document details",
    )
    doc = history_store.get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return enrich_doc_urls(doc)


@app.get("/api/audit-logs")
def list_audit_logs(document_id: Optional[str] = None, limit: int = 100,
                    x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Retrieves immutable audit trail for compliance verification."""
    enforce_permission(
        resolve_operator_role(x_operator_role),
        "audit",
        document_id=document_id or "SYSTEM",
        action="view the audit trail",
    )
    logs = history_store.get_audit_logs(document_id=document_id, limit=limit)
    return {"audit_logs": logs}


@app.get("/api/dashboard-stats")
def dashboard_stats(x_operator_role: Optional[str] = Header(default=None, alias="X-Operator-Role")):
    """Returns executive overview metrics."""
    enforce_permission(
        resolve_operator_role(x_operator_role),
        "analytics",
        document_id="SYSTEM",
        action="view dashboard analytics",
    )
    return history_store.get_analytics()


# Serve built React frontend SPA if dist directory exists
FRONTEND_DIST = os.path.join(os.path.dirname(BASE_DIR), "frontend", "dist")

@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if full_path.startswith("api/") or full_path.startswith("static/"):
        raise HTTPException(status_code=404, detail="Endpoint not found")
    dist_file = os.path.join(FRONTEND_DIST, full_path)
    if os.path.isfile(dist_file):
        return FileResponse(dist_file)
    index_file = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.isfile(index_file):
        return FileResponse(index_file)
    return {"message": "PassbookRestore AI Backend Active", "docs": "/docs"}
