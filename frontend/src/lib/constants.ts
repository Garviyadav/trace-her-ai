export const BRAND_COLORS = {
  burgundy: "#4A1525",
  ivory: "#FDFBF7",
  roseMuted: "#C27D88",
  antiqueGold: "#C89D56",
  charcoal: "#232127",
  softGrey: "#ECE9E2",
};

export const HELPLINES = [
  {
    name: "National Cyber Crime Reporting Portal",
    url: "https://cybercrime.gov.in/",
    label: "cybercrime.gov.in",
    desc: "Official Government of India reporting portal",
  },
  {
    name: "National Cybercrime Helpline",
    number: "1930",
    label: "1930",
    desc: "Direct police cyber response hotline",
  },
  {
    name: "Women Helpline (All India)",
    number: "181",
    label: "181",
    desc: "24/7 emergency support & counselling",
  },
  {
    name: "National Emergency Number",
    number: "112",
    label: "112",
    desc: "Unified emergency services (Police/Ambulance)",
  },
];

export const INCIDENT_CATEGORIES = [
  { id: "HARASSMENT", label: "Online Harassment & Abuse", description: "Persistent vulgar or threatening messages" },
  { id: "CYBERSTALKING", label: "Cyberstalking & Surveillance", description: "Repeated monitoring, unsolicited contact across handles" },
  { id: "THREATS", label: "Threats & Intimidation", description: "Direct physical, reputational, or familial threats" },
  { id: "IMPERSONATION", label: "Fake Profile & Impersonation", description: "Unauthorized accounts created using victim's photos/name" },
  { id: "BLACKMAIL", label: "Blackmail & Extortion", description: "Sextortion, demands under threat of photo leak" },
  { id: "UNWANTED_CONTACT", label: "Repeated Unwanted Contact", description: "Persistent contact after explicit refusal" },
  { id: "OTHER", label: "Other Digital Abuse", description: "Doxxing, group brigading, defamatory campaigns" },
];

export const SOURCE_PLATFORMS = [
  { id: "INSTAGRAM", label: "Instagram", color: "#E1306C" },
  { id: "WHATSAPP", label: "WhatsApp", color: "#25D366" },
  { id: "TELEGRAM", label: "Telegram", color: "#0088CC" },
  { id: "EMAIL", label: "Email (Gmail, Outlook, etc.)", color: "#EA4335" },
  { id: "SMS", label: "SMS / Text Message", color: "#4285F4" },
  { id: "CALL_LOG", label: "Phone Call / Call Log", color: "#34A853" },
  { id: "TWITTER_X", label: "X (Twitter)", color: "#1DA1F2" },
  { id: "OTHER", label: "Other Platform / Forum", color: "#706E75" },
];

export const TIMESTAMP_TYPES = {
  OCR_VISIBLE: {
    label: "Visual Timestamp (In Screenshot)",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    description: "Extracted directly from visible text or message timestamp inside the screenshot",
  },
  METADATA_EXIF: {
    label: "File EXIF / Header",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    description: "Camera/phone creation date from technical file header",
  },
  USER_SPECIFIED: {
    label: "User-Specified Date",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    description: "Date manually supplied by the victim/user during upload",
  },
  AI_INFERRED: {
    label: "AI Inferred Sequence",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    description: "Estimated relative chronology inferred by the AI engine from conversational context",
  },
  UPLOAD_TIMESTAMP: {
    label: "Vault Ingest Timestamp",
    badgeColor: "bg-stone-100 text-stone-800 border-stone-300",
    description: "System timestamp when file was cryptographically sealed in TRACE HER AI",
  },
};

export const CORRELATION_WEIGHTS = {
  w1_username: 0.35, // U(A,B)
  w2_temporal: 0.20, // T(A,B)
  w3_semantic: 0.30, // M(A,B)
  w4_contextual: 0.15, // C(A,B)
};
