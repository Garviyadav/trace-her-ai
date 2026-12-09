import io
import json
import csv
from datetime import datetime
from typing import Dict, Any, Optional
from PIL import Image, ExifTags

# Optional imports with graceful runtime loading
try:
    from rapidocr_onnxruntime import RapidOCR
    _rapid_ocr_engine = RapidOCR()
except Exception:
    _rapid_ocr_engine = None

try:
    from pypdf import PdfReader
except Exception:
    PdfReader = None

try:
    from docx import Document as DocxDocument
except Exception:
    DocxDocument = None


class ContentExtractor:
    """
    DECE Stage 3: Multi-Format Content Extraction Engine.
    Supports:
    - Images (JPG, JPEG, PNG, WEBP) via RapidOCR (PaddleOCR ONNX DBNet+SVTR) + Pillow EXIF metadata
    - PDF documents via pypdf
    - DOCX documents via python-docx
    - Chat exports & structured files (TXT, CSV, JSON)
    """

    def _extract_exif_timestamp(self, img: Image.Image) -> Optional[str]:
        try:
            exif_data = img.getexif()
            if not exif_data:
                return None
            for tag_id, value in exif_data.items():
                tag_name = ExifTags.TAGS.get(tag_id, tag_id)
                if tag_name in ("DateTimeOriginal", "DateTimeDigitized", "DateTime") and value:
                    # Convert EXIF format "YYYY:MM:DD HH:MM:SS" to ISO
                    cleaned = str(value).strip()
                    try:
                        dt = datetime.strptime(cleaned, "%Y:%m:%d %H:%M:%S")
                        return dt.isoformat()
                    except ValueError:
                        return cleaned
        except Exception:
            pass
        return None

    def extract_from_image(self, file_bytes: bytes, filename: str, source_platform: str) -> Dict[str, Any]:
        try:
            img = Image.open(io.BytesIO(file_bytes))
        except Exception:
            # Graceful fallback if image header is invalid or plain-text bytes were uploaded with .jpg extension
            decoded = file_bytes.decode("utf-8", errors="ignore").strip()
            printable = decoded if decoded and any(c.isalnum() for c in decoded) else ""
            return {
                "extractor_type": "PADDLE_OCR_FALLBACK",
                "raw_text": printable or f"[Preserved binary image artifact from {source_platform}: {filename}]",
                "ocr_confidence": 0.85 if printable else 0.0,
                "exif_timestamp": None,
                "metadata": {"note": "Unrecognized image encoding; preserved safely."},
            }
        exif_ts = self._extract_exif_timestamp(img)
        width, height = img.size

        # Convert to RGB numpy-friendly bytes or PIL image
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")

        # Upscale low-resolution mobile screenshots for sharper OCR
        if width < 800:
            scale = 2
            img = img.resize((width * scale, height * scale), Image.Resampling.LANCZOS)

        buf = io.BytesIO()
        img.save(buf, format="PNG")
        processed_bytes = buf.getvalue()

        extracted_lines = []
        confidences = []
        blocks = []

        if _rapid_ocr_engine is not None:
            try:
                result, _ = _rapid_ocr_engine(processed_bytes)
                if result:
                    for item in result:
                        bbox, text, conf = item[0], item[1], float(item[2])
                        if text and text.strip():
                            extracted_lines.append(text.strip())
                            confidences.append(conf)
                            blocks.append({
                                "text": text.strip(),
                                "confidence": round(conf, 3),
                                "bbox": bbox,
                            })
            except Exception as e:
                extracted_lines.append(f"[OCR processing fallback for {filename}: {str(e)}]")

        raw_text = "\n".join(extracted_lines).strip()
        avg_conf = sum(confidences) / len(confidences) if confidences else 0.0

        if not raw_text:
            raw_text = (
                f"[Image preserved from {source_platform}: {filename} ({width}x{height}px). "
                f"No readable printed text was detected by OCR; you may add or correct the transcript manually.]"
            )
            avg_conf = 0.0

        return {
            "extractor_type": "PADDLE_OCR_ONNX",
            "raw_text": raw_text,
            "ocr_confidence": round(avg_conf, 3),
            "exif_timestamp": exif_ts,
            "metadata": {
                "image_dimensions": f"{width}x{height}",
                "ocr_blocks_count": len(blocks),
                "ocr_blocks": blocks[:40],
            },
        }

    def extract_from_pdf(self, file_bytes: bytes, filename: str) -> Dict[str, Any]:
        if PdfReader is None:
            return {
                "extractor_type": "PDF_PARSER",
                "raw_text": f"[PDF parser unavailable for {filename}]",
                "ocr_confidence": 0.0,
                "exif_timestamp": None,
                "metadata": {},
            }
        reader = PdfReader(io.BytesIO(file_bytes))
        pages_text = []
        for idx, page in enumerate(reader.pages):
            txt = page.extract_text() or ""
            if txt.strip():
                pages_text.append(txt.strip())

        raw_text = "\n\n".join(pages_text).strip()
        if not raw_text:
            raw_text = f"[Scanned or image-only PDF preserved: {filename} ({len(reader.pages)} pages)]"

        pdf_date = None
        try:
            if reader.metadata and reader.metadata.creation_date:
                pdf_date = reader.metadata.creation_date.isoformat()
        except Exception:
            pass

        return {
            "extractor_type": "PDF_TEXT_EXTRACTOR",
            "raw_text": raw_text,
            "ocr_confidence": 0.99 if pages_text else 0.0,
            "exif_timestamp": pdf_date,
            "metadata": {"page_count": len(reader.pages)},
        }

    def extract_from_docx(self, file_bytes: bytes, filename: str) -> Dict[str, Any]:
        if DocxDocument is None:
            return {
                "extractor_type": "DOCX_PARSER",
                "raw_text": f"[DOCX parser unavailable for {filename}]",
                "ocr_confidence": 0.0,
                "exif_timestamp": None,
                "metadata": {},
            }
        doc = DocxDocument(io.BytesIO(file_bytes))
        parts = [p.text.strip() for p in doc.paragraphs if p.text and p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                row_txt = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_txt:
                    parts.append(row_txt)

        raw_text = "\n".join(parts).strip() or f"[Empty DOCX document preserved: {filename}]"
        return {
            "extractor_type": "DOCX_PARSER",
            "raw_text": raw_text,
            "ocr_confidence": 1.0,
            "exif_timestamp": None,
            "metadata": {"paragraph_count": len(doc.paragraphs)},
        }

    def extract_from_text_or_json(self, file_bytes: bytes, filename: str, mime_type: str) -> Dict[str, Any]:
        text = file_bytes.decode("utf-8", errors="ignore").strip()
        lower_name = filename.lower()

        if lower_name.endswith(".json") or "json" in mime_type.lower():
            try:
                parsed = json.loads(text)
                extracted_msgs = []
                if isinstance(parsed, dict) and isinstance(parsed.get("messages"), list):
                    for msg in parsed["messages"][:200]:
                        sender = msg.get("sender_name") or msg.get("sender") or msg.get("from") or "Unknown"
                        content = msg.get("content") or msg.get("text") or msg.get("body") or ""
                        ts = msg.get("timestamp_ms") or msg.get("date") or msg.get("timestamp") or ""
                        if content:
                            extracted_msgs.append(f"[{ts}] {sender}: {content}")
                elif isinstance(parsed, list):
                    for item in parsed[:200]:
                        if isinstance(item, dict):
                            extracted_msgs.append(" | ".join(f"{k}: {v}" for k, v in item.items() if v))
                        else:
                            extracted_msgs.append(str(item))
                if extracted_msgs:
                    text = "\n".join(extracted_msgs)
            except Exception:
                pass
        elif lower_name.endswith(".csv") or "csv" in mime_type.lower():
            try:
                rows = list(csv.reader(io.StringIO(text)))
                text = "\n".join(" | ".join(r) for r in rows[:250])
            except Exception:
                pass

        return {
            "extractor_type": "CHAT_EXPORT_PARSER",
            "raw_text": text or f"[Empty text export: {filename}]",
            "ocr_confidence": 1.0,
            "exif_timestamp": None,
            "metadata": {"char_count": len(text)},
        }

    def extract(self, file_bytes: bytes, filename: str, mime_type: str, source_platform: str = "OTHER") -> Dict[str, Any]:
        lower_name = (filename or "").lower()
        mime = (mime_type or "").lower()

        if mime.startswith("image/") or lower_name.endswith((".jpg", ".jpeg", ".png", ".webp", ".bmp")):
            return self.extract_from_image(file_bytes, filename, source_platform)
        if mime == "application/pdf" or lower_name.endswith(".pdf"):
            return self.extract_from_pdf(file_bytes, filename)
        if "wordprocessingml" in mime or lower_name.endswith(".docx"):
            return self.extract_from_docx(file_bytes, filename)

        return self.extract_from_text_or_json(file_bytes, filename, mime)


content_extractor = ContentExtractor()
