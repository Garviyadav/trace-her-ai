"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield,
  FolderLock,
  Network,
  Clock,
  Upload,
  Lock,
  ChevronRight,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  DEMO_USER,
  DEMO_INCIDENT,
  DEMO_EVIDENCE,
  DEMO_RELATIONSHIPS,
  DEMO_TIMELINE,
} from "@/lib/demo-data";
import { api } from "@/lib/api";
import { ContentShield } from "@/components/ui/content-shield";
import { Tilt3DCard, GlassReveal } from "@/components/ui/motion-primitives";
import { formatDate, truncateHash, getStatusBadge } from "@/lib/utils";

export default function DashboardPage() {
  const [incidents, setIncidents] = useState([DEMO_INCIDENT]);
  const [evidenceList, setEvidenceList] = useState(DEMO_EVIDENCE);
  const [relationships, setRelationships] = useState(DEMO_RELATIONSHIPS);
  const [timelineEvents, setTimelineEvents] = useState(DEMO_TIMELINE);

  useEffect(() => {
    async function loadDashboard() {
      const incs = await api.getIncidents();
      setIncidents(incs);
      const activeId = incs[0]?.id || DEMO_INCIDENT.id;
      const [evi, rels, tl] = await Promise.all([
        api.getEvidence(activeId),
        api.getRelationships(activeId),
        api.getTimeline(activeId),
      ]);
      setEvidenceList(evi);
      setRelationships(rels);
      setTimelineEvents(tl);
    }
    loadDashboard();
  }, []);

  const pendingRelationships = relationships.filter((r) => r.status === "PENDING");
  const activeIncident = incidents[0] || DEMO_INCIDENT;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome & Security Status Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-3xl glass-rose"
      >
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-rose-dark">
            Private Vault Sanctuary
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Welcome back, {DEMO_USER.fullName.replace(" (Demo Account)", "")}
          </h1>
          <p className="text-xs text-charcoal-800 mt-1">
            Active workspace:{" "}
            <span className="font-semibold text-burgundy-900">{activeIncident.title}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Security Chip */}
          <div className="flex items-center gap-2 px-3.5 py-2 bg-emerald-50/90 border border-emerald-200 rounded-xl text-emerald-800 text-xs shadow-subtle">
            <Lock className="w-4 h-4 text-emerald-600" />
            <div>
              <span className="font-semibold block leading-tight">Vault Sealed</span>
              <span className="text-[10px] text-emerald-600 block leading-tight">
                AES-256-GCM Active
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/vault?action=upload"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-burgundy-800 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 text-xs font-semibold rounded-xl shadow-card transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4 text-gold-champagne" />
              <span>Upload Evidence</span>
            </Link>
          </motion.div>

          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 glass-panel hover:bg-white text-burgundy-900 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-burgundy-800" />
            <span>View Dossier</span>
          </Link>
        </div>
      </motion.div>

      {/* KPI Cards Row with 3D Tilt */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Incident Workspaces",
            value: incidents.length,
            sub: "Active Investigation",
            subColor: "text-emerald-700",
            icon: Shield,
            iconBg: "bg-rose-light text-burgundy-800",
          },
          {
            label: "Preserved Evidence Items",
            value: evidenceList.length,
            sub: "All SHA-256 Verified",
            subColor: "text-emerald-700",
            icon: FolderLock,
            iconBg: "bg-blue-50 text-blue-700",
          },
          {
            label: "Discovered Correlations",
            value: relationships.length,
            sub: `${pendingRelationships.length} awaiting review`,
            subColor: "text-purple-700",
            icon: Network,
            iconBg: "bg-purple-50 text-purple-700",
          },
          {
            label: "Chronological Events",
            value: timelineEvents.length,
            sub: "Source-Linked Timeline",
            subColor: "text-amber-700",
            icon: Clock,
            iconBg: "bg-amber-50 text-amber-700",
          },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <GlassReveal key={kpi.label} delay={i * 0.06}>
              <Tilt3DCard className="p-5 rounded-2xl glass-panel flex items-center justify-between">
                <div>
                  <span className="text-xs text-charcoal-100 font-medium">{kpi.label}</span>
                  <div className="text-2xl font-serif font-bold text-burgundy-900 mt-1">
                    {kpi.value}
                  </div>
                  <span className={`text-[11px] font-medium ${kpi.subColor}`}>{kpi.sub}</span>
                </div>
                <div className={`p-3 rounded-2xl ${kpi.iconBg} shadow-subtle`}>
                  <Icon className="w-6 h-6" />
                </div>
              </Tilt3DCard>
            </GlassReveal>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          {/* DECE Cross-Source Correlations */}
          <GlassReveal className="glass-panel p-6 rounded-3xl">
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
              {relationships.slice(0, 3).map((rel) => {
                const scorePct = Math.round(rel.confidenceScore * 100);
                return (
                  <div
                    key={rel.id}
                    className="p-4 rounded-2xl border border-rose-quartz/50 bg-white/70 hover:border-burgundy-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-light text-burgundy-800 border border-rose-blush/40">
                          {rel.relationshipType.replace(/_/g, " ")}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            rel.status === "CONFIRMED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {rel.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-charcoal-100">S(A,B):</span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-20 bg-rose-light rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-burgundy-800 to-rose-dark h-full rounded-full"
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

                    <div className="flex flex-wrap items-center justify-between text-[11px] text-charcoal-100 border-t border-rose-quartz/30 pt-2.5">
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
          </GlassReveal>

          {/* Recent Vault Evidence */}
          <GlassReveal delay={0.1} className="glass-panel p-6 rounded-3xl">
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
                  <Tilt3DCard
                    key={evi.id}
                    intensity={6}
                    className="p-4 rounded-2xl border border-white/80 bg-white/75 flex flex-col justify-between"
                  >
                    <div>
                      {isImage ? (
                        <div className="mb-3">
                          <ContentShield label={evi.originalFilename}>
                            <div className="h-28 bg-charcoal-950 rounded-xl flex items-center justify-center p-3 text-ivory-100 text-xs text-center border border-charcoal-800">
                              <span className="font-mono text-[11px] opacity-80">
                                [Protected Preview: {evi.sourcePlatform}]
                              </span>
                            </div>
                          </ContentShield>
                        </div>
                      ) : (
                        <div className="h-24 bg-rose-light/60 rounded-xl flex flex-col items-center justify-center text-charcoal-800 p-3 mb-3 border border-rose-quartz/50">
                          <FileText className="w-7 h-7 text-burgundy-800 mb-1" />
                          <span className="text-[10px] uppercase font-semibold">
                            {evi.mimeType.split("/")[1] || "DOCUMENT"}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-light text-burgundy-800 uppercase">
                          {evi.sourcePlatform}
                        </span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${status.class}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <h3
                        className="text-xs font-semibold text-charcoal-900 truncate"
                        title={evi.originalFilename}
                      >
                        {evi.originalFilename}
                      </h3>
                      <p className="text-[11px] font-mono text-charcoal-100 mt-1">
                        SHA-256: {truncateHash(evi.sha256Hash)}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-rose-quartz/40 flex items-center justify-between text-[11px] text-charcoal-100">
                      <span>{formatDate(evi.uploadTimestamp)}</span>
                      <Link
                        href="/vault"
                        className="text-xs font-semibold text-burgundy-800 hover:underline"
                      >
                        Inspect AI Reader
                      </Link>
                    </div>
                  </Tilt3DCard>
                );
              })}
            </div>
          </GlassReveal>
        </div>

        {/* Right Column (1 col) */}
        <div className="space-y-8">
          <GlassReveal delay={0.12} className="glass-panel p-6 rounded-3xl">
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

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-rose-blush/60">
              {timelineEvents.slice(0, 5).map((event) => (
                <div key={event.id} className="relative">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-burgundy-800 border-2 border-white shadow-sm" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-dark block">
                    {formatDate(event.eventTimestamp)}
                  </span>
                  <h4 className="text-xs font-semibold text-burgundy-900 mt-0.5">
                    {event.title}
                  </h4>
                  <p className="text-[11px] text-charcoal-800 leading-normal mt-1">
                    {event.description}
                  </p>
                </div>
              ))}
            </div>
          </GlassReveal>

          <GlassReveal delay={0.18} className="glass-rose p-6 rounded-3xl">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-burgundy-800" />
              <h3 className="font-serif font-bold text-sm text-burgundy-900">
                Institutional Case Access
              </h3>
            </div>
            <p className="text-xs text-charcoal-800 leading-relaxed mb-4">
              You are currently sharing access to this case with:
            </p>
            <div className="p-3.5 bg-white/80 rounded-2xl border border-white text-xs space-y-1 mb-4">
              <span className="font-semibold text-burgundy-900 block">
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
          </GlassReveal>
        </div>
      </div>
    </div>
  );
}
