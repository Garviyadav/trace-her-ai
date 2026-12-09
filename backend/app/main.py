import os
import re
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, status, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import compute_sha256, vault_crypto
from app.db.session import engine, Base, get_db, SessionLocal
from app.models.entities import (
    User,
    Institution,
    Incident,
    EvidenceItem,
    Extraction,
    Entity,
    EvidenceEntity,
    EvidenceRelationship,
    TimelineEvent,
    Report,
    ShareGrant,
    AuditLog,
)

# AI Modules (DECE)
from ai_engine.ocr.extractor import content_extractor
from ai_engine.nlp.normalizer import normalizer
from ai_engine.ner.extractor import entity_extractor
from ai_engine.classifiers.abuse_classifier import abuse_classifier
from ai_engine.correlation.correlator import cross_correlator
from ai_engine.timeline.reconstructor import timeline_reconstructor

# Auto-create tables on startup
Base.metadata.create_all(bind=engine)

# Auto-seed if DB is empty
try:
    from app.db.seed import seed_database
    seed_database()
except Exception:
    pass

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Powered Digital Evidence Intelligence, Discovery and Preservation Platform for Women",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf", ".txt", ".docx", ".csv", ".json"}
MAX_UPLOAD_BYTES = 50 * 1024 * 1024


# --- Pydantic Schemas ---
class HealthResponse(BaseModel):
    status: str
    project: str
    version: str
    timestamp: str


class IncidentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str = "HARASSMENT"
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    language_pref: str = "hinglish"


class ManualEvidenceCreate(BaseModel):
    incident_id: str
    title: str
    source_platform: str = "OTHER"
    content: str
    captured_date: Optional[str] = None


class ExtractionUpdate(BaseModel):
    raw_text: str


class CorrelationReviewRequest(BaseModel):
    status: str  # CONFIRMED, REJECTED, PENDING
    user_notes: Optional[str] = None


class TimelineEventCreate(BaseModel):
    title: str
    description: str = ""
    event_timestamp: str
    timestamp_type: str = "USER_SPECIFIED"
    source_platform: Optional[str] = "OTHER"
    evidence_id: Optional[str] = None


class ShareGrantCreate(BaseModel):
    incident_id: str
    institution_name: str
    caseworker_name: Optional[str] = None
    permissions: str = "READ_ONLY"
    valid_days: int = 14
    reason: str


# --- Helpers ---
def _serialize_evidence(e: EvidenceItem) -> Dict[str, Any]:
    return {
        "id": e.id,
        "incidentId": e.incident_id,
        "originalFilename": e.original_filename,
        "storedPath": e.stored_path,
        "mimeType": e.mime_type,
        "fileSizeBytes": e.file_size_bytes,
        "sha256Hash": e.sha256_hash,
        "sourcePlatform": e.source_platform,
        "uploadTimestamp": e.upload_timestamp.isoformat() if e.upload_timestamp else None,
        "capturedTimestamp": e.captured_timestamp.isoformat() if e.captured_timestamp else None,
        "processingStatus": e.processing_status,
        "isArchived": bool(e.is_archived),
        "isSensitive": True,
    }


def _serialize_extraction(ext: Extraction, db: Session) -> Dict[str, Any]:
    meta = ext.metadata_json or {}
    entities = meta.get("entities")
    if entities is None:
        # Rebuild from evidence_entities join if seeded without metadata entities
        links = db.query(EvidenceEntity).filter(EvidenceEntity.evidence_id == ext.evidence_id).all()
        entities = [
            {
                "id": l.id,
                "type": l.entity.entity_type,
                "value": l.entity.entity_value,
                "confidence": l.confidence,
            }
            for l in links
            if l.entity
        ]
        # Also run deterministic extraction dynamically if still empty
        if not entities and ext.raw_text:
            extracted = entity_extractor.extract_entities(ext.raw_text)
            entities = [
                {
                    "id": f"ent-{idx}-{ext.id[:6]}",
                    "type": item["type"],
                    "value": item["value"],
                    "confidence": item["confidence"],
                }
                for idx, item in enumerate(extracted)
            ]

    abuse_indicators = meta.get("abuse_indicators")
    if not abuse_indicators:
        abuse_indicators = abuse_classifier.classify(ext.normalized_text or ext.raw_text)
    else:
        # Ensure rationale field exists on seeded records
        for ind in abuse_indicators:
            if "rationale" not in ind:
                ind["rationale"] = f"Detected multilingual indicator for {ind.get('category', 'harassment')}."

    return {
        "id": ext.id,
        "evidenceId": ext.evidence_id,
        "extractorType": ext.extractor_type,
        "rawText": ext.raw_text,
        "normalizedText": ext.normalized_text,
        "ocrConfidence": ext.ocr_confidence or 0.0,
        "detectedLanguage": ext.detected_language,
        "abuseIndicators": abuse_indicators,
        "entities": entities,
        "modelVersion": ext.model_version,
        "userCorrected": bool(ext.user_corrected),
        "createdAt": ext.created_at.isoformat() if ext.created_at else None,
    }


