"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderLock,
  Lock,
  Eye,
  Sparkles,
  Network,
  Clock,
  FileSpreadsheet,
  ShieldCheck,
  HeartHandshake,
  ArrowRight,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  Crown,
  Shield,
} from "lucide-react";
import { Tilt3DCard, GlassReveal } from "@/components/ui/motion-primitives";

const DECE_STAGES = [
  {
    num: "01",
    title: "Evidence Ingestion",
    subtitle: "Zero-Alteration Multi-Source Intake",
    icon: FolderLock,
    desc: "Upload user-selected screenshots (JPG, PNG, WEBP), PDFs, DOCX, or exported WhatsApp/Instagram chats. Original files are validated without ever accessing private accounts covertly.",
    previewTitle: "Incoming Digital Fragment",
    previewCode: `File: Screenshot_20261104_Instagram.png\nPlatform: INSTAGRAM | Size: 482.1 KB\nStatus: Original Binary Validated ✓`,
    badge: "User-Controlled Intake",
  },
  {
    num: "02",
    title: "Cryptographic Sealing",
    subtitle: "SHA-256 Digest + AES-256-GCM Vault",
    icon: Lock,
    desc: "Every file is immediately fingerprinted with a 64-character SHA-256 digest and sealed using a unique 256-bit Data Encryption Key under AES-256-GCM envelope encryption.",
    previewTitle: "Cryptographic Custody Receipt",
    previewCode: `SHA-256: e3b0c44298fc1c149afbf4c8996fb924...\nCipher: AES-256-GCM (96-bit IV + Auth Tag)\nOriginal Binary: Immutable & Unmodified ✓`,
    badge: "Tamper-Evident Preservation",
  },
  {
    num: "03",
    title: "Multilingual OCR Extraction",
    subtitle: "PaddleOCR ONNX + EXIF Reconciliation",
    icon: Eye,
    desc: "Extracts visible message transcripts, @usernames, phone numbers, URLs, and visible screenshot timestamps across English, Hindi (Devanagari), and Romanized Hinglish.",
    previewTitle: "Extracted Transcript & Entities",
    previewCode: `OCR Confidence: 94.2% | Script: HINGLISH\nText: "@shadow_devil_99: college me tamasha bana dunga"\nEntities: [@shadow_devil_99] [Nov 4, 11:42 PM]`,
    badge: "Separated From Original",
  },
  {
    num: "04",
    title: "Multilingual AI Analysis",
    subtitle: "7-Category Risk Indicator Engine",
    icon: Sparkles,
    desc: "Our hybrid TF-IDF + MuRIL classifier detects Threats, Sexual Harassment, Stalking, Blackmail, Slurs, and Impersonation indicators—framed clearly as indicators, not legal verdicts.",
    previewTitle: "DECE Risk Indicator Output",
    previewCode: `• Threats & Intimidation — 93% (HIGH)\n• Blackmail & Coercion  — 88% (CRITICAL)\nGuardrail: Analytical risk indicator, not judicial proof.`,
    badge: "Hinglish Native NLP",
  },
  {
    num: "05",
    title: "Cross-Source Correlation",
    subtitle: "Composite Scoring S(A, B)",
    icon: Network,
    desc: "Computes S(A, B) = w₁U + w₂T + w₃M + w₄C across username similarity, temporal decay, semantic intent, and entity overlap to reveal coordinated multi-app campaigns.",
    previewTitle: "Cross-Platform Continuity Match",
    previewCode: `Instagram (@shadow_devil_99) ↔ WhatsApp (+91 98765...)\nS(A, B) = 0.84 (84% Behavioral Continuity)\nHuman Review: [Confirm] [Reject] [Add Notes]`,
    badge: "Multi-Factor Graph",
  },
  {
    num: "06",
    title: "Timeline Reconstruction",
    subtitle: "5-Tier Timestamp Certainty Hierarchy",
    icon: Clock,
    desc: "Organizes every fragment chronologically while transparently distinguishing visible screenshot timestamps, file EXIF metadata, user-entered dates, and AI-inferred ordering.",
    previewTitle: "Verified Chronological Sequence",
    previewCode: `[Tier 1: OCR_VISIBLE]  Nov 04, 23:42 — IG Threat\n[Tier 3: USER_SPECIFIED] Nov 05, 08:00 — Handle Blocked\n[Tier 2: METADATA_EXIF]  Nov 06, 18:20 — WA Escalation`,
    badge: "Zero Invented Dates",
  },
  {
    num: "07",
    title: "Intelligence Dossier",
    subtitle: "10-Section Editable ReportLab PDF",
    icon: FileSpreadsheet,
    desc: "Compiles an authoritative, editable 10-section dossier linking every AI observation back to original SHA-256 hashes—ready for college grievance cells or cybercrime.gov.in.",
    previewTitle: "Formal Dossier Export Ready",
    previewCode: `Sections: Overview, Chronology, SHA-256 Index, AI Notes\nExport Format: ReportLab Court-Ready PDF\nAccess: Private unless shared via explicit Consent Grant`,
    badge: "Consent-First Export",
  },
];

