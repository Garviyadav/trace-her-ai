"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Shield,
  FolderLock,
  Network,
  Clock,
  PlusCircle,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  FileImage,
  Sparkles,
} from "lucide-react";
import {
  DEMO_USER,
  DEMO_INCIDENT,
  DEMO_EVIDENCE,
  DEMO_RELATIONSHIPS,
  DEMO_TIMELINE,
} from "@/lib/demo-data";
import { ContentShield } from "@/components/ui/content-shield";
import { formatDate, truncateHash, getStatusBadge } from "@/lib/utils";

export default function DashboardPage() {
  const [incidents] = useState([DEMO_INCIDENT]);
  const [evidenceList] = useState(DEMO_EVIDENCE);
  const [relationships] = useState(DEMO_RELATIONSHIPS);
  const [timelineEvents] = useState(DEMO_TIMELINE.slice(0, 4));

  const pendingRelationships = relationships.filter((r) => r.status === "PENDING");
  const verifiedCount = relationships.filter((r) => r.status === "CONFIRMED").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome & Security Status Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-softgrey-300 shadow-subtle">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
            Private Vault Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Welcome back, {DEMO_USER.fullName}
          </h1>
          <p className="text-xs text-charcoal-100 mt-1">
            Active workspace: <span className="font-semibold text-charcoal-800">{DEMO_INCIDENT.title}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Security Chip */}
          <div className="flex items-center gap-2 px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs">
            <Lock className="w-4 h-4 text-emerald-600" />
            <div>
              <span className="font-semibold block leading-tight">Vault Sealed</span>
              <span className="text-[10px] text-emerald-600 block leading-tight">AES-256-GCM Active</span>
            </div>
          </div>

          {/* Quick Actions */}
          <Link
            href="/vault?action=upload"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-gold-light" />
            <span>Upload Evidence</span>
          </Link>

          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-softgrey-200 hover:bg-softgrey-300 text-charcoal-900 text-xs font-semibold rounded-lg border border-softgrey-300 transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-burgundy-800" />
            <span>View Dossier</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Incidents */}
        <div className="p-5 bg-white rounded-xl border border-softgrey-300 shadow-subtle flex items-center justify-between">
          <div>
            <span className="text-xs text-charcoal-100 font-medium">Incident Workspaces</span>
            <div className="text-2xl font-serif font-bold text-burgundy-900 mt-1">
              {incidents.length}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">1 Active Investigation</span>
          </div>
          <div className="p-3 bg-burgundy-50 text-burgundy-800 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
        </div>

        {/* Total Preserved Evidence */}
        <div className="p-5 bg-white rounded-xl border border-softgrey-300 shadow-subtle flex items-center justify-between">
          <div>
            <span className="text-xs text-charcoal-100 font-medium">Preserved Evidence Items</span>
            <div className="text-2xl font-serif font-bold text-burgundy-900 mt-1">
              {evidenceList.length}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">All SHA-256 Verified</span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
            <FolderLock className="w-6 h-6" />
          </div>
        </div>

        {/* AI Correlation Connections */}
        <div className="p-5 bg-white rounded-xl border border-softgrey-300 shadow-subtle flex items-center justify-between">
          <div>
            <span className="text-xs text-charcoal-100 font-medium">Discovered Correlations</span>
            <div className="text-2xl font-serif font-bold text-burgundy-900 mt-1">
              {relationships.length}
            </div>
            <span className="text-[11px] text-purple-700 font-medium">
              {pendingRelationships.length} awaiting your review
            </span>
          </div>
          <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
            <Network className="w-6 h-6" />
          </div>
        </div>

        {/* Timeline Events */}
        <div className="p-5 bg-white rounded-xl border border-softgrey-300 shadow-subtle flex items-center justify-between">
          <div>
            <span className="text-xs text-charcoal-100 font-medium">Chronological Events</span>
            <div className="text-2xl font-serif font-bold text-burgundy-900 mt-1">
              {DEMO_TIMELINE.length}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">Spanning 14 days</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-700 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Pending Correlations & Recent Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols): Pending Correlations & Recent Evidence */}
        <div className="lg:col-span-2 space-y-8">
          {/* Suggested Evidence Correlations Awaiting Review */}
          <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-burgundy-800" />
                <h2 className="font-serif font-bold text-lg text-burgundy-900">
                  DECE Cross-Source Correlations
                </h2>
              </div>
              <Link
                href="/correlation"
                className="text-xs font-semibold text-burgundy-800 hover:underline flex items-center gap-1"
              >
                <span>Open Graph View</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {relationships.map((rel) => {
                const scorePct = Math.round(rel.confidenceScore * 100);
                return (
                  <div
                    key={rel.id}
                    className="p-4 rounded-xl border border-softgrey-300 bg-ivory-100 hover:border-burgundy-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-burgundy-100 text-burgundy-800 border border-burgundy-200">
                          {rel.relationshipType.replace(/_/g, " ")}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            rel.status === "CONFIRMED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {rel.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-charcoal-100">Multi-Factor Score S(A,B):</span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-20 bg-softgrey-300 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-burgundy-800 h-full rounded-full"
                              style={{ width: `${scorePct}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-burgundy-900">{scorePct}%</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-charcoal-800 leading-relaxed mb-3">
                      {rel.explanation}
                    </p>

                    <div className="flex flex-wrap items-center justify-between text-[11px] text-charcoal-100 border-t border-softgrey-200 pt-2.5">
                      <div className="truncate max-w-xs">
                        From: <span className="font-mono text-charcoal-800">{rel.sourceFilename}</span>
                      </div>
                      <div className="truncate max-w-xs">
                        To: <span className="font-mono text-charcoal-800">{rel.targetFilename}</span>
                      </div>
                      <Link
                        href="/correlation"
                        className="text-xs font-bold text-burgundy-800 hover:underline cursor-pointer"
                      >
                        Review Factors →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Preserved Evidence Items */}
          <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <FolderLock className="w-4 h-4 text-burgundy-800" />
                <h2 className="font-serif font-bold text-lg text-burgundy-900">
                  Recent Vault Evidence
                </h2>
              </div>
              <Link
                href="/vault"
                className="text-xs font-semibold text-burgundy-800 hover:underline flex items-center gap-1"
              >
                <span>View All ({evidenceList.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {evidenceList.slice(0, 4).map((evi) => {
                const status = getStatusBadge(evi.processingStatus);
                const isImage = evi.mimeType.startsWith("image/");
                return (
                  <div
                    key={evi.id}
                    className="p-4 rounded-xl border border-softgrey-300 bg-white hover:shadow-subtle transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      {/* Shielded Preview if sensitive image */}
                      {isImage ? (
                        <div className="mb-3">
                          <ContentShield label={evi.originalFilename}>
                            <div className="h-32 bg-stone-900 rounded-lg flex items-center justify-center p-3 text-ivory-100 text-xs text-center border border-charcoal-800">
                              <span className="font-mono text-[11px] opacity-80">
                                [Screenshot Preview: {evi.sourcePlatform}]
                              </span>
                            </div>
                          </ContentShield>
                        </div>
                      ) : (
                        <div className="h-24 bg-softgrey-200 rounded-lg flex flex-col items-center justify-center text-charcoal-800 p-3 mb-3 border border-softgrey-300">
                          <FileText className="w-7 h-7 text-burgundy-800 mb-1" />
                          <span className="text-[10px] uppercase font-semibold">
                            {evi.mimeType.split("/")[1] || "DOCUMENT"}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-softgrey-200 text-charcoal-800 uppercase">
                          {evi.sourcePlatform}
                        </span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded border ${status.class}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <h3 className="text-xs font-semibold text-charcoal-900 truncate" title={evi.originalFilename}>
                        {evi.originalFilename}
                      </h3>
                      <p className="text-[11px] font-mono text-charcoal-100 mt-1">
                        SHA-256: {truncateHash(evi.sha256Hash)}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-softgrey-200 flex items-center justify-between text-[11px] text-charcoal-100">
                      <span>{formatDate(evi.uploadTimestamp)}</span>
                      <Link
                        href={`/vault?item=${evi.id}`}
                        className="text-xs font-semibold text-burgundy-800 hover:underline"
                      >
                        Inspect AI Reader
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Recent Timeline & Vault Status */}
        <div className="space-y-8">
          {/* Recent Timeline Stream */}
          <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-burgundy-800" />
                <h2 className="font-serif font-bold text-lg text-burgundy-900">
                  Incident Timeline
                </h2>
              </div>
              <Link
                href="/timeline"
                className="text-xs font-semibold text-burgundy-800 hover:underline"
              >
                Full Stream
              </Link>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-burgundy-200">
              {timelineEvents.map((event) => (
                <div key={event.id} className="relative">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-burgundy-800 border-2 border-ivory-100" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy-800 block">
                    {formatDate(event.eventTimestamp)}
                  </span>
                  <h4 className="text-xs font-semibold text-charcoal-900 mt-0.5">
                    {event.title}
                  </h4>
                  <p className="text-[11px] text-charcoal-100 leading-normal mt-1">
                    {event.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Institutional Sharing & Support Cell */}
          <div className="bg-ivory-200 p-6 rounded-2xl border border-softgrey-300 shadow-subtle">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-burgundy-800" />
              <h3 className="font-serif font-bold text-sm text-burgundy-900">
                Institutional Case Access
              </h3>
            </div>
            <p className="text-xs text-charcoal-800 leading-relaxed mb-4">
              You are currently sharing access to this case with:
            </p>
            <div className="p-3 bg-white rounded-lg border border-softgrey-300 text-xs space-y-1 mb-4">
              <span className="font-semibold text-charcoal-900 block">
                Delhi University Support Cell
              </span>
              <span className="text-[11px] text-charcoal-100 block">
                Grant Expiry: <strong className="text-charcoal-800">29 Nov 2026</strong> (READ ONLY)
              </span>
              <span className="inline-block text-[10px] text-emerald-700 font-semibold mt-1">
                Active & Survivor Revocable
              </span>
            </div>
            <Link
              href="/institution"
              className="text-xs font-bold text-burgundy-800 hover:underline inline-flex items-center gap-1"
            >
              <span>Manage or Revoke Access Grants</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
