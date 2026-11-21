# TRACE HER AI - AI/ML System Architecture & Research Methodology
**Document Version:** 1.0.0
**Author:** AI/ML Engineering & Data Science Team

---

## 1. Overview & Research Objectives

The AI/ML subsystem of **TRACE HER AI** is designed as a principled, multi-stage pipeline called the **Digital Evidence Continuity Engine (DECE)**. 

### Core Ethical AI Principles
1. **Indicators, Not Legal Judgments:** The system outputs categorized risk indicators and probabilistic similarities; it never asserts definitive legal guilt, nor does it definitively accuse individuals.
2. **Explainability & Traceability:** Every extracted claim, entity, and correlation score must cite its exact evidence provenance (file hash, visual bounding box, or line number).
3. **Multilingual Nuance:** Harassment against women in India often mixes English with Hindi (Devanagari) and Hinglish (Romanized Hindi slang, slurs, veiled threats, e.g., *"dekh lunga tujhe"*, *"photo leak kar dunga"*). Models must be evaluated on all three registers.
4. **Human-in-the-Loop Authority:** All AI inferences (extracted text, detected entities, suggested correlations, inferred dates) default to a `PENDING` state and require human verification (`CONFIRMED`, `REJECTED`, or `EDITED`).

---

## 2. Model 1: Multilingual Abusive Content Classifier

### 2.1 Research Taxonomy (7 Categories)
1. **Threats & Intimidation:** Explicit or implied physical, reputational, or familial violence (e.g., *"I know where you live"*, *"kal college aana phir batata hoon"*).
2. **Sexual Harassment:** Unsolicited explicit remarks, non-consensual sexualized advances, obscene slurs.
3. **Stalking / Repeated Unwanted Contact:** Signals of surveillance, persistent unwanted messaging despite rejection, tracking movements.
4. **Blackmail & Coercion:** Extortion, threats to expose private material or photos unless demands are met (sextortion indicators).
5. **General Harassment / Slurs:** Systematic insults, derogatory remarks, abusive naming.
6. **Impersonation Indicators:** Clues of fake profile creation, identity theft, unauthorized profile sharing.
7. **Non-Abusive / Unclear:** Benign conversational context, ambiguous messages, or insufficient information.

### 2.2 Baseline Model: TF-IDF + Logistic Regression
To satisfy academic rigor, a fast, interpretable baseline is established before deploying deep transformer models:
- **Feature Extraction:**
  - Word N-grams: $(1, 2)$ with sublinear term frequency scaling.
  - Character N-grams (within word boundaries): `char_wb` $(2, 5)$ to capture phonetic variations and misspelling tricks common in Hinglish (e.g., *kuttiya*, *kutiya*, *kutti*).
- **Classifier:** Multinomial Logistic Regression with $L_2$ regularization, balanced class weights, and calibrated probability estimates via Platt scaling.

### 2.3 Fine-Tuned Multilingual Transformer: MuRIL & XLM-RoBERTa
- **Primary Model Choice:** **MuRIL (Multilingual Representations for Indic Languages)**, pretrained by Google Research on 17 Indic languages and English, including monolingual and transliterated Indic text.
- **Alternative/Ensemble:** **XLM-RoBERTa-base**, robust on cross-lingual transfer.
- **Classification Head:** Linear layer on top of `[CLS]` token with Dropout ($p=0.3$) and Multi-Sample Dropout for stability.
- **Loss Function:** Focal Loss to handle severe class imbalance between benign and severe abuse instances.

### 2.4 Evaluation Metrics
- **Primary Metric:** Macro-averaged $F_1$ score across all 7 classes.
- **Class-level Metrics:** Precision, Recall, $F_1$, and Specificity per class.
- **Cross-Lingual Evaluation:** Sub-scores reported individually on English, pure Hindi (Devanagari), and Hinglish test subsets.
- **Calibration:** Brier Score and Expected Calibration Error (ECE) to ensure model confidence percentages truthfully reflect uncertainty.

---

## 3. Model 2: OCR & Text Normalization Pipeline

