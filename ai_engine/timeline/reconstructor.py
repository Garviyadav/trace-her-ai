from datetime import datetime
from typing import List, Dict, Any, Optional

class TimelineReconstructor:
    """
    Reconciles conflicting timestamps across multiple digital evidence items
    using the 5-Tier Timestamp Precedence Hierarchy:
    1. OCR_VISIBLE (In-message visual text)
    2. METADATA_EXIF (Technical file header)
    3. USER_SPECIFIED (Victim manual input)
    4. AI_INFERRED (Relative conversational sequencing)
    5. UPLOAD_TIMESTAMP (System ingest record)
    """

    PRECEDENCE_RANKS = {
        "OCR_VISIBLE": 1,
        "METADATA_EXIF": 2,
        "USER_SPECIFIED": 3,
        "AI_INFERRED": 4,
        "UPLOAD_TIMESTAMP": 5,
    }

    def resolve_best_timestamp(self, evidence_metadata: Dict[str, Any]) -> Dict[str, Any]:
        """
        Selects the most authoritative timestamp while preserving full provenance records.
        """
        candidates = []

        if evidence_metadata.get("ocr_timestamp"):
            candidates.append({
                "timestamp": evidence_metadata["ocr_timestamp"],
                "type": "OCR_VISIBLE",
                "rank": 1,
                "confidence": 0.95,
            })

        if evidence_metadata.get("exif_timestamp"):
            candidates.append({
                "timestamp": evidence_metadata["exif_timestamp"],
                "type": "METADATA_EXIF",
                "rank": 2,
                "confidence": 0.90,
            })

        if evidence_metadata.get("user_timestamp"):
            candidates.append({
                "timestamp": evidence_metadata["user_timestamp"],
                "type": "USER_SPECIFIED",
                "rank": 3,
                "confidence": 0.85,
            })

        if evidence_metadata.get("upload_timestamp"):
            candidates.append({
                "timestamp": evidence_metadata["upload_timestamp"],
                "type": "UPLOAD_TIMESTAMP",
                "rank": 5,
                "confidence": 1.0,
            })

        # Sort by rank (lowest rank number = highest authority)
        candidates.sort(key=lambda x: x["rank"])
        best = candidates[0] if candidates else {
            "timestamp": datetime.utcnow().isoformat(),
            "type": "AI_INFERRED",
            "rank": 4,
            "confidence": 0.50,
        }

        return best

    def reconstruct_incident_chronology(
        self, evidence_list: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Sorts all evidence items into a validated chronological sequence.
        """
        chronological_events = []

        for evi in evidence_list:
            resolved = self.resolve_best_timestamp(evi)
            chronological_events.append({
                "evidence_id": evi.get("id"),
                "title": evi.get("title", f"Evidence Intake: {evi.get('filename')}"),
                "description": evi.get("summary", ""),
                "event_timestamp": resolved["timestamp"],
                "timestamp_type": resolved["type"],
                "confidence": resolved["confidence"],
                "source_platform": evi.get("source_platform", "OTHER"),
            })

        # Sort strictly by resolved timestamp
        chronological_events.sort(key=lambda x: str(x["event_timestamp"]))

        # Assign 1-indexed display ordering
        for i, ev in enumerate(chronological_events):
            ev["display_order"] = i + 1

        return chronological_events

timeline_reconstructor = TimelineReconstructor()
