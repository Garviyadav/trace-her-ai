import {
  Incident,
  EvidenceItem,
  Extraction,
  EvidenceRelationship,
  TimelineEvent,
  IncidentReport,
  ShareGrant,
  AuditLogItem,
} from "./types";

export const DEMO_USER = {
  id: "usr-f9a8c2d1-44e2-4882-90ab-1c2930415a6b",
  email: "priya.sharma@example.edu",
  fullName: "Priya Sharma (Demo Account)",
  role: "INDIVIDUAL" as const,
  preferredLang: "hinglish" as const,
  mfaEnabled: true,
  createdAt: "2026-11-01T09:30:00Z",
};

export const DEMO_INCIDENT: Incident = {
  id: "inc-77a1b2c3-9821-4dca-88bc-aa2938190012",
  userId: DEMO_USER.id,
  title: "Coordinated Harassment & Impersonation across Instagram & WhatsApp",
  description:
    "Repeated unsolicited contact, anonymous vulgar threats in Hinglish, and creation of an unauthorized Instagram impersonation profile using my college festival photos.",
  category: "CYBERSTALKING",
  startDate: "2026-11-04",
  endDate: "2026-11-18",
  languagePref: "hinglish",
  status: "ACTIVE",
  evidenceCount: 5,
  createdAt: "2026-11-05T14:22:00Z",
  updatedAt: "2026-11-19T11:05:00Z",
};

export const DEMO_EVIDENCE: EvidenceItem[] = [
  {
    id: "evi-101-ig-threat",
    incidentId: DEMO_INCIDENT.id,
    originalFilename: "Screenshot_20261104_234211_Instagram.jpg",
    storedPath: "vaults/usr-f9a8/inc-77a1/evi-101.enc",
    mimeType: "image/jpeg",
    fileSizeBytes: 482150,
    sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    sourcePlatform: "INSTAGRAM",
    uploadTimestamp: "2026-11-05T15:00:00Z",
    capturedTimestamp: "2026-11-04T23:42:00Z",
    processingStatus: "COMPLETED",
    isArchived: false,
    isSensitive: true,
  },
  {
    id: "evi-102-wa-message",
    incidentId: DEMO_INCIDENT.id,
    originalFilename: "WhatsApp_Chat_Export_Unknown_Nov6.txt",
    storedPath: "vaults/usr-f9a8/inc-77a1/evi-102.enc",
    mimeType: "text/plain",
    fileSizeBytes: 12450,
    sha256Hash: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    sourcePlatform: "WHATSAPP",
    uploadTimestamp: "2026-11-07T10:15:00Z",
    capturedTimestamp: "2026-11-06T18:20:00Z",
    processingStatus: "COMPLETED",
    isArchived: false,
    isSensitive: true,
  },
  {
    id: "evi-103-fake-profile",
    incidentId: DEMO_INCIDENT.id,
    originalFilename: "Screenshot_20261110_Impersonation_Profile.png",
    storedPath: "vaults/usr-f9a8/inc-77a1/evi-103.enc",
    mimeType: "image/png",
    fileSizeBytes: 891200,
    sha256Hash: "cca993717d23d8c1c5a93322d7d6b38c35eb6bbd9f26f2f986fb802e3b2e597f",
    sourcePlatform: "INSTAGRAM",
    uploadTimestamp: "2026-11-10T16:45:00Z",
    capturedTimestamp: "2026-11-10T16:30:00Z",
    processingStatus: "COMPLETED",
    isArchived: false,
    isSensitive: true,
  },
  {
    id: "evi-104-threatening-email",
    incidentId: DEMO_INCIDENT.id,
    originalFilename: "Anonymous_Threat_Email_Notice.pdf",
    storedPath: "vaults/usr-f9a8/inc-77a1/evi-104.enc",
    mimeType: "application/pdf",
    fileSizeBytes: 320140,
    sha256Hash: "9b12a8498d5c4b1239ab76d29184fc901842bcda901827461947cbfa91827461",
    sourcePlatform: "EMAIL",
    uploadTimestamp: "2026-11-12T09:10:00Z",
    capturedTimestamp: "2026-11-12T08:50:00Z",
    processingStatus: "COMPLETED",
    isArchived: false,
    isSensitive: true,
  },
  {
    id: "evi-105-sms-warning",
    incidentId: DEMO_INCIDENT.id,
    originalFilename: "SMS_Threat_Capture_Nov15.jpg",
    storedPath: "vaults/usr-f9a8/inc-77a1/evi-105.enc",
    mimeType: "image/jpeg",
    fileSizeBytes: 412000,
    sha256Hash: "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
    sourcePlatform: "SMS",
    uploadTimestamp: "2026-11-16T11:20:00Z",
    capturedTimestamp: "2026-11-15T22:10:00Z",
    processingStatus: "COMPLETED",
    isArchived: false,
    isSensitive: true,
  },
];

