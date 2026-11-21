import {
  DEMO_USER,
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
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

class ApiService {
  private hasBackend = false;

  async getIncidents(): Promise<Incident[]> {
    try {
      const res = await fetch(`${API_BASE}/incidents`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback to demo data
    }
    return [DEMO_INCIDENT];
  }

  async getIncident(id: string): Promise<Incident | null> {
    try {
      const res = await fetch(`${API_BASE}/incidents/${id}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_INCIDENT;
  }

  async getEvidence(incidentId: string): Promise<EvidenceItem[]> {
    try {
      const res = await fetch(`${API_BASE}/evidence?incident_id=${incidentId}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_EVIDENCE;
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

  async getRelationships(incidentId: string): Promise<EvidenceRelationship[]> {
    try {
      const res = await fetch(`${API_BASE}/correlations/${incidentId}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_RELATIONSHIPS;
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

  async getReport(incidentId: string): Promise<IncidentReport> {
    try {
      const res = await fetch(`${API_BASE}/reports/${incidentId}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_REPORT;
  }

  async getAuditLogs(): Promise<typeof DEMO_AUDIT_LOGS> {
    return DEMO_AUDIT_LOGS;
  }

  async getShareGrants(): Promise<typeof DEMO_SHARE_GRANTS> {
    return DEMO_SHARE_GRANTS;
  }
}

export const api = new ApiService();