const SAMPLE_MESSAGES = [
  {
    label: "Hinglish Threat + Blackmail",
    text: "@shadow_99: agar tune mera phone nahi uthaya toh college me tera tamasha bana dunga, teri photos save hai mere paas",
    lang: "HINGLISH",
    entities: ["@shadow_99 (USERNAME)"],
    indicators: [
      { name: "Threats & Intimidation", score: 93, color: "bg-burgundy-800" },
      { name: "Blackmail & Coercion", score: 89, color: "bg-rose-dark" },
    ],
  },
  {
    label: "Cross-App Stalking Cue",
    text: "Insta pe block karke bach nahi sakti tu. I saw you outside the library at 5:30 PM. Call +91 98765 43210",
    lang: "HINGLISH / EN",
    entities: ["+91 98765 43210 (PHONE)", "5:30 PM (TIMESTAMP)"],
    indicators: [
      { name: "Stalking & Surveillance", score: 92, color: "bg-purple-700" },
      { name: "Repeated Unwanted Contact", score: 86, color: "bg-burgundy-700" },
    ],
  },
  {
    label: "Hindi Devanagari Threat",
    text: "तुझे कॉलेज के बाहर देख लूंगा अगर किसी को बताया तो, तेरी फोटो वायरल कर दूंगा",
    lang: "HINDI (DEVANAGARI)",
    entities: ["कॉलेज (LOCATION CUE)"],
    indicators: [
      { name: "Threats & Intimidation", score: 91, color: "bg-burgundy-800" },
      { name: "Blackmail & Coercion", score: 87, color: "bg-rose-dark" },
    ],
  },
];