export const DEMO_EXTRACTIONS: Record<string, Extraction> = {
  "evi-101-ig-threat": {
    id: "ext-101",
    evidenceId: "evi-101-ig-threat",
    extractorType: "PADDLE_OCR_MULTILINGUAL",
    rawText:
      "@shadow_devil_99: dekh agar tu mera phone nahi uthayegi toh college me tera tamasha bana dunga.\nMaine teri saari photos save karke rakhi hai.\nNov 4, 11:42 PM • Seen",
    normalizedText:
      "@shadow_devil_99: dekh agar tu mera phone nahi uthayegi toh college me tera tamasha bana dunga. maine teri saari photos save karke rakhi hai. Nov 4, 11:42 PM Seen",
    ocrConfidence: 0.942,
    detectedLanguage: "hinglish",
    abuseIndicators: [
      {
        category: "Threats & Intimidation",
        confidence: 0.93,
        rationale: "Direct conditional threat in Hinglish referencing public humiliation ('college me tamasha bana dunga').",
        severity: "HIGH",
      },
      {
        category: "Blackmail & Coercion",
        confidence: 0.88,
        rationale: "Coercive leverage using retained personal photographs ('saari photos save karke rakhi hai').",
        severity: "CRITICAL",
      },
    ],
    entities: [
      { id: "ent-1", type: "USERNAME", value: "@shadow_devil_99", confidence: 0.99 },
      { id: "ent-2", type: "TIMESTAMP", value: "Nov 4, 11:42 PM", confidence: 0.96 },
    ],
    modelVersion: "MuRIL-IndicAbuse-v1.4",
    userCorrected: false,
    createdAt: "2026-11-05T15:02:10Z",
  },
  "evi-102-wa-message": {
    id: "ext-102",
    evidenceId: "evi-102-wa-message",
    extractorType: "CHAT_EXPORT_PARSER",
    rawText:
      "[06/11/26, 6:20:15 PM] +91 98765 43210: Insta pe block karke bach nahi sakti tu Priya. I know your department timings.",
    normalizedText:
      "+91 98765 43210: Insta pe block karke bach nahi sakti tu Priya. I know your department timings.",
    ocrConfidence: 1.0,
    detectedLanguage: "hinglish",
    abuseIndicators: [
      {
        category: "Stalking & Surveillance",
        confidence: 0.91,
        rationale: "Knowledge of victim's physical whereabouts and department schedule ('department timings').",
        severity: "HIGH",
      },
      {
        category: "Repeated Unwanted Contact",
        confidence: 0.95,
        rationale: "Explicit admission of bypassing previous blocking on Instagram ('Insta pe block karke bach nahi sakti').",
        severity: "HIGH",
      },
    ],
    entities: [
      { id: "ent-3", type: "PHONE", value: "+91 98765 43210", confidence: 1.0 },
      { id: "ent-4", type: "PERSON", value: "Priya", confidence: 0.98 },
      { id: "ent-5", type: "TIMESTAMP", value: "06/11/26, 6:20:15 PM", confidence: 1.0 },
    ],
    modelVersion: "RegexParser-Chat-v2.1",
    userCorrected: false,
    createdAt: "2026-11-07T10:16:00Z",
  },
};

