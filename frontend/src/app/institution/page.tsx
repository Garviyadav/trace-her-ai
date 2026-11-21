"use client";

import React, { useState } from "react";
import {
  Building2,
  ShieldCheck,
  Clock,
  UserCheck,
  AlertCircle,
  FileText,
  XCircle,
  PlusCircle,
  CheckCircle2,
  Lock,
  Layers,
  ExternalLink,
} from "lucide-react";
import {
  DEMO_SHARE_GRANTS,
  DEMO_INCIDENT,
  DEMO_AUDIT_LOGS,
} from "@/lib/demo-data";
import { ShareGrant } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function InstitutionPage() {
  const [grants, setGrants] = useState<ShareGrant[]>(DEMO_SHARE_GRANTS);
  const [showGrantModal, setShowGrantModal] = useState(false);

  // New grant state
  const [instName, setInstName] = useState("University Student Support & Grievance Cell");
  const [caseworker, setCaseworker] = useState("Dr. Neha Kapoor (Psychological Counsellor)");
  const [daysValid, setDaysValid] = useState("14");
  const [reason, setReason] = useState("Support for hostel safety and internal ICC complaint");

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-softgrey-300">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
            Institutional Trust & Consent Protocol
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Institutional Support & Share Grants
          </h1>
          <p className="text-xs text-charcoal-100 mt-1">
            Colleges and NGOs access case dossiers only through explicit, time-bounded, survivor-revocable permissions.
          </p>
        </div>

        <button
          onClick={() => setShowGrantModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold rounded-lg shadow-card transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-gold-light" />
          <span>Create Case Access Grant</span>
        </button>
      </div>

      {/* Zero Automatic Access Banner */}
      <div className="p-4 bg-burgundy-900 text-ivory-100 rounded-2xl flex items-start gap-3 shadow-card">
        <Lock className="w-5 h-5 text-gold-antique shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <h4 className="font-semibold text-gold-light">
            Strict Non-Automatic Access Boundary
          </h4>
          <p className="text-softgrey-300 leading-relaxed">
            Institutional accounts (university proctors, ICC cells, NGO caseworkers) have <strong>zero automatic access</strong> to your private evidence vault. A caseworker can only view the specific case dossier you designate, with full auditing and instant revocation rights retained by you.
          </p>
        </div>
      </div>

      {/* Active Share Grants List */}
      <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-burgundy-800" />
            <h2 className="font-serif font-bold text-base text-burgundy-900">
              Active Institutional Access Grants ({grants.length})
            </h2>
          </div>
          <span className="text-[11px] text-charcoal-100">
            Controlled by Survivor
          </span>
        </div>

        <div className="space-y-3">
          {grants.map((grant) => {
            const isActive = grant.status === "ACTIVE";
            return (
              <div
                key={grant.id}
                className={`p-5 rounded-xl border transition-all ${
                  isActive
                    ? "bg-ivory-100 border-burgundy-300"
                    : "bg-softgrey-100 border-softgrey-300 opacity-60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-sm text-burgundy-900">
                        {grant.institutionName}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Revoke Access Now</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-charcoal-800 bg-white p-3 rounded-lg border border-softgrey-200 leading-relaxed mb-3">
                  <strong>Stated Purpose:</strong> {grant.reason}
                </p>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-charcoal-100 pt-2 border-t border-softgrey-200">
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
              </div>
            );
          })}
        </div>
      </div>

      {/* Caseworker View Simulation */}
      <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle space-y-4">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-700" />
          <h2 className="font-serif font-bold text-base text-burgundy-900">
            Institutional Caseworker Inbox (Demonstration View)
          </h2>
        </div>
        <p className="text-xs text-charcoal-800 leading-relaxed">
          How a verified caseworker or college counsellor sees a shared case:
        </p>

        <div className="p-4 bg-ivory-100 rounded-xl border border-softgrey-300 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-burgundy-900">
              Shared Case: {DEMO_INCIDENT.title}
            </span>
            <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
              Consent Active (14 Days Left)
            </span>
          </div>
          <p className="text-xs text-charcoal-800 leading-relaxed">
            {DEMO_INCIDENT.description}
          </p>
          <div className="flex items-center justify-between pt-2 border-t border-softgrey-200 text-xs">
            <span className="text-charcoal-100">
              Preserved Files: <strong>5 items</strong> • Timeline Events: <strong>5 events</strong>
            </span>
            <span className="text-xs font-semibold text-burgundy-800">
              Read-Only Verified View
            </span>
          </div>
        </div>
      </div>

      {/* New Grant Modal */}
      {showGrantModal && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateGrant}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-modal border border-softgrey-300 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-softgrey-300">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-burgundy-800" />
                <h3 className="font-serif font-bold text-lg text-burgundy-900">
                  Create Institutional Grant
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGrantModal(false)}
                className="text-charcoal-50 hover:text-charcoal-900 p-1 rounded"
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
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium"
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
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Grant Validity Period
              </label>
              <select
                value={daysValid}
                onChange={(e) => setDaysValid(e.target.value)}
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium"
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
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-softgrey-200">
              <button
                type="button"
                onClick={() => setShowGrantModal(false)}
                className="px-4 py-2 text-xs font-semibold text-charcoal-800 hover:bg-softgrey-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 rounded-lg shadow-sm"
              >
                Authorize Share Grant
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
