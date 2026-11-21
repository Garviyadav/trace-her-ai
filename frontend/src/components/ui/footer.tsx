import React from "react";
import Link from "next/link";
import { Shield, ExternalLink, Heart, Lock, AlertCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-charcoal-900 text-softgrey-300 border-t border-charcoal-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-burgundy-800 flex items-center justify-center text-ivory-100">
                <Lock className="w-4 h-4 text-gold-antique" />
              </div>
              <span className="font-serif font-bold text-base text-ivory-100">
                TRACE HER AI
              </span>
            </div>
            <p className="text-xs text-softgrey-400 leading-relaxed">
              Find the fragments. Connect the evidence. Keep control.
            </p>
            <p className="text-[11px] text-softgrey-400 leading-normal">
              An academic major project delivering AI-powered digital evidence intelligence, continuity, and cryptographic preservation for women.
            </p>
          </div>

          {/* Core DECE Architecture */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ivory-200 mb-3">
              DECE Engine Architecture
            </h4>
            <ul className="space-y-2 text-xs text-softgrey-400">
              <li>1. Multi-Format Ingestion (SHA-256)</li>
              <li>2. AES-256-GCM Envelope Encryption</li>
              <li>3. Multilingual OCR (PaddleOCR)</li>
              <li>4. MuRIL Hinglish Abuse Classifier</li>
              <li>5. Cross-Source Multi-Factor Correlator</li>
              <li>6. Reconstructive Chronological Timeline</li>
              <li>7. Evidence-Linked Intelligence Dossier</li>
            </ul>
          </div>

          {/* Government Cybercrime Directory */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ivory-200 mb-3">
              Emergency & Official Helplines
            </h4>
            <ul className="space-y-2 text-xs text-softgrey-400">
              <li>
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-light inline-flex items-center gap-1"
                >
                  <span>cybercrime.gov.in Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <span className="text-ivory-100 font-semibold">1930</span> - National Cybercrime Helpline
              </li>
              <li>
                <span className="text-ivory-100 font-semibold">181</span> - Women Helpline (All India)
              </li>
              <li>
                <span className="text-ivory-100 font-semibold">112</span> - National Emergency Response
              </li>
            </ul>
          </div>

          {/* Privacy & Legal Reality */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ivory-200 mb-3">
              Ethical & Legal Safeguards
            </h4>
            <div className="bg-charcoal-800/80 p-3 rounded-lg border border-charcoal-50 text-[11px] text-softgrey-400 space-y-1.5">
              <div className="flex items-start gap-1.5 text-gold-light font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>AI Confidence Disclaimer</span>
              </div>
              <p className="text-[10px] leading-relaxed">
                All AI scores represent probabilistic correlations and risk indicators. They do not constitute formal legal judgments or conclusive identity attribution without police telecom verification.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-charcoal-800 flex flex-col sm:flex-row items-center justify-between text-xs text-softgrey-400 gap-4">
          <p>
            © 2026 TRACE HER AI Project. Built for academic defense, ethical AI safety, and survivor dignity.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <span>Zero Covert Surveillance</span>
            <span>•</span>
            <span>Zero Unconsented Sharing</span>
            <span>•</span>
            <span>Survivor-Controlled Vault</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