export function InteractiveDECEExplorer() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = DECE_STAGES[activeIdx];
  const ActiveIcon = current.icon;

  return (
    <section id="how-it-works" className="py-24 border-b border-white/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassReveal className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-semibold text-rose-dark uppercase tracking-widest block mb-2">
            Interactive Architecture Walkthrough
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mb-4">
            Explore the 7-Stage Digital Evidence Continuity Engine
          </h2>
          <p className="text-sm text-charcoal-800 leading-relaxed">
            Click any stage below to inspect how TRACE HER AI transforms fragmented screenshots into verified, correlated, court-ready intelligence.
          </p>
        </GlassReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Stage Selector */}
          <div className="lg:col-span-5 space-y-2.5">
            {DECE_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activeIdx;
              return (
                <motion.button
                  key={stage.num}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  whileHover={{ x: 4 }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                    isActive
                      ? "glass-wine text-ivory-100 shadow-card"
                      : "glass-panel hover:bg-white/85 text-charcoal-900"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-serif font-bold text-sm ${
                      isActive
                        ? "bg-white/15 text-gold-champagne border border-gold-antique/40"
                        : "bg-rose-light text-burgundy-800"
                    }`}
                  >
                    {stage.num}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-xs font-bold ${
                        isActive ? "text-ivory-100" : "text-burgundy-900"
                      }`}
                    >
                      {stage.title}
                    </span>
                    <span
                      className={`block text-[11px] truncate ${
                        isActive ? "text-rose-light/90" : "text-charcoal-100"
                      }`}
                    >
                      {stage.subtitle}
                    </span>
                  </div>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-gold-champagne" : "text-rose-dark"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>

          {/* Right Animated 3D Stage Preview Panel */}
          <div className="lg:col-span-7">
            <Tilt3DCard intensity={4} className="glass-rose rounded-3xl p-7 sm:p-9 min-h-[430px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.num}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-burgundy-800 to-rose-dark text-gold-champagne flex items-center justify-center shadow-card">
                        <ActiveIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dark">
                          DECE Stage {current.num} • {current.badge}
                        </span>
                        <h3 className="font-serif text-2xl font-bold text-burgundy-900">
                          {current.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-charcoal-800 leading-relaxed">
                    {current.desc}
                  </p>

                  {/* Simulated Live Telemetry Terminal Card */}
                  <div className="rounded-2xl bg-charcoal-950 text-ivory-100 p-5 border border-burgundy-700/60 shadow-card space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-[11px] font-mono text-gold-champagne font-semibold">
                        {current.previewTitle}
                      </span>
                      <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        VERIFIED OUTPUT
                      </span>
                    </div>
                    <pre className="text-xs font-mono text-rose-light whitespace-pre-wrap leading-relaxed">
                      {current.previewCode}
                    </pre>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1.5">
                      {DECE_STAGES.map((s, i) => (
                        <button
                          key={s.num}
                          type="button"
                          onClick={() => setActiveIdx(i)}
                          aria-label={`Select stage ${s.num}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            i === activeIdx
                              ? "w-7 bg-burgundy-800"
                              : "w-2 bg-rose-blush/60 hover:bg-rose-dark"
                          }`}
                        />
                      ))}
                    </div>

                    <Link
                      href="/vault?action=upload"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-burgundy-800 hover:text-burgundy-600"
                    >
                      <span>Try Live with Your File</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MultilingualLiveSimulator() {
  const [selectedSample, setSelectedSample] = useState(0);
  const sample = SAMPLE_MESSAGES[selectedSample];

  return (
    <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <GlassReveal>
        <Tilt3DCard intensity={3} className="glass-panel rounded-[2rem] p-7 sm:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-rose-quartz/50 pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
                Live Multilingual AI Preview
              </span>
              <h3 className="font-serif text-2xl font-bold text-burgundy-900 mt-1">
                See How TRACE HER AI Reads English, Hindi & Hinglish
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_MESSAGES.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedSample(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedSample === idx
                      ? "bg-burgundy-800 text-ivory-100 shadow-sm"
                      : "bg-white/80 text-burgundy-900 border border-rose-quartz/60 hover:bg-rose-light/60"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-100">
                Sample Extracted Message ({sample.lang})
              </span>
              <div className="p-4 rounded-2xl bg-charcoal-950 text-rose-light font-mono text-xs leading-relaxed border border-burgundy-800/60">
                &ldquo;{sample.text}&rdquo;
              </div>
              <div className="flex flex-wrap gap-2">
                {sample.entities.map((ent) => (
                  <span
                    key={ent}
                    className="px-2.5 py-1 rounded-lg bg-rose-light/80 border border-rose-blush/40 text-[11px] font-semibold text-burgundy-900"
                  >
                    {ent}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-100">
                Detected Risk Indicators (TF-IDF + MuRIL Taxonomy)
              </span>
              {sample.indicators.map((ind) => (
                <div key={ind.name} className="p-3.5 bg-white/80 rounded-2xl border border-white space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-burgundy-900">{ind.name}</span>
                    <span className="font-bold text-burgundy-800">{ind.score}%</span>
                  </div>
                  <div className="w-full h-2 bg-rose-light rounded-full overflow-hidden">
                    <motion.div
                      key={`${selectedSample}-${ind.name}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${ind.score}%` }}
                      transition={{ duration: 0.55 }}
                      className={`h-full rounded-full ${ind.color}`}
                    />
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-charcoal-100 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Presented strictly as risk indicators for survivor review, not legal accusations.</span>
              </p>
            </div>
          </div>
        </Tilt3DCard>
      </GlassReveal>
    </section>
  );
}

export function WomenPowerManifesto() {
  const [activeTip, setActiveTip] = useState(0);

  const empowermentPillars = [
    {
      title: "Preserve, Never Erase",
      tagline: "Your silence is what harassers count on.",
      advice:
        "Never delete threatening messages out of panic or shame. Upload screenshots and chat exports to your encrypted vault immediately so SHA-256 locks their exact state.",
    },
    {
      title: "Document Patterns, Not Just Moments",
      tagline: "One message looks random. A timeline reveals intent.",
      advice:
        "Harassers switch from Instagram to WhatsApp, Telegram, or fake accounts. Use DECE correlation to connect the dots and show authorities the full escalating campaign.",
    },
    {
      title: "Protect Your Peace & Privacy",
      tagline: "Safety should never cost you your dignity.",
      advice:
        "Use ContentShield to blur distressing screenshots in public spaces. Keep total custody—colleges and NGOs see only what you explicitly share, for only as long as you allow.",
    },
    {
      title: "Speak With Strength & Support",
      tagline: "You are never alone in this fight.",
      advice:
        "Export a clean, verified 10-section PDF dossier when you are ready to approach your university ICC, trusted family, Women Helpline 181, or cybercrime.gov.in (1930).",
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden border-y border-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Grand Editorial Empowerment Banner */}
        <GlassReveal>
          <div className="glass-wine rounded-[2.5rem] p-8 sm:p-14 text-ivory-100 relative overflow-hidden mb-12">
            {/* Soft Decorative Silk Orbs */}
            <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-rose-blush/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-gold-champagne/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-gold-antique/40 text-gold-champagne text-xs font-semibold uppercase tracking-widest">
                  <Crown className="w-3.5 h-3.5" />
                  <span>A Message to Every Girl & Woman</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-serif font-bold leading-tight text-white">
                  Be Fearless. Be Vigilant.{" "}
                  <span className="italic font-normal text-gold-champagne">
                    Your Digital Safety Is Your Power.
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-rose-light/95 leading-relaxed">
                  To every girl and woman navigating the online world: <strong>it is never your fault</strong> when someone crosses your boundaries, stalks your space, or threatens your peace. Do not shrink away or delete the proof out of fear. Stand tall, preserve every fragment safely, and let truth speak with undeniable clarity.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-ivory-100 border border-white/15">
                    <ShieldCheck className="w-4 h-4 text-gold-champagne" />
                    Stronger Together
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-ivory-100 border border-white/15">
                    <HeartHandshake className="w-4 h-4 text-rose-blush" />
                    Zero Victim-Blaming
                  </span>
                  <a
                    href="tel:181"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gold-champagne text-burgundy-950 text-xs font-bold shadow-sm hover:bg-white transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    Women Helpline: 181 | Cyber: 1930
                  </a>
                </div>
              </div>

              {/* Right Interactive Affirmation Cards */}
              <div className="lg:col-span-5 space-y-3">
                {empowermentPillars.map((pillar, idx) => {
                  const open = activeTip === idx;
                  return (
                    <motion.div
                      key={pillar.title}
                      layout
                      onClick={() => setActiveTip(idx)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        open
                          ? "bg-white/18 border-gold-champagne/60 shadow-card"
                          : "bg-white/8 border-white/15 hover:bg-white/14"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-gold-champagne/20 text-gold-champagne text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="font-serif font-bold text-sm text-white">
                            {pillar.title}
                          </span>
                        </div>
                        <Shield className="w-4 h-4 text-rose-blush shrink-0" />
                      </div>
                      <p className="text-[11px] text-gold-champagne font-medium mt-1 pl-8">
                        {pillar.tagline}
                      </p>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-xs text-rose-light/95 leading-relaxed mt-2 pl-8 overflow-hidden"
                          >
                            {pillar.advice}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </GlassReveal>
      </div>
    </section>
  );
}