export const DEMO_RELATIONSHIPS: EvidenceRelationship[] = [
  {
    id: "rel-001",
    sourceEvidenceId: "evi-101-ig-threat",
    targetEvidenceId: "evi-102-wa-message",
    sourceFilename: "Screenshot_20261104_234211_Instagram.jpg",
    targetFilename: "WhatsApp_Chat_Export_Unknown_Nov6.txt",
    relationshipType: "CROSS_PLATFORM_CONTINUITY",
    confidenceScore: 0.84,
    scoreBreakdown: {
      usernameSim: 0.65, // U
      temporalProximity: 0.92, // T (within 42 hours)
      semanticMessageSim: 0.88, // M (shared threat syntax)
      entityOverlap: 0.90, // C (references 'Insta block' and 'college department')
    },
    explanation:
      "High probability cross-platform link: WhatsApp message sent 42 hours after Instagram block explicitly states 'Insta pe block karke bach nahi sakti' and continues college schedule surveillance.",
    status: "CONFIRMED",
    userNotes: "Verified: sender texted on WhatsApp immediately after I blocked @shadow_devil_99 on Instagram.",
  },
  {
    id: "rel-002",
    sourceEvidenceId: "evi-101-ig-threat",
    targetEvidenceId: "evi-103-fake-profile",
    sourceFilename: "Screenshot_20261104_234211_Instagram.jpg",
    targetFilename: "Screenshot_20261110_Impersonation_Profile.png",
    relationshipType: "IDENTIFIER_SIMILARITY",
    confidenceScore: 0.78,
    scoreBreakdown: {
      usernameSim: 0.82, // U (@shadow_devil_99 vs @priya_sharma_shadow99)
      temporalProximity: 0.74, // T (6 days later)
      semanticMessageSim: 0.72, // M
      entityOverlap: 0.85, // C
    },
    explanation:
      "Moderate-high similarity: Fake account handle incorporates identical keyword 'shadow99' and bio references threats made in evidence #101.",
    status: "PENDING",
    userNotes: "Pending confirmation by user.",
  },
];

export const DEMO_TIMELINE: TimelineEvent[] = [
  {
    id: "time-1",
    incidentId: DEMO_INCIDENT.id,
    evidenceId: "evi-101-ig-threat",
    title: "Initial Instagram Threat Received",
    description: "Account @shadow_devil_99 sent conditional threat regarding college humiliation and photos.",
    eventTimestamp: "2026-11-04T23:42:00Z",
    timestampType: "OCR_VISIBLE",
    confidence: 0.96,
    isVerified: true,
    displayOrder: 1,
    sourcePlatform: "INSTAGRAM",
  },
  {
    id: "time-2",
    incidentId: DEMO_INCIDENT.id,
    title: "User Blocked Instagram Handle",
    description: "Victim blocked @shadow_devil_99 inside the Instagram app settings.",
    eventTimestamp: "2026-11-05T08:00:00Z",
    timestampType: "USER_SPECIFIED",
    confidence: 1.0,
    isVerified: true,
    displayOrder: 2,
    sourcePlatform: "INSTAGRAM",
  },
  {
    id: "time-3",
    incidentId: DEMO_INCIDENT.id,
    evidenceId: "evi-102-wa-message",
    title: "Escalation to WhatsApp Unsolicited Message",
    description: "Unknown phone number +91 98765 43210 referenced the Instagram block and victim's department timings.",
    eventTimestamp: "2026-11-06T18:20:15Z",
    timestampType: "METADATA_EXIF",
    confidence: 0.99,
    isVerified: true,
    displayOrder: 3,
    sourcePlatform: "WHATSAPP",
  },
  {
    id: "time-4",
    incidentId: DEMO_INCIDENT.id,
    evidenceId: "evi-103-fake-profile",
    title: "Creation of Unauthorized Impersonation Account",
    description: "Fake Instagram account @priya_sharma_shadow99 reported by friends with festival photos.",
    eventTimestamp: "2026-11-10T16:30:00Z",
    timestampType: "OCR_VISIBLE",
    confidence: 0.95,
    isVerified: true,
    displayOrder: 4,
    sourcePlatform: "INSTAGRAM",
  },
  {
    id: "time-5",
    incidentId: DEMO_INCIDENT.id,
    evidenceId: "evi-104-threatening-email",
    title: "Anonymous Threat Letter to Student Email",
    description: "ProtonMail sender demand letter threatening photo circulation to department faculty.",
    eventTimestamp: "2026-11-12T08:50:00Z",
    timestampType: "METADATA_EXIF",
    confidence: 0.98,
    isVerified: true,
    displayOrder: 5,
    sourcePlatform: "EMAIL",
  },
];

