# TRACE HER AI - System Architecture & Engineering Specification
**Tagline:** *Find the fragments. Connect the evidence. Keep control.*
**Document Version:** 1.0.0 (Phase 1 Blueprint)
**Author:** Senior Software Architect & Engineering Team

---

## 1. System Overview & Product Philosophy

**TRACE HER AI** is an AI-powered digital evidence intelligence, discovery, and preservation platform engineered specifically to address the challenge of fragmented digital evidence in online harassment, cyberstalking, non-consensual image distribution, threats, impersonation, and blackmail targeting women.

### The Core Problem
In real-world cyber abuse scenarios in India and globally:
1. **Evidence is scattered across silos:** Harassment occurs simultaneously or sequentially across Instagram DMs, WhatsApp chats, Telegram channels, SMS, emails, and phone calls.
2. **Victims rely on unorganized phone galleries:** Screenshots and media files lose timestamp context, chain of custody, and relationship continuity.
3. **Legal and psychological friction:** Reporting to authorities (such as the National Cyber Crime Reporting Portal `cybercrime.gov.in`, Cyber Cell 1930, or Women Helpline 181) requires cohesive documentation that victims are often too traumatized or technically unsupported to assemble.
4. **Hinglish and Romanized Hindi nuances:** Abuse frequently employs mixed-language insults, phonetic slurs, and culturally coded threats that standard English moderation tools miss.

### Core Product Principles
- **User-Centric Custody:** The user retains full control. Evidence is uploaded voluntarily via user selection, exports, and manual inputs. No covert surveillance, no hidden credential harvesting, and no unauthorized account scraping.
- **Evidentiary Integrity:** The original uploaded file is preserved bit-for-bit with cryptographic SHA-256 hashes and AES-256-GCM encryption. It is never modified or overwritten by derived annotations.
- **AI as an Assistant, Not a Judge:** The AI identifies risk indicators, computes similarity scores, extracts entities, and reconstructs timelines—always presenting findings with confidence intervals and requiring user confirmation before finalizing.
- **Institutional Consent Boundary:** Colleges, universities, and NGOs only access cases through explicit, time-limited, revocable share grants initiated by the user.

---

## 2. High-Level Architectural Diagram

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Layer (Responsive Web)"]
        UI_Web["Next.js 14+ / React / TypeScript"]
        Tailwind["Design System (Wine, Warm Ivory, Gold)"]
        ReactFlow["React Flow (Evidence Relationship Graph)"]
        Recharts["Recharts (Timeline & Intelligence Analytics)"]
    end

    subgraph APILayer ["API & Ingestion Gateway"]
        FastAPI["FastAPI REST Services (Python 3.11+)"]
        AuthService["Auth & RBAC (Argon2id + JWT + MFA)"]
        RateLimiter["Rate Limiting & Request Sanitizer"]
        AuditInterceptor["Audit Logging Middleware"]
    end

    subgraph SecurityStorageLayer ["Storage & Cryptographic Integrity"]
        SHA256["SHA-256 Hash Digest Generator"]
        AES256["AES-256-GCM Envelope Encryption"]
        ObjStorage["Private Object Storage (Encrypted Evidence Vault)"]
        PostgresDB[(PostgreSQL 16: Metadata, Entities, Graph)]
    end

    subgraph DECELayer ["Digital Evidence Continuity Engine (DECE)"]
        IngestionWorker["Ingestion & Format Validator"]
        OCREngine["PaddleOCR (Multilingual Hindi/English)"]
        DocParser["Document/Chat Parser (PDF, DOCX, TXT, JSON)"]
        LangDetector["Language Identifier (Hinglish/Hindi/English)"]
        Classifier["Multilingual Abuse Classifier (MuRIL / XLM-R)"]
        EntityExtractor["Regex + Indic NER Extractor"]
        Embedder["Sentence-Transformers (Semantic Embeddings)"]
        CorrelationEngine["Cross-Source Correlator: S(A,B) Scoring"]
        TimelineEngine["Timeline Chronology Reconstructor"]
        ReportEngine["ReportLab Intelligence PDF Generator"]
    end

    UI_Web -->|HTTPS / REST API| FastAPI
    FastAPI --> AuthService
    FastAPI --> RateLimiter
    FastAPI --> AuditInterceptor
    FastAPI --> IngestionWorker

    IngestionWorker --> SHA256
    IngestionWorker --> AES256
    AES256 --> ObjStorage
    IngestionWorker --> PostgresDB

    IngestionWorker --> OCREngine
    IngestionWorker --> DocParser
    OCREngine --> LangDetector
    DocParser --> LangDetector
    LangDetector --> Classifier
    LangDetector --> EntityExtractor
    LangDetector --> Embedder

    Classifier --> CorrelationEngine
    EntityExtractor --> CorrelationEngine
    Embedder --> CorrelationEngine

    CorrelationEngine --> TimelineEngine
    TimelineEngine --> PostgresDB
    CorrelationEngine --> PostgresDB
    TimelineEngine --> ReportEngine
    PostgresDB --> ReportEngine