### 3.1 OCR Engine: PaddleOCR (Multilingual)
- **Architecture:** DBNet (Differentiable Binarization) text detector + SVTR (Single Visual Model for Text Recognition) recognizer.
- **Language Support:** Latin (English / Hinglish) + Devanagari (Hindi) recognition dictionaries.
- **Preprocessing:**
  - DPI auto-normalization (upscaling low-res chat screenshots to 300 DPI).
  - Adaptive contrast thresholding (CLAHE) to handle dark mode and light mode screenshots.
  - Deskewing and bounding-box orientation correction.
- **Output:** Bounding box coordinates $(x_1, y_1, x_2, y_2)$, extracted string, and character-level recognition confidence score $C_{\text{ocr}} \in [0, 1]$.

### 3.2 Text Normalization & De-Noising
- Hinglish normalization: standardizes elongated character repetitions (e.g., *"pleaaaseeee"* $\rightarrow$ *"please"*, *"krrr"* $\rightarrow$ *"kar"*).
- Leetspeak and symbol de-obfuscation (e.g., *"\$lut"* $\rightarrow$ *"slut"*, *"b!tch"* $\rightarrow$ *"bitch"*).
- Unicode canonicalization (NFKD normalization).

---

## 4. Model 3: Entity Extraction (NER & Pattern Recognition)

### 4.1 Hybrid Architecture
1. **Deterministic Rule Engine (High Precision):**
   - Usernames and Social Handles: `@[\w\.\_]{3,30}`
   - Phone Numbers: E.164 and Indian domestic formats (`+91`, `0`, 10-digit mobile patterns).
   - Email Addresses: RFC 5322 compliant regex.
   - URLs and Shortlinks: `https?://[^\s]+` and platform profile patterns (e.g., `instagram.com/...`).
   - Timestamps & Dates: Multi-format date-time parsers recognizing 12h/24h timestamps (`11:42 PM`, `23:15`, `Yesterday at 4:10 PM`, `DD/MM/YYYY`, `MM-DD-YYYY`).
2. **Contextual Named Entity Recognition (Indic NER):**
   - Identifies named entities (Persons, Organizations, Educational Institutions, Locations) mentioned inside abusive messages.
   - Preserves confidence score $C_{\text{entity}}$ and surrounding context window for human audit.

---

## 5. Model 4: Semantic Similarity Engine

### 5.1 Architecture: Sentence-Transformers
- **Model:** `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` or `paraphrase-multilingual-mpnet-base-v2`.
- **Purpose:** Maps multilingual text into a 384-dimensional dense vector space where semantic equivalences across English, Hindi, and Hinglish cluster together.
  - *Example:* *"I will destroy your reputation"* and *"teri izzat mitti me mila dunga"* have high cosine similarity despite using different alphabets and languages.
- **Metric:** Cosine similarity:
  $$\text{sim}(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|_2 \|\mathbf{v}\|_2}$$

---

## 6. Model 5: Cross-Source Evidence Correlator

### 6.1 Composite Similarity Function $S(A, B)$
The central scoring equation correlating two distinct evidence items $A$ and $B$:

$$S(A, B) = w_1 \cdot U(A, B) + w_2 \cdot T(A, B) + w_3 \cdot M(A, B) + w_4 \cdot C(A, B)$$

Subject to:
$$\sum_{i=1}^4 w_i = 1.0, \quad w_i \ge 0$$

### 6.2 Component Formulations
1. **Identifier Similarity $U(A, B)$:**
   Compares usernames, handles, and display names extracted from $A$ and $B$:
   $$U(A, B) = \max_{u_a \in U_A, u_b \in U_B} \Big( 0.6 \cdot \text{JW}(u_a, u_b) + 0.4 \cdot (1 - \text{NormLev}(u_a, u_b)) \Big)$$
   Where $\text{JW}$ is the Jaro-Winkler similarity (favouring prefix matches like `rohit_kumar_1` and `rohit_kumar_2`), and $\text{NormLev}$ is Normalized Levenshtein distance.