export const DEMO_REPORT: IncidentReport = {
  id: "rep-001",
  incidentId: DEMO_INCIDENT.id,
  title: "Incident Dossier: Coordinated Cyberstalking and Extortion Campaign",
  executiveSummary:
    "This dossier compiles 5 preserved digital evidence items documenting a multi-platform harassment campaign spanning November 4 to November 18, 2026. The Digital Evidence Continuity Engine (DECE) identified strong cross-platform continuity between an Instagram handle (@shadow_devil_99) and a WhatsApp mobile contact (+91 98765 43210), evidencing persistent unwanted contact and escalation to unauthorized impersonation.",
  status: "DRAFT",
  version: 1,
  generatedAt: "2026-11-19T10:30:00Z",
  sections: [
    {
      id: "sec-1",
      title: "1. Incident Overview & Identity Scope",
      content:
        "The victim, Priya Sharma, reports systematic unwanted contact initiating on Instagram DMs and transferring to personal WhatsApp and student email following initial blocking actions.",
      isEditable: true,
      isAiGenerated: false,
    },
    {
      id: "sec-2",
      title: "2. User-Provided Narrative",
      content:
        "On Nov 4, an anonymous account messaged me threatening to cause a scene at my college department unless I answered calls. When I blocked the account, I received a WhatsApp message from an unknown number acknowledging the block and naming my exact classroom timetable.",
      isEditable: true,
      isAiGenerated: false,
    },
    {
      id: "sec-3",
      title: "3. Chronological Events Summary",
      content:
        "- 2026-11-04 23:42:00: Initial Instagram Threat Received (@shadow_devil_99)\n- 2026-11-05 08:00:00: User Blocked Instagram Handle\n- 2026-11-06 18:20:15: Escalation to WhatsApp (+91 98765 43210)\n- 2026-11-10 16:30:00: Impersonation Account Created\n- 2026-11-12 08:50:00: Anonymous Extortion Notice Received via Email",
      isEditable: true,
      isAiGenerated: true,
    },
    {
      id: "sec-4",
      title: "4. Cryptographic Evidence Index",
      content:
        "All 5 files are preserved in encrypted vault storage. SHA-256 integrity digests:\n1. Screenshot_20261104_234211_Instagram.jpg -> e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855\n2. WhatsApp_Chat_Export_Unknown_Nov6.txt -> 8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4\n3. Screenshot_20261110_Impersonation_Profile.png -> cca993717d23d8c1c5a93322d7d6b38c35eb6bbd9f26f2f986fb802e3b2e597f",
      isEditable: false,
      isAiGenerated: true,
    },
    {
      id: "sec-5",
      title: "5. Extracted Linguistic Entities & Indicators",
      content:
        "Multilingual NLP extracted:\n- Social Handles: @shadow_devil_99, @priya_sharma_shadow99\n- Phone Numbers: +91 98765 43210\n- Primary Risk Indicators: Threats & Intimidation (93% confidence), Stalking & Surveillance (91% confidence), Blackmail/Extortion (88% confidence).",
      isEditable: true,
      isAiGenerated: true,
    },
    {
      id: "sec-6",
      title: "6. Cross-Source Evidence Correlation Analysis",
      content:
        "Composite similarity calculation S(A, B) = 0.84 between Evidence #101 and #102. Contributing factors: Temporal proximity (42h elapsed, score 0.92), Entity reference ('Insta block', score 0.90), and Semantic abuse intent (score 0.88). High probability of coordinated authorship.",
      isEditable: true,
      isAiGenerated: true,
    },
    {
      id: "sec-7",
      title: "7. AI Analytical Observations",
      content:
        "The perpetrator exhibits escalating behavior characterized by multi-channel persistence following boundary enforcement (blocking). The threats incorporate domestic/college surveillance details aimed at psychological coercion.",
      isEditable: true,
      isAiGenerated: true,
    },
    {
      id: "sec-8",
      title: "8. Transparent Uncertainty & Unverified Statements",
      content:
        "IMPORTANT LEGAL DISCLAIMER: AI similarity scores and entity matching indicate behavioral correlations, not forensic biometric identification. The system cannot definitively confirm that @shadow_devil_99 and phone +91 98765 43210 belong to the same legal person without official ISP/Telecom CDR records from law enforcement.",
      isEditable: false,
      isAiGenerated: true,
    },
    {
      id: "sec-9",
      title: "9. Chain of Custody & Preservation Reference",
      content:
        "All original evidence binaries remain unmodified under AES-256-GCM envelope encryption. Audit logs record zero tampering since time of ingestion.",
      isEditable: false,
      isAiGenerated: true,
    },
    {
      id: "sec-10",
      title: "10. Institutional Referral & Legal Helplines",
      content:
        "Recommended next actions: File complaint on cybercrime.gov.in (National Cyber Crime Reporting Portal) under Cyber Stalking / Blackmail category, or contact Helpline 1930 / Women Helpline 181.",
      isEditable: false,
      isAiGenerated: true,
    },
  ],
};

