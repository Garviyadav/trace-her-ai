"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  UserCheck,
  XCircle,
  PlusCircle,
  Lock,
} from "lucide-react";
import { DEMO_SHARE_GRANTS, DEMO_INCIDENT } from "@/lib/demo-data";
import { api } from "@/lib/api";
import { ShareGrant } from "@/lib/types";
import { Tilt3DCard, GlassReveal } from "@/components/ui/motion-primitives";
import { formatDate } from "@/lib/utils";

export default function InstitutionPage() {
  const [grants, setGrants] = useState<ShareGrant[]>(DEMO_SHARE_GRANTS);
  const [showGrantModal, setShowGrantModal] = useState(false);

  const [instName, setInstName] = useState("University Student Support & Grievance Cell");
  const [caseworker, setCaseworker] = useState("Dr. Neha Kapoor (Psychological Counsellor)");
  const [daysValid, setDaysValid] = useState("14");
  const [reason, setReason] = useState("Support for hostel safety and internal ICC complaint");

  useEffect(() => {
    api.getShareGrants().then((g) => {
      if (g.length > 0) setGrants(g);
    });
  }, []);

  const handleRevoke = (id: string) => {
    if (confirm("Are you sure you want to revoke this institution's access immediately?")) {
      setGrants((prev) =>
        prev.map((g) => (g.id === id ? { ...g, status: "REVOKED" } : g))
      );
    }
  };

  const handleCreateGrant = (e: React.FormEvent) => {
    e.preventDefault();
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + parseInt(daysValid));

    const newGrant: ShareGrant = {
      id: `grant-${Date.now()}`,
      incidentId: DEMO_INCIDENT.id,
      institutionName: instName,
      caseworkerName: caseworker,
      permissions: "READ_ONLY",
      validFrom: new Date().toISOString(),
      validUntil: expiry.toISOString(),
      status: "ACTIVE",
      reason: reason,
    };

    setGrants((prev) => [...prev, newGrant]);
    setShowGrantModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-rose"
      >
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-rose-dark">
            Institutional Trust & Consent Protocol
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Institutional Support & Share Grants
          </h1>
          <p className="text-xs text-charcoal-800 mt-1">
            Colleges and NGOs access case dossiers only through explicit, time-bounded, survivor-revocable permissions.
          </p>
        </div>

        <button
          onClick={() => setShowGrantModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-burgundy-800 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 text-xs font-semibold rounded-xl shadow-card transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-gold-champagne" />
          <span>Create Case Access Grant</span>
        </button>
      </motion.div>

      <div className="p-5 glass-wine text-ivory-100 rounded-3xl flex items-start gap-3 shadow-card">
        <Lock className="w-5 h-5 text-gold-champagne shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <h4 className="font-semibold text-gold-champagne">
            Strict Non-Automatic Access Boundary
          </h4>
          <p className="text-rose-light/90 leading-relaxed">
            Institutional accounts (university proctors, ICC cells, NGO caseworkers) have <strong>zero automatic access</strong> to your private evidence vault. Access requires explicit survivor consent and can be revoked immediately.
          </p>
        </div>
      </div>

      <GlassReveal className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-burgundy-800" />
            <h2 className="font-serif font-bold text-base text-burgundy-900">
              Active Institutional Access Grants ({grants.length})
            </h2>
          </div>
          <span className="text-[11px] text-charcoal-100">Controlled by Survivor</span>
        </div>

        <div className="space-y-3">
          {grants.map((grant) => {
            const isActive = grant.status === "ACTIVE";
            return (
              <Tilt3DCard
                key={grant.id}
                intensity={3}
                className={`p-5 rounded-2xl border transition-all ${
                  isActive
                    ? "bg-white/80 border-burgundy-300"
                    : "bg-softgrey-100/70 border-softgrey-300 opacity-60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-sm text-burgundy-900">
                        {grant.institutionName}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {grant.status}
                      </span>
                    </div>
                    {grant.caseworkerName && (
                      <p className="text-xs text-charcoal-800 mt-0.5">
                        Assigned Caseworker: <strong>{grant.caseworkerName}</strong>
                      </p>
                    )}
                  </div>

                  {isActive && (
                    <button
                      onClick={() => handleRevoke(grant.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Revoke Access Now</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-charcoal-800 bg-rose-light/40 p-3 rounded-xl border border-rose-quartz/50 leading-relaxed mb-3">
                  <strong>Stated Purpose:</strong> {grant.reason}
                </p>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-charcoal-100 pt-2 border-t border-rose-quartz/40">
                  <span>
                    Valid From: <strong>{formatDate(grant.validFrom)}</strong>
                  </span>
                  <span>
                    Expires: <strong className="text-burgundy-800">{formatDate(grant.validUntil)}</strong>
                  </span>
                  <span className="font-mono text-[10px]">
                    Permissions: <strong>{grant.permissions}</strong>
                  </span>
                </div>
              </Tilt3DCard>
            );
          })}
        </div>
      </GlassReveal>

      <GlassReveal delay={0.1} className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-700" />
          <h2 className="font-serif font-bold text-base text-burgundy-900">
            Institutional Caseworker Inbox (Demonstration View)
          </h2>
        </div>
        <div className="p-4 bg-white/80 rounded-2xl border border-rose-quartz/50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-burgundy-900">
              Shared Case: {DEMO_INCIDENT.title}
            </span>
            <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
              Consent Active
            </span>
          </div>
          <p className="text-xs text-charcoal-800 leading-relaxed">
            {DEMO_INCIDENT.description}
          </p>
        </div>
      </GlassReveal>

      <AnimatePresence>
        {showGrantModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-burgundy-950/50 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onSubmit={handleCreateGrant}
              className="glass-rose bg-white/95 rounded-3xl max-w-md w-full p-6 shadow-modal border border-white space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-rose-quartz/50">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-burgundy-800" />
                  <h3 className="font-serif font-bold text-lg text-burgundy-900">
                    Create Institutional Grant
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGrantModal(false)}
                  className="text-charcoal-50 hover:text-charcoal-900 p-1 rounded cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Verified Institution
                </label>
                <select
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 font-medium"
                >
                  <option>University Student Support & Grievance Cell</option>
                  <option>Internal Complaints Committee (ICC)</option>
                  <option>Women Rights Legal Aid NGO (New Delhi)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Caseworker / Counsellor Name
                </label>
                <input
                  type="text"
                  required
                  value={caseworker}
                  onChange={(e) => setCaseworker(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Grant Validity Period
                </label>
                <select
                  value={daysValid}
                  onChange={(e) => setDaysValid(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 font-medium"
                >
                  <option value="7">7 Days</option>
                  <option value="14">14 Days (Recommended)</option>
                  <option value="30">30 Days</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Reason / Consent Purpose
                </label>
                <textarea
                  rows={2}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-rose-quartz/40">
                <button
                  type="button"
                  onClick={() => setShowGrantModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-charcoal-800 hover:bg-rose-light/50 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-gradient-to-r from-burgundy-800 to-rose-dark text-ivory-100 rounded-xl shadow-sm cursor-pointer"
                >
                  Authorize Share Grant
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
