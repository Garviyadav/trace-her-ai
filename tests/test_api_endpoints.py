import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_api_health():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "operational"
    assert data["project"] == "TRACE HER AI"

def test_api_incidents():
    res = client.get("/api/v1/incidents")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert data[0]["title"] == "Coordinated Harassment & Impersonation across Instagram & WhatsApp"

def test_evidence_upload_pipeline():
    file_content = b"Screenshot evidence: @unknown_threat: college me dekh lunga kal"
    res = client.post(
        "/api/v1/evidence/upload",
        data={
            "incident_id": "inc-77a1b2c3-9821-4dca-88bc-aa2938190012",
            "source_platform": "INSTAGRAM",
        },
        files={"file": ("threat_sample.jpg", file_content, "image/jpeg")},
    )
    assert res.status_code == 200
    data = res.json()
    assert "sha256_hash" in data
    assert len(data["sha256_hash"]) == 64
    assert data["detected_language"] == "hinglish"
    assert len(data["abuse_indicators"]) >= 1
    assert data["abuse_indicators"][0]["category"] == "Threats & Intimidation"

def test_correlation_endpoint():
    res = client.get("/api/v1/correlations/inc-77a1b2c3-9821-4dca-88bc-aa2938190012")
    assert res.status_code == 200
    data = res.json()
    assert "sample_calculated_correlation" in data
    assert "composite_score" in data["sample_calculated_correlation"]
    assert "breakdown" in data["sample_calculated_correlation"]
