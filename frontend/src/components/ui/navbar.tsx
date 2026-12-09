"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  FolderLock,
  Network,
  Clock,
  FileSpreadsheet,
  Building2,
  Menu,
  X,
  Lock,
  Globe,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "hi" | "hinglish">("en");

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: Shield },
    { href: "/vault", label: "Evidence Vault", icon: FolderLock },
    { href: "/correlation", label: "Continuity Graph", icon: Network },
    { href: "/timeline", label: "Incident Timeline", icon: Clock },
    { href: "/reports", label: "Intelligence Dossier", icon: FileSpreadsheet },
    { href: "/institution", label: "Support Portal", icon: Building2 },
  ];

  const isMarketing = pathname === "/";

  return (
    <header className="sticky top-0 z-40 bg-white/65 backdrop-blur-xl border-b border-white/80 shadow-[0_4px_24px_rgba(74,21,37,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap">
          <motion.div
            whileHover={{ rotate: -6, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-burgundy-800 to-burgundy-600 flex items-center justify-center text-ivory-100 shadow-card border border-gold-antique/40 shrink-0"
          >
            <Lock className="w-4 h-4 text-gold-champagne" />
          </motion.div>
          <div className="whitespace-nowrap">
            <span className="font-serif font-bold text-base lg:text-lg tracking-tight text-burgundy-900 block leading-tight">
              TRACE HER AI
            </span>
            <span className="block text-[9px] tracking-wider text-rose-dark uppercase font-semibold leading-tight">
              Evidence Continuity
            </span>
          </div>
        </Link>

        {/* Desktop Nav with Framer Motion Active Pill */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/50 p-1 rounded-xl border border-white/80">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-ivory-100"
                    : "text-charcoal-800 hover:text-burgundy-800"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-burgundy-800 to-burgundy-600 shadow-sm -z-10"
                  />
                )}
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-gold-champagne" : "text-rose-dark"}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {/* Language Selector */}
          <div className="flex items-center gap-1 px-2.5 py-1.5 bg-white/70 rounded-lg text-xs text-charcoal-800 border border-rose-quartz/60 shadow-subtle">
            <Globe className="w-3.5 h-3.5 text-burgundy-700 shrink-0" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as "en" | "hi" | "hinglish")}
              aria-label="Language selection"
              className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="hinglish">Hinglish</option>
            </select>
          </div>

          {isMarketing ? (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <Link
                href="/login"
                className="px-3 py-1.5 text-xs font-semibold text-burgundy-800 hover:bg-rose-light/60 rounded-lg transition-colors whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                href="/vault"
                className="px-3.5 py-1.5 text-xs font-semibold bg-gradient-to-r from-burgundy-800 to-burgundy-600 hover:from-burgundy-700 hover:to-burgundy-500 text-ivory-100 rounded-lg shadow-card transition-all whitespace-nowrap"
              >
                Open Vault
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 pl-2 border-l border-rose-quartz/60">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-light to-rose-quartz text-burgundy-900 font-semibold text-xs flex items-center justify-center border border-white shadow-sm">
                  PS
                </div>
                <div className="hidden lg:block text-left">
                  <span className="block text-xs font-semibold text-charcoal-900 leading-tight">
                    Priya Sharma
                  </span>
                  <span className="block text-[10px] text-emerald-700 font-medium leading-tight">
                    Vault Encrypted (AES-256)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-charcoal-800 hover:bg-rose-light/60 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-b border-white/70 bg-white/85 backdrop-blur-xl px-4 pt-2 pb-4 space-y-1 overflow-hidden"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive
                      ? "bg-burgundy-800 text-ivory-100"
                      : "text-charcoal-800 hover:bg-rose-light/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <div className="pt-3 border-t border-rose-quartz/40">
              <Link
                href="/vault"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-4 py-2 bg-gradient-to-r from-burgundy-800 to-burgundy-600 text-ivory-100 rounded-lg font-semibold text-xs"
              >
                Open Vault Workspace
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
