import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    String,
    Text,
    Boolean,
    Float,
    Integer,
    BigInteger,
    DateTime,
    Date,
    ForeignKey,
    JSON,
    UniqueConstraint,
    Index,
)
from sqlalchemy.orm import relationship
from app.db.session import Base

def gen_uuid():
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="INDIVIDUAL") # INDIVIDUAL, INSTITUTION_STAFF, INSTITUTION_ADMIN
    preferred_lang = Column(String(10), default="en") # en, hi, hinglish
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String(64), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    incidents = relationship("Incident", back_populates="owner", cascade="all, delete-orphan")
    evidence_items = relationship("EvidenceItem", back_populates="uploader", cascade="all, delete-orphan")
    share_grants = relationship("ShareGrant", back_populates="granter", foreign_keys="ShareGrant.granter_user_id")

class Institution(Base):
    __tablename__ = "institutions"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    name = Column(String(255), nullable=False)
    institution_type = Column(String(50), nullable=False) # UNIVERSITY, COLLEGE, NGO, LEGAL_AID
    registration_no = Column(String(100), unique=True, nullable=False)
    contact_email = Column(String(255), nullable=False)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    memberships = relationship("InstitutionMembership", back_populates="institution", cascade="all, delete-orphan")
    received_grants = relationship("ShareGrant", back_populates="grantee_institution")

