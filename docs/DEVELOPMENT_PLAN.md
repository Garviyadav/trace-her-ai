# TRACE HER AI - Phased Development Roadmap & Risk Analysis
**Document Version:** 1.0.0
**Project Lead:** Full-Stack & AI Systems Architect

---

## 1. Development Phases & Milestones

### Phase 1: Analysis, Planning & Architecture (CURRENT TURN)
- [x] Workspace inspection and environment setup.
- [x] Comprehensive Software Requirements Specification (SRS).
- [x] End-to-end System Architecture & Data Flow design.
- [x] PostgreSQL 14-Table Relational Schema & ER Diagram.
- [x] RESTful API Specification (v1).
- [x] AI/ML Methodology ($S(A, B)$ correlation, 7-class taxonomy, PaddleOCR pipeline, MuRIL evaluation).
- [x] Security Architecture (AES-256-GCM envelope encryption, Argon2id, RBAC, Zero-log policy).
- [x] Technical Risk Assessment & Mitigation Plan.
- [ ] User review and architectural approval.

### Phase 2: Frontend Engineering (Design System & User Interface)
- Next.js 14+ / React / TypeScript scaffolding with Tailwind CSS.
- Design System: Burgundy (`#4A1525`), Warm Ivory (`#FDFBF7`), Muted Rose (`#C27D88`), Antique Gold (`#C89D56`), Charcoal (`#232127`).
- Responsive Layouts: Mobile, Tablet, Laptop, Desktop.
- Core Pages:
  - Landing Page with editorial hero, DECE explainer, interactive FAQ, official cyber helpline footer.
  - Authentication (Sign up, Login, Forgot Password, MFA setup).
  - Main Dashboard (metrics, recent files, pending reviews, security status, zero-exposure content shields).
  - Create Incident Workspace modal/page.
  - Guided Evidence Ingestion & Drag-and-Drop Uploader (with duplicate hash detection).
  - Secure Evidence Vault (filter, search, SHA-256 badges, original-vs-derived badges, previewer).
  - AI Evidence Reader (OCR text, entity chips, categorized risk indicators, user edit mode).
  - Cross-Source Evidence Correlation Graph (React Flow nodes, edges, similarity breakdown, confirm/reject actions).
  - Incident Timeline (chronological cards with timestamp certainty badges).
  - Intelligence & Report Studio (editable 10-section document, PDF preview, user approval).
  - Privacy, Consents & Audit History.
  - Institutional Support Portal (institution profile, caseworker case inbox with explicit grant badges).

### Phase 3: Backend REST Services & Storage
- FastAPI backend framework setup with Pydantic v2 schemas.
- SQLAlchemy 2.0 ORM models for all 14 database tables.
- Database migrations with Alembic.
- Argon2id password hashing and JWT token management with refresh rotation.
- AES-256-GCM envelope encryption service with SHA-256 file hashing.
- File storage abstraction (Local Encrypted Storage + S3/MinIO driver).
- Tenant-isolated CRUD repositories for Incidents, Evidence, and Timeline Events.
- Tamper-evident Audit Logging service.

### Phase 4: AI/ML Engineering & DECE Core
- Multilingual OCR pipeline (PaddleOCR for English and Hindi/Devanagari text).
- Document and chat export parsers (PDF, DOCX, TXT, WhatsApp export format).
- Regex and Indic NER entity extraction engine.
- TF-IDF + Logistic Regression baseline classifier for Hinglish/Hindi/English abuse detection.
- Deep multilingual classifier fine-tuning / evaluation pipeline (MuRIL / XLM-RoBERTa).
- Sentence-Transformers semantic embedding service (`paraphrase-multilingual-MiniLM-L12-v2`).
- Cross-Source Correlator implementing $S(A, B) = w_1 U + w_2 T + w_3 M + w_4 C$.
- Timeline reconciliation algorithm resolving conflicting visual, EXIF, and user dates.
- Synthetic multi-source incident benchmark dataset generation.

