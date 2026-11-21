# TRACE HER AI - RESTful API Specification (v1)
**Framework:** FastAPI 0.110+ (OpenAPI 3.1 & Swagger UI)
**Base Path:** `/api/v1`

---

## 1. Authentication & Session Endpoints (`/api/v1/auth`)

### 1.1 `POST /api/v1/auth/signup`
- **Description:** Registers a new individual user or institutional caseworker.
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "full_name": "Priya Sharma",
    "role": "INDIVIDUAL",
    "preferred_lang": "en"
  }
  ```
- **Response:** `201 Created` with user profile summary and JWT token pair.

### 1.2 `POST /api/v1/auth/login`
- **Description:** Authenticates user via Argon2id verification; returns access and refresh tokens.
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Response:** `200 OK`
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "dGhpcy1pcy1hLXJlZnJlc2g...",
    "token_type": "bearer",
    "expires_in": 900,
    "user": {
      "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "email": "user@example.com",
      "full_name": "Priya Sharma",
      "role": "INDIVIDUAL"
    }
  }
  ```

### 1.3 `POST /api/v1/auth/refresh`
- **Description:** Exchanges valid refresh token for a new access token.

### 1.4 `POST /api/v1/auth/logout`
- **Description:** Revokes current session and blacklists token.

---

## 2. Incident Workspaces (`/api/v1/incidents`)

### 2.1 `GET /api/v1/incidents`
- **Description:** Lists all incident workspaces owned by the authenticated user (or shared via active grant).
- **Query Params:** `status`, `category`, `page`, `limit`.

### 2.2 `POST /api/v1/incidents`
- **Description:** Creates a new private incident workspace.
- **Request Body:**
  ```json
  {
    "title": "Unwanted WhatsApp & Instagram Threats",
    "description": "Repeated threatening messages and impersonation attempts received over November 2026.",
    "category": "HARASSMENT",
    "start_date": "2026-11-01",
    "end_date": "2026-11-19",
    "language_pref": "hinglish"
  }
  ```
- **Response:** `201 Created` with incident record.

### 2.3 `GET /api/v1/incidents/{incident_id}`
- **Description:** Retrieves incident details, evidence count, and timeline overview.

### 2.4 `PATCH /api/v1/incidents/{incident_id}`
- **Description:** Updates incident metadata or archives workspace.

---

## 3. Evidence Ingestion & Vault (`/api/v1/evidence`)

### 3.1 `POST /api/v1/evidence/upload`
- **Description:** Uploads one or more evidence files (multipart/form-data) to an incident vault.
- **Form Fields:**
  - `incident_id`: UUID
  - `source_platform`: `INSTAGRAM` | `WHATSAPP` | `TELEGRAM` | `EMAIL` | `SMS` | `OTHER`
  - `captured_date`: Optional ISO date
  - `user_notes`: Optional string
  - `files`: Binary stream (JPG, PNG, WEBP, PDF, TXT, DOCX)
- **Execution:** Generates SHA-256, encrypts using AES-256-GCM, saves to object storage, queues DECE AI processing task.
- **Response:** `202 Accepted` with evidence item IDs and hash receipts.

### 3.2 `GET /api/v1/evidence`
- **Description:** Paginated search and filtering across the user's evidence vault.
- **Query Params:** `incident_id`, `source_platform`, `search_query`, `file_type`, `status`.

### 3.3 `GET /api/v1/evidence/{evidence_id}`
- **Description:** Returns full evidence metadata, SHA-256 hash, extraction details, and entity tags.

### 3.4 `GET /api/v1/evidence/{evidence_id}/download`
- **Description:** Securely decrypts file in-memory and streams the original preserved binary with Content-Disposition headers.

### 3.5 `DELETE /api/v1/evidence/{evidence_id}`
- **Description:** Permanently deletes evidence file from storage and database, recording deletion in audit logs.

---

## 4. DECE Extractions & AI Analysis (`/api/v1/extractions`)

### 4.1 `GET /api/v1/extractions/{evidence_id}`
- **Description:** Returns extracted OCR text, confidence scores, detected language, and categorized abuse indicators.
- **Sample Response:**
  ```json
  {
    "evidence_id": "8a7c2b4e-9102-4fc3-a212-e5b1287c2931",
    "extractor_type": "PADDLE_OCR",
    "raw_text": "@unknown_stalker: tujhe college me dekh lunga\nDate: 12 Nov, 11:42 PM",
    "detected_language": "hinglish",
    "ocr_confidence": 0.942,
    "abuse_indicators": [
      {
        "category": "Threats and Intimidation",
        "confidence": 0.915,
        "rationale": "Direct conditional physical threat in Romanized Hindi ('dekh lunga')."
      }
    ],
    "entities": [
      {"type": "USERNAME", "value": "@unknown_stalker", "confidence": 0.98},
      {"type": "TIMESTAMP", "value": "12 Nov, 11:42 PM", "confidence": 0.95}
    ],
    "user_corrected": false
  }
  ```

### 4.2 `PATCH /api/v1/extractions/{evidence_id}`
- **Description:** Allows user to submit corrections to OCR-extracted text or override entity tags.

---

## 5. Cross-Source Correlations & Relationship Graph (`/api/v1/correlations`)

### 5.1 `GET /api/v1/correlations/{incident_id}`
- **Description:** Fetches all candidate and verified evidence relationships within an incident workspace.
- **Response:** Node-edge graph payload compatible with React Flow, including $S(A,B)$ score breakdowns.

### 5.2 `POST /api/v1/correlations/{relationship_id}/review`
- **Description:** Human-in-the-loop confirmation or rejection of an AI-suggested correlation.
- **Request Body:**
  ```json
  {
    "status": "CONFIRMED",
    "user_notes": "Both accounts used identical threatening phrasing referencing my college department."
  }
  ```

---

## 6. Incident Timeline (`/api/v1/timeline`)

### 6.1 `GET /api/v1/timeline/{incident_id}`
- **Description:** Returns chronological sequence of events with timestamp certainty badges.

### 6.2 `POST /api/v1/timeline/{incident_id}/events`
- **Description:** Allows the user to manually insert a missing contextual event.

### 6.3 `PATCH /api/v1/timeline/events/{event_id}`
- **Description:** Reorders, edits, or verifies a timeline event.

---

## 7. Intelligence & Report Generation (`/api/v1/reports`)

### 7.1 `POST /api/v1/reports/generate`
- **Description:** Assembles an editable draft report covering all 10 required sections.
- **Request Body:** `{"incident_id": "...", "title": "Comprehensive Evidence Summary"}`

### 7.2 `GET /api/v1/reports/{report_id}`
- **Description:** Retrieves structured report JSON for live browser editing and preview.

### 7.3 `PATCH /api/v1/reports/{report_id}`
- **Description:** Saves user modifications and edits to report sections.

### 7.4 `POST /api/v1/reports/{report_id}/export-pdf`
- **Description:** Triggers backend ReportLab compilation; returns downloadable formal PDF document complete with SHA-256 evidence indexes and uncertainty disclaimers.

---

## 8. Institutional Grants & Sharing (`/api/v1/shares`)

### 8.1 `POST /api/v1/shares`
- **Description:** Survivor creates an explicit, time-bounded case grant to a verified institution or counsellor.
- **Request Body:**
  ```json
  {
    "incident_id": "...",
    "grantee_institution_id": "...",
    "permissions": "READ_ONLY",
    "valid_days": 14,
    "reason": "Seeking guidance from University Student Support Cell"
  }
  ```

### 8.2 `POST /api/v1/shares/{grant_id}/revoke`
- **Description:** Immediately revokes institutional access to the incident workspace.
