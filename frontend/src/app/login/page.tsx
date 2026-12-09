"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, Mail, ArrowRight, ShieldCheck, KeyRound } from "lucide-react";
import { Tilt3DCard } from "@/components/ui/motion-primitives";

export default function LoginPage() {
  const [email, setEmail] = useState("priya.sharma@example.edu");
  const [password, setPassword] = useState("••••••••••••");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      window.location.href = "/vault";
    }, 500);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="max-w-md w-full"
      >
        <Tilt3DCard intensity={5} className="glass-rose rounded-3xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-gradient-to-br from-burgundy-800 to-rose-dark text-ivory-100 rounded-2xl flex items-center justify-center mx-auto shadow-card border border-gold-antique/40">
              <Lock className="w-6 h-6 text-gold-champagne" />
            </div>
            <h1 className="font-serif font-bold text-2xl text-burgundy-900">
              Sign In to Your Vault
            </h1>
            <p className="text-xs text-charcoal-800">
              Encrypted with Argon2id session security
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-rose-dark absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3 py-2.5 text-xs bg-white/85 border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600 font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-charcoal-800">
                  Master Password
                </label>
                <span className="text-[11px] font-semibold text-burgundy-800">
                  Demo session active
                </span>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-rose-dark absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-xs bg-white/85 border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600 font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-burgundy-800 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 text-xs font-semibold rounded-xl shadow-card flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>{isLoading ? "Authenticating Session..." : "Open Encrypted Vault"}</span>
              <ArrowRight className="w-4 h-4 text-gold-champagne" />
            </button>
          </form>

          <div className="pt-4 border-t border-rose-quartz/50 text-center text-xs text-charcoal-800 space-y-2">
            <div>
              Need an account?{" "}
              <Link href="/signup" className="text-burgundy-800 font-semibold hover:underline">
                Create Private Vault
              </Link>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero Unconsented Sharing Policy</span>
            </div>
          </div>
        </Tilt3DCard>
      </motion.div>
    </div>
  );
}
