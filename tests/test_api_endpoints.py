import io
from PIL import Image, ImageDraw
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


def test_evidence_upload_pipeline_text_and_real_ocr_image():
    # 1. Plain text chat export upload
    txt_content = b"Screenshot evidence: @unknown_threat: college me dekh lunga kal"
    res = client.post(
        "/api/v1/evidence/upload",
        data={
            "incident_id": "inc-77a1b2c3-9821-4dca-88bc-aa2938190012",
            "source_platform": "INSTAGRAM",
        },
        files={"file": ("chat_sample.txt", txt_content, "text/plain")},
    )
    assert res.status_code == 200
    data = res.json()
    assert "sha256_hash" in data
    assert len(data["sha256_hash"]) == 64
    assert data["detected_language"] == "hinglish"
    assert len(data["abuse_indicators"]) >= 1
    assert data["abuse_indicators"][0]["category"] == "Threats & Intimidation"

    # 2. Real PNG image generated with Pillow and processed by RapidOCR
    img = Image.new("RGB", (640, 180), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    draw.text((24, 60), "@stalker_99: college me dekh lunga", fill=(10, 10, 10))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    img_bytes = buf.getvalue()

    res_img = client.post(
        "/api/v1/evidence/upload",
        data={
            "incident_id": "inc-77a1b2c3-9821-4dca-88bc-aa2938190012",
            "source_platform": "WHATSAPP",
        },
        files={"file": ("real_screenshot.png", img_bytes, "image/png")},
    )
    assert res_img.status_code == 200
    img_data = res_img.json()
    assert img_data["evidence"]["id"]
    assert img_data["extraction"]["extractorType"] == "PADDLE_OCR_ONNX"
    assert len(img_data["extraction"]["rawText"]) > 0

    # 3. Preview decrypted binary works
    preview_res = client.get(f"/api/v1/evidence/{img_data['evidence']['id']}/preview")
    assert preview_res.status_code == 200
    assert preview_res.content == img_bytes

    # 4. Cleanup test uploaded records so demo DB stays tidy
    client.delete(f"/api/v1/evidence/{data['id']}")
    client.delete(f"/api/v1/evidence/{img_data['id']}")


def test_correlation_endpoint():
    res = client.get("/api/v1/correlations/inc-77a1b2c3-9821-4dca-88bc-aa2938190012")
    assert res.status_code == 200
    data = res.json()
    assert "sample_calculated_correlation" in data
    assert "composite_score" in data["sample_calculated_correlation"]
    assert "breakdown" in data["sample_calculated_correlation"]
