# TRACE HER AI - Comprehensive Security & Privacy Architecture
**Document Version:** 1.0.0
**Author:** Cybersecurity & Cryptographic Engineering Team

---

## 1. Threat Model & Security Posture

Digital evidence platforms for survivors of cyber harassment operate under hostile threat conditions:
1. **Adversary with local or credential access:** Stalkers or abusive partners attempting to guess passwords, intercept notifications, or view device screens.
2. **Data tampering & repudiation:** Perpetrators claiming screenshots are doctored, out of order, or fabricated.
3. **Institutional leakage:** Rogue staff or compromised university/NGO accounts accessing private student vaults without authorization.
4. **Internal server compromise:** Malicious infrastructure actors or compromised logs exposing sensitive abuse material.
5. **Accidental public exposure:** Misconfigured cloud buckets or public URL leaks.

---

## 2. Cryptographic Architecture

### 2.1 File Storage Envelope Encryption (AES-256-GCM)
Evidence items are protected via two-tier envelope encryption:
- **Master Key (KEK - Key Encryption Key):** A 256-bit key injected via secure environment configuration or hardware security module (HSM).
- **Data Encryption Key (DEK):** A cryptographically secure random 256-bit key (`os.urandom(32)`) generated per evidence upload.
- **Cipher:** AES-256 in Galois/Counter Mode (GCM):
  - Provides confidentiality and authenticated integrity.
  - A unique 96-bit (12-byte) initialization vector (IV) is generated for each file encryption operation.
  - Generates a 128-bit authentication tag verified upon decryption.
- **Decryption Lifecycle:**
  - Files are decrypted strictly in ephemeral server memory during AI processing or when the authorized owner requests a preview/download stream.
  - Decrypted plaintext is never written to temporary disk storage.

### 2.2 Cryptographic Integrity & Chain of Custody (SHA-256)
- The SHA-256 hash digest is computed on the original unencrypted file stream before encryption.
- This digest is stored in the PostgreSQL database alongside file size and upload timestamp.
- **Legal Reality Disclaimer:** The platform clearly informs users and legal teams that a SHA-256 hash proves *integrity* (that the uploaded file has not been altered since being placed into TRACE HER AI), but does not prove *authenticity* (it does not prove the original screenshot was never edited in Photoshop prior to upload).

### 2.3 Password Security & Key Derivation (Argon2id)
- Password hashing conforms to OWASP standards using **Argon2id**:
  - Memory cost: $m = 65,536 \text{ KiB}$ (64 MB)
  - Time iterations: $t = 3$
  - Parallelism: $p = 4$ threads
- Resistant against GPU-accelerated dictionary attacks and side-channel timing attacks.

---

## 3. Access Control, Multi-Tenancy & Share Grants

### 3.1 Strict Tenant Isolation
Every database query in the application repository layer executes with an mandatory ownership filter:
```python
# Guaranteed isolation pattern:
query = select(EvidenceItem).where(
    EvidenceItem.id == evidence_id,
    EvidenceItem.user_id == current_user.id
)
```

### 3.2 Institutional Share Grant Protocol
Universities, colleges, and NGOs cannot browse or discover private vaults. Case sharing operates under the following protocol:
1. **User Initiation:** The survivor clicks *"Share Incident with Institution"* and chooses a registered, verified institution (e.g., University Student Support Cell).
2. **Explicit Scope & Duration:** The user selects permissions (`READ_ONLY` or `COMMENT_AND_REVIEW`) and sets an automatic expiry date (e.g., 7 days, 30 days).
3. **Instant Revocation:** The survivor can revoke access at any second with a single click, immediately invalidating all institutional read tokens.
4. **Audit Trail:** Every institutional view is recorded with timestamp and caseworker ID, visible in the user's audit log.

---

## 4. Privacy-by-Design UI & Zero-Log Policy

### 4.1 Sensitive Content Masking
- The dashboard and vault listings blur or mask sensitive screenshots and extracted vulgar text by default (`Content Blur / Spoiler Shield`).
- Users must explicitly hover or click a *"Show Content"* toggle to view abusive text, preventing visual re-traumatization when browsing the dashboard in public spaces (e.g., libraries, classrooms).

### 4.2 Application Logging Protocol
- Standard application logs (stdout/stderr) are strictly sanitized.
- **Forbidden in logs:**
  - Raw OCR extracted text
  - Chat message contents
  - Perpetrator names, phone numbers, or email addresses
  - Plaintext passwords or session tokens
- **Permitted in logs:**
  - Event names (e.g., `EVIDENCE_INGESTED`, `CORRELATION_COMPUTED`)
  - Resource UUIDs (`evidence_id=a801...`)
  - Execution duration (ms) and error status codes

---

## 5. Non-Negotiable Ethical & Legal Boundaries

TRACE HER AI adheres to strict ethical guardrails:
- **No Covert Surveillance:** The platform does not install background device listeners, track GPS locations without awareness, or spy on third-party devices.
- **No Account Hacking:** It does not bypass two-factor authentication, exploit Instagram/WhatsApp APIs, or scrape unauthorized accounts.
- **No Automated Accusations:** It never generates automated police FIRs or publicly names suspects. All intelligence reports are private drafts for the user and her legal/counselling advisors.
- **Official Emergency Directory:** The application prominently displays verified Indian safety helplines on every page:
  - **National Cyber Crime Reporting Portal:** [https://cybercrime.gov.in/](https://cybercrime.gov.in/)
  - **National Cyber Fraud & Cybercrime Helpline:** `1930`
  - **Women Helpline (All India):** `181`
  - **National Emergency Number:** `112`