2. **Temporal Proximity $T(A, B)$:**
   Models the likelihood that coordinated harassment occurs in close temporal proximity:
   $$T(A, B) = \exp\left( - \frac{|\Delta t|}{\tau} \right)$$
   Where $\Delta t = |t_A - t_B|$ in hours, and $\tau = 48 \text{ hours}$ (half-life parameter). If timestamps are uncertain, $T(A, B)$ drops to a neutral baseline ($0.2$) with an explicit uncertainty flag.
3. **Semantic Message Similarity $M(A, B)$:**
   Evaluates whether the language, threats, or claims in $A$ and $B$ share identical or paraphrased intent:
   $$M(A, B) = \max(0, \cos(\mathbf{e}_A, \mathbf{e}_B))$$
4. **Contextual Entity Overlap $C(A, B)$:**
   Calculates the Jaccard similarity between extracted entities (URLs, emails, referenced target names):
   $$C(A, B) = \frac{|E_A \cap E_B|}{|E_A \cup E_B|}$$
   If $|E_A \cup E_B| = 0$, $C(A, B) = 0$.

### 6.3 Default Calibrated Weights
- $w_1 = 0.35$ (Username/Handle Similarity)
- $w_2 = 0.20$ (Temporal Proximity)
- $w_3 = 0.30$ (Semantic Message Similarity)
- $w_4 = 0.15$ (Contextual Entity Overlap)

### 6.4 Non-Accusatory Relationship Tiers
- $S(A, B) \ge 0.75$: **High Probabilistic Relationship** (requires user confirmation; flagged as candidate coordinated source).
- $0.50 \le S(A, B) < 0.75$: **Moderate Similarity** (potential connection suggested for manual review).
- $S(A, B) < 0.50$: **Weak / Unrelated** (not displayed in priority suggestions).

---

## 7. Model 6: Timeline Reconstruction & Timestamp Reconciliation

### 7.1 Multi-Tier Timestamp Hierarchy
When reconstructing an incident narrative, timestamps often conflict (e.g., screenshot taken on Nov 10 shows a chat that occurred on Nov 3). DECE establishes a clear precedence hierarchy:

| Priority | Timestamp Source | Certainty Level | Description |
|:---|:---|:---|:---|
| Tier 1 | `OCR_VISIBLE` | High / Documented | Explicit date/time visible inside the message body or header |
| Tier 2 | `METADATA_EXIF` | Medium / Technical | Camera/phone file creation timestamp (subject to forwarding resets) |
| Tier 3 | `USER_SPECIFIED` | Stated / Subjective | Date manually supplied by the user during upload |
| Tier 4 | `AI_INFERRED` | Inferred / Uncertain | Inferred from relative cues (*"yesterday"*, chronological order) |
| Tier 5 | `UPLOAD_TIMESTAMP` | System Anchor | Timestamp when file was ingested into TRACE HER AI vault |

Every timeline event rendered in the UI clearly displays its timestamp source badge so users and investigators understand the chain of evidence.

---

## 8. Datasets & Synthetic Generation Strategy

### 8.1 Research Benchmark Datasets
- **BullyExplain:** Public dataset containing annotated multilingual cyberbullying instances with rationale annotations.
- **HingCB:** Hindi-English code-switched cyberbullying dataset annotated for abusive, offensive, and hate speech.
- **Licensing & Compliance:** Used strictly under academic research terms. No real private user evidence will ever be incorporated into model training pools without explicit, audited opt-in consent.

### 8.2 Synthetic Multi-Source Incident Dataset
Because real multi-platform cyberstalking cases are confidential and sensitive, an academic synthetic benchmark generator is built to evaluate the Cross-Source Correlator:
- Simulates realistic multi-platform campaigns (e.g., an actor using Instagram handle `@target_destroyer`, creating a secondary account `@target_destroyer2`, sending emails from `tdestroyer9@proton.me`, and texting via virtual numbers).
- Produces 200 benchmark test pairs with ground-truth correlation labels to calculate precision, recall, and ROC curves for $S(A, B)$.
