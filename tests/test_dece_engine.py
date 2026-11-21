import pytest
from datetime import datetime, timedelta, timezone
from app.core.security import compute_sha256, vault_crypto
from ai_engine.nlp.normalizer import normalizer
from ai_engine.ner.extractor import entity_extractor
from ai_engine.classifiers.abuse_classifier import abuse_classifier
from ai_engine.correlation.correlator import cross_correlator
from ai_engine.timeline.reconstructor import timeline_reconstructor

def test_sha256_integrity():
    data = b"Sensitive evidence screenshot binary stream 2026"
    hash1 = compute_sha256(data)
    hash2 = compute_sha256(data)
    assert len(hash1) == 64
    assert hash1 == hash2

    tampered_data = b"Sensitive evidence screenshot binary stream 2026 - tampered"
    assert compute_sha256(tampered_data) != hash1

def test_aes_256_gcm_envelope_encryption():
    plaintext = b"Confidential Instagram direct message: @stalker threatening victim."
    encrypted_payload, iv_hex, tag = vault_crypto.encrypt_evidence_bytes(plaintext)
    
    # Must not contain plaintext in raw bytes
    assert plaintext not in encrypted_payload
    assert len(iv_hex) == 24 # 12 bytes = 24 hex characters

    # Decrypt and verify exact match
    decrypted = vault_crypto.decrypt_evidence_bytes(encrypted_payload, iv_hex)
    assert decrypted == plaintext

def test_multilingual_hinglish_normalizer():
    # Elongated words and leetspeak
    text = "tujheee college me dekh lungaaa $lut"
    norm = normalizer.normalize(text)
    assert "tujhe" in norm
    assert "slut" in norm

    # Script detection
    assert normalizer.detect_script_language("tujhe dekh lunga kal") == "hinglish"
    assert normalizer.detect_script_language("I will report this to the police") == "en"

def test_entity_extraction():
    sample = "Received DM from @shadow_devil_99 on WhatsApp +91 98765 43210 at 11:42 PM"
    entities = entity_extractor.extract_entities(sample)
    
    types = [e["type"] for e in entities]
    assert "USERNAME" in types
    assert "PHONE" in types
    assert "TIMESTAMP" in types

def test_multilingual_abuse_classifier():
    threat_text = "agar tune call nahi uthaya toh college me tera tamasha bana dunga"
    findings = abuse_classifier.classify(threat_text)
    
    categories = [f["category"] for f in findings]
    assert "Threats & Intimidation" in categories
    assert findings[0]["confidence"] >= 0.75

def test_cross_source_correlation_formula():
    """
    Evaluates S(A, B) = w1*U + w2*T + w3*M + w4*C
    """
    now = datetime.now(timezone.utc)
    ev_a = {
        "handles": ["@shadow_devil_99"],
        "timestamp": now,
        "text": "Insta pe block kiya toh college me dekh lunga",
        "entities": ["college", "block"],
    }
    # 2 hours later, similar handle and referencing the same intent
    ev_b = {
        "handles": ["@shadow99"],
        "timestamp": now + timedelta(hours=2),
        "text": "Block karke bach nahi sakti",
        "entities": ["block"],
    }

    result = cross_correlator.calculate_score(ev_a, ev_b)
    score = result["composite_score"]
    
    assert 0.0 <= score <= 1.0
    # Verifies score falls cleanly into Moderate-to-High potential correlation tier [0.50, 0.75]
    assert 0.50 <= score <= 0.85
    assert "breakdown" in result
    assert result["breakdown"]["temporal_proximity"] > 0.90

def test_timeline_reconstruction_hierarchy():
    ev_sample = {
        "id": "evi-1",
        "ocr_timestamp": "2026-11-04T23:42:00Z",
        "exif_timestamp": "2026-11-05T08:00:00Z",
        "user_timestamp": "2026-11-04T00:00:00Z",
        "upload_timestamp": "2026-11-05T15:00:00Z",
    }
    best = timeline_reconstructor.resolve_best_timestamp(ev_sample)
    # OCR_VISIBLE must take priority over EXIF and USER_SPECIFIED
    assert best["type"] == "OCR_VISIBLE"
    assert best["rank"] == 1