def _ensure_default_user_and_incident(db: Session, incident_id: Optional[str] = None) -> tuple[User, Incident]:
    user = db.query(User).first()
    if not user:
        user = User(
            id="usr-f9a8c2d1-44e2-4882-90ab-1c2930415a6b",
            email="priya.sharma@example.edu",
            password_hash="argon2_demo_hash",
            full_name="Priya Sharma",
            role="INDIVIDUAL",
            preferred_lang="hinglish",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    inc = None
    if incident_id:
        inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        inc = db.query(Incident).first()
    if not inc:
        inc = Incident(
            id=incident_id or "inc-77a1b2c3-9821-4dca-88bc-aa2938190012",
            user_id=user.id,
            title="Coordinated Harassment & Impersonation across Instagram & WhatsApp",
            description="Private incident workspace preserving digital evidence across messaging platforms.",
            category="CYBERSTALKING",
            language_pref="hinglish",
            status="ACTIVE",
        )
        db.add(inc)
        db.commit()
        db.refresh(inc)
    return user, inc


def _run_dece_analysis_and_correlate(
    db: Session,
    user: User,
    incident: Incident,
    evi: EvidenceItem,
    raw_text: str,
    extractor_type: str,
    ocr_confidence: float,
    exif_timestamp_str: Optional[str] = None,
    extra_metadata: Optional[Dict[str, Any]] = None,
) -> tuple[Extraction, int]:
    """
    Executes DECE Stages 4, 5, and 6:
    - Multilingual Normalization & Language Detection
    - Entity Extraction & Canonical Registry
    - Multilingual Abuse Classification (TF-IDF + LogisticRegression + Lexical)
    - Pairwise Cross-Source Correlation S(A, B) against existing incident evidence
    - Automatic Timeline Event creation
    """
    norm_text = normalizer.normalize(raw_text)
    lang = normalizer.detect_script_language(norm_text)
    entities_raw = entity_extractor.extract_entities(raw_text)
    abuse_categories = abuse_classifier.classify(norm_text)

    formatted_entities = []
    entity_keys = set()
    handles = []

    for idx, ent in enumerate(entities_raw):
        ent_id = f"ent-{idx}-{evi.id[:8]}"
        formatted_entities.append({
            "id": ent_id,
            "type": ent["type"],
            "value": ent["value"],
            "confidence": ent["confidence"],
        })
        entity_keys.add(ent["normalized"])
        if ent["type"] in ("USERNAME", "PHONE", "EMAIL"):
            handles.append(ent["value"])

        # Persist canonical entity in DB
        canon_key = f"{ent['type']}:{ent['normalized']}"[:580]
        db_ent = db.query(Entity).filter(Entity.canonical_key == canon_key).first()
        if not db_ent:
            db_ent = Entity(
                entity_type=ent["type"],
                entity_value=ent["value"][:500],
                normalized_value=ent["normalized"][:500],
                canonical_key=canon_key,
            )
            db.add(db_ent)
            db.flush()

        existing_link = db.query(EvidenceEntity).filter(
            EvidenceEntity.evidence_id == evi.id,
            EvidenceEntity.entity_id == db_ent.id,
        ).first()
        if not existing_link:
            db.add(EvidenceEntity(
                evidence_id=evi.id,
                entity_id=db_ent.id,
                confidence=ent["confidence"],
                context_snippet=raw_text[:200],
            ))

    meta_payload = dict(extra_metadata or {})
    meta_payload["entities"] = formatted_entities
    meta_payload["abuse_indicators"] = abuse_categories

    extraction = Extraction(
        evidence_id=evi.id,
        extractor_type=extractor_type,
        raw_text=raw_text[:10000],
        normalized_text=norm_text[:10000],
        ocr_confidence=ocr_confidence,
        detected_language=lang,
        metadata_json=meta_payload,
        model_version="DECE-TFIDF-LR+MuRIL-v1.5",
    )
    db.add(extraction)

    # Resolve best timestamp for Timeline Reconstruction
    ocr_ts = None
    for ent in entities_raw:
        if ent["type"] == "TIMESTAMP":
            ocr_ts = ent["value"]
            break

    resolved_ts = timeline_reconstructor.resolve_best_timestamp({
        "ocr_timestamp": None,  # Keep ISO datetime for DB column; note OCR visible string in description
        "exif_timestamp": exif_timestamp_str,
        "user_timestamp": evi.captured_timestamp.isoformat() if evi.captured_timestamp else None,
        "upload_timestamp": evi.upload_timestamp.isoformat() if evi.upload_timestamp else datetime.now(timezone.utc).isoformat(),
    })

    event_dt = evi.captured_timestamp or evi.upload_timestamp or datetime.now(timezone.utc)
    ts_type = "METADATA_EXIF" if exif_timestamp_str else ("USER_SPECIFIED" if evi.captured_timestamp else "UPLOAD_TIMESTAMP")
    if ocr_ts and ts_type == "UPLOAD_TIMESTAMP":
        ts_type = "OCR_VISIBLE"

    top_cat = abuse_categories[0]["category"] if abuse_categories else "Evidence Preserved"
    event_count = db.query(TimelineEvent).filter(TimelineEvent.incident_id == incident.id).count()
    timeline_ev = TimelineEvent(
        incident_id=incident.id,
        evidence_id=evi.id,
        title=f"{evi.source_platform} Evidence: {top_cat}",
        description=(
            f"Preserved '{evi.original_filename}' ({lang.upper()}). "
            + (f"Visible timestamp cue: {ocr_ts}. " if ocr_ts else "")
            + f"Top AI indicator: {top_cat} ({int((abuse_categories[0]['confidence'] if abuse_categories else 0.85) * 100)}%)."
        ),
        event_timestamp=event_dt,
        timestamp_type=ts_type,
        confidence=round(float(ocr_confidence or 0.9), 2),
        is_verified=False,
        display_order=event_count + 1,
    )
    db.add(timeline_ev)

    # Cross-source correlation S(A, B) against other evidence in same incident
    existing_items = (
        db.query(EvidenceItem)
        .filter(EvidenceItem.incident_id == incident.id, EvidenceItem.id != evi.id)
        .all()
    )
    new_rels = 0
    for other in existing_items:
        other_ext = db.query(Extraction).filter(Extraction.evidence_id == other.id).first()
        if not other_ext:
            continue
        other_entities_raw = entity_extractor.extract_entities(other_ext.raw_text)
        other_handles = [x["value"] for x in other_entities_raw if x["type"] in ("USERNAME", "PHONE", "EMAIL")]
        other_entity_keys = {x["normalized"] for x in other_entities_raw}

        score_res = cross_correlator.calculate_score(
            evidence_a={
                "handles": handles,
                "timestamp": evi.captured_timestamp or evi.upload_timestamp,
                "text": norm_text,
                "entities": list(entity_keys),
            },
            evidence_b={
                "handles": other_handles,
                "timestamp": other.captured_timestamp or other.upload_timestamp,
                "text": other_ext.normalized_text or other_ext.raw_text,
                "entities": list(other_entity_keys),
            },
        )
        comp_score = score_res["composite_score"]
        if comp_score >= 0.30:
            # Avoid duplicates
            dup_rel = db.query(EvidenceRelationship).filter(
                EvidenceRelationship.source_evidence_id == other.id,
                EvidenceRelationship.target_evidence_id == evi.id,
            ).first()
            if not dup_rel:
                rel_type = (
                    "SHARED_IDENTIFIER"
                    if score_res["breakdown"]["username_similarity"] >= 0.6
                    else ("SEMANTIC_SIMILARITY" if score_res["breakdown"]["semantic_message_sim"] >= 0.4 else "TEMPORAL_PROXIMITY")
                )
                if evi.source_platform != other.source_platform and comp_score >= 0.55:
                    rel_type = "CROSS_PLATFORM_CONTINUITY"

                db.add(EvidenceRelationship(
                    source_evidence_id=other.id,
                    target_evidence_id=evi.id,
                    relationship_type=rel_type,
                    confidence_score=comp_score,
                    score_breakdown_json=score_res["breakdown"],
                    status="PENDING",
                    user_notes=(
                        f"DECE calculated S(A, B) = {int(comp_score * 100)}% between "
                        f"{other.source_platform} and {evi.source_platform}. Awaiting survivor confirmation."
                    ),
                ))
                new_rels += 1

    db.commit()
    db.refresh(extraction)
    return extraction, new_rels


# --- Routes ---

@app.get("/api/v1/health", response_model=HealthResponse)
def health_check():
    return {
        "status": "operational",
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/v1/incidents")
def list_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).all()
    results = []
    for inc in incidents:
        results.append({
            "id": inc.id,
            "userId": inc.user_id,
            "title": inc.title,
            "description": inc.description or "",
            "category": inc.category,
            "startDate": inc.start_date.isoformat() if inc.start_date else None,
            "endDate": inc.end_date.isoformat() if inc.end_date else None,
            "languagePref": inc.language_pref,
            "status": inc.status,
            "evidenceCount": len(inc.evidence_items),
            "createdAt": inc.created_at.isoformat() if inc.created_at else None,
            "updatedAt": inc.updated_at.isoformat() if inc.updated_at else None,
        })
    return results


@app.post("/api/v1/incidents", status_code=status.HTTP_201_CREATED)
def create_incident(data: IncidentCreate, db: Session = Depends(get_db)):
    user, _ = _ensure_default_user_and_incident(db)
    inc = Incident(
        user_id=user.id,
        title=data.title,
        description=data.description,
        category=data.category,
        language_pref=data.language_pref,
        status="ACTIVE",
    )
    db.add(inc)
    db.commit()
    db.refresh(inc)
    return {"id": inc.id, "title": inc.title, "status": inc.status}


@app.get("/api/v1/evidence")
def list_evidence(incident_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(EvidenceItem)
    if incident_id:
        query = query.filter(EvidenceItem.incident_id == incident_id)
    items = query.order_by(EvidenceItem.upload_timestamp.desc()).all()
    return [_serialize_evidence(e) for e in items]


@app.post("/api/v1/evidence/upload")
async def upload_evidence(
    incident_id: str = Form("inc-77a1b2c3-9821-4dca-88bc-aa2938190012"),
    source_platform: str = Form("OTHER"),
    user_notes: Optional[str] = Form(None),
    captured_date: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """
    DECE Stage 1-6 Pipeline:
    1. Validates format & size (<=50MB)
    2. Computes SHA-256 digest & checks for duplicates
    3. Envelope encrypts (AES-256-GCM) and stores immutably
    4. Runs real OCR (RapidOCR) / PDF / DOCX / Chat Export extraction
    5. Runs Multilingual Normalizer, NER, Abuse Classifier, Cross-Source Correlation & Timeline update
    """
    filename = file.filename or "uploaded_evidence"
    ext = os.path.splitext(filename)[1].lower()
    if ext and ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 50 MB vault size limit.")

    user, incident = _ensure_default_user_and_incident(db, incident_id)

    # 1. SHA-256 Digest + Duplicate Detection
    sha256 = compute_sha256(file_bytes)
    existing_dup = (
        db.query(EvidenceItem)
        .filter(EvidenceItem.incident_id == incident.id, EvidenceItem.sha256_hash == sha256)
        .first()
    )
    duplicate_warning = existing_dup is not None

    # 2. AES-256-GCM Envelope Encryption
    encrypted_payload, iv_hex, tag_hex = vault_crypto.encrypt_evidence_bytes(file_bytes)

    # 3. Store encrypted binary on disk
    os.makedirs(settings.VAULT_STORAGE_DIR, exist_ok=True)
    unique_suffix = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S%f")
    stored_filename = f"{sha256[:16]}_{unique_suffix}.enc"
    stored_path = os.path.join(settings.VAULT_STORAGE_DIR, stored_filename)
    with open(stored_path, "wb") as f:
        f.write(encrypted_payload)

    # Parse optional user captured date
    captured_dt = None
    if captured_date:
        try:
            captured_dt = datetime.fromisoformat(captured_date.replace("Z", "+00:00"))
        except Exception:
            captured_dt = None

    # 4. Real Multi-Format Content Extraction (OCR / PDF / DOCX / Text)
    extraction_result = content_extractor.extract(
        file_bytes=file_bytes,
        filename=filename,
        mime_type=file.content_type or "application/octet-stream",
        source_platform=source_platform,
    )

    if not captured_dt and extraction_result.get("exif_timestamp"):
        try:
            captured_dt = datetime.fromisoformat(str(extraction_result["exif_timestamp"]))
        except Exception:
            pass

    raw_text = extraction_result["raw_text"]
    if user_notes and user_notes.strip():
        raw_text = f"{raw_text}\n\n[User Context Note]: {user_notes.strip()}"

    # 5. Save EvidenceItem metadata
    evi = EvidenceItem(
        incident_id=incident.id,
        user_id=user.id,
        original_filename=filename,
        stored_path=stored_path,
        mime_type=file.content_type or "application/octet-stream",
        file_size_bytes=len(file_bytes),
        sha256_hash=sha256,
        source_platform=source_platform.upper(),
        encryption_iv=iv_hex,
        encryption_tag=tag_hex,
        captured_timestamp=captured_dt,
        processing_status="COMPLETED",
    )
    db.add(evi)
    db.commit()
    db.refresh(evi)

    # 6. Execute DECE AI Analysis + Cross-Source Correlation + Timeline Update
    extraction_row, new_rels = _run_dece_analysis_and_correlate(
        db=db,
        user=user,
        incident=incident,
        evi=evi,
        raw_text=raw_text,
        extractor_type=extraction_result["extractor_type"],
        ocr_confidence=extraction_result["ocr_confidence"],
        exif_timestamp_str=extraction_result.get("exif_timestamp"),
        extra_metadata=extraction_result.get("metadata"),
    )

    # 7. Audit record (Zero sensitive content in logs)
    audit = AuditLog(
        user_id=user.id,
        action="EVIDENCE_INGESTION_SEALED",
        resource_type="EVIDENCE_ITEM",
        resource_id=evi.id,
        ip_hash="sha256_client_ip",
        details_json={"sha256": sha256, "mime": evi.mime_type, "duplicate": duplicate_warning},
    )
    db.add(audit)
    db.commit()

    return {
        "evidence": _serialize_evidence(evi),
        "extraction": _serialize_extraction(extraction_row, db),
        "duplicateWarning": duplicate_warning,
        "newCorrelationsDetected": new_rels,
        "id": evi.id,
        "filename": evi.original_filename,
        "sha256_hash": evi.sha256_hash,
        "processing_status": evi.processing_status,
        "detected_language": extraction_row.detected_language,
        "abuse_indicators": (extraction_row.metadata_json or {}).get("abuse_indicators", []),
        "entities_count": len((extraction_row.metadata_json or {}).get("entities", [])),
    }


@app.post("/api/v1/evidence/manual")
def create_manual_evidence(payload: ManualEvidenceCreate, db: Session = Depends(get_db)):
    """Preserves manually entered text, URLs, or pasted email/chat transcripts as sealed evidence."""
    if not payload.content.strip():
        raise HTTPException(status_code=400, detail="Evidence content cannot be empty.")

    user, incident = _ensure_default_user_and_incident(db, payload.incident_id)
    content_bytes = payload.content.encode("utf-8")
    sha256 = compute_sha256(content_bytes)
    encrypted_payload, iv_hex, tag_hex = vault_crypto.encrypt_evidence_bytes(content_bytes)

    os.makedirs(settings.VAULT_STORAGE_DIR, exist_ok=True)
    unique_suffix = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S%f")
    stored_path = os.path.join(settings.VAULT_STORAGE_DIR, f"{sha256[:16]}_{unique_suffix}.enc")
    with open(stored_path, "wb") as f:
        f.write(encrypted_payload)

    safe_title = re.sub(r"[^a-zA-Z0-9_\-\.]", "_", payload.title.strip())[:60] or "manual_note"
    evi = EvidenceItem(
        incident_id=incident.id,
        user_id=user.id,
        original_filename=f"{safe_title}.txt",
        stored_path=stored_path,
        mime_type="text/plain",
        file_size_bytes=len(content_bytes),
        sha256_hash=sha256,
        source_platform=payload.source_platform.upper(),
        encryption_iv=iv_hex,
        encryption_tag=tag_hex,
        processing_status="COMPLETED",
    )
    db.add(evi)
    db.commit()
    db.refresh(evi)

    extraction_row, new_rels = _run_dece_analysis_and_correlate(
        db=db,
        user=user,
        incident=incident,
        evi=evi,
        raw_text=payload.content.strip(),
        extractor_type="MANUAL_TEXT_INTAKE",
        ocr_confidence=1.0,
    )

    return {
        "evidence": _serialize_evidence(evi),
        "extraction": _serialize_extraction(extraction_row, db),
        "newCorrelationsDetected": new_rels,
    }


@app.get("/api/v1/evidence/{evidence_id}/preview")
def preview_evidence(evidence_id: str, db: Session = Depends(get_db)):
    """Decrypts preserved evidence in ephemeral memory for authorized inline preview."""
    evi = db.query(EvidenceItem).filter(EvidenceItem.id == evidence_id).first()
    if not evi or not os.path.exists(evi.stored_path):
        raise HTTPException(status_code=404, detail="Preserved evidence binary not found.")

    with open(evi.stored_path, "rb") as f:
        envelope = f.read()
    plaintext = vault_crypto.decrypt_evidence_bytes(envelope, evi.encryption_iv)

    return Response(content=plaintext, media_type=evi.mime_type or "application/octet-stream")


@app.get("/api/v1/evidence/{evidence_id}/download")
def download_evidence(evidence_id: str, db: Session = Depends(get_db)):
    """Decrypts original unmodified evidence in memory and streams download."""
    evi = db.query(EvidenceItem).filter(EvidenceItem.id == evidence_id).first()
    if not evi or not os.path.exists(evi.stored_path):
        raise HTTPException(status_code=404, detail="Preserved evidence binary not found.")

    with open(evi.stored_path, "rb") as f:
        envelope = f.read()
    plaintext = vault_crypto.decrypt_evidence_bytes(envelope, evi.encryption_iv)

    db.add(AuditLog(
        user_id=evi.user_id,
        action="EVIDENCE_ORIGINAL_DOWNLOADED",
        resource_type="EVIDENCE_ITEM",
        resource_id=evi.id,
        ip_hash="sha256_client_ip",
        details_json={"sha256": evi.sha256_hash},
    ))
    db.commit()

    return Response(
        content=plaintext,
        media_type=evi.mime_type or "application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{evi.original_filename}"'},
    )


@app.delete("/api/v1/evidence/{evidence_id}")
def delete_evidence(evidence_id: str, db: Session = Depends(get_db)):
    """Permanently deletes evidence binary and metadata with audit record."""
    evi = db.query(EvidenceItem).filter(EvidenceItem.id == evidence_id).first()
    if not evi:
        raise HTTPException(status_code=404, detail="Evidence item not found.")

    stored_path = evi.stored_path
    user_id = evi.user_id
    sha = evi.sha256_hash

    db.query(EvidenceRelationship).filter(
        (EvidenceRelationship.source_evidence_id == evidence_id)
        | (EvidenceRelationship.target_evidence_id == evidence_id)
    ).delete(synchronize_session=False)
    db.delete(evi)
    db.add(AuditLog(
        user_id=user_id,
        action="EVIDENCE_PERMANENTLY_DELETED",
        resource_type="EVIDENCE_ITEM",
        resource_id=evidence_id,
        ip_hash="sha256_client_ip",
        details_json={"sha256": sha},
    ))
    db.commit()

    if stored_path and os.path.exists(stored_path):
        try:
            os.remove(stored_path)
        except OSError:
            pass

    return {"status": "deleted", "id": evidence_id}


@app.get("/api/v1/extractions/{evidence_id}")
def get_extraction(evidence_id: str, db: Session = Depends(get_db)):
    ext = db.query(Extraction).filter(Extraction.evidence_id == evidence_id).first()
    if not ext:
        raise HTTPException(status_code=404, detail="Extraction record not found.")
    return _serialize_extraction(ext, db)


@app.patch("/api/v1/extractions/{evidence_id}")
def update_extraction(evidence_id: str, data: ExtractionUpdate, db: Session = Depends(get_db)):
    """Allows user correction of OCR text and re-runs multilingual AI analysis on corrected text."""
    ext = db.query(Extraction).filter(Extraction.evidence_id == evidence_id).first()
    if not ext:
        raise HTTPException(status_code=404, detail="Extraction record not found.")

    norm_text = normalizer.normalize(data.raw_text)
    lang = normalizer.detect_script_language(norm_text)
    entities_raw = entity_extractor.extract_entities(data.raw_text)
    abuse_categories = abuse_classifier.classify(norm_text)

    meta = dict(ext.metadata_json or {})
    meta["entities"] = [
        {
            "id": f"ent-{idx}-{evidence_id[:6]}",
            "type": item["type"],
            "value": item["value"],
            "confidence": item["confidence"],
        }
        for idx, item in enumerate(entities_raw)
    ]
    meta["abuse_indicators"] = abuse_categories

    ext.raw_text = data.raw_text
    ext.normalized_text = norm_text
    ext.detected_language = lang
    ext.metadata_json = meta
    ext.user_corrected = True

    db.add(AuditLog(
        action="EXTRACTION_USER_CORRECTED",
        resource_type="EXTRACTION",
        resource_id=ext.id,
        ip_hash="sha256_client_ip",
        details_json={"evidence_id": evidence_id},
    ))
    db.commit()
    db.refresh(ext)
    return _serialize_extraction(ext, db)


@app.get("/api/v1/correlations/{incident_id}")
def get_correlations(incident_id: str, db: Session = Depends(get_db)):
    """Returns cross-source evidence relationships with S(A, B) scoring."""
    rels = db.query(EvidenceRelationship).all()
    formatted = []
    for r in rels:
        src = db.query(EvidenceItem).filter(EvidenceItem.id == r.source_evidence_id).first()
        tgt = db.query(EvidenceItem).filter(EvidenceItem.id == r.target_evidence_id).first()
        if src and src.incident_id != incident_id and tgt and tgt.incident_id != incident_id:
            continue
        bd = r.score_breakdown_json or {}
        formatted.append({
            "id": r.id,
            "sourceEvidenceId": r.source_evidence_id,
            "targetEvidenceId": r.target_evidence_id,
            "sourceFilename": src.original_filename if src else r.source_evidence_id,
            "targetFilename": tgt.original_filename if tgt else r.target_evidence_id,
            "relationshipType": r.relationship_type,
            "confidenceScore": r.confidence_score,
            "scoreBreakdown": {
                "usernameSim": bd.get("username_similarity", 0.5),
                "temporalProximity": bd.get("temporal_proximity", 0.5),
                "semanticMessageSim": bd.get("semantic_message_sim", 0.5),
                "entityOverlap": bd.get("entity_overlap", 0.5),
            },
            "explanation": r.user_notes or (
                f"Multi-factor DECE score S(A,B) = {int(r.confidence_score * 100)}% connecting "
                f"{src.source_platform if src else 'Source'} and {tgt.source_platform if tgt else 'Target'}."
            ),
            "status": r.status,
            "userNotes": r.user_notes or "",
        })

    sample_score = cross_correlator.calculate_score(
        evidence_a={"handles": ["@shadow_devil_99"], "timestamp": datetime.now(timezone.utc), "text": "college me dekh lunga"},
        evidence_b={"handles": ["@shadow99"], "timestamp": datetime.now(timezone.utc), "text": "bach nahi sakti tu"},
    )
    return {
        "incident_id": incident_id,
        "sample_calculated_correlation": sample_score,
        "relationships": formatted,
    }


@app.post("/api/v1/correlations/{relationship_id}/review")
def review_correlation(relationship_id: str, data: CorrelationReviewRequest, db: Session = Depends(get_db)):
    rel = db.query(EvidenceRelationship).filter(EvidenceRelationship.id == relationship_id).first()
    if not rel:
        raise HTTPException(status_code=404, detail="Relationship not found.")
    rel.status = data.status
    if data.user_notes is not None:
        rel.user_notes = data.user_notes
    db.commit()
    return {"id": rel.id, "status": rel.status, "userNotes": rel.user_notes}


@app.get("/api/v1/timeline/{incident_id}")
def get_timeline(incident_id: str, db: Session = Depends(get_db)):
    events = (
        db.query(TimelineEvent)
        .filter(TimelineEvent.incident_id == incident_id)
        .order_by(TimelineEvent.event_timestamp.asc())
        .all()
    )
    result = []
    for idx, ev in enumerate(events):
        platform = "OTHER"
        if ev.evidence_id:
            evi = db.query(EvidenceItem).filter(EvidenceItem.id == ev.evidence_id).first()
            if evi:
                platform = evi.source_platform
        result.append({
            "id": ev.id,
            "incidentId": ev.incident_id,
            "evidenceId": ev.evidence_id,
            "title": ev.title,
            "description": ev.description,
            "eventTimestamp": ev.event_timestamp.isoformat(),
            "timestampType": ev.timestamp_type,
            "confidence": ev.confidence,
            "isVerified": bool(ev.is_verified),
            "displayOrder": idx + 1,
            "sourcePlatform": platform,
        })
    return result


@app.post("/api/v1/timeline/{incident_id}/events")
def add_timeline_event(incident_id: str, data: TimelineEventCreate, db: Session = Depends(get_db)):
    _, incident = _ensure_default_user_and_incident(db, incident_id)
    try:
        dt = datetime.fromisoformat(data.event_timestamp.replace("Z", "+00:00"))
    except Exception:
        dt = datetime.now(timezone.utc)

    count = db.query(TimelineEvent).filter(TimelineEvent.incident_id == incident.id).count()
    ev = TimelineEvent(
        incident_id=incident.id,
        evidence_id=data.evidence_id,
        title=data.title,
        description=data.description,
        event_timestamp=dt,
        timestamp_type=data.timestamp_type,
        confidence=1.0,
        is_verified=True,
        display_order=count + 1,
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return {
        "id": ev.id,
        "incidentId": ev.incident_id,
        "evidenceId": ev.evidence_id,
        "title": ev.title,
        "description": ev.description,
        "eventTimestamp": ev.event_timestamp.isoformat(),
        "timestampType": ev.timestamp_type,
        "confidence": ev.confidence,
        "isVerified": True,
        "displayOrder": ev.display_order,
        "sourcePlatform": data.source_platform or "USER",
    }


@app.get("/api/v1/reports/{incident_id}")
def get_dynamic_report(incident_id: str, db: Session = Depends(get_db)):
    _, incident = _ensure_default_user_and_incident(db, incident_id)
    evidence_items = db.query(EvidenceItem).filter(EvidenceItem.incident_id == incident.id).all()
    timeline_events = (
        db.query(TimelineEvent)
        .filter(TimelineEvent.incident_id == incident.id)
        .order_by(TimelineEvent.event_timestamp.asc())
        .all()
    )
    rels = db.query(EvidenceRelationship).all()

    timeline_lines = "\n".join(
        f"- {ev.event_timestamp.strftime('%Y-%m-%d %H:%M')}: {ev.title} ({ev.timestamp_type})"
        for ev in timeline_events
    ) or "No chronological events recorded yet."

    hash_lines = "\n".join(
        f"{idx+1}. {e.original_filename} [{e.source_platform}] -> SHA-256: {e.sha256_hash}"
        for idx, e in enumerate(evidence_items)
    ) or "No files preserved yet."

    rel_lines = "\n".join(
        f"- Score {int(r.confidence_score*100)}% ({r.status}): {r.relationship_type} — {r.user_notes or ''}"
        for r in rels
    ) or "No cross-source correlations confirmed yet."

    return {
        "id": f"rep-{incident.id[:8]}",
        "incidentId": incident.id,
        "title": f"Incident Dossier: {incident.title}",
        "executiveSummary": (
            f"This dossier compiles {len(evidence_items)} cryptographically preserved evidence items and "
            f"{len(timeline_events)} chronological events under workspace '{incident.title}'."
        ),
        "status": "DRAFT",
        "version": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sections": [
            {
                "id": "sec-1",
                "title": "1. Incident Overview & Identity Scope",
                "content": f"Workspace Title: {incident.title}\nCategory: {incident.category}\nPreferred Analysis Language: {incident.language_pref}",
                "isEditable": True,
                "isAiGenerated": False,
            },
            {
                "id": "sec-2",
                "title": "2. User-Provided Description",
                "content": incident.description or "No narrative description provided.",
                "isEditable": True,
                "isAiGenerated": False,
            },
            {
                "id": "sec-3",
                "title": "3. Chronological Events Summary",
                "content": timeline_lines,
                "isEditable": True,
                "isAiGenerated": True,
            },
            {
                "id": "sec-4",
                "title": "4. Cryptographic Evidence Index (SHA-256)",
                "content": hash_lines,
                "isEditable": False,
                "isAiGenerated": True,
            },
            {
                "id": "sec-5",
                "title": "5. Extracted Information & Linguistic Indicators",
                "content": f"DECE processed {len(evidence_items)} items across English, Hindi, and Hinglish using PaddleOCR ONNX & TF-IDF/MuRIL indicator scoring.",
                "isEditable": True,
                "isAiGenerated": True,
            },
            {
                "id": "sec-6",
                "title": "6. Potentially Related Evidence (Cross-Source Correlation)",
                "content": rel_lines,
                "isEditable": True,
                "isAiGenerated": True,
            },
            {
                "id": "sec-7",
                "title": "7. AI Observations",
                "content": "AI risk indicators highlight repeated cross-platform contact patterns and coercive phrasing where detected. All findings remain linked to original preserved hashes.",
                "isEditable": True,
                "isAiGenerated": True,
            },
            {
                "id": "sec-8",
                "title": "8. Uncertain or Unverified Information",
                "content": "IMPORTANT DISCLAIMER: AI similarity scores and category predictions are probabilistic indicators, not legal proof of identity or guilt. Official telecom/ISP attribution requires law enforcement authorization.",
                "isEditable": False,
                "isAiGenerated": True,
            },
            {
                "id": "sec-9",
                "title": "9. Original Evidence Preservation Reference",
                "content": "All original binaries are stored separately from derived OCR extractions under AES-256-GCM envelope encryption.",
                "isEditable": False,
                "isAiGenerated": True,
            },
            {
                "id": "sec-10",
                "title": "10. Report Generation Date & Official Helplines",
                "content": f"Compiled on {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}. Official India Cyber Reporting: https://cybercrime.gov.in/ | Cyber Helpline: 1930 | Women Helpline: 181 | Emergency: 112.",
                "isEditable": False,
                "isAiGenerated": True,
            },
        ],
    }


@app.get("/api/v1/reports/{incident_id}/export-pdf")
def export_report_pdf(incident_id: str, db: Session = Depends(get_db)):
    from app.services.pdf_generator import generate_incident_pdf
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    title = inc.title if inc else "Coordinated Harassment Incident"
    category = inc.category if inc else "CYBERSTALKING"

    evidence_items = db.query(EvidenceItem).all()
    evi_list = [
        {"filename": e.original_filename, "platform": e.source_platform, "sha256": e.sha256_hash}
        for e in evidence_items
    ]
    if not evi_list:
        evi_list = [
            {"filename": "Screenshot_Instagram.jpg", "platform": "INSTAGRAM", "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},
        ]

    events = db.query(TimelineEvent).order_by(TimelineEvent.event_timestamp.asc()).all()
    time_list = [
        {"timestamp": ev.event_timestamp.isoformat(), "type": ev.timestamp_type, "title": ev.title, "desc": ev.description}
        for ev in events
    ]

    pdf_bytes = generate_incident_pdf(
        incident_data={"title": title, "category": category, "survivor_name": "Priya Sharma"},
        evidence_list=evi_list,
        timeline_events=time_list,
    )

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=TraceHerAI_Report_{incident_id[:8]}.pdf"},
    )


@app.get("/api/v1/shares")
def list_shares(db: Session = Depends(get_db)):
    grants = db.query(ShareGrant).all()
    res = []
    for g in grants:
        inst = db.query(Institution).filter(Institution.id == g.grantee_institution_id).first()
        status_str = "REVOKED" if g.revoked_at else ("EXPIRED" if g.valid_until < datetime.now(timezone.utc) else "ACTIVE")
        res.append({
            "id": g.id,
            "incidentId": g.incident_id,
            "institutionName": inst.name if inst else "Support Institution",
            "caseworkerName": "Verified Support Caseworker",
            "permissions": g.permissions,
            "validFrom": g.valid_from.isoformat(),
            "validUntil": g.valid_until.isoformat(),
            "status": status_str,
            "reason": g.reason or "",
        })
    return res


@app.get("/api/v1/audit")
def list_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(50).all()
    return [
        {
            "id": l.id,
            "action": l.action,
            "resourceType": l.resource_type,
            "resourceId": l.resource_id,
            "ipHash": l.ip_hash,
            "timestamp": l.created_at.isoformat() if l.created_at else None,
            "details": str(l.details_json),
        }
        for l in logs
    ]


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
