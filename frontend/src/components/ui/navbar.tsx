"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
    <header className="sticky top-0 z-40 bg-ivory-100/90 backdrop-blur-md border-b border-softgrey-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-burgundy-800 flex items-center justify-center text-ivory-100 shadow-sm group-hover:bg-burgundy-700 transition-colors">
            <Lock className="w-5 h-5 text-gold-antique" />
          </div>
          <div>
            <span className="font-serif font-bold text-lg tracking-tight text-burgundy-800">
              TRACE HER AI
            </span>
            <span className="block text-[10px] tracking-wider text-charcoal-100 uppercase font-medium">
              Digital Evidence Continuity
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-burgundy-800 text-ivory-100 shadow-sm"
                    : "text-charcoal-800 hover:text-burgundy-800 hover:bg-softgrey-200"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-gold-light" : "text-charcoal-100"}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {/* Language Selector */}
          <div className="flex items-center gap-1 px-2 py-1 bg-softgrey-200 rounded-md text-xs text-charcoal-800 border border-softgrey-300">
            <Globe className="w-3.5 h-3.5 text-burgundy-800" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as any)}
              aria-label="Language selection"
              className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="hinglish">Hinglish</option>
            </select>
          </div>

          {isMarketing ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 text-xs font-semibold text-burgundy-800 hover:bg-softgrey-200 rounded-md transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                className="px-3.5 py-1.5 text-xs font-semibold bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 rounded-md shadow-sm transition-colors"
              >
                Open Vault
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 pl-2 border-l border-softgrey-300">
                <div className="w-7 h-7 rounded-full bg-burgundy-100 text-burgundy-800 font-semibold text-xs flex items-center justify-center border border-burgundy-300">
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
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-charcoal-800 hover:bg-softgrey-200 rounded-md"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-softgrey-300 bg-ivory-100 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive
                    ? "bg-burgundy-800 text-ivory-100"
                    : "text-charcoal-800 hover:bg-softgrey-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <div className="pt-3 border-t border-softgrey-300 flex items-center justify-between">
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-4 py-2 bg-burgundy-800 text-ivory-100 rounded-md font-semibold text-xs"
            >
              Open Vault Workspace
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
