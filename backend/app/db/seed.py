import os
import uuid
from datetime import datetime, timezone, timedelta
from app.db.session import SessionLocal, engine, Base
from app.models.entities import (
    User,
    Institution,
    InstitutionMembership,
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
    Consent,
)
from app.core.security import get_password_hash, compute_sha256, vault_crypto

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).filter_by(email="priya.sharma@example.edu").first():
        print("Database already contains seed data.")
        db.close()
        return

    print("Seeding database with realistic fictional major project dataset...")

    # 1. User
    priya = User(
        id="usr-f9a8c2d1-44e2-4882-90ab-1c2930415a6b",
        email="priya.sharma@example.edu",
        password_hash=get_password_hash("SecureVaultPassword2026!"),
        full_name="Priya Sharma",
        role="INDIVIDUAL",
        preferred_lang="hinglish",
        mfa_enabled=True,
    )
    db.add(priya)

    # 2. Institution
    du_cell = Institution(
        id="inst-du-cell-01",
        name="Delhi University Women Student Support Cell",
        institution_type="UNIVERSITY",
        registration_no="DU-WSC-2024-8891",
        contact_email="support.cell@du.ac.in",
        is_verified=True,
    )
    db.add(du_cell)

    caseworker_user = User(
        id="usr-ananya-cw",
        email="ananya.mukherjee@du.ac.in",
        password_hash=get_password_hash("CaseworkerPass2026!"),
        full_name="Dr. Ananya Mukherjee",
        role="INSTITUTION_STAFF",
        preferred_lang="en",
    )
    db.add(caseworker_user)

    membership = InstitutionMembership(
        institution_id=du_cell.id,
        user_id=caseworker_user.id,
        staff_role="CASEWORKER",
        status="ACTIVE",
    )
    db.add(membership)

    # 3. Incident
    incident = Incident(
        id="inc-77a1b2c3-9821-4dca-88bc-aa2938190012",
        user_id=priya.id,
        title="Coordinated Harassment & Impersonation across Instagram & WhatsApp",
        description="Repeated unsolicited contact, anonymous vulgar threats in Hinglish, and creation of an unauthorized Instagram impersonation profile using college festival photos.",
        category="CYBERSTALKING",
        start_date=datetime(2026, 11, 4).date(),
        end_date=datetime(2026, 11, 18).date(),
        language_pref="hinglish",
        status="ACTIVE",
    )
    db.add(incident)

    # 4. Evidence Items (Cryptographically preserved)
    evi1_content = b"@shadow_devil_99: dekh agar tu mera phone nahi uthayegi toh college me tera tamasha bana dunga.\nMaine teri saari photos save karke rakhi hai.\nNov 4, 11:42 PM"
    evi1_sha = compute_sha256(evi1_content)
    enc_payload1, iv1, tag1 = vault_crypto.encrypt_evidence_bytes(evi1_content)

    os.makedirs("./vault_storage", exist_ok=True)
    stored1 = "./vault_storage/evi-101.enc"
    with open(stored1, "wb") as f:
        f.write(enc_payload1)

    evi1 = EvidenceItem(
        id="evi-101-ig-threat",
        incident_id=incident.id,
        user_id=priya.id,
        original_filename="Screenshot_20261104_234211_Instagram.jpg",
        stored_path=stored1,
        mime_type="image/jpeg",
        file_size_bytes=len(evi1_content),
        sha256_hash=evi1_sha,
        source_platform="INSTAGRAM",
        encryption_iv=iv1,
        encryption_tag=tag1,
        upload_timestamp=datetime(2026, 11, 5, 15, 0, tzinfo=timezone.utc),
        captured_timestamp=datetime(2026, 11, 4, 23, 42, tzinfo=timezone.utc),
        processing_status="COMPLETED",
    )
    db.add(evi1)

    # Extraction 1
    ext1 = Extraction(
        id="ext-101",
        evidence_id=evi1.id,
        extractor_type="PADDLE_OCR_MULTILINGUAL",
        raw_text=evi1_content.decode(),
        normalized_text=evi1_content.decode().lower(),
        ocr_confidence=0.942,
        detected_language="hinglish",
        metadata_json={
            "abuse_indicators": [
                {"category": "Threats & Intimidation", "confidence": 0.93, "severity": "HIGH"},
                {"category": "Blackmail & Coercion", "confidence": 0.88, "severity": "CRITICAL"},
            ]
        },
        model_version="MuRIL-IndicAbuse-v1.4",
    )
    db.add(ext1)

    evi2_content = b"[06/11/26, 6:20:15 PM] +91 98765 43210: Insta pe block karke bach nahi sakti tu Priya. I know your department timings."
    evi2_sha = compute_sha256(evi2_content)
    enc_payload2, iv2, tag2 = vault_crypto.encrypt_evidence_bytes(evi2_content)
    stored2 = "./vault_storage/evi-102.enc"
    with open(stored2, "wb") as f:
        f.write(enc_payload2)

    evi2 = EvidenceItem(
        id="evi-102-wa-message",
        incident_id=incident.id,
        user_id=priya.id,
        original_filename="WhatsApp_Chat_Export_Unknown_Nov6.txt",
        stored_path=stored2,
        mime_type="text/plain",
        file_size_bytes=len(evi2_content),
        sha256_hash=evi2_sha,
        source_platform="WHATSAPP",
        encryption_iv=iv2,
        encryption_tag=tag2,
        upload_timestamp=datetime(2026, 11, 7, 10, 15, tzinfo=timezone.utc),
        captured_timestamp=datetime(2026, 11, 6, 18, 20, tzinfo=timezone.utc),
        processing_status="COMPLETED",
    )
    db.add(evi2)

    ext2 = Extraction(
        id="ext-102",
        evidence_id=evi2.id,
        extractor_type="CHAT_EXPORT_PARSER",
        raw_text=evi2_content.decode(),
        normalized_text=evi2_content.decode().lower(),
        ocr_confidence=1.0,
        detected_language="hinglish",
        metadata_json={
            "abuse_indicators": [
                {"category": "Stalking & Surveillance", "confidence": 0.91, "severity": "HIGH"},
                {"category": "Repeated Unwanted Contact", "confidence": 0.95, "severity": "HIGH"},
            ]
        },
        model_version="RegexParser-Chat-v2.1",
    )
    db.add(ext2)

    # 5. Evidence Relationship (S(A, B) = 0.84)
    rel = EvidenceRelationship(
        id="rel-001",
        source_evidence_id=evi1.id,
        target_evidence_id=evi2.id,
        relationship_type="CROSS_PLATFORM_CONTINUITY",
        confidence_score=0.84,
        score_breakdown_json={
            "username_similarity": 0.65,
            "temporal_proximity": 0.92,
            "semantic_message_sim": 0.88,
            "entity_overlap": 0.90,
        },
        status="CONFIRMED",
        user_notes="Verified: Texted on WhatsApp right after Instagram block.",
    )
    db.add(rel)

    # 6. Timeline Events
    t1 = TimelineEvent(
        id="time-1",
        incident_id=incident.id,
        evidence_id=evi1.id,
        title="Initial Instagram Threat Received",
        description="Account @shadow_devil_99 sent conditional threat regarding college humiliation and photos.",
        event_timestamp=datetime(2026, 11, 4, 23, 42, tzinfo=timezone.utc),
        timestamp_type="OCR_VISIBLE",
        confidence=0.96,
        is_verified=True,
        display_order=1,
    )
    t2 = TimelineEvent(
        id="time-2",
        incident_id=incident.id,
        title="User Blocked Instagram Handle",
        description="Victim blocked @shadow_devil_99 inside the Instagram app settings.",
        event_timestamp=datetime(2026, 11, 5, 8, 0, tzinfo=timezone.utc),
        timestamp_type="USER_SPECIFIED",
        confidence=1.0,
        is_verified=True,
        display_order=2,
    )
    t3 = TimelineEvent(
        id="time-3",
        incident_id=incident.id,
        evidence_id=evi2.id,
        title="Escalation to WhatsApp Unsolicited Message",
        description="Unknown phone number +91 98765 43210 referenced the Instagram block and victim's department timings.",
        event_timestamp=datetime(2026, 11, 6, 18, 20, 15, tzinfo=timezone.utc),
        timestamp_type="METADATA_EXIF",
        confidence=0.99,
        is_verified=True,
        display_order=3,
    )
    db.add_all([t1, t2, t3])

    # 7. Share Grant
    grant = ShareGrant(
        id="grant-01",
        incident_id=incident.id,
        granter_user_id=priya.id,
        grantee_institution_id=du_cell.id,
        grantee_user_id=caseworker_user.id,
        permissions="READ_ONLY",
        valid_from=datetime.now(timezone.utc),
        valid_until=datetime.now(timezone.utc) + timedelta(days=14),
        reason="Student seeking hostel accommodation safety support.",
    )
    db.add(grant)

    # 8. Audit Log
    audit = AuditLog(
        user_id=priya.id,
        action="DATABASE_SEEDED",
        resource_type="SYSTEM",
        resource_id=incident.id,
        ip_hash="localhost_seed",
        details_json={"note": "Initial demonstration and academic defense dataset initialized."},
    )
    db.add(audit)

    db.commit()
    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
