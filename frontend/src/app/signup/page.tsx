"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, Mail, ArrowRight, ShieldCheck, User, Globe } from "lucide-react";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [lang, setLang] = useState("hinglish");
  const [role, setRole] = useState("INDIVIDUAL");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      alert("Please accept the evidence analysis consent agreement to continue.");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 600);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-2xl border border-softgrey-300 shadow-modal p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-burgundy-800 text-ivory-100 rounded-xl flex items-center justify-center mx-auto shadow-card">
            <Lock className="w-6 h-6 text-gold-antique" />
          </div>
          <h1 className="font-serif font-bold text-2xl text-burgundy-900">
            Create Your Private Vault
          </h1>
          <p className="text-xs text-charcoal-100">
            Encrypted personal repository for digital evidence preservation
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Full Name or Alias
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-charcoal-50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="Priya Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-charcoal-50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="priya@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Account Type
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium"
              >
                <option value="INDIVIDUAL">Individual Survivor</option>
                <option value="INSTITUTION_STAFF">College / NGO Caseworker</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Preferred Analysis Language
              </label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium"
              >
                <option value="hinglish">Hinglish (Hindi + Eng)</option>
                <option value="en">English</option>
                <option value="hi">हिंदी (Devanagari)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Master Password (Argon2id Key Derivation)
            </label>
            <input
              type="password"
              required
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600 font-medium"
            />
          </div>

          <div className="flex items-start gap-2 pt-2">
            <input
              type="checkbox"
              id="consent"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-softgrey-300 text-burgundy-800 focus:ring-burgundy-600 cursor-pointer"
            />
            <label htmlFor="consent" className="text-xs text-charcoal-800 leading-relaxed cursor-pointer">
              I consent to local OCR and multilingual AI analysis of my uploaded files. I understand that the platform preserves original evidence under AES-256-GCM encryption and will never share my vault without my explicit grant.
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold rounded-lg shadow-card flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>{isLoading ? "Creating Vault..." : "Initialize Private Vault"}</span>
            <ArrowRight className="w-4 h-4 text-gold-light" />
          </button>
        </form>

        <div className="pt-4 border-t border-softgrey-200 text-center text-xs text-charcoal-100">
          Already have a vault?{" "}
          <Link href="/login" className="text-burgundy-800 font-semibold hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
