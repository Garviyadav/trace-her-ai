"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import {
  Lock,
  Sparkles,
  Network,
  FolderLock,
  FileText,
  ShieldCheck,
  Eye,
  ArrowRight,
  Fingerprint,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Tilt3DCard, GlassReveal } from "@/components/ui/motion-primitives";

/**
 * SurrealHeroStage:
 * Replaces any cartoon standing figure with the user's surreal editorial portrait
 * (`hero-surreal-woman.jpg`), surrounded by live moving 3D frosted-glass evidence tiles,
 * rotating champagne-gold luminous orbital rings, floating rose petals/bokeh motes,
 * and cursor-reactive 3D depth parallax.
 */
export function SurrealHeroStage({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const spring = { stiffness: 120, damping: 20, mass: 0.7 };
  const bgX = useSpring(useTransform(mx, [-0.5, 0.5], [14, -14]), spring);
  const bgY = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), spring);
  const floatFrontX = useSpring(useTransform(mx, [-0.5, 0.5], [-26, 26]), spring);
  const floatFrontY = useSpring(useTransform(my, [-0.5, 0.5], [-20, 20]), spring);
  const floatMidX = useSpring(useTransform(mx, [-0.5, 0.5], [20, -20]), spring);
  const floatMidY = useSpring(useTransform(my, [-0.5, 0.5], [16, -16]), spring);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative rounded-[2.5rem] overflow-hidden border border-white/85 shadow-[0_24px_80px_rgba(74,21,37,0.14)] bg-rose-light/30 backdrop-blur-2xl min-h-[540px] lg:min-h-[600px] flex items-center"
    >
      {/* 1. Surreal Portrait Artwork with Subtle Breathing & Cursor Parallax */}
      <motion.div
        aria-hidden="true"
        style={{ x: bgX, y: bgY }}
        animate={{ scale: [1.03, 1.06, 1.03] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <img
          src="/images/hero-surreal-woman.jpg"
          alt="Surreal digital safety guardian portrait"
          className="w-full h-full object-cover object-[72%_20%] lg:object-[85%_18%]"
        />
        {/* Ethereal Silk Left Readability Gradient (keeps text crisp on left, portrait radiant on right) */}
        <div className="absolute inset-0 bg-gradient-to-r from-ivory-100/95 via-ivory-100/82 lg:via-ivory-100/68 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ivory-100/70 via-transparent to-white/25" />
      </motion.div>

      {/* 2. Surreal Moving Orbitals & Floating 3D Glass Evidence Elements Around Her */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute right-0 top-0 bottom-0 w-[56%] pointer-events-none overflow-hidden"
      >
        {/* Rotating Luminous Champagne Orbit Ring 1 */}
        <motion.div
          style={{ x: floatMidX, y: floatMidY }}
          animate={{ rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[470px] h-[470px] rounded-full border border-dashed border-gold-champagne/65"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-gold-light shadow-[0_0_16px_rgba(231,197,142,1)] absolute -top-1.5 left-1/2 -translate-x-1/2" />
          <span className="w-2 h-2 rounded-full bg-rose-blush shadow-[0_0_12px_rgba(232,169,184,0.9)] absolute bottom-8 right-12" />
        </motion.div>

        {/* Counter-Rotating Soft Silk Orbit Ring 2 */}
        <motion.div
          style={{ x: bgX, y: bgY }}
          animate={{ rotate: -360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full border border-white/60"
        >
          <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_14px_rgba(255,255,255,1)] absolute top-10 left-8" />
        </motion.div>

        {/* Orbiting Glass Tile 1: Top-Left of Portrait (Encrypted Folder) */}
        <motion.div
          style={{ x: floatFrontX, y: floatFrontY }}
          animate={{ y: [0, -14, 0], x: [0, 6, 0], rotate: [-4, 1, -4] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-12 left-8 glass-panel px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-card border border-white/90"
        >
          <div className="w-8 h-8 rounded-xl bg-burgundy-800/90 text-gold-champagne flex items-center justify-center shadow-sm">
            <FolderLock className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-burgundy-900">AES-256 Vault</span>
            <span className="block text-[9px] text-charcoal-100">Immutable Custody</span>
          </div>
        </motion.div>

        {/* Orbiting Glass Tile 2: Top-Right of Portrait (Multilingual AI) */}
        <motion.div
          style={{ x: floatMidX, y: floatMidY }}
          animate={{ y: [0, 12, 0], x: [0, -8, 0], rotate: [3, -2, 3] }}
          transition={{ duration: 7.4, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
          className="absolute top-16 right-8 glass-rose px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-card border border-white/90"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-dark to-burgundy-700 text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-gold-champagne" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-burgundy-900">Hinglish &amp; Hindi AI</span>
            <span className="block text-[9px] text-charcoal-100">PaddleOCR + MuRIL</span>
          </div>
        </motion.div>

        {/* Orbiting Glass Tile 3: Bottom-Left of Portrait (Evidence Correlation) */}
        <motion.div
          style={{ x: floatMidX, y: floatFrontY }}
          animate={{ y: [0, -10, 0], x: [0, -6, 0], rotate: [2, -3, 2] }}
          transition={{ duration: 6.9, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
          className="absolute bottom-14 left-16 glass-panel px-3.5 py-2 rounded-2xl flex items-center gap-2 shadow-card border border-white/90"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Network className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-burgundy-900">S(A, B) = 0.84</span>
            <span className="block text-[9px] text-emerald-700 font-semibold">Cross-App Link</span>
          </div>
        </motion.div>

        {/* Orbiting Glass Tile 4: Bottom-Right of Portrait (SHA-256 Dossier) */}
        <motion.div
          style={{ x: floatFrontX, y: floatMidY }}
          animate={{ y: [0, 11, 0], x: [0, 7, 0], rotate: [-2, 3, -2] }}
          transition={{ duration: 8.1, repeat: Infinity, ease: "easeInOut", delay: 1.6 }}
          className="absolute bottom-14 right-10 glass-panel px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-card border border-white/90"
        >
          <div className="w-8 h-8 rounded-xl bg-gold-champagne/70 text-burgundy-900 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-burgundy-900">SHA-256 Sealed</span>
            <span className="block text-[9px] text-charcoal-100">Court-Ready PDF</span>
          </div>
        </motion.div>

        {/* Surreal Floating Translucent Light Motes */}
        {[
          { top: "28%", left: "34%", delay: 0, dur: 5 },
          { top: "62%", left: "44%", delay: 1.2, dur: 6 },
          { top: "42%", right: "24%", delay: 0.5, dur: 5.5 },
          { top: "74%", right: "32%", delay: 2, dur: 7 },
        ].map((mote, i) => (
          <motion.span
            key={i}
            animate={{
              y: [0, -18, 0],
              opacity: [0.45, 0.95, 0.45],
              scale: [0.85, 1.25, 0.85],
            }}
            transition={{ duration: mote.dur, repeat: Infinity, delay: mote.delay, ease: "easeInOut" }}
            style={{ top: mote.top, left: mote.left, right: mote.right }}
            className="absolute w-3 h-3 rounded-full bg-gradient-to-br from-white to-gold-champagne shadow-[0_0_16px_rgba(231,197,142,0.95)]"
          />
        ))}
      </div>

      {/* 3. Foreground Hero Content (Left Editorial Column) */}
      <div className="relative z-10 w-full p-7 sm:p-10 lg:p-14">{children}</div>
    </div>
  );
}

/**
 * DigitalEvidenceSanctuarySection (Section 2):
 * Placed in the second section right below the Hero as requested.
 * Surreal, frosted-glass, zero-cartoon interactive Sanctuary showcase.
 */
export function DigitalEvidenceSanctuarySection() {
  const [activePillar, setActivePillar] = useState(0);

  const sanctuaryPillars = [
    {
      title: "Cryptographic Preservation",
      badge: "SHA-256 + AES-256-GCM",
      icon: Lock,
      desc: "Every screenshot, audio note, PDF, and chat export is fingerprinted with SHA-256 and sealed with a dedicated 256-bit Data Encryption Key before storage.",
      metrics: [
        { label: "Integrity Hash", value: "Bit-Exact SHA-256" },
        { label: "Encryption Cipher", value: "AES-256-GCM Envelope" },
        { label: "Original File State", value: "Never Overwritten" },
      ],
    },
    {
      title: "Multilingual Hinglish Intelligence",
      badge: "PaddleOCR + MuRIL NLP",
      icon: Eye,
      desc: "Reads Romanized Hindi, Devanagari, and English code-switched harassment directly from mobile screenshots while preserving bounding boxes and confidence intervals.",
      metrics: [
        { label: "OCR Engine", value: "PaddleOCR ONNX DBNet" },
        { label: "Languages", value: "EN • HI • Hinglish" },
        { label: "Output Framing", value: "Risk Indicators Only" },
      ],
    },
    {
      title: "Sovereign Custody & Consent",
      badge: "Zero Covert Surveillance",
      icon: ShieldCheck,
      desc: "You remain in absolute control. Institutions, colleges, and NGOs see nothing unless you create an explicit, time-limited, revocable Share Grant.",
      metrics: [
        { label: "Default Visibility", value: "100% Private Vault" },
        { label: "Exposure Shield", value: "ContentShield Blur" },
        { label: "Institutional Access", value: "Revocable Any Second" },
      ],
    },
  ];

  const active = sanctuaryPillars[activePillar];
  const ActiveIcon = active.icon;

  return (
    <section className="py-20 border-b border-white/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: The Surreal Glassmorphic Digital Evidence Sanctuary Card */}
          <GlassReveal className="lg:col-span-5">
            <Tilt3DCard intensity={7} className="glass-rose rounded-[2rem] p-7 sm:p-8 relative overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-burgundy-800 mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-rose-blush/50">
                  <Fingerprint className="w-3.5 h-3.5 text-burgundy-700" />
                  Sovereign Custody
                </span>
                <span className="font-mono text-emerald-700 bg-emerald-50/90 px-2.5 py-1 rounded-full border border-emerald-200">
                  AES-256 • SHA-256
                </span>
              </div>

              {/* Surreal Concentric Frosted Glass Core (No Cartoon SVGs!) */}
              <div className="relative h-56 flex items-center justify-center my-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                  className="absolute w-52 h-52 rounded-full border border-dashed border-gold-antique/55"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                  className="absolute w-40 h-40 rounded-full border border-rose-muted/45"
                />
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                  className="w-28 h-28 rounded-3xl glass-wine flex flex-col items-center justify-center shadow-modal border border-gold-champagne/40"
                >
                  <ShieldCheck className="w-10 h-10 text-gold-champagne mb-1" />
                  <span className="text-[9px] font-mono uppercase tracking-widest text-rose-light">
                    Vault Sealed
                  </span>
                </motion.div>

                {/* Orbiting Live Telemetry Pills */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-3 left-2 glass-panel px-2.5 py-1 rounded-xl text-[10px] font-bold text-burgundy-900 shadow-subtle"
                >
                  Zero Tampering
                </motion.div>
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                  className="absolute bottom-3 right-2 glass-panel px-2.5 py-1 rounded-xl text-[10px] font-bold text-emerald-800 shadow-subtle"
                >
                  5-Tier Timestamps
                </motion.div>
              </div>

              <div className="text-center space-y-1.5 mt-4 pt-4 border-t border-white/70">
                <h3 className="font-serif font-bold text-xl text-burgundy-900">
                  Digital Evidence Sanctuary
                </h3>
                <p className="text-xs text-charcoal-800">
                  Private • Encrypted • Multilingual DECE Workspace
                </p>
              </div>
            </Tilt3DCard>
          </GlassReveal>

          {/* Right: Interactive Sanctuary Pillar Switcher */}
          <GlassReveal delay={0.1} className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-rose-dark block mb-2">
                Section 02 • Private Evidence Sanctuary
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 leading-tight">
                A Calm, Cryptographic Sanctuary Built Around Survivor Agency
              </h2>
              <p className="text-sm text-charcoal-800 leading-relaxed mt-3">
                Unlike messy phone photo galleries or standard cloud folders, your Digital Evidence Sanctuary separates original sealed files from AI-extracted intelligence and protects distressing previews behind ContentShield.
              </p>
            </div>

            {/* Interactive Pillar Tabs */}
            <div className="flex flex-wrap gap-2">
              {sanctuaryPillars.map((p, idx) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => setActivePillar(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activePillar === idx
                      ? "bg-gradient-to-r from-burgundy-800 to-rose-dark text-ivory-100 shadow-sm"
                      : "glass-panel text-burgundy-900 hover:bg-white/90"
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>

            {/* Active Pillar Glass Detail Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="glass-panel rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-burgundy-800 text-gold-champagne">
                      <ActiveIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-base text-burgundy-900">
                        {active.title}
                      </h4>
                      <span className="text-[11px] text-rose-dark font-semibold">
                        {active.badge}
                      </span>
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>

                <p className="text-xs text-charcoal-800 leading-relaxed">{active.desc}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {active.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3 rounded-xl bg-white/80 border border-rose-quartz/40"
                    >
                      <span className="block text-[10px] uppercase tracking-wider text-charcoal-100 font-semibold">
                        {m.label}
                      </span>
                      <span className="block text-xs font-bold text-burgundy-900 mt-0.5">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-4 pt-1">
              <Link
                href="/vault"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold shadow-card transition-all"
              >
                <span>Enter Evidence Sanctuary</span>
                <ArrowRight className="w-4 h-4 text-gold-champagne" />
              </Link>
              <Link
                href="/timeline"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy-900 hover:underline"
              >
                <Clock className="w-3.5 h-3.5 text-rose-dark" />
                <span>Explore Incident Timeline</span>
              </Link>
            </div>
          </GlassReveal>
        </div>
      </div>
    </section>
  );
}
