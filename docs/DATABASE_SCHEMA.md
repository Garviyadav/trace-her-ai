# TRACE HER AI - Database Schema & ER Specification
**Database:** PostgreSQL 16
**ORM:** SQLAlchemy 2.0 (Declarative with Mapped[T])
**Migration Tool:** Alembic

---

## 1. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ INCIDENTS : owns
    USERS ||--o{ EVIDENCE_ITEMS : uploads
    USERS ||--o{ SHARE_GRANTS : grants
    USERS ||--o{ INSTITUTION_MEMBERSHIPS : belongs_to
    USERS ||--o{ AUDIT_LOGS : performs
    USERS ||--o{ CONSENTS : provides

    INSTITUTIONS ||--o{ INSTITUTION_MEMBERSHIPS : employs
    INSTITUTIONS ||--o{ SHARE_GRANTS : receives_cases

    INCIDENTS ||--o{ EVIDENCE_ITEMS : contains
    INCIDENTS ||--o{ TIMELINE_EVENTS : organizes
    INCIDENTS ||--o{ REPORTS : summarizes
    INCIDENTS ||--o{ SHARE_GRANTS : shared_via

    EVIDENCE_ITEMS ||--o{ EXTRACTIONS : generates
    EVIDENCE_ITEMS ||--o{ EVIDENCE_ENTITIES : mentions
    EVIDENCE_ITEMS ||--o{ EVIDENCE_RELATIONSHIPS : source_rel
    EVIDENCE_ITEMS ||--o{ EVIDENCE_RELATIONSHIPS : target_rel
    EVIDENCE_ITEMS ||--o{ TIMELINE_EVENTS : references

    ENTITIES ||--o{ EVIDENCE_ENTITIES : associates_with

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string role
        string preferred_lang
        boolean mfa_enabled
        string mfa_secret
        datetime created_at
        datetime updated_at
    }

    INSTITUTIONS {
        uuid id PK
        string name
        string institution_type
        string registration_no UK
        string contact_email
        boolean is_verified
        datetime created_at
    }

    INSTITUTION_MEMBERSHIPS {
        uuid id PK
        uuid institution_id FK
        uuid user_id FK
        string staff_role
        string status
        datetime created_at
    }

    INCIDENTS {
        uuid id PK
        uuid user_id FK
        string title
        text description
        string category
        date start_date
        date end_date
        string language_pref
        string status
        datetime created_at
        datetime updated_at
    }

    EVIDENCE_ITEMS {
        uuid id PK
        uuid incident_id FK
        uuid user_id FK
        string original_filename
        string stored_path
        string mime_type
        bigint file_size_bytes
        string sha256_hash
        string source_platform
        string encryption_iv
        string encryption_tag
        datetime upload_timestamp
        datetime captured_timestamp
        string processing_status
        boolean is_archived
    }

    EXTRACTIONS {
        uuid id PK
        uuid evidence_id FK
        string extractor_type
        text raw_text
        text normalized_text
        float ocr_confidence
        string detected_language
        jsonb metadata_json
        string model_version
        boolean user_corrected
        datetime created_at
    }

    ENTITIES {
        uuid id PK
        string entity_type
        string entity_value
        string normalized_value
        string canonical_key UK
        datetime created_at
    }

    EVIDENCE_ENTITIES {
        uuid id PK
        uuid evidence_id FK
        uuid entity_id FK
        float confidence
        text context_snippet
        boolean is_verified
        datetime created_at
    }

    EVIDENCE_RELATIONSHIPS {
        uuid id PK
        uuid source_evidence_id FK
        uuid target_evidence_id FK
        string relationship_type
        float confidence_score
        jsonb score_breakdown_json
        string status
        text user_notes
        datetime created_at
        datetime updated_at
    }

    TIMELINE_EVENTS {
        uuid id PK
        uuid incident_id FK
        uuid evidence_id FK
        string title
        text description
        datetime event_timestamp
        string timestamp_type
        float confidence
        boolean is_verified
        int display_order
        datetime created_at
    }

    REPORTS {
        uuid id PK
        uuid incident_id FK
        uuid user_id FK
        string title
        text executive_summary
        jsonb sections_json
        string status
        int version
        string pdf_storage_path
        datetime generated_at
        datetime approved_at
    }

    SHARE_GRANTS {
        uuid id PK
        uuid incident_id FK
        uuid granter_user_id FK
        uuid grantee_institution_id FK
        uuid grantee_user_id FK
        string permissions
        datetime valid_from
        datetime valid_until
        datetime revoked_at
        string reason
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        string action
        string resource_type
        string resource_id
        string ip_hash
        string user_agent
        jsonb details_json
        datetime created_at
    }

    CONSENTS {
        uuid id PK
        uuid user_id FK
        string consent_type
        string terms_version
        datetime granted_at
        datetime revoked_at
        string ip_hash
    }
```

---

## 2. Table Specifications & Indexes

### 2.1 Table: `users`
- Stores individual users, NGO caseworkers, and institutional administrators.
- `id`: UUID (Primary Key, default `gen_random_uuid()`).
- `email`: VARCHAR(255) UNIQUE, NOT NULL, indexed.
- `password_hash`: VARCHAR(255) NOT NULL (Argon2id format `$argon2id$v=19$m=65536,t=3,p=4$...`).
- `full_name`: VARCHAR(255) NOT NULL.
- `role`: VARCHAR(50) NOT NULL (`INDIVIDUAL`, `INSTITUTION_STAFF`, `INSTITUTION_ADMIN`, `SYSTEM_ADMIN`).
- `preferred_lang`: VARCHAR(10) DEFAULT 'en' (`en`, `hi`, `hinglish`).
- `mfa_enabled`: BOOLEAN DEFAULT FALSE.
- `mfa_secret`: VARCHAR(64) NULL (Encrypted TOTP secret).
- `created_at`, `updated_at`: TIMESTAMPTZ NOT NULL.

### 2.2 Table: `institutions`
- Represents verified colleges, universities, and women's support NGOs.
- `id`: UUID (PK).
- `name`: VARCHAR(255) NOT NULL.
- `institution_type`: VARCHAR(50) NOT NULL (`UNIVERSITY`, `COLLEGE`, `NGO`, `LEGAL_AID`).
- `registration_no`: VARCHAR(100) UNIQUE NOT NULL.
- `contact_email`: VARCHAR(255) NOT NULL.
- `is_verified`: BOOLEAN DEFAULT FALSE.
- `created_at`: TIMESTAMPTZ NOT NULL.

### 2.3 Table: `institution_memberships`
- Maps staff members to institutions with role-based permissions.
- `id`: UUID (PK).
- `institution_id`: UUID (FK -> institutions.id, ON DELETE CASCADE).
- `user_id`: UUID (FK -> users.id, ON DELETE CASCADE).
- `staff_role`: VARCHAR(50) NOT NULL (`CASEWORKER`, `ADMIN`, `SUPERVISOR`).
- `status`: VARCHAR(20) DEFAULT 'ACTIVE' (`INVITED`, `ACTIVE`, `SUSPENDED`).
- Indexes: `ix_inst_members_inst_user (institution_id, user_id)` UNIQUE.

### 2.4 Table: `incidents`
- High-level private workspace representing a distinct case of harassment or abuse.
- `id`: UUID (PK).
- `user_id`: UUID (FK -> users.id, ON DELETE CASCADE). Indexed.
- `title`: VARCHAR(255) NOT NULL.
- `description`: TEXT NULL.
- `category`: VARCHAR(50) NOT NULL (`HARASSMENT`, `CYBERSTALKING`, `THREATS`, `IMPERSONATION`, `BLACKMAIL`, `UNWANTED_CONTACT`, `OTHER`).
- `start_date`: DATE NULL.
- `end_date`: DATE NULL.
- `language_pref`: VARCHAR(10) DEFAULT 'en'.
- `status`: VARCHAR(30) DEFAULT 'ACTIVE' (`ACTIVE`, `ARCHIVED`, `SHARED_FOR_REVIEW`).
- `created_at`, `updated_at`: TIMESTAMPTZ NOT NULL.

### 2.5 Table: `evidence_items`
- Preserved digital evidence artifacts (screenshots, chat exports, documents).
- `id`: UUID (PK).
- `incident_id`: UUID (FK -> incidents.id, ON DELETE CASCADE). Indexed.
- `user_id`: UUID (FK -> users.id, ON DELETE CASCADE). Indexed.
- `original_filename`: VARCHAR(255) NOT NULL.
- `stored_path`: VARCHAR(512) NOT NULL (Object storage path for AES-256 encrypted binary).
- `mime_type`: VARCHAR(100) NOT NULL.
- `file_size_bytes`: BIGINT NOT NULL.
- `sha256_hash`: CHAR(64) NOT NULL. Indexed (`ix_evidence_sha256`).
- `source_platform`: VARCHAR(50) NOT NULL (`INSTAGRAM`, `WHATSAPP`, `TELEGRAM`, `EMAIL`, `SMS`, `CALL_LOG`, `TWITTER_X`, `OTHER`).
- `encryption_iv`: VARCHAR(32) NOT NULL (Base64 hex representation of GCM IV).
- `encryption_tag`: VARCHAR(32) NOT NULL (GCM auth tag).
- `upload_timestamp`: TIMESTAMPTZ DEFAULT NOW().
- `captured_timestamp`: TIMESTAMPTZ NULL (Extracted from metadata/EXIF).
- `processing_status`: VARCHAR(30) DEFAULT 'PENDING' (`PENDING`, `EXTRACTING`, `ANALYZING`, `COMPLETED`, `FAILED`).
- `is_archived`: BOOLEAN DEFAULT FALSE.

### 2.6 Table: `extractions`
- Text and structured content extracted from evidence items.
- `id`: UUID (PK).
- `evidence_id`: UUID (FK -> evidence_items.id, ON DELETE CASCADE). Indexed.
- `extractor_type`: VARCHAR(50) NOT NULL (`PADDLE_OCR`, `PDF_PLUMBER`, `DOCX_PARSER`, `CHAT_PARSER`).
- `raw_text`: TEXT NOT NULL.
- `normalized_text`: TEXT NOT NULL.
- `ocr_confidence`: FLOAT NULL.
- `detected_language`: VARCHAR(20) NOT NULL (`en`, `hi`, `hinglish`, `mixed`).
- `metadata_json`: JSONB DEFAULT '{}' (Stores bounding boxes, character coordinates, OCR tokens).
- `model_version`: VARCHAR(50) NOT NULL.
- `user_corrected`: BOOLEAN DEFAULT FALSE.
- `created_at`: TIMESTAMPTZ DEFAULT NOW().

### 2.7 Table: `entities`
- Global deduplicated normalized entities discovered across evidence.
- `id`: UUID (PK).
- `entity_type`: VARCHAR(50) NOT NULL (`USERNAME`, `HANDLE`, `PHONE`, `EMAIL`, `URL`, `ACCOUNT_ID`, `PERSON_NAME`).
- `entity_value`: VARCHAR(512) NOT NULL.
- `normalized_value`: VARCHAR(512) NOT NULL.
- `canonical_key`: VARCHAR(600) UNIQUE NOT NULL (Composite: `entity_type:normalized_value`). Indexed.
- `created_at`: TIMESTAMPTZ DEFAULT NOW().

### 2.8 Table: `evidence_entities`
- Many-to-many link between evidence items and discovered entities.
- `id`: UUID (PK).
- `evidence_id`: UUID (FK -> evidence_items.id, ON DELETE CASCADE). Indexed.
- `entity_id`: UUID (FK -> entities.id, ON DELETE CASCADE). Indexed.
- `confidence`: FLOAT NOT NULL DEFAULT 1.0.
- `context_snippet`: TEXT NULL.
- `is_verified`: BOOLEAN DEFAULT FALSE.
- `created_at`: TIMESTAMPTZ DEFAULT NOW().
- Constraint: UNIQUE (`evidence_id`, `entity_id`).

### 2.9 Table: `evidence_relationships`
- AI-inferred and user-reviewed connections between evidence pairs.
- `id`: UUID (PK).
- `source_evidence_id`: UUID (FK -> evidence_items.id, ON DELETE CASCADE). Indexed.
- `target_evidence_id`: UUID (FK -> evidence_items.id, ON DELETE CASCADE). Indexed.
- `relationship_type`: VARCHAR(50) NOT NULL (`SHARED_USERNAME`, `SIMILAR_MESSAGE`, `TEMPORAL_PROXIMITY`, `SHARED_URL`, `MULTI_FACTOR_CORRELATION`).
- `confidence_score`: FLOAT NOT NULL (Computed score $S(A, B) \in [0, 1]$).
- `score_breakdown_json`: JSONB NOT NULL (Detailed weights for $U, T, M, C$).
- `status`: VARCHAR(20) DEFAULT 'PENDING' (`PENDING`, `CONFIRMED`, `REJECTED`, `EDITED`).
- `user_notes`: TEXT NULL.
- `created_at`, `updated_at`: TIMESTAMPTZ NOT NULL.
- Constraint: UNIQUE (`source_evidence_id`, `target_evidence_id`, `relationship_type`).

### 2.10 Table: `timeline_events`
- Chronological narrative events synthesized from evidence.
- `id`: UUID (PK).
- `incident_id`: UUID (FK -> incidents.id, ON DELETE CASCADE). Indexed.
- `evidence_id`: UUID (FK -> evidence_items.id, ON DELETE SET NULL). Indexed.
- `title`: VARCHAR(255) NOT NULL.
- `description`: TEXT NOT NULL.
- `event_timestamp`: TIMESTAMPTZ NOT NULL. Indexed.
- `timestamp_type`: VARCHAR(30) NOT NULL (`METADATA_EXIF`, `OCR_VISIBLE`, `USER_SPECIFIED`, `UPLOAD_TIMESTAMP`, `AI_INFERRED`).
- `confidence`: FLOAT DEFAULT 1.0.
- `is_verified`: BOOLEAN DEFAULT FALSE.
- `display_order`: INT NOT NULL DEFAULT 0.
- `created_at`: TIMESTAMPTZ DEFAULT NOW().

### 2.11 Table: `reports`
- Formal structured intelligence summaries.
- `id`: UUID (PK).
- `incident_id`: UUID (FK -> incidents.id, ON DELETE CASCADE). Indexed.
- `user_id`: UUID (FK -> users.id, ON DELETE CASCADE). Indexed.
- `title`: VARCHAR(255) NOT NULL.
- `executive_summary`: TEXT NOT NULL.
- `sections_json`: JSONB NOT NULL (Structured content of all 10 standard report sections).
- `status`: VARCHAR(20) DEFAULT 'DRAFT' (`DRAFT`, `APPROVED`, `EXPORTED`).
- `version`: INT DEFAULT 1.
- `pdf_storage_path`: VARCHAR(512) NULL.
- `generated_at`: TIMESTAMPTZ DEFAULT NOW().
- `approved_at`: TIMESTAMPTZ NULL.

### 2.12 Table: `share_grants`
- Explicit, revocable user authorizations for institutional support.
- `id`: UUID (PK).
- `incident_id`: UUID (FK -> incidents.id, ON DELETE CASCADE). Indexed.
- `granter_user_id`: UUID (FK -> users.id, ON DELETE CASCADE). Indexed.
- `grantee_institution_id`: UUID (FK -> institutions.id, ON DELETE SET NULL). Indexed.
- `grantee_user_id`: UUID (FK -> users.id, ON DELETE SET NULL).
- `permissions`: VARCHAR(30) DEFAULT 'READ_ONLY' (`READ_ONLY`, `COMMENT`, `REPORT_DOWNLOAD`).
- `valid_from`: TIMESTAMPTZ NOT NULL.
- `valid_until`: TIMESTAMPTZ NOT NULL.
- `revoked_at`: TIMESTAMPTZ NULL.
- `reason`: TEXT NULL.

### 2.13 Table: `audit_logs`
- Immutable tamper-evident audit record for all sensitive actions.
- `id`: UUID (PK).
- `user_id`: UUID NULL (FK -> users.id, ON DELETE SET NULL). Indexed.
- `action`: VARCHAR(100) NOT NULL (`EVIDENCE_UPLOAD`, `EVIDENCE_VIEW`, `EVIDENCE_DOWNLOAD`, `EVIDENCE_DELETE`, `CASE_SHARED`, `CASE_REVOKED`, `LOGIN_ATTEMPT`, etc.).
- `resource_type`: VARCHAR(50) NOT NULL (`EVIDENCE`, `INCIDENT`, `REPORT`, `USER`, `SHARE_GRANT`).
- `resource_id`: VARCHAR(100) NOT NULL.
- `ip_hash`: VARCHAR(64) NOT NULL (SHA-256 of IP with daily rotating salt).
- `user_agent`: VARCHAR(255) NULL.
- `details_json`: JSONB DEFAULT '{}' (Stores non-sensitive metadata only; never stores plaintext evidence content).
- `created_at`: TIMESTAMPTZ DEFAULT NOW(). Indexed.

### 2.14 Table: `consents`
- Explicit user consent records for legal compliance and data processing.
- `id`: UUID (PK).
- `user_id`: UUID (FK -> users.id, ON DELETE CASCADE). Indexed.
- `consent_type`: VARCHAR(50) NOT NULL (`EVIDENCE_ANALYSIS_AI`, `INSTITUTION_SHARING`, `TERMS_OF_SERVICE`).
- `terms_version`: VARCHAR(20) NOT NULL.
- `granted_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW().
- `revoked_at`: TIMESTAMPTZ NULL.
- `ip_hash`: VARCHAR(64) NOT NULL.