### Phase 5: System Integration & End-to-End Pipeline
- Connect Next.js frontend with FastAPI backend APIs.
- Background asynchronous processing of uploaded evidence files.
- Live event streaming or polling for processing status updates.
- ReportLab PDF compilation service generating formal incident intelligence reports.

### Phase 6: Security Verification, Evaluation & Testing
- Unit testing with `pytest` for cryptographic services, $S(A, B)$ formula, and API authorization.
- AI/ML Evaluation: Macro $F_1$, precision, recall, confusion matrix, and OCR character error rate (CER).
- Security audits: Tenant isolation penetration tests, path traversal checks, file size enforcement.
- Front-end integration and responsive usability testing.

### Phase 7: Deployment & Documentation
- Comprehensive `README.md` with step-by-step local setup instructions.
- Environment templates (`.env.example`) with zero exposed secrets.
- Database seeding script with realistic fictional academic scenarios.
- Final academic viva / defense documentation.

---

## 2. Dependencies & Versions

### Frontend (Node.js / React ecosystem)
- `next`: `14.2.x`
- `react`: `^18.3.1`
- `react-dom`: `^18.3.1`
- `typescript`: `^5.4.0`
- `tailwindcss`: `^3.4.0`
- `lucide-react`: `^0.370.0`
- `reactflow`: `^11.11.0`
- `recharts`: `^2.12.0`
- `clsx`: `^2.1.0`
- `tailwind-merge`: `^2.3.0`

### Backend (Python 3.10+ ecosystem)
- `fastapi`: `^0.111.0`
- `uvicorn`: `^0.29.0`
- `pydantic`: `^2.7.0`
- `pydantic-settings`: `^2.2.0`
- `sqlalchemy`: `^2.0.29`
- `alembic`: `^1.13.1`
- `psycopg2-binary`: `^2.9.9` (or `asyncpg`)
- `python-jose`: `^3.3.0`
- `passlib[argon2]`: `^1.7.4`
- `cryptography`: `^42.0.5`
- `python-multipart`: `^0.0.9`
- `reportlab`: `^4.2.0`

### AI/ML & Natural Language Processing
- `torch`: `^2.2.0`
- `transformers`: `^4.40.0`
- `sentence-transformers`: `^2.7.0`
- `paddlepaddle`: `^2.6.0` (or `paddleocr`)
- `scikit-learn`: `^1.4.2`
- `networkx`: `^3.3`
- `pdfplumber`: `^0.11.0`
- `python-docx`: `^1.1.0`
- `numpy`: `^1.26.4`
- `pandas`: `^2.2.2`

---

## 3. Potential Technical Risks & Mitigation Strategies

| Risk | Impact | Likelihood | Mitigation Strategy |
|:---|:---|:---|:---|
| **Low-Resolution / Compressed Screenshots** | Degraded OCR accuracy, dropped usernames | High | Preprocessing pipeline with CLAHE adaptive contrast, resolution upscaling, and an intuitive UI allowing users to manually correct OCR text. |
| **False Positives in Hinglish Abuse Classification** | Inappropriate categorization or undue alarm | Medium | Multilingual models (MuRIL) evaluated with balanced class weights; clear UI indicators that AI outputs are *potential indicators*, not legal conclusions; confidence calibration. |
| **High Memory / Latency of Heavy Transformer Models** | Slow API response times on standard hardware | High | Tiered processing: fast regex and TF-IDF baseline run immediately; heavy transformer inference queued asynchronously; model weights cached in memory. |
| **Evidence Tampering or Leaks** | Compromise of survivor privacy and chain of custody | Critical | AES-256-GCM envelope encryption, SHA-256 cryptographic verification upon decryption, strict tenant isolation in SQL queries, and zero sensitive text in logs. |
| **Ambiguous or Conflicting Timestamps** | Inaccurate chronological narrative | Medium | Explicit 5-tier timestamp taxonomy (`OCR_VISIBLE`, `METADATA_EXIF`, `USER_SPECIFIED`, `AI_INFERRED`, `UPLOAD_TIMESTAMP`), allowing users to adjust ordering directly. |
