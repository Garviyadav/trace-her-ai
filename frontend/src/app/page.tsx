"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Building2,
  UserCheck,
  Sparkles,
  HeartHandshake,
  Shield,
} from "lucide-react";
import { Tilt3DCard, GlassReveal } from "@/components/ui/motion-primitives";
import {
  SurrealHeroStage,
  DigitalEvidenceSanctuarySection,
} from "@/components/ui/feminine-3d-elements";
import {
  InteractiveDECEExplorer,
  MultilingualLiveSimulator,
  WomenPowerManifesto,
} from "@/components/marketing/interactive-showcase";

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const features = [
    {
      title: "SHA-256 Chain of Custody",
      desc: "Every uploaded screenshot and chat export is immutably hashed at the moment of intake, proving the file has not been altered since preservation.",
      badge: "Cryptographic Integrity",
    },
    {
      title: "Multilingual Hinglish Intelligence",
      desc: "Understands Romanized Hindi and code-switched harassment ('college me dekh lunga', 'tamasha bana dunga') that standard English filters miss.",
      badge: "MuRIL + TF-IDF NLP",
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

  const commitments = [
    {
      title: "Your Files, Your Custody",
      desc: "You decide what enters the vault, what stays masked, and who receives temporary access.",
      icon: HeartHandshake,
    },
    {
      title: "AES-256-GCM Encrypted",
      desc: "Every binary is sealed with a unique Data Encryption Key inside private storage.",
      icon: Lock,
    },
    {
      title: "Zero Covert Surveillance",
      desc: "Never scrapes private accounts, bypasses locks, or installs hidden background trackers.",
      icon: Shield,
    },
    {
      title: "Indicators, Not Verdicts",
      desc: "AI predictions highlight patterns and similarity scores—human dignity and agency come first.",
      icon: Sparkles,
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
    <div className="text-charcoal-900">
      {/* 1. Surreal Frosted-Glass Hero featuring the Editorial Portrait & Orbiting Glass Elements */}
      <section className="relative pt-8 pb-16 lg:pt-12 lg:pb-20 border-b border-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SurrealHeroStage>
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 space-y-6 text-center lg:text-left"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-burgundy-900 text-xs font-semibold uppercase tracking-wider shadow-subtle">
                  <ShieldCheck className="w-4 h-4 text-rose-dark" />
                  <span>Built for Women&apos;s Safety, Dignity &amp; Power</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.55rem] font-serif font-bold text-burgundy-950 tracking-tight leading-[1.12]">
                  Your evidence deserves{" "}
                  <span className="italic font-normal bg-gradient-to-r from-burgundy-700 via-rose-dark to-gold-dark bg-clip-text text-transparent">
                    more than a folder.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-charcoal-900 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                  Bring scattered digital evidence together. Preserve what matters. Understand the bigger picture. Stay in control.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                    <Link
                      href="/vault"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-burgundy-800 via-burgundy-700 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 font-semibold text-sm shadow-card flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>Create Your Private Vault</span>
                      <ArrowRight className="w-4 h-4 text-gold-champagne" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                    <a
                      href="#how-it-works"
                      className="w-full sm:w-auto px-7 py-3.5 rounded-xl glass-panel hover:bg-white/95 text-burgundy-900 font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      Explore How It Works
                    </a>
                  </motion.div>
                </div>

                {/* Trust Guarantees Strip */}
                <div className="grid grid-cols-2 gap-3 pt-4 max-w-lg mx-auto lg:mx-0 text-left">
                  {[
                    "SHA-256 Sealed",
                    "AES-256 Encrypted",
                    "Hinglish AI Native",
                    "100% Survivor Custody",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/75 backdrop-blur-md border border-white/90 shadow-subtle"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-[11px] font-semibold text-charcoal-900">{item}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </SurrealHeroStage>
        </div>
      </section>

      {/* 2. Second Section: Digital Evidence Sanctuary */}
      <DigitalEvidenceSanctuarySection />

      {/* 3. Interactive 7-Stage DECE Explorer */}
      <InteractiveDECEExplorer />

      {/* 4. Women Power & Digital Safety Manifesto */}
      <WomenPowerManifesto />

      {/* 5. Interactive Multilingual Hinglish/Hindi AI Live Simulator */}
      <MultilingualLiveSimulator />

      {/* 6. Privacy & Security Commitments */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {commitments.map((c, idx) => {
            const Icon = c.icon;
            return (
              <GlassReveal key={c.title} delay={idx * 0.07}>
                <Tilt3DCard intensity={8} className="glass-rose rounded-2xl p-5 h-full">
                  <div className="w-10 h-10 rounded-xl bg-burgundy-800 text-gold-champagne flex items-center justify-center mb-3 shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-burgundy-900 mb-1.5">
                    {c.title}
                  </h3>
                  <p className="text-xs text-charcoal-800 leading-relaxed">{c.desc}</p>
                </Tilt3DCard>
              </GlassReveal>
            );
          })}
        </div>
      </section>

      {/* 7. Key Features */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-white/60">
        <GlassReveal className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold text-rose-dark uppercase tracking-widest block mb-2">
            Engineered For Real-World Forensics
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900">
            Key Platform Capabilities
          </h2>
        </GlassReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, idx) => (
            <GlassReveal key={f.title} delay={idx * 0.05}>
              <Tilt3DCard intensity={7} className="p-6 rounded-2xl glass-panel h-full">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-light/90 border border-rose-blush/40 text-burgundy-800 text-[11px] font-semibold mb-3">
                  {f.badge}
                </span>
                <h3 className="text-base font-semibold text-burgundy-900 mb-2">{f.title}</h3>
                <p className="text-xs text-charcoal-100 leading-relaxed">{f.desc}</p>
              </Tilt3DCard>
            </GlassReveal>
          ))}
        </div>
      </section>

      {/* 8. Individual vs Institutional Use Cases */}
      <section className="py-20 border-b border-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <GlassReveal>
              <Tilt3DCard intensity={6} className="glass-panel p-8 rounded-3xl h-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-gradient-to-br from-burgundy-800 to-rose-dark text-gold-champagne rounded-2xl shadow-sm">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-burgundy-900">
                      For Individual Women
                    </h3>
                    <span className="text-xs text-rose-dark font-medium">
                      Private, Dignified Evidence Preservation
                    </span>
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
              </Tilt3DCard>
            </GlassReveal>

            <GlassReveal delay={0.1}>
              <Tilt3DCard intensity={6} className="glass-rose p-8 rounded-3xl h-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-gradient-to-br from-gold-antique to-gold-dark text-white rounded-2xl shadow-sm">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-burgundy-900">
                      For Colleges &amp; Support NGOs
                    </h3>
                    <span className="text-xs text-rose-dark font-medium">
                      Verified Support with Explicit Consent
                    </span>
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
              </Tilt3DCard>
            </GlassReveal>
          </div>
        </div>
      </section>

      {/* 9. Interactive FAQ */}
      <section className="py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassReveal className="text-center mb-16">
          <span className="text-xs font-semibold text-rose-dark uppercase tracking-widest block mb-2">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl font-serif font-bold text-burgundy-900">
            Clarity &amp; Privacy Commitments
          </h2>
        </GlassReveal>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={faq.q}
                className="glass-panel rounded-2xl overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-5 text-left flex items-center justify-between text-sm font-semibold text-burgundy-900 hover:text-burgundy-700 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-rose-dark transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? "rotate-180 text-burgundy-800" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-xs text-charcoal-800 leading-relaxed border-t border-rose-quartz/40 pt-3">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Pre-Footer Call to Action */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto glass-wine rounded-[2.25rem] p-10 sm:p-14 text-center text-ivory-100 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-rose-blush/20 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold mb-4">
              Take Control of Your Digital Narrative
            </h2>
            <p className="text-sm text-rose-light/90 max-w-xl mx-auto mb-8 leading-relaxed">
              Preserve evidence securely. Connect the pieces with privacy-preserving multilingual AI.
            </p>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="inline-block">
              <Link
                href="/vault"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-ivory-100 hover:bg-white text-burgundy-900 font-semibold text-sm rounded-xl shadow-card transition-all"
              >
                <span>Open Your Private Vault</span>
                <ArrowRight className="w-4 h-4 text-burgundy-700" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
