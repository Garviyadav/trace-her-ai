"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FolderLock,
  Network,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  Lock,
  ArrowRight,
  Eye,
  CheckCircle2,
  ChevronDown,
  Building2,
  UserCheck,
  Scale,
  Sparkles,
} from "lucide-react";

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const deceSteps = [
    {
      num: "01",
      title: "Evidence Ingestion",
      desc: "Upload user-selected screenshots, chat exports, PDFs, and emails. Formats validated and original files preserved.",
      icon: FolderLock,
    },
    {
      num: "02",
      title: "Cryptographic Sealing",
      desc: "SHA-256 cryptographic digest calculated immediately. Preserved under AES-256-GCM envelope encryption.",
      icon: Lock,
    },
    {
      num: "03",
      title: "Multilingual OCR Extraction",
      desc: "PaddleOCR extracts visible text, handles, timestamps, and URLs across English, Hindi, and Hinglish.",
      icon: Eye,
    },
    {
      num: "04",
      title: "Multilingual AI Analysis",
      desc: "MuRIL model identifies 7 categorized abuse indicators (threats, stalking, blackmail) with calibrated confidence.",
      icon: Sparkles,
    },
    {
      num: "05",
      title: "Cross-Source Correlation",
      desc: "Multi-factor scoring S(A, B) connects disparate accounts across Instagram, WhatsApp, and email.",
      icon: Network,
    },
    {
      num: "06",
      title: "Timeline Reconstruction",
      desc: "Synthesizes an interactive chronology reconciling EXIF, visual screenshot timestamps, and user dates.",
      icon: Clock,
    },
    {
      num: "07",
      title: "Intelligence Dossier",
      desc: "Compiles a 10-section court/counsellor-ready report with transparent uncertainty statements and PDF export.",
      icon: FileSpreadsheet,
    },
  ];

  const features = [
    {
      title: "SHA-256 Chain of Custody",
      desc: "Every uploaded screenshot and chat export is immutably hashed at the moment of intake, proving the file has not been altered since preservation.",
      badge: "Cryptographic Integrity",
    },
    {
      title: "Multilingual Hinglish Intelligence",
      desc: "Understands Romanized Hindi and code-switched harassment ('college me dekh lunga', 'tamasha bana dunga') that standard English filters miss.",
      badge: "MuRIL NLP Model",
    },
    {
      title: "Cross-Platform Correlation Engine",
      desc: "Uses mathematical scoring S(A, B) = w₁U + w₂T + w₃M + w₄C to detect coordinated abuse between Instagram stalkers and anonymous WhatsApp numbers.",
      badge: "Behavioral Continuity",
    },
    {
      title: "Timestamp Certainty Hierarchy",
      desc: "Distinguishes between visual screenshot timestamps, file EXIF metadata, user-entered dates, and AI-inferred chronological order.",
      badge: "5-Tier Provenance",
    },
    {
      title: "Transparent Uncertainty Disclaimers",
      desc: "The AI acts as an analytical aid, not a judge. Correlations and risk indicators require user confirmation and never generate automatic FIR accusations.",
      badge: "Ethical AI Guardrails",
    },
    {
      title: "Institutional Collaboration",
      desc: "Colleges and NGOs access case dossiers only through explicit, time-bounded, and survivor-revocable share grants.",
      badge: "Consent-First Access",
    },
  ];

  const faqs = [
    {
      q: "How is TRACE HER AI different from basic Google Drive or phone gallery storage?",
      a: "Basic cloud storage merely holds unorganized files where timestamps get stripped and messages remain disconnected. TRACE HER AI seals files with SHA-256 hashes, extracts multilingual text, identifies abuse indicators, mathematically correlates cross-source perpetrators, and generates a formal 10-section legal/counsellor dossier.",
    },
    {
      q: "Does TRACE HER AI secretly spy on social media accounts or bypass phone passwords?",
      a: "Never. TRACE HER AI adheres to strict ethical and legal boundaries. It operates solely through user-selected uploads and chat exports. It does not hack accounts, perform covert surveillance, or bypass device security.",
    },
    {
      q: "Can my college, university, or police view my vault without permission?",
      a: "No. Your vault is private and encrypted with AES-256-GCM. Institutions and counsellors can only review your dossier if you explicitly create an invite-based Share Grant with a chosen expiry date. You can revoke access at any second.",
    },
    {
      q: "Are the AI analysis results considered definitive legal proof in Indian courts?",
      a: "No. The AI provides structured intelligence, risk categorization, and similarity indicators to assist human investigators and counsellors. Official forensic attribution (such as proving who owns an IP or SIM card) remains the prerogative of law enforcement under the IT Act 2000.",
    },
    {
      q: "What languages and dialects are supported?",
      a: "The platform supports English, Hindi (Devanagari script), and Romanized Hindi (Hinglish), including common phonetic spellings and slang commonly employed in online threats.",
    },
  ];

  return (
    <div className="bg-ivory-100 text-charcoal-900">
      {/* 1. Premium Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 border-b border-softgrey-300">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#C27D88_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-burgundy-50 border border-burgundy-200 text-burgundy-800 text-xs font-semibold uppercase tracking-wider mb-8 shadow-sm">
            <ShieldCheck className="w-4 h-4 text-burgundy-700" />
            <span>Digital Evidence Continuity Engine (DECE)</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-burgundy-900 tracking-tight leading-[1.15] mb-6">
            Your evidence deserves <br className="hidden sm:inline" />
            <span className="italic font-normal text-burgundy-700">more than a folder.</span>
          </h1>

          <p className="text-lg sm:text-xl text-charcoal-800 max-w-2xl mx-auto font-normal leading-relaxed mb-10">
            Bring scattered digital evidence together. Preserve what matters. Understand the bigger picture. Stay in control.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 font-semibold text-sm shadow-card flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Create Your Private Vault</span>
              <ArrowRight className="w-4 h-4 text-gold-light" />
            </Link>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto px-7 py-3.5 rounded-lg bg-softgrey-200 hover:bg-softgrey-300 text-charcoal-900 font-semibold text-sm border border-softgrey-300 transition-colors cursor-pointer"
            >
              Explore How It Works
            </a>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-left border-t border-softgrey-300 pt-8">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-medium text-charcoal-800">SHA-256 Sealed</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-medium text-charcoal-800">AES-256 Encrypted</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-medium text-charcoal-800">Hinglish AI Native</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-medium text-charcoal-800">100% Survivor Controlled</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How TRACE HER AI Works: DECE 7-Step Pipeline */}
      <section id="how-it-works" className="py-24 bg-ivory-200 border-b border-softgrey-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold text-burgundy-800 uppercase tracking-widest block mb-2">
              The Core Technical Innovation
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mb-4">
              The Digital Evidence Continuity Engine (DECE)
            </h2>
            <p className="text-sm text-charcoal-800 leading-relaxed">
              When cyber abuse spans multiple platforms, single screenshots look like isolated incidents. DECE transforms scattered fragments into an interconnected, court-ready incident chronology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {deceSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-white p-6 rounded-xl border border-softgrey-300 shadow-subtle hover:shadow-card transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-serif text-2xl font-bold text-rose-muted">
                        {step.num}
                      </span>
                      <div className="p-2.5 rounded-lg bg-burgundy-50 text-burgundy-800">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-charcoal-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-xs text-charcoal-100 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Key Features */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-softgrey-300">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold text-burgundy-800 uppercase tracking-widest block mb-2">
            Engineered For Real-World Forensics
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900">
            Key Platform Capabilities
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-xl bg-white border border-softgrey-300 shadow-subtle hover:border-burgundy-200 transition-colors"
            >
              <span className="inline-block px-2.5 py-1 rounded bg-softgrey-200 text-burgundy-800 text-[11px] font-semibold mb-3">
                {f.badge}
              </span>
              <h3 className="text-base font-semibold text-charcoal-900 mb-2">{f.title}</h3>
              <p className="text-xs text-charcoal-100 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Individual vs Institutional Use Cases */}
      <section className="py-20 bg-ivory-200 border-b border-softgrey-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Individual */}
            <div className="bg-white p-8 rounded-2xl border border-softgrey-300 shadow-subtle">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-burgundy-100 text-burgundy-800 rounded-xl">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-burgundy-900">
                    For Individual Women
                  </h3>
                  <span className="text-xs text-charcoal-100">Private, Dignified Evidence Preservation</span>
                </div>
              </div>
              <ul className="space-y-3 text-xs text-charcoal-800 mt-6">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Centralize scattered screenshots from WhatsApp, Instagram, and SMS into one secure vault.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Protect against accidental photo loss, phone resets, or chat deletions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Generate a structured timeline report to share with family, counsellors, or police at your own pace.</span>
                </li>
              </ul>
            </div>

            {/* Institutions */}
            <div className="bg-white p-8 rounded-2xl border border-softgrey-300 shadow-subtle">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gold-light/20 text-gold-dark rounded-xl">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-burgundy-900">
                    For Colleges & Support NGOs
                  </h3>
                  <span className="text-xs text-charcoal-100">Verified Support with Explicit Consent</span>
                </div>
              </div>
              <ul className="space-y-3 text-xs text-charcoal-800 mt-6">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Staff accounts receive case access strictly when a student initiates a time-bounded Share Grant.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Review pre-compiled chronological dossiers instead of navigating dozens of disorganized mobile screenshots.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Full immutable audit trail documenting caseworker access to preserve student trust.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive FAQ */}
      <section className="py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-xs font-semibold text-burgundy-800 uppercase tracking-widest block mb-2">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl font-serif font-bold text-burgundy-900">
            Clarity & Privacy Commitments
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={faq.q}
                className="bg-white rounded-xl border border-softgrey-300 overflow-hidden shadow-subtle transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-5 text-left flex items-center justify-between text-sm font-semibold text-charcoal-900 hover:text-burgundy-800 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-charcoal-50 transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? "rotate-180 text-burgundy-800" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-charcoal-100 leading-relaxed border-t border-softgrey-200 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Pre-Footer Call to Action */}
      <section className="py-16 bg-burgundy-900 text-ivory-100 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-serif font-bold mb-4">
            Take Control of Your Digital Narrative
          </h2>
          <p className="text-sm text-softgrey-300 max-w-xl mx-auto mb-8 leading-relaxed">
            Preserve evidence securely. Connect the pieces with privacy-preserving multilingual AI.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-ivory-100 hover:bg-white text-burgundy-900 font-semibold text-sm rounded-lg shadow-card transition-all"
          >
            <span>Open Demo Vault Workspace</span>
            <ArrowRight className="w-4 h-4 text-burgundy-700" />
          </Link>
        </div>
      </section>
    </div>
  );
}
