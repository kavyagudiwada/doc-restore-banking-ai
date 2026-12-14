"""
Lightweight Role-Based Access Control (RBAC) policy for PassbookRestore AI.

This is a demo-grade authorization layer: the selected operator role is sent by
the frontend in the `X-Operator-Role` header, normalized here, and checked by
the backend before a protected operation runs. It is not authentication.
"""
from typing import Dict, FrozenSet, List, Optional


COMPLIANCE_AUDITOR = "Compliance Auditor"
OPERATIONS_OFFICER = "Operations Officer"
ARCHIVAL_SPECIALIST = "Archival Specialist"

DEFAULT_ROLE = COMPLIANCE_AUDITOR

# Old internal values are accepted so existing audit data/API calls still map
# cleanly to the labels shown in the UI.
ROLE_ALIASES = {
    "Compliance Officer": COMPLIANCE_AUDITOR,
    "Compliance Operator": COMPLIANCE_AUDITOR,
    "Auditor": COMPLIANCE_AUDITOR,
    "Senior Operations": OPERATIONS_OFFICER,
    "Operations Officer": OPERATIONS_OFFICER,
    "Archival Specialist": ARCHIVAL_SPECIALIST,
    COMPLIANCE_AUDITOR: COMPLIANCE_AUDITOR,
    OPERATIONS_OFFICER: OPERATIONS_OFFICER,
    ARCHIVAL_SPECIALIST: ARCHIVAL_SPECIALIST,
}

PERMISSION_DESCRIPTIONS = {
    "view": "View document queue and document details",
    "ingest": "Load samples and upload new document scans",
    "scan": "Run damage diagnostics on ingested scans",
    "restore": "Run restoration modes and OCR extraction",
    "verify": "Re-verify banking fields from extracted text",
    "edit_ocr": "Manually correct OCR text and re-verify fields",
    "batch": "Run the batch restoration queue",
    "export_data": "Export JSON / CSV extraction data",
    "export_pdf": "Generate the bank-grade PDF audit report",
    "audit": "View the full audit trail",
    "analytics": "View dashboard analytics",
    "unmask": "Disable sensitive-field redaction",
}

ROLE_PERMISSIONS: Dict[str, FrozenSet[str]] = {
    COMPLIANCE_AUDITOR: frozenset({
        "view", "ingest", "scan", "restore", "verify", "edit_ocr",
        "export_data", "export_pdf", "audit", "analytics", "unmask",
    }),
    OPERATIONS_OFFICER: frozenset({
        "view", "ingest", "scan", "restore", "verify", "edit_ocr",
        "batch", "export_data", "analytics",
    }),
    ARCHIVAL_SPECIALIST: frozenset({
        "view", "ingest", "scan", "restore", "verify",
        "export_data", "export_pdf", "analytics",
    }),
}

ROLE_DESCRIPTIONS = {
    COMPLIANCE_AUDITOR: "Can restore, correct OCR, unmask when required, export all reports, and review the audit trail.",
    OPERATIONS_OFFICER: "Can ingest, scan, restore, batch-process, correct OCR, and export JSON/CSV. Redaction is mandatory.",
    ARCHIVAL_SPECIALIST: "Can ingest, scan, restore, export JSON/CSV and PDF, and view analytics. OCR edits and batch runs are restricted.",
}


def normalize_role(role: Optional[str]) -> Optional[str]:
    """Return a canonical role name, or None when the value is unknown."""
    if not role:
        return None
    cleaned = " ".join(str(role).strip().split())
    return ROLE_ALIASES.get(cleaned)


def has_permission(role: Optional[str], permission: str) -> bool:
    canonical = normalize_role(role)
    if not canonical:
        return False
    return permission in ROLE_PERMISSIONS[canonical]


def permissions_for(role: Optional[str]) -> List[str]:
    canonical = normalize_role(role)
    if not canonical:
        return []
    return sorted(ROLE_PERMISSIONS[canonical])


def describe_role(role: Optional[str]) -> str:
    canonical = normalize_role(role)
    if not canonical:
        return "Unknown operator role"
    return ROLE_DESCRIPTIONS[canonical]


def role_catalog() -> List[dict]:
    """Public permission catalog used by the UI/tests to explain RBAC."""
    return [
        {
            "name": role,
            "description": ROLE_DESCRIPTIONS[role],
            "permissions": permissions_for(role),
        }
        for role in (COMPLIANCE_AUDITOR, OPERATIONS_OFFICER, ARCHIVAL_SPECIALIST)
    ]
