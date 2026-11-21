export type UserRole = "INDIVIDUAL" | "INSTITUTION_STAFF" | "INSTITUTION_ADMIN" | "SYSTEM_ADMIN";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLang: "en" | "hi" | "hinglish";
  mfaEnabled: boolean;
  createdAt: string;
}

export interface Incident {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  startDate?: string;
  endDate?: string;
  languagePref: string;
  status: "ACTIVE" | "ARCHIVED" | "SHARED_FOR_REVIEW";
  evidenceCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ProcessingStatus = "PENDING" | "EXTRACTING" | "ANALYZING" | "COMPLETED" | "FAILED";

export interface EvidenceItem {
  id: string;
  incidentId: string;
  originalFilename: string;
  storedPath: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  sourcePlatform: string;
  uploadTimestamp: string;
  capturedTimestamp?: string;
  processingStatus: ProcessingStatus;
  isArchived: boolean;
  isSensitive: boolean;
}

export interface AbuseIndicator {
  category: string;
  confidence: number;
  rationale: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

export interface ExtractedEntity {
  id: string;
  type: "USERNAME" | "PHONE" | "EMAIL" | "URL" | "PERSON" | "TIMESTAMP";
  value: string;
  confidence: number;
}

export interface Extraction {
  id: string;
  evidenceId: string;
  extractorType: string;
  rawText: string;
  normalizedText: string;
  ocrConfidence: number;
  detectedLanguage: "en" | "hi" | "hinglish" | "mixed";
  abuseIndicators: AbuseIndicator[];
  entities: ExtractedEntity[];
  modelVersion: string;
  userCorrected: boolean;
  createdAt: string;
}

export interface EvidenceRelationship {
  id: string;
  sourceEvidenceId: string;
  targetEvidenceId: string;
  sourceFilename: string;
  targetFilename: string;
  relationshipType: string;
  confidenceScore: number;
  scoreBreakdown: {
    usernameSim: number; // U
    temporalProximity: number; // T
    semanticMessageSim: number; // M
    entityOverlap: number; // C
  };
  explanation: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  userNotes?: string;
}

export type TimestampSource = "OCR_VISIBLE" | "METADATA_EXIF" | "USER_SPECIFIED" | "AI_INFERRED" | "UPLOAD_TIMESTAMP";

export interface TimelineEvent {
  id: string;
  incidentId: string;
  evidenceId?: string;
  title: string;
  description: string;
  eventTimestamp: string;
  timestampType: TimestampSource;
  confidence: number;
  isVerified: boolean;
  displayOrder: number;
  sourcePlatform?: string;
}

export interface ReportSection {
  id: string;
  title: string;
  content: string;
  isEditable: boolean;
  isAiGenerated: boolean;
}

export interface IncidentReport {
  id: string;
  incidentId: string;
  title: string;
  executiveSummary: string;
  status: "DRAFT" | "APPROVED" | "EXPORTED";
  version: number;
  sections: ReportSection[];
  generatedAt: string;
  approvedAt?: string;
  pdfStoragePath?: string;
}

export interface ShareGrant {
  id: string;
  incidentId: string;
  institutionName: string;
  caseworkerName?: string;
  permissions: "READ_ONLY" | "COMMENT" | "REPORT_DOWNLOAD";
  validFrom: string;
  validUntil: string;
  status: "ACTIVE" | "EXPIRED" | "REVOKED";
  reason: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  resourceType: string;
  resourceId: string;
  ipHash: string;
  timestamp: string;
  details: string;
}
