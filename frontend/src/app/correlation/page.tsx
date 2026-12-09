"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Network,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Calendar,
  User,
  MessageSquare,
  Hash,
} from "lucide-react";
import { DEMO_RELATIONSHIPS, DEMO_INCIDENT } from "@/lib/demo-data";
import { api } from "@/lib/api";
import { EvidenceRelationship } from "@/lib/types";
import { CORRELATION_WEIGHTS } from "@/lib/constants";
import { Tilt3DCard } from "@/components/ui/motion-primitives";

export default function CorrelationPage() {
  const [relationships, setRelationships] = useState<EvidenceRelationship[]>(DEMO_RELATIONSHIPS);
  const [selectedRel, setSelectedRel] = useState<EvidenceRelationship>(DEMO_RELATIONSHIPS[0]);
  const [userNotes, setUserNotes] = useState(DEMO_RELATIONSHIPS[0]?.userNotes || "");

  useEffect(() => {
    async function load() {
      const incs = await api.getIncidents();
      const activeId = incs[0]?.id || DEMO_INCIDENT.id;
      const rels = await api.getRelationships(activeId);
      if (rels.length > 0) {
        setRelationships(rels);
        setSelectedRel(rels[0]);
        setUserNotes(rels[0].userNotes || "");
      }
    }
    load();
  }, []);

  const handleStatusChange = async (id: string, newStatus: "CONFIRMED" | "REJECTED") => {
    setRelationships((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus, userNotes } : r))
    );
    if (selectedRel?.id === id) {
      setSelectedRel((prev) => ({ ...prev, status: newStatus, userNotes }));
    }
    await api.reviewRelationship(id, newStatus, userNotes);
  };

  const scorePct = Math.round((selectedRel?.confidenceScore || 0) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-rose"
      >
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-rose-dark">
            Digital Evidence Continuity Engine (DECE)
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Cross-Source Evidence Correlation
          </h1>
          <p className="text-xs text-charcoal-800 mt-1">
            Multi-factor behavioral similarity engine connecting disparate handles, numbers, and messages.
          </p>
        </div>

        <div className="px-4 py-2 glass-panel rounded-xl text-xs font-mono text-burgundy-900 font-semibold">
          S(A, B) = w₁U + w₂T + w₃M + w₄C
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6">
          <Tilt3DCard intensity={4} className="glass-panel p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-burgundy-800" />
                <h2 className="font-serif font-bold text-base text-burgundy-900">
                  Evidence Continuity Topology
                </h2>
              </div>
              <span className="text-[11px] text-charcoal-100">
                {relationships.length} Identified Connections
              </span>
            </div>

            <div className="relative h-72 bg-gradient-to-br from-rose-light/60 via-white/70 to-gold-champagne/30 rounded-2xl border border-white/80 overflow-hidden flex items-center justify-center p-4">
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <line
                  x1="25%"
                  y1="45%"
                  x2="75%"
                  y2="45%"
                  stroke="#631730"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                  className="animate-pulse"
                />
                <line
                  x1="25%"
                  y1="45%"
                  x2="50%"
                  y2="82%"
                  stroke="#C97D8D"
                  strokeWidth="2"
                />
              </svg>

              <motion.div
                whileHover={{ scale: 1.07, y: -3 }}
                onClick={() => relationships[0] && setSelectedRel(relationships[0])}
                className="absolute left-[12%] top-[38%] -translate-y-1/2 p-3 bg-white/90 backdrop-blur-md rounded-2xl border-2 border-burgundy-800 shadow-card text-center cursor-pointer w-36"
              >
                <span className="text-[10px] uppercase font-bold text-burgundy-800 bg-rose-light px-1.5 py-0.5 rounded">
                  Instagram
                </span>
                <p className="text-xs font-semibold text-charcoal-900 mt-1 truncate">
                  @shadow_devil_99
                </p>
                <span className="text-[9px] text-charcoal-100 font-mono">Node A</span>
              </motion.div>

              <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 px-3 py-1 bg-burgundy-900 text-ivory-100 text-[11px] font-bold rounded-full shadow-card flex items-center gap-1 border border-gold-light">
                <Sparkles className="w-3 h-3 text-gold-champagne" />
                <span>{scorePct}% Match</span>
              </div>

              <motion.div
                whileHover={{ scale: 1.07, y: -3 }}
                onClick={() => relationships[0] && setSelectedRel(relationships[0])}
                className="absolute right-[12%] top-[38%] -translate-y-1/2 p-3 bg-white/90 backdrop-blur-md rounded-2xl border-2 border-emerald-600 shadow-card text-center cursor-pointer w-36"
              >
                <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                  WhatsApp
                </span>
                <p className="text-xs font-semibold text-charcoal-900 mt-1 truncate">
                  +91 98765 43210
                </p>
                <span className="text-[9px] text-charcoal-100 font-mono">Node B</span>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.07, y: -3 }}
                onClick={() =>
                  setSelectedRel(relationships[relationships.length - 1] || relationships[0])
                }
                className="absolute left-[36%] bottom-[6%] p-3 bg-white/90 backdrop-blur-md rounded-2xl border-2 border-purple-600 shadow-card text-center cursor-pointer w-36"
              >
                <span className="text-[10px] uppercase font-bold text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded">
                  Preserved Node
                </span>
                <p className="text-xs font-semibold text-charcoal-900 mt-1 truncate">
                  {relationships[relationships.length - 1]?.targetFilename || "@priya...shadow99"}
                </p>
                <span className="text-[9px] text-charcoal-100 font-mono">Node C</span>
              </motion.div>
            </div>
          </Tilt3DCard>

          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-burgundy-900 block px-1">
              Candidate Relationships ({relationships.length})
            </span>

            {relationships.map((rel) => {
              const isSelected = selectedRel?.id === rel.id;
              const pct = Math.round(rel.confidenceScore * 100);
              return (
                <motion.div
                  key={rel.id}
                  whileHover={{ y: -2 }}
                  onClick={() => {
                    setSelectedRel(rel);
                    setUserNotes(rel.userNotes || "");
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "glass-rose border-burgundy-800 shadow-card"
                      : "glass-panel hover:border-rose-muted"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-burgundy-900 uppercase">
                      {rel.relationshipType.replace(/_/g, " ")}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        rel.status === "CONFIRMED"
                          ? "bg-emerald-100 text-emerald-800"
                          : rel.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {rel.status}
                    </span>
                  </div>

                  <p className="text-xs text-charcoal-800 line-clamp-2 leading-relaxed mb-3">
                    {rel.explanation}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-rose-quartz/40">
                    <span className="text-[11px] text-charcoal-100 font-mono truncate max-w-[200px]">
                      {rel.sourceFilename}
                    </span>
                    <span className="font-bold text-burgundy-800">{pct}% Correlation</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Column */}
        {selectedRel && (
          <div className="lg:col-span-6 space-y-6">
            <Tilt3DCard intensity={3} glare={false} className="glass-panel p-6 rounded-3xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-rose-quartz/50">
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-rose-dark">
                    Correlation Inspector
                  </span>
                  <h3 className="font-serif font-bold text-lg text-burgundy-900 mt-0.5">
                    Multi-Factor Score: {scorePct}%
                  </h3>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    selectedRel.status === "CONFIRMED"
                      ? "bg-emerald-100 text-emerald-800"
                      : selectedRel.status === "REJECTED"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {selectedRel.status} BY USER
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-white/80 rounded-2xl border border-rose-quartz/50 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-charcoal-100 uppercase block">
                    Source Evidence A
                  </span>
                  <p className="font-semibold text-charcoal-900 mt-0.5 truncate">
                    {selectedRel.sourceFilename}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-charcoal-100 uppercase block">
                    Target Evidence B
                  </span>
                  <p className="font-semibold text-charcoal-900 mt-0.5 truncate">
                    {selectedRel.targetFilename}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-burgundy-900">
                  Constituent Factor Weights & Scores
                </h4>

                {[
                  {
                    label: `U: Identifier / Username Similarity (w₁ = ${CORRELATION_WEIGHTS.w1_username})`,
                    val: selectedRel.scoreBreakdown.usernameSim,
                    bar: "bg-burgundy-800",
                    icon: User,
                    color: "text-burgundy-800",
                  },
                  {
                    label: `T: Temporal Proximity Decay (w₂ = ${CORRELATION_WEIGHTS.w2_temporal})`,
                    val: selectedRel.scoreBreakdown.temporalProximity,
                    bar: "bg-blue-600",
                    icon: Calendar,
                    color: "text-blue-700",
                  },
                  {
                    label: `M: Semantic Message Similarity (w₃ = ${CORRELATION_WEIGHTS.w3_semantic})`,
                    val: selectedRel.scoreBreakdown.semanticMessageSim,
                    bar: "bg-purple-600",
                    icon: MessageSquare,
                    color: "text-purple-700",
                  },
                  {
                    label: `C: Entity Jaccard Overlap (w₄ = ${CORRELATION_WEIGHTS.w4_contextual})`,
                    val: selectedRel.scoreBreakdown.entityOverlap,
                    bar: "bg-emerald-600",
                    icon: Hash,
                    color: "text-emerald-700",
                  },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-charcoal-900">
                          <Icon className={`w-3.5 h-3.5 ${f.color}`} />
                          <span>{f.label}</span>
                        </div>
                        <span className="font-bold text-burgundy-900">
                          {Math.round(f.val * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-rose-light h-2 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${f.val * 100}%` }}
                          transition={{ duration: 0.6 }}
                          className={`${f.bar} h-full rounded-full`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-white/80 rounded-2xl border border-rose-quartz/50 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy-900">
                  AI Correlation Rationale
                </span>
                <p className="text-xs text-charcoal-900 leading-relaxed">
                  {selectedRel.explanation}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-burgundy-900 block">
                  Human-in-the-Loop Review
                </span>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleStatusChange(selectedRel.id, "CONFIRMED")}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      selectedRel.status === "CONFIRMED"
                        ? "bg-emerald-700 text-white shadow-sm"
                        : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Connection</span>
                  </button>

                  <button
                    onClick={() => handleStatusChange(selectedRel.id, "REJECTED")}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      selectedRel.status === "REJECTED"
                        ? "bg-rose-700 text-white shadow-sm"
                        : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Connection</span>
                  </button>
                </div>

                <div className="pt-2">
                  <label className="block text-[11px] font-semibold text-charcoal-800 mb-1">
                    Private Context Notes (Included in Dossier)
                  </label>
                  <textarea
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    placeholder="e.g. Sender referenced private details only this person knew..."
                    rows={2}
                    className="w-full text-xs p-2.5 bg-white/90 border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Non-Accusatory Guardrail:</strong> A high S(A, B) score reflects similarity in language, timing, and handles. It does not prove single-person ownership.
                </span>
              </div>
            </Tilt3DCard>
          </div>
        )}
      </div>
    </div>
  );
}