class InstitutionMembership(Base):
    __tablename__ = "institution_memberships"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    institution_id = Column(String(36), ForeignKey("institutions.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    staff_role = Column(String(50), nullable=False, default="CASEWORKER") # CASEWORKER, ADMIN, SUPERVISOR
    status = Column(String(20), default="ACTIVE") # ACTIVE, SUSPENDED
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    institution = relationship("Institution", back_populates="memberships")
    __table_args__ = (UniqueConstraint("institution_id", "user_id", name="uq_inst_user"),)

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=False, default="HARASSMENT")
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    language_pref = Column(String(10), default="en")
    status = Column(String(30), default="ACTIVE") # ACTIVE, ARCHIVED, SHARED_FOR_REVIEW
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    owner = relationship("User", back_populates="incidents")
    evidence_items = relationship("EvidenceItem", back_populates="incident", cascade="all, delete-orphan")
    timeline_events = relationship("TimelineEvent", back_populates="incident", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="incident", cascade="all, delete-orphan")
    share_grants = relationship("ShareGrant", back_populates="incident", cascade="all, delete-orphan")

class EvidenceItem(Base):
    __tablename__ = "evidence_items"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    original_filename = Column(String(255), nullable=False)
    stored_path = Column(String(512), nullable=False) # Path to AES-256-GCM encrypted file
    mime_type = Column(String(100), nullable=False)
    file_size_bytes = Column(BigInteger, nullable=False)
    sha256_hash = Column(String(64), nullable=False, index=True) # Integrity digest
    source_platform = Column(String(50), nullable=False, default="OTHER")
    encryption_iv = Column(String(32), nullable=False) # GCM 96-bit IV
    encryption_tag = Column(String(32), nullable=False)
    upload_timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    captured_timestamp = Column(DateTime(timezone=True), nullable=True)
    processing_status = Column(String(30), default="PENDING") # PENDING, EXTRACTING, ANALYZING, COMPLETED, FAILED
    is_archived = Column(Boolean, default=False)

    incident = relationship("Incident", back_populates="evidence_items")
    uploader = relationship("User", back_populates="evidence_items")
    extractions = relationship("Extraction", back_populates="evidence", cascade="all, delete-orphan")
    evidence_entities = relationship("EvidenceEntity", back_populates="evidence", cascade="all, delete-orphan")
    timeline_events = relationship("TimelineEvent", back_populates="evidence")

class Extraction(Base):
    __tablename__ = "extractions"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    evidence_id = Column(String(36), ForeignKey("evidence_items.id", ondelete="CASCADE"), nullable=False, index=True)
    extractor_type = Column(String(50), nullable=False) # PADDLE_OCR, CHAT_PARSER, PDF_PLUMBER
    raw_text = Column(Text, nullable=False)
    normalized_text = Column(Text, nullable=False)
    ocr_confidence = Column(Float, nullable=True)
    detected_language = Column(String(20), nullable=False, default="en") # en, hi, hinglish, mixed
    metadata_json = Column(JSON, default=dict)
    model_version = Column(String(50), nullable=False)
    user_corrected = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    evidence = relationship("EvidenceItem", back_populates="extractions")

class Entity(Base):
    __tablename__ = "entities"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    entity_type = Column(String(50), nullable=False) # USERNAME, PHONE, EMAIL, URL, PERSON
    entity_value = Column(String(512), nullable=False)
    normalized_value = Column(String(512), nullable=False)
    canonical_key = Column(String(600), unique=True, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

class EvidenceEntity(Base):
    __tablename__ = "evidence_entities"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    evidence_id = Column(String(36), ForeignKey("evidence_items.id", ondelete="CASCADE"), nullable=False, index=True)
    entity_id = Column(String(36), ForeignKey("entities.id", ondelete="CASCADE"), nullable=False, index=True)
    confidence = Column(Float, nullable=False, default=1.0)
    context_snippet = Column(Text, nullable=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    evidence = relationship("EvidenceItem", back_populates="evidence_entities")
    entity = relationship("Entity")
    __table_args__ = (UniqueConstraint("evidence_id", "entity_id", name="uq_evidence_entity"),)

class EvidenceRelationship(Base):
    __tablename__ = "evidence_relationships"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    source_evidence_id = Column(String(36), ForeignKey("evidence_items.id", ondelete="CASCADE"), nullable=False, index=True)
    target_evidence_id = Column(String(36), ForeignKey("evidence_items.id", ondelete="CASCADE"), nullable=False, index=True)
    relationship_type = Column(String(50), nullable=False)
    confidence_score = Column(Float, nullable=False) # S(A, B) in [0, 1]
    score_breakdown_json = Column(JSON, nullable=False) # {usernameSim, temporalProximity, semanticMessageSim, entityOverlap}
    status = Column(String(20), default="PENDING") # PENDING, CONFIRMED, REJECTED
    user_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    source_evidence = relationship("EvidenceItem", foreign_keys=[source_evidence_id])
    target_evidence = relationship("EvidenceItem", foreign_keys=[target_evidence_id])
    __table_args__ = (UniqueConstraint("source_evidence_id", "target_evidence_id", "relationship_type", name="uq_evidence_rel"),)

class TimelineEvent(Base):
    __tablename__ = "timeline_events"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    evidence_id = Column(String(36), ForeignKey("evidence_items.id", ondelete="SET NULL"), nullable=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    event_timestamp = Column(DateTime(timezone=True), nullable=False, index=True)
    timestamp_type = Column(String(30), nullable=False) # OCR_VISIBLE, METADATA_EXIF, USER_SPECIFIED, AI_INFERRED, UPLOAD_TIMESTAMP
    confidence = Column(Float, default=1.0)
    is_verified = Column(Boolean, default=False)
    display_order = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    incident = relationship("Incident", back_populates="timeline_events")
    evidence = relationship("EvidenceItem", back_populates="timeline_events")

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    executive_summary = Column(Text, nullable=False)
    sections_json = Column(JSON, nullable=False) # 10 standard report sections
    status = Column(String(20), default="DRAFT") # DRAFT, APPROVED, EXPORTED
    version = Column(Integer, default=1)
    pdf_storage_path = Column(String(512), nullable=True)
    generated_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    approved_at = Column(DateTime(timezone=True), nullable=True)

    incident = relationship("Incident", back_populates="reports")

class ShareGrant(Base):
    __tablename__ = "share_grants"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    granter_user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    grantee_institution_id = Column(String(36), ForeignKey("institutions.id", ondelete="SET NULL"), nullable=True, index=True)
    grantee_user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    permissions = Column(String(30), default="READ_ONLY") # READ_ONLY, COMMENT, REPORT_DOWNLOAD
    valid_from = Column(DateTime(timezone=True), nullable=False)
    valid_until = Column(DateTime(timezone=True), nullable=False)
    revoked_at = Column(DateTime(timezone=True), nullable=True)
    reason = Column(Text, nullable=True)

    incident = relationship("Incident", back_populates="share_grants")
    granter = relationship("User", foreign_keys=[granter_user_id], back_populates="share_grants")
    grantee_institution = relationship("Institution", back_populates="received_grants")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action = Column(String(100), nullable=False) # EVIDENCE_UPLOAD, EVIDENCE_DOWNLOAD, CASE_SHARED, etc.
    resource_type = Column(String(50), nullable=False)
    resource_id = Column(String(100), nullable=False)
    ip_hash = Column(String(64), nullable=False)
    user_agent = Column(String(255), nullable=True)
    details_json = Column(JSON, default=dict) # Zero sensitive evidence content
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)

class Consent(Base):
    __tablename__ = "consents"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    consent_type = Column(String(50), nullable=False) # EVIDENCE_ANALYSIS_AI, INSTITUTION_SHARING
    terms_version = Column(String(20), nullable=False)
    granted_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    revoked_at = Column(DateTime(timezone=True), nullable=True)
    ip_hash = Column(String(64), nullable=False)
