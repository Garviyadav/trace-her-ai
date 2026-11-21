"use client";

import React, { useState } from "react";
import {
  FolderLock,
  Search,
  Filter,
  Upload,
  Download,
  Trash2,
  Eye,
  ShieldCheck,
  Check,
  Copy,
  AlertTriangle,
  Sparkles,
  FileText,
  Clock,
  Layers,
  X,
  Edit3,
  Save,
  CheckCircle2,
} from "lucide-react";
import {
  DEMO_EVIDENCE,
  DEMO_EXTRACTIONS,
  DEMO_INCIDENT,
} from "@/lib/demo-data";
import { EvidenceItem, Extraction } from "@/lib/types";
import { ContentShield } from "@/components/ui/content-shield";
import { formatBytes, formatDate, truncateHash, getStatusBadge } from "@/lib/utils";

export default function VaultPage() {
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>(DEMO_EVIDENCE);
  const [selectedItem, setSelectedItem] = useState<EvidenceItem | null>(DEMO_EVIDENCE[0]);
  const [selectedExtraction, setSelectedExtraction] = useState<Extraction>(
    DEMO_EXTRACTIONS[DEMO_EVIDENCE[0].id] || DEMO_EXTRACTIONS["evi-101-ig-threat"]
  );

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("ALL");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Edit OCR Mode
  const [isEditingOcr, setIsEditingOcr] = useState(false);
  const [editedText, setEditedText] = useState(selectedExtraction?.rawText || "");

  const handleSelectEvidence = (item: EvidenceItem) => {
    setSelectedItem(item);
    const ext = DEMO_EXTRACTIONS[item.id] || DEMO_EXTRACTIONS["evi-101-ig-threat"];
    setSelectedExtraction(ext);
    setEditedText(ext.rawText);
    setIsEditingOcr(false);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  const filteredItems = evidenceItems.filter((item) => {
    const matchesSearch =
      item.originalFilename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sourcePlatform.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = platformFilter === "ALL" || item.sourcePlatform === platformFilter;
    return matchesSearch && matchesPlatform;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-softgrey-300">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
            Cryptographic Vault
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Secure Evidence Vault & AI Reader
          </h1>
          <p className="text-xs text-charcoal-100 mt-1">
            Original files preserved with SHA-256 integrity and AES-256-GCM envelope encryption.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold rounded-lg shadow-card transition-colors cursor-pointer"
        >
          <Upload className="w-4 h-4 text-gold-light" />
          <span>Upload Evidence File</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-white rounded-xl border border-softgrey-300 shadow-subtle">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-charcoal-50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search filename or platform..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 placeholder:text-charcoal-50 focus:outline-none focus:border-burgundy-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-burgundy-800 shrink-0" />
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter evidence by platform"
            className="text-xs py-2 px-3 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium focus:outline-none focus:border-burgundy-600 cursor-pointer"
          >
            <option value="ALL">All Sources</option>
            <option value="INSTAGRAM">Instagram</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="EMAIL">Email</option>
            <option value="SMS">SMS</option>
          </select>
        </div>
      </div>

      {/* Main Split Layout: Left Vault Grid, Right AI Evidence Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Vault Items List (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-charcoal-100 font-semibold uppercase tracking-wider px-1">
            <span>Preserved Files ({filteredItems.length})</span>
            <span>Integrity Check</span>
          </div>

          <div className="space-y-2.5 max-h-[800px] overflow-y-auto pr-1">
            {filteredItems.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const status = getStatusBadge(item.processingStatus);
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectEvidence(item)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-ivory-200 border-burgundy-800 shadow-sm"
                      : "bg-white border-softgrey-300 hover:border-burgundy-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-charcoal-900 truncate" title={item.originalFilename}>
                      {item.originalFilename}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${status.class}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-charcoal-100 mb-2">
                    <span className="px-1.5 py-0.5 bg-softgrey-200 rounded font-bold uppercase text-[9px] text-charcoal-800">
                      {item.sourcePlatform}
                    </span>
                    <span>•</span>
                    <span>{formatBytes(item.fileSizeBytes)}</span>
                    <span>•</span>
                    <span>{formatDate(item.uploadTimestamp)}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-softgrey-200 text-[10px] font-mono">
                    <span className="text-charcoal-50">
                      SHA: {truncateHash(item.sha256Hash, 6, 4)}
                    </span>
                    <span className="text-emerald-700 font-sans font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      Preserved
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: AI Evidence Reader (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedItem && selectedExtraction ? (
            <div className="bg-white rounded-2xl border border-softgrey-300 shadow-subtle p-6 space-y-6">
              {/* Reader Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-softgrey-300">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-burgundy-800" />
                    <h2 className="font-serif font-bold text-lg text-burgundy-900">
                      AI Evidence Reader
                    </h2>
                  </div>
                  <span className="text-xs text-charcoal-100 font-mono mt-0.5 block truncate max-w-md">
                    {selectedItem.originalFilename}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyHash(selectedItem.sha256Hash)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-softgrey-200 hover:bg-softgrey-300 rounded text-xs font-mono text-charcoal-800 border border-softgrey-300 transition-colors"
                    title="Copy SHA-256 Digest"
                  >
                    {copiedHash === selectedItem.sha256Hash ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-charcoal-50" />
                        <span>Copy SHA</span>
                      </>
                    )}
                  </button>

                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      alert("Decryption stream initiated: downloading original unmodified file.");
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-burgundy-50 text-burgundy-800 hover:bg-burgundy-100 rounded text-xs font-semibold border border-burgundy-200 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Original</span>
                  </a>
                </div>
              </div>

              {/* Original File Preview with Content Shield */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800 block mb-2">
                  1. Original Evidence Preview (Protected)
                </span>
                <ContentShield label={selectedItem.originalFilename}>
                  <div className="p-6 bg-stone-900 rounded-xl text-ivory-100 border border-charcoal-800">
                    <div className="flex items-center justify-between text-xs font-mono text-softgrey-400 border-b border-charcoal-800 pb-2 mb-3">
                      <span>Source: {selectedItem.sourcePlatform}</span>
                      <span>MIME: {selectedItem.mimeType}</span>
                    </div>
                    <p className="font-mono text-xs text-emerald-400 whitespace-pre-wrap leading-relaxed">
                      {selectedExtraction.rawText}
                    </p>
                  </div>
                </ContentShield>
              </div>

              {/* Extracted Text & OCR Confidence */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
                    2. Extracted & Normalized Text ({selectedExtraction.detectedLanguage.toUpperCase()})
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-charcoal-100">
                      OCR Confidence: <strong>{Math.round(selectedExtraction.ocrConfidence * 100)}%</strong>
                    </span>
                    {!isEditingOcr ? (
                      <button
                        onClick={() => setIsEditingOcr(true)}
                        className="text-xs text-burgundy-800 font-semibold hover:underline flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Correct Text</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsEditingOcr(false);
                          alert("User correction saved and audit record emitted.");
                        }}
                        className="text-xs text-emerald-700 font-semibold hover:underline flex items-center gap-1"
                      >
                        <Save className="w-3 h-3" />
                        <span>Save Correction</span>
                      </button>
                    )}
                  </div>
                </div>

                {isEditingOcr ? (
                  <textarea
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    rows={4}
                    className="w-full p-3 text-xs font-mono bg-ivory-100 border border-burgundy-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-burgundy-600 text-charcoal-900"
                  />
                ) : (
                  <div className="p-4 bg-ivory-100 rounded-xl border border-softgrey-300 font-mono text-xs text-charcoal-900 whitespace-pre-wrap leading-relaxed">
                    {editedText}
                  </div>
                )}
              </div>

              {/* Extracted Linguistic Entities */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800 block mb-2">
                  3. Identified Entities (Handles, Phones, Timestamps)
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedExtraction.entities.map((ent) => (
                    <div
                      key={ent.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-white rounded-lg border border-softgrey-300 shadow-subtle text-xs"
                    >
                      <span className="text-[9px] font-bold text-burgundy-800 uppercase bg-burgundy-50 px-1 py-0.5 rounded">
                        {ent.type}
                      </span>
                      <span className="font-semibold text-charcoal-900">{ent.value}</span>
                      <span className="text-[10px] text-charcoal-50">
                        ({Math.round(ent.confidence * 100)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Multilingual Abuse Risk Indicators */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
                    4. AI Abuse Risk Indicators (MuRIL Model)
                  </span>
                  <span className="text-[10px] text-charcoal-100">
                    Model: {selectedExtraction.modelVersion}
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedExtraction.abuseIndicators.map((ind, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-rose-50/50 rounded-xl border border-rose-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-burgundy-900">{ind.category}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-burgundy-100 text-burgundy-800">
                            {ind.severity}
                          </span>
                          <span className="text-xs font-bold text-burgundy-900">
                            {Math.round(ind.confidence * 100)}%
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-charcoal-800 leading-relaxed">{ind.rationale}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ethical Disclaimer Box */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Ethical AI Guardrail:</strong> These categories reflect research risk indicators, not formal legal guilt. Findings must be evaluated within full conversational context.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-softgrey-300 p-12 text-center text-charcoal-50">
              Select an evidence file from the vault to inspect extracted content.
            </div>
          )}
        </div>
      </div>

      {/* Guided Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-modal border border-softgrey-300 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-softgrey-300">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-burgundy-800" />
                <h3 className="font-serif font-bold text-lg text-burgundy-900">
                  Upload & Seal Evidence
                </h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-charcoal-50 hover:text-charcoal-900 p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-charcoal-100 leading-relaxed">
              Files are immediately hashed (SHA-256) and encrypted. Original files are never modified.
            </p>

            <div className="border-2 border-dashed border-burgundy-300 rounded-xl p-8 text-center bg-ivory-100 hover:bg-ivory-200 transition-colors cursor-pointer">
              <FolderLock className="w-10 h-10 text-burgundy-700 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold text-charcoal-900">
                Drag and drop screenshots, PDFs, or chat exports
              </p>
              <p className="text-[11px] text-charcoal-100 mt-1">
                Supports JPG, PNG, WEBP, PDF, TXT, DOCX (Max 50MB)
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Source Platform
                </label>
                <select className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium">
                  <option>Instagram</option>
                  <option>WhatsApp</option>
                  <option>Telegram</option>
                  <option>Email</option>
                  <option>SMS / Call</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Private Reference Note
                </label>
                <input
                  type="text"
                  placeholder="e.g., DM received right after blocking second account"
                  className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-softgrey-200">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 text-xs font-semibold text-charcoal-800 hover:bg-softgrey-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  alert("File intake simulated: SHA-256 computed, AES-256-GCM sealed, DECE pipeline triggered.");
                }}
                className="px-5 py-2 text-xs font-semibold bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 rounded-lg shadow-sm"
              >
                Preserve to Vault
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
