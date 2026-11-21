"use client";

import React, { useState } from "react";
import {
  FileSpreadsheet,
  Download,
  CheckCircle2,
  Edit3,
  Save,
  Printer,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Layers,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { DEMO_REPORT, DEMO_INCIDENT, DEMO_EVIDENCE } from "@/lib/demo-data";
import { IncidentReport, ReportSection } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function ReportsPage() {
  const [report, setReport] = useState<IncidentReport>(DEMO_REPORT);
  const [isEditingSection, setIsEditingSection] = useState<string | null>(null);
  const [sectionContent, setSectionContent] = useState<string>("");
  const [isApproved, setIsApproved] = useState(report.status === "APPROVED");

  const handleEditClick = (section: ReportSection) => {
    setIsEditingSection(section.id);
    setSectionContent(section.content);
  };

  const handleSaveSection = (sectionId: string) => {
    setReport((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, content: sectionContent } : s
      ),
    }));
    setIsEditingSection(null);
  };

  const handleApproveReport = () => {
    setIsApproved(true);
    setReport((prev) => ({
      ...prev,
      status: "APPROVED",
      approvedAt: new Date().toISOString(),
    }));
  };

  const handleExportPDF = () => {
    // Download directly from backend ReportLab PDF generator service
    window.open("http://127.0.0.1:8000/api/v1/reports/inc-77a1b2c3-9821-4dca-88bc-aa2938190012/export-pdf", "_blank");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Export Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-softgrey-300">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
            Digital Evidence Intelligence Dossier
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Incident Intelligence & Legal Report Studio
          </h1>
          <p className="text-xs text-charcoal-100 mt-1">
            Formal 10-section report ready for cyber cell submissions (1930 / cybercrime.gov.in) or university support cells.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isApproved ? (
            <button
              onClick={handleApproveReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve Final Dossier</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Approved by Survivor
            </span>
          )}

          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold rounded-lg shadow-card transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-gold-light" />
            <span>Export Official PDF</span>
          </button>
        </div>
      </div>

      {/* Report Canvas / Paper Preview */}
      <div className="bg-white p-8 sm:p-12 rounded-2xl border border-softgrey-300 shadow-modal space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Dossier Header & Letterhead */}
        <div className="border-b-2 border-burgundy-800 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-burgundy-800 text-ivory-100 rounded text-[10px] font-bold tracking-widest uppercase">
                CONFIDENTIAL DOSSIER
              </span>
              <span className="text-xs font-mono text-charcoal-100">
                CASE ID: {DEMO_INCIDENT.id}
              </span>
            </div>
            <h2 className="font-serif font-bold text-2xl text-burgundy-900 mt-2">
              {report.title}
            </h2>
            <p className="text-xs text-charcoal-800 mt-1">
              Target / Affected Party: <strong>Priya Sharma</strong> • Preserved Evidence Items: <strong>{DEMO_EVIDENCE.length} Files</strong>
            </p>
          </div>

          <div className="text-left sm:text-right text-xs text-charcoal-100 space-y-1">
            <div>
              Generated: <strong className="text-charcoal-800">{formatDate(report.generatedAt)}</strong>
            </div>
            <div>
              Status: <strong className="text-emerald-700 uppercase font-bold">{report.status}</strong>
            </div>
            <div>
              Engine: <span className="font-mono text-burgundy-800 font-semibold">DECE Core v1.4</span>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="p-4 bg-ivory-100 rounded-xl border border-softgrey-300 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy-800">
            Executive Summary
          </span>
          <p className="text-xs text-charcoal-900 leading-relaxed">
            {report.executiveSummary}
          </p>
        </div>

        {/* 10 Numbered Standard Report Sections */}
        <div className="space-y-6">
          {report.sections.map((section, idx) => {
            const isEditing = isEditingSection === section.id;
            return (
              <div
                key={section.id}
                className="p-5 rounded-xl border border-softgrey-300 bg-white hover:border-burgundy-200 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-base text-burgundy-900">
                      {section.title}
                    </h3>
                    {section.isAiGenerated && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                        <Sparkles className="w-3 h-3" />
                        AI Traceable
                      </span>
                    )}
                  </div>

                  {section.isEditable && !isEditing && (
                    <button
                      onClick={() => handleEditClick(section)}
                      className="text-xs text-burgundy-800 font-semibold hover:underline flex items-center gap-1 print:hidden"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit Section</span>
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={sectionContent}
                      onChange={(e) => setSectionContent(e.target.value)}
                      rows={5}
                      className="w-full text-xs font-mono p-3 bg-ivory-100 border border-burgundy-400 rounded-lg text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-burgundy-600"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setIsEditingSection(null)}
                        className="px-3 py-1.5 text-xs text-charcoal-800 hover:bg-softgrey-200 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveSection(section.id)}
                        className="px-4 py-1.5 text-xs font-semibold bg-burgundy-800 text-ivory-100 rounded shadow-sm hover:bg-burgundy-700"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-charcoal-900 whitespace-pre-wrap leading-relaxed font-sans">
                    {section.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Formal Legal Disclaimer & Helplines */}
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>Evidentiary Disclaimer & Statutory Helplines</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            The Digital Evidence Continuity Engine (DECE) compiles user-provided digital media and extracts visible linguistic content to reconstruct behavioral timelines. SHA-256 hashes confirm file integrity since ingestion. AI classifications and correlations constitute probabilistic indicators rather than judicial findings.
          </p>
          <div className="pt-2 border-t border-amber-200/60 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-amber-900">
            <span>National Cyber Crime Portal: cybercrime.gov.in</span>
            <span>•</span>
            <span>Helpline: 1930</span>
            <span>•</span>
            <span>Women Helpline: 181</span>
          </div>
        </div>
      </div>
    </div>
  );
}
