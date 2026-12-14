/**
 * Frontend mirror of backend/rbac.py.
 *
 * The frontend uses this only to disable/gate controls. Every protected API
 * call also sends `X-Operator-Role` and is independently checked by the
 * backend, so hiding a button is never the only access control.
 */
export type Role = 'Compliance Auditor' | 'Operations Officer' | 'Archival Specialist';

export type Permission =
  | 'view'
  | 'ingest'
  | 'scan'
  | 'restore'
  | 'verify'
  | 'edit_ocr'
  | 'batch'
  | 'export_data'
  | 'export_pdf'
  | 'audit'
  | 'analytics'
  | 'unmask';

export const DEFAULT_ROLE: Role = 'Compliance Auditor';

const ROLE_ALIASES: Record<string, Role> = {
  'Compliance Auditor': 'Compliance Auditor',
  'Compliance Officer': 'Compliance Auditor',
  'Compliance Operator': 'Compliance Auditor',
  Auditor: 'Compliance Auditor',
  'Operations Officer': 'Operations Officer',
  'Senior Operations': 'Operations Officer',
  'Archival Specialist': 'Archival Specialist',
};

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  'Compliance Auditor': [
    'view', 'ingest', 'scan', 'restore', 'verify', 'edit_ocr',
    'export_data', 'export_pdf', 'audit', 'analytics', 'unmask',
  ],
  'Operations Officer': [
    'view', 'ingest', 'scan', 'restore', 'verify', 'edit_ocr',
    'batch', 'export_data', 'analytics',
  ],
  'Archival Specialist': [
    'view', 'ingest', 'scan', 'restore', 'verify',
    'export_data', 'export_pdf', 'analytics',
  ],
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  'Compliance Auditor':
    'Restore, correct OCR, unmask when required, export all reports, and review the audit trail.',
  'Operations Officer':
    'Ingest, scan, restore, batch-process, correct OCR, and export JSON/CSV. Redaction is mandatory.',
  'Archival Specialist':
    'Ingest, scan, restore, export JSON/CSV and PDF, and view analytics. OCR edits and batch runs are restricted.',
};

export function normalizeRole(value?: string | null): Role {
  if (!value) return DEFAULT_ROLE;
  return ROLE_ALIASES[value.trim()] ?? DEFAULT_ROLE;
}

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsFor(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role];
}