export const DEMO_SHARE_GRANTS: ShareGrant[] = [
  {
    id: "grant-01",
    incidentId: DEMO_INCIDENT.id,
    institutionName: "Delhi University Women Student Support Cell",
    caseworkerName: "Dr. Ananya Mukherjee (Counsellor)",
    permissions: "READ_ONLY",
    validFrom: "2026-11-15T00:00:00Z",
    validUntil: "2026-11-29T23:59:59Z",
    status: "ACTIVE",
    reason: "Student seeking formal institutional support and safe hostel accommodation.",
  },
];

export const DEMO_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "aud-001",
    action: "EVIDENCE_UPLOAD",
    resourceType: "EVIDENCE_ITEM",
    resourceId: "evi-101-ig-threat",
    ipHash: "9a8f2...b12",
    timestamp: "2026-11-05T15:00:00Z",
    details: "SHA-256 integrity hash computed & AES-256-GCM sealed.",
  },
  {
    id: "aud-002",
    action: "DECE_AI_ANALYSIS_COMPLETED",
    resourceType: "EXTRACTION",
    resourceId: "ext-101",
    ipHash: "internal-worker",
    timestamp: "2026-11-05T15:02:10Z",
    details: "PaddleOCR + MuRIL Hinglish classification completed.",
  },
  {
    id: "aud-003",
    action: "CASE_SHARED_WITH_INSTITUTION",
    resourceType: "SHARE_GRANT",
    resourceId: "grant-01",
    ipHash: "9a8f2...b12",
    timestamp: "2026-11-15T10:14:00Z",
    details: "Explicit 14-day READ_ONLY grant created for DU Support Cell.",
  },
];
