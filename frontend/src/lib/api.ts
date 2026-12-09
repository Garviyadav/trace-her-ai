import {
  DEMO_INCIDENT,
  DEMO_EVIDENCE,
  DEMO_EXTRACTIONS,
  DEMO_RELATIONSHIPS,
  DEMO_TIMELINE,
  DEMO_REPORT,
  DEMO_SHARE_GRANTS,
  DEMO_AUDIT_LOGS,
} from "./demo-data";
import {
  Incident,
  EvidenceItem,
  Extraction,
  EvidenceRelationship,
  TimelineEvent,
  IncidentReport,
  ShareGrant,
  AuditLogItem,
} from "./types";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export interface UploadEvidenceResponse {
  evidence: EvidenceItem;
  extraction: Extraction;
  duplicateWarning: boolean;
  newCorrelationsDetected: number;
}

class ApiService {
  getPreviewUrl(evidenceId: string): string {
    return `${API_BASE}/evidence/${evidenceId}/preview`;
  }

  getDownloadUrl(evidenceId: string): string {
    return `${API_BASE}/evidence/${evidenceId}/download`;
  }

  getExportPdfUrl(incidentId: string): string {
    return `${API_BASE}/reports/${incidentId}/export-pdf`;
  }

  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/health`, { cache: "no-store" });
      return res.ok;
    } catch {
      return false;
    }
  }

  async getIncidents(): Promise<Incident[]> {
    try {
      const res = await fetch(`${API_BASE}/incidents`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) return data;
      }
    } catch {
      // Fallback to demo data when backend is offline
    }
    return [DEMO_INCIDENT];
  }

  async getEvidence(incidentId: string): Promise<EvidenceItem[]> {
    try {
      const res = await fetch(`${API_BASE}/evidence?incident_id=${encodeURIComponent(incidentId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return DEMO_EVIDENCE;
  }

  async uploadEvidence(params: {
    incidentId: string;
    sourcePlatform: string;
    file: File;
    userNotes?: string;
    capturedDate?: string;
  }): Promise<UploadEvidenceResponse> {
    const formData = new FormData();
    formData.append("incident_id", params.incidentId);
    formData.append("source_platform", params.sourcePlatform);
    if (params.userNotes) formData.append("user_notes", params.userNotes);
    if (params.capturedDate) formData.append("captured_date", params.capturedDate);
    formData.append("file", params.file);

    const res = await fetch(`${API_BASE}/evidence/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      let detail = "Upload failed on server.";
      try {
        const err = await res.json();
        detail = err.detail || detail;
      } catch {
        // ignore
      }
      throw new Error(detail);
    }

    return await res.json();
  }

  async createManualEvidence(payload: {
    incidentId: string;
    title: string;
    sourcePlatform: string;
    content: string;
  }): Promise<UploadEvidenceResponse> {
    const res = await fetch(`${API_BASE}/evidence/manual`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        incident_id: payload.incidentId,
        title: payload.title,
        source_platform: payload.sourcePlatform,
        content: payload.content,
      }),
    });

    if (!res.ok) {
      let detail = "Manual evidence intake failed.";
      try {
        const err = await res.json();
        detail = err.detail || detail;
      } catch {
        // ignore
      }
      throw new Error(detail);
    }

    const data = await res.json();
    return {
      ...data,
      duplicateWarning: false,
    };
  }

  async deleteEvidence(evidenceId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/evidence/${evidenceId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error("Could not delete evidence item.");
    }
  }

  async getExtraction(evidenceId: string): Promise<Extraction | null> {
    try {
      const res = await fetch(`${API_BASE}/extractions/${evidenceId}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_EXTRACTIONS[evidenceId] || DEMO_EXTRACTIONS["evi-101-ig-threat"];
  }

  async updateExtraction(evidenceId: string, rawText: string): Promise<Extraction> {
    const res = await fetch(`${API_BASE}/extractions/${evidenceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ raw_text: rawText }),
    });
    if (!res.ok) {
      throw new Error("Failed to save OCR correction.");
    }
    return await res.json();
  }

  async getRelationships(incidentId: string): Promise<EvidenceRelationship[]> {
    try {
      const res = await fetch(`${API_BASE}/correlations/${incidentId}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.relationships)) return data.relationships;
        if (Array.isArray(data)) return data;
      }
    } catch {
      // Fallback
    }
    return DEMO_RELATIONSHIPS;
  }

  async reviewRelationship(
    relationshipId: string,
    status: "CONFIRMED" | "REJECTED" | "PENDING",
    userNotes?: string
  ): Promise<void> {
    try {
      await fetch(`${API_BASE}/correlations/${relationshipId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, user_notes: userNotes }),
      });
    } catch {
      // Graceful local update fallback
    }
  }

  async getTimeline(incidentId: string): Promise<TimelineEvent[]> {
    try {
      const res = await fetch(`${API_BASE}/timeline/${incidentId}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_TIMELINE;
  }

  async addTimelineEvent(
    incidentId: string,
    payload: {
      title: string;
      description: string;
      eventTimestamp: string;
      timestampType: string;
      sourcePlatform?: string;
    }
  ): Promise<TimelineEvent> {
    const res = await fetch(`${API_BASE}/timeline/${incidentId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: payload.title,
        description: payload.description,
        event_timestamp: payload.eventTimestamp,
        timestamp_type: payload.timestampType,
        source_platform: payload.sourcePlatform || "USER",
      }),
    });
    if (!res.ok) throw new Error("Failed to add timeline event.");
    return await res.json();
  }

  async getReport(incidentId: string): Promise<IncidentReport> {
    try {
      const res = await fetch(`${API_BASE}/reports/${incidentId}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_REPORT;
  }

  async getAuditLogs(): Promise<AuditLogItem[]> {
    try {
      const res = await fetch(`${API_BASE}/audit`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_AUDIT_LOGS;
  }

  async getShareGrants(): Promise<ShareGrant[]> {
    try {
      const res = await fetch(`${API_BASE}/shares`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_SHARE_GRANTS;
  }
}

export const api = new ApiService();