```

---

## 3. Subsystem Breakdown

### 3.1 Frontend Web Application
- **Framework:** Next.js 14+ (App Router), React 18, TypeScript.
- **Styling & Design System:** Tailwind CSS with custom CSS variables reflecting the brand aesthetic:
  - Deep Burgundy / Wine (`#4A1525` / `#5C1D31`)
  - Warm Ivory (`#FDFBF7` / `#F7F3ED`)
  - Muted Rose (`#C27D88` / `#9E5B66`)
  - Antique Gold (`#C89D56` / `#E5C287`)
  - Charcoal (`#232127` / `#36343B`)
  - Soft Grey (`#ECE9E2` / `#DFDCD5`)
- **Key Client Modules:**
  - `VaultExplorer`: Virtualized grid/table for evidence management, hash verification tags, derived-vs-original badges.
  - `EvidenceReader`: Side-by-side view of original image/document alongside extracted OCR text, confidence scores, detected entities, and edit overrides.
  - `CorrelationGraph`: Interactive node-edge visualization powered by React Flow, enabling users to explore cross-source clusters (e.g., shared Instagram handle `@stalker_xyz` connected to a WhatsApp phone number and Telegram handle).
  - `TimelineBuilder`: Chronological sequence of events color-coded by timestamp certainty (EXIF metadata vs visual screenshot timestamp vs user-entered date).
  - `ReportStudio`: Rich editable draft report interface with live preview and one-click PDF generation via backend ReportLab.

### 3.2 Backend RESTful API Services
- **Framework:** FastAPI with asynchronous ASGI execution (Uvicorn).
- **Validation & Schemas:** Pydantic v2 for input sanitization, file size limits (50MB max per file), MIME type validation, and payload serialization.
- **Authentication & RBAC:**
  - Argon2id password hashing with recommended OWASP memory hardness.
  - JWT tokens with short expiry (15 mins) and sliding refresh tokens.
  - Granular RBAC: `INDIVIDUAL_USER`, `INSTITUTION_ADMIN`, `INSTITUTION_CASEWORKER`, `SYSTEM_ADMIN`.
- **Tenant Isolation:** Enforced at the repository layer. All database queries unconditionally filter by `user_id` or check an active, unexpired record in `share_grants`.

### 3.3 Storage & Cryptographic Preservation Layer
- **Integrity Digest:** Upon upload, an uncompressed byte stream is hashed using SHA-256. This hash is permanently recorded in PostgreSQL alongside file metadata.
- **Envelope Encryption:**
  - Files are encrypted on ingestion using AES-256-GCM.
  - A unique Data Encryption Key (DEK) is generated per evidence item and encrypted under a Key Encryption Key (KEK) managed via environment configuration / HSM.
  - The GCM 96-bit initialization vector (IV) and 128-bit authentication tag are stored with the record.
- **Storage Backend:** S3-compatible object storage (MinIO for development, AWS S3/Cloudflare R2 for production). Files are stored under private paths: `vaults/{user_id}/{incident_id}/{evidence_uuid}.enc`.

### 3.4 Digital Evidence Continuity Engine (DECE) Pipeline
DECE is the technical core executing across 7 discrete stages:
1. **Stage 1 (Ingestion):** MIME validation, malware header checks, SHA-256 calculation, original byte preservation.
2. **Stage 2 (Preservation):** AES-256-GCM encryption, private storage write, metadata persistence, audit event emission.
3. **Stage 3 (Content Extraction):**
   - Images/Screenshots: PaddleOCR multilingual model extracts text, bounding boxes, and confidence.
   - PDFs/DOCX: Text extraction using `pdfplumber` and `python-docx`.
   - Chat Exports: Parsing WhatsApp/Telegram text exports for sender, timestamp, and message content.
4. **Stage 4 (Multilingual AI Analysis):**
   - Language identification: FastText / custom regex heuristics detecting English, Hindi (Devanagari), and Hinglish (Romanized Hindi).
   - Abusive Content Classifier: Fine-tuned MuRIL/XLM-RoBERTa evaluating seven research categories.
5. **Stage 5 (Cross-Source Correlation):** Multi-factor composite similarity engine computing $S(A, B)$.
6. **Stage 6 (Incident Reconstruction):** Chronological timeline synthesis and relationship graph node generation with user verification states (`PENDING`, `CONFIRMED`, `REJECTED`).
7. **Stage 7 (Report Generation):** Compilation of formal, non-judgmental intelligence reports linking every AI observation back to evidence hashes and timestamps.
