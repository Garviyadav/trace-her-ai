"use client";

import React, { useState } from "react";
import {
  Network,
  CheckCircle2,
  XCircle,
  Edit3,
  AlertTriangle,
  ArrowRight,
  Layers,
  Sparkles,
  Info,
  Calendar,
  User,
  MessageSquare,
  Hash,
  Shield,
} from "lucide-react";
import {
  DEMO_RELATIONSHIPS,
  DEMO_EVIDENCE,
  DEMO_INCIDENT,
} from "@/lib/demo-data";
import { EvidenceRelationship } from "@/lib/types";
import { CORRELATION_WEIGHTS } from "@/lib/constants";

export default function CorrelationPage() {
  const [relationships, setRelationships] = useState<EvidenceRelationship[]>(DEMO_RELATIONSHIPS);
  const [selectedRel, setSelectedRel] = useState<EvidenceRelationship>(DEMO_RELATIONSHIPS[0]);
  const [userNotes, setUserNotes] = useState(selectedRel?.userNotes || "");
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const handleStatusChange = (id: string, newStatus: "CONFIRMED" | "REJECTED") => {
    setRelationships((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
    if (selectedRel.id === id) {
      setSelectedRel((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const scorePct = Math.round(selectedRel.confidenceScore * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-softgrey-300">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
            Digital Evidence Continuity Engine (DECE)
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Cross-Source Evidence Correlation
          </h1>
          <p className="text-xs text-charcoal-100 mt-1">
            Multi-factor behavioral similarity engine connecting disparate handles, numbers, and messages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-burgundy-50 border border-burgundy-200 rounded-lg text-xs font-mono text-burgundy-900">
            S(A, B) = w₁U + w₂T + w₃M + w₄C
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Visual Graph / Connection List on Left, Factor Breakdown on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Interactive Correlation Graph & List (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Visual Graph Card */}
          <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle space-y-4">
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

            {/* Simulated Visual Graph Network */}
            <div className="relative h-72 bg-ivory-200 rounded-xl border border-softgrey-300 overflow-hidden flex items-center justify-center p-4">
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Connection line between nodes */}
                <line
                  x1="25%"
                  y1="50%"
                  x2="75%"
                  y2="50%"
                  stroke="#4A1525"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  className="animate-pulse"
                />
                <line
                  x1="25%"
                  y1="50%"
                  x2="50%"
                  y2="80%"
                  stroke="#C27D88"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Node A (Instagram) */}
              <div
                onClick={() => setSelectedRel(relationships[0])}
                className="absolute left-[15%] top-[38%] -translate-y-1/2 p-3 bg-white rounded-xl border-2 border-burgundy-800 shadow-card text-center cursor-pointer hover:scale-105 transition-transform w-36"
              >
                <span className="text-[10px] uppercase font-bold text-burgundy-800 bg-burgundy-50 px-1.5 py-0.5 rounded">
                  Instagram
                </span>
                <p className="text-xs font-semibold text-charcoal-900 mt-1 truncate">
                  @shadow_devil_99
                </p>
                <span className="text-[9px] text-charcoal-100 font-mono">EVI #101</span>
              </div>

              {/* Edge Badge (Score) */}
              <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 bg-burgundy-900 text-ivory-100 text-[11px] font-bold rounded-full shadow-card flex items-center gap-1 border border-gold-light">
                <Sparkles className="w-3 h-3 text-gold-light" />
                <span>84% Match</span>
              </div>

              {/* Node B (WhatsApp) */}
              <div
                onClick={() => setSelectedRel(relationships[0])}
                className="absolute right-[15%] top-[38%] -translate-y-1/2 p-3 bg-white rounded-xl border-2 border-emerald-600 shadow-card text-center cursor-pointer hover:scale-105 transition-transform w-36"
              >
                <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                  WhatsApp
                </span>
                <p className="text-xs font-semibold text-charcoal-900 mt-1 truncate">
                  +91 98765 43210
                </p>
                <span className="text-[9px] text-charcoal-100 font-mono">EVI #102</span>
              </div>

              {/* Node C (Impersonation Profile) */}
              <div
                onClick={() => setSelectedRel(relationships[1])}
                className="absolute left-[36%] bottom-[5%] p-3 bg-white rounded-xl border-2 border-purple-600 shadow-card text-center cursor-pointer hover:scale-105 transition-transform w-36"
              >
                <span className="text-[10px] uppercase font-bold text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded">
                  Fake Profile
                </span>
                <p className="text-xs font-semibold text-charcoal-900 mt-1 truncate">
                  @priya...shadow99
                </p>
                <span className="text-[9px] text-charcoal-100 font-mono">EVI #103</span>
              </div>
            </div>

            <p className="text-[11px] text-charcoal-100 text-center">
              Click any node or relationship link to inspect multi-factor correlation calculations.
            </p>
          </div>

          {/* Connection Cards List */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800 block px-1">
              Candidate Relationships ({relationships.length})
            </span>

            {relationships.map((rel) => {
              const isSelected = selectedRel.id === rel.id;
              const pct = Math.round(rel.confidenceScore * 100);
              return (
                <div
                  key={rel.id}
                  onClick={() => {
                    setSelectedRel(rel);
                    setUserNotes(rel.userNotes || "");
                    setIsEditingNotes(false);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white border-burgundy-800 shadow-card"
                      : "bg-white border-softgrey-300 hover:border-burgundy-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-burgundy-900 uppercase">
                      {rel.relationshipType.replace(/_/g, " ")}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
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

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-softgrey-200">
                    <span className="text-[11px] text-charcoal-100 font-mono truncate max-w-[200px]">
                      {rel.sourceFilename}
                    </span>
                    <span className="font-bold text-burgundy-800">{pct}% Correlation</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Deep Mathematical Breakdown & Review Actions (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-softgrey-300 shadow-subtle space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-softgrey-300">
              <div>
                <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
                  Correlation Inspector
                </span>
                <h3 className="font-serif font-bold text-lg text-burgundy-900 mt-0.5">
                  Multi-Factor Score: {scorePct}%
                </h3>
              </div>

              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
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

            {/* Evidence Nodes Pair */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-ivory-100 rounded-xl border border-softgrey-300 text-xs">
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

            {/* The 4 Mathematical Factors */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
                Constituent Factor Weights & Scores
              </h4>

              {/* Factor 1: U (Username / Handle Similarity) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal-900">
                    <User className="w-3.5 h-3.5 text-burgundy-800" />
                    <span>U: Identifier / Username Similarity (w₁ = {CORRELATION_WEIGHTS.w1_username})</span>
                  </div>
                  <span className="font-bold text-burgundy-900">
                    {Math.round(selectedRel.scoreBreakdown.usernameSim * 100)}%
                  </span>
                </div>
                <div className="w-full bg-softgrey-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-burgundy-800 h-full rounded-full"
                    style={{ width: `${selectedRel.scoreBreakdown.usernameSim * 100}%` }}
                  />
                </div>
              </div>

              {/* Factor 2: T (Temporal Proximity Decay) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal-900">
                    <Calendar className="w-3.5 h-3.5 text-blue-700" />
                    <span>T: Temporal Proximity Decay (w₂ = {CORRELATION_WEIGHTS.w2_temporal})</span>
                  </div>
                  <span className="font-bold text-blue-900">
                    {Math.round(selectedRel.scoreBreakdown.temporalProximity * 100)}%
                  </span>
                </div>
                <div className="w-full bg-softgrey-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-full rounded-full"
                    style={{ width: `${selectedRel.scoreBreakdown.temporalProximity * 100}%` }}
                  />
                </div>
              </div>

              {/* Factor 3: M (Semantic Message Embeddings) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal-900">
                    <MessageSquare className="w-3.5 h-3.5 text-purple-700" />
                    <span>M: Semantic Message Similarity (w₃ = {CORRELATION_WEIGHTS.w3_semantic})</span>
                  </div>
                  <span className="font-bold text-purple-900">
                    {Math.round(selectedRel.scoreBreakdown.semanticMessageSim * 100)}%
                  </span>
                </div>
                <div className="w-full bg-softgrey-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-600 h-full rounded-full"
                    style={{ width: `${selectedRel.scoreBreakdown.semanticMessageSim * 100}%` }}
                  />
                </div>
              </div>

              {/* Factor 4: C (Contextual Entity Overlap) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal-900">
                    <Hash className="w-3.5 h-3.5 text-emerald-700" />
                    <span>C: Entity Jaccard Overlap (w₄ = {CORRELATION_WEIGHTS.w4_contextual})</span>
                  </div>
                  <span className="font-bold text-emerald-900">
                    {Math.round(selectedRel.scoreBreakdown.entityOverlap * 100)}%
                  </span>
                </div>
                <div className="w-full bg-softgrey-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full"
                    style={{ width: `${selectedRel.scoreBreakdown.entityOverlap * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Detailed Explanation */}
            <div className="p-4 bg-ivory-100 rounded-xl border border-softgrey-300 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-800">
                AI Correlation Rationale
              </span>
              <p className="text-xs text-charcoal-900 leading-relaxed">
                {selectedRel.explanation}
              </p>
            </div>

            {/* User Verification Actions */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal-800 block">
                Human-in-the-Loop Review
              </span>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleStatusChange(selectedRel.id, "CONFIRMED")}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    selectedRel.status === "CONFIRMED"
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Relationship</span>
                </button>

                <button
                  onClick={() => handleStatusChange(selectedRel.id, "REJECTED")}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    selectedRel.status === "REJECTED"
                      ? "bg-rose-700 text-white shadow-sm"
                      : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                  }`}
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject Connection</span>
                </button>
              </div>

              {/* Private Survivor Notes */}
              <div className="pt-2">
                <label className="block text-[11px] font-semibold text-charcoal-800 mb-1">
                  Private Context Notes (Included in Dossier)
                </label>
                <textarea
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  placeholder="e.g. Sender referenced private details only this person knew..."
                  rows={2}
                  className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                />
              </div>
            </div>

            {/* Ethical Disclaimer */}
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Non-Accusatory Guardrail:</strong> A high S(A, B) score reflects similarity in language, timing, and handles. It does not provide legal proof of single-person ownership.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
