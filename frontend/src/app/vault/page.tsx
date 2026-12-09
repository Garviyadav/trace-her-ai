"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderLock,
  Search,
  Filter,
  Upload,
  Download,
  Trash2,
  ShieldCheck,
  Check,
  Copy,
  AlertTriangle,
  Sparkles,
  FileText,
  X,
  Edit3,
  Save,
  Loader2,
  CheckCircle2,
  FileImage,
  Plus,
  Link2,
} from "lucide-react";
import {
  DEMO_EVIDENCE,
  DEMO_EXTRACTIONS,
  DEMO_INCIDENT,
} from "@/lib/demo-data";
import { api } from "@/lib/api";
import { EvidenceItem, Extraction } from "@/lib/types";
import { ContentShield } from "@/components/ui/content-shield";
import { Tilt3DCard } from "@/components/ui/motion-primitives";
import { formatBytes, formatDate, truncateHash, getStatusBadge } from "@/lib/utils";

export default function VaultPage() {
  const [incidentId, setIncidentId] = useState<string>(DEMO_INCIDENT.id);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>(DEMO_EVIDENCE);
  const [selectedItem, setSelectedItem] = useState<EvidenceItem | null>(DEMO_EVIDENCE[0]);
  const [selectedExtraction, setSelectedExtraction] = useState<Extraction | null>(
    DEMO_EXTRACTIONS[DEMO_EVIDENCE[0].id] || null
  );
  const [isLoadingVault, setIsLoadingVault] = useState(true);
  const [isLoadingReader, setIsLoadingReader] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean>(true);
  const [imgPreviewFailed, setImgPreviewFailed] = useState<boolean>(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("ALL");
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Edit OCR Mode
  const [isEditingOcr, setIsEditingOcr] = useState(false);
  const [editedText, setEditedText] = useState("");
  const [isSavingCorrection, setIsSavingCorrection] = useState(false);

  // Upload Modal & Real File Queue State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTab, setUploadTab] = useState<"FILE" | "MANUAL">("FILE");
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [sourcePlatform, setSourcePlatform] = useState("INSTAGRAM");
  const [userNotes, setUserNotes] = useState("");
  const [capturedDate, setCapturedDate] = useState("");
  const [manualTitle, setManualTitle] = useState("");
  const [manualContent, setManualContent] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial load from FastAPI Backend
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("action=upload")) {
      setShowUploadModal(true);
    }

    async function loadVault() {
      setIsLoadingVault(true);
      const healthy = await api.checkHealth();
      setBackendOnline(healthy);

      const incidents = await api.getIncidents();
      const activeIncId = incidents[0]?.id || DEMO_INCIDENT.id;
      setIncidentId(activeIncId);

      const items = await api.getEvidence(activeIncId);
      setEvidenceItems(items);
      if (items.length > 0) {
        await loadEvidenceDetails(items[0]);
      }
      setIsLoadingVault(false);
    }

    loadVault();
  }, []);

  const loadEvidenceDetails = async (item: EvidenceItem) => {
    setSelectedItem(item);
    setImgPreviewFailed(false);
    setIsEditingOcr(false);
    setIsLoadingReader(true);
    const ext = await api.getExtraction(item.id);
    setSelectedExtraction(ext);
    setEditedText(ext?.rawText || "");
    setIsLoadingReader(false);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  // Drag & Drop + File Picker Handlers
  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    const newFiles = Array.from(fileList);
    setQueuedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFilesAdded(e.dataTransfer.files);
  };

  const removeQueuedFile = (idx: number) => {
    setQueuedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  // Real Backend Upload & DECE Execution
  const handlePreserveAndAnalyze = async () => {
    setUploadError(null);

    if (uploadTab === "FILE" && queuedFiles.length === 0) {
      setUploadError("Please select or drop at least one screenshot, PDF, DOCX, or chat export.");
      return;
    }
    if (uploadTab === "MANUAL" && (!manualTitle.trim() || !manualContent.trim())) {
      setUploadError("Please enter both a title and message/URL content.");
      return;
    }

    setIsUploading(true);
    try {
      let latestResponse = null;
      let totalNewCorrelations = 0;
      let anyDuplicate = false;

      if (uploadTab === "FILE") {
        for (let i = 0; i < queuedFiles.length; i++) {
          const f = queuedFiles[i];
          setUploadStage(
            `(${i + 1}/${queuedFiles.length}) Hashing SHA-256, Sealing AES-256-GCM & Running DECE AI on "${f.name}"...`
          );
          const resp = await api.uploadEvidence({
            incidentId,
            sourcePlatform,
            file: f,
            userNotes: userNotes.trim() || undefined,
            capturedDate: capturedDate || undefined,
          });
          latestResponse = resp;
          totalNewCorrelations += resp.newCorrelationsDetected || 0;
          if (resp.duplicateWarning) anyDuplicate = true;
        }
      } else {
        setUploadStage("Sealing manual evidence & running Multilingual DECE AI...");
        latestResponse = await api.createManualEvidence({
          incidentId,
          title: manualTitle.trim(),
          sourcePlatform,
          content: manualContent.trim(),
        });
        totalNewCorrelations += latestResponse.newCorrelationsDetected || 0;
      }

      // Refresh evidence list from DB
      const updatedItems = await api.getEvidence(incidentId);
      setEvidenceItems(updatedItems);

      if (latestResponse?.evidence) {
        setSelectedItem(latestResponse.evidence);
        setSelectedExtraction(latestResponse.extraction);
        setEditedText(latestResponse.extraction?.rawText || "");
        setImgPreviewFailed(false);
      }

      setStatusBanner({
        type: anyDuplicate ? "warning" : "success",
        message:
          (anyDuplicate
            ? "Duplicate file hash detected (preserved safely). "
            : "Evidence sealed with SHA-256 & AES-256-GCM. ") +
          `DECE AI extraction complete${
            totalNewCorrelations > 0
              ? ` — ${totalNewCorrelations} new cross-source correlation(s) discovered!`
              : "."
          }`,
      });

      // Reset modal state
      setQueuedFiles([]);
      setUserNotes("");
      setCapturedDate("");
      setManualTitle("");
      setManualContent("");
      setShowUploadModal(false);
      setBackendOnline(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not reach DECE Backend API at http://127.0.0.1:8000.";
      setUploadError(
        `${msg} Make sure the FastAPI server is running on port 8000.`
      );
    } finally {
      setIsUploading(false);
      setUploadStage("");
    }
  };

  const handleSaveCorrection = async () => {
    if (!selectedItem) return;
    setIsSavingCorrection(true);
    try {
      const updatedExt = await api.updateExtraction(selectedItem.id, editedText);
      setSelectedExtraction(updatedExt);
      setIsEditingOcr(false);
      setStatusBanner({
        type: "success",
        message: "OCR text correction saved and DECE AI re-evaluated on updated text.",
      });
    } catch {
      setIsEditingOcr(false);
      setStatusBanner({
        type: "warning",
        message: "Correction updated locally (connect backend to persist permanently).",
      });
    } finally {
      setIsSavingCorrection(false);
    }
  };

  const handleDeleteEvidence = async (item: EvidenceItem) => {
    if (
      !confirm(
        `Are you sure you want to permanently delete "${item.originalFilename}" from your encrypted vault? This action is recorded in your audit log and cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await api.deleteEvidence(item.id);
      const remaining = evidenceItems.filter((e) => e.id !== item.id);
      setEvidenceItems(remaining);
      if (selectedItem?.id === item.id) {
        if (remaining.length > 0) {
          await loadEvidenceDetails(remaining[0]);
        } else {
          setSelectedItem(null);
          setSelectedExtraction(null);
        }
      }
      setStatusBanner({
        type: "success",
        message: `"${item.originalFilename}" permanently deleted and logged.`,
      });
    } catch (err: unknown) {
      setStatusBanner({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to delete evidence.",
      });
    }
  };

  const filteredItems = evidenceItems.filter((item) => {
    const matchesSearch =
      item.originalFilename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sourcePlatform.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sha256Hash.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = platformFilter === "ALL" || item.sourcePlatform === platformFilter;
    return matchesSearch && matchesPlatform;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-rose"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-semibold text-rose-dark">
              Cryptographic Sanctuary
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                backendOnline
                  ? "bg-emerald-50/90 text-emerald-700 border-emerald-200"
                  : "bg-amber-50/90 text-amber-800 border-amber-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendOnline ? "bg-emerald-600 animate-pulse" : "bg-amber-500"
                }`}
              />
              {backendOnline ? "DECE AI Engine Live" : "Offline Demo Mode"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Secure Evidence Vault & AI Reader
          </h1>
          <p className="text-xs text-charcoal-800 mt-1">
            Original files preserved immutably with SHA-256 digests and AES-256-GCM envelope encryption.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setUploadError(null);
            setShowUploadModal(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-burgundy-800 via-burgundy-700 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 text-xs font-semibold rounded-xl shadow-card transition-all cursor-pointer"
        >
          <Upload className="w-4 h-4 text-gold-champagne" />
          <span>Upload & Analyze Evidence</span>
        </motion.button>
      </motion.div>

      {/* Live Status Banner */}
      <AnimatePresence>
        {statusBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs glass-panel ${
              statusBanner.type === "success"
                ? "border-emerald-300 text-emerald-900"
                : statusBanner.type === "warning"
                ? "border-amber-300 text-amber-900"
                : "border-rose-300 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2">
              {statusBanner.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span className="font-medium">{statusBanner.message}</span>
            </div>
            <button
              onClick={() => setStatusBanner(null)}
              className="text-charcoal-100 hover:text-charcoal-900 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl glass-panel">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-rose-dark absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search filename, platform, or SHA-256 hash..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 text-xs bg-white/80 border border-rose-quartz/50 rounded-xl text-charcoal-900 placeholder:text-charcoal-50 focus:outline-none focus:border-burgundy-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-burgundy-800 shrink-0" />
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter evidence by platform"
            className="text-xs py-2.5 px-3 bg-white/80 border border-rose-quartz/50 rounded-xl text-charcoal-900 font-medium focus:outline-none focus:border-burgundy-600 cursor-pointer"
          >
            <option value="ALL">All Sources</option>
            <option value="INSTAGRAM">Instagram</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="TELEGRAM">Telegram</option>
            <option value="EMAIL">Email</option>
            <option value="SMS">SMS</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
      </div>

      {/* Main Split Layout: Left Vault List, Right AI Evidence Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Vault Items List (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-burgundy-900 font-semibold uppercase tracking-wider px-1">
            <span>Preserved Files ({filteredItems.length})</span>
            <span>Integrity Status</span>
          </div>

          {isLoadingVault ? (
            <div className="glass-panel rounded-2xl p-10 text-center text-xs text-charcoal-100 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-burgundy-700" />
              <span>Decrypting vault index...</span>
            </div>
          ) : (
            <div className="space-y-3 max-h-[820px] overflow-y-auto pr-1">
              {filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const status = getStatusBadge(item.processingStatus);
                return (
                  <motion.div
                    key={item.id}
                    layout
                    whileHover={{ y: -2 }}
                    onClick={() => loadEvidenceDetails(item)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "glass-rose border-burgundy-700 shadow-card"
                        : "glass-panel hover:border-rose-muted"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span
                        className="text-xs font-semibold text-burgundy-900 truncate"
                        title={item.originalFilename}
                      >
                        {item.originalFilename}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${status.class}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-charcoal-100 mb-2">
                      <span className="px-2 py-0.5 bg-rose-light/80 rounded-md font-bold uppercase text-[9px] text-burgundy-800">
                        {item.sourcePlatform}
                      </span>
                      <span>•</span>
                      <span>{formatBytes(item.fileSizeBytes)}</span>
                      <span>•</span>
                      <span>{formatDate(item.uploadTimestamp)}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-rose-quartz/40 text-[10px] font-mono">
                      <span className="text-charcoal-100">
                        SHA: {truncateHash(item.sha256Hash, 6, 4)}
                      </span>
                      <span className="text-emerald-700 font-sans font-semibold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Sealed
                      </span>
                    </div>
                  </motion.div>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="glass-panel rounded-2xl p-8 text-center text-xs text-charcoal-100">
                  No preserved evidence matches your current filter.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: AI Evidence Reader (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedItem ? (
            <Tilt3DCard intensity={3} glare={false} className="glass-panel rounded-3xl p-6 space-y-6">
              {/* Reader Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-rose-quartz/50">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-burgundy-700" />
                    <h2 className="font-serif font-bold text-lg text-burgundy-900">
                      AI Evidence Reader
                    </h2>
                  </div>
                  <span className="text-xs text-charcoal-100 font-mono mt-0.5 block truncate max-w-md">
                    {selectedItem.originalFilename}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleCopyHash(selectedItem.sha256Hash)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/80 hover:bg-white rounded-lg text-xs font-mono text-charcoal-800 border border-rose-quartz/60 transition-colors cursor-pointer"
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
                    href={api.getDownloadUrl(selectedItem.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-light/80 text-burgundy-900 hover:bg-rose-quartz rounded-lg text-xs font-semibold border border-rose-blush/50 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Original</span>
                  </a>

                  <button
                    onClick={() => handleDeleteEvidence(selectedItem)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/70 hover:bg-rose-50 text-rose-dark rounded-lg text-xs font-semibold border border-rose-quartz/60 transition-colors cursor-pointer"
                    title="Delete Evidence"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isLoadingReader || !selectedExtraction ? (
                <div className="py-12 text-center text-xs text-charcoal-100 flex flex-col items-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-burgundy-700" />
                  <span>Loading DECE analysis & extraction...</span>
                </div>
              ) : (
                <>
                  {/* 1. Original File Preview with Content Shield */}
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-burgundy-900 block mb-2">
                      1. Original Evidence Preview (Protected by ContentShield)
                    </span>
                    <ContentShield label={selectedItem.originalFilename}>
                      <div className="p-4 bg-charcoal-950 rounded-2xl text-ivory-100 border border-charcoal-800">
                        <div className="flex items-center justify-between text-[11px] font-mono text-softgrey-400 border-b border-charcoal-800 pb-2 mb-3">
                          <span>Source: {selectedItem.sourcePlatform}</span>
                          <span>MIME: {selectedItem.mimeType}</span>
                        </div>
                        {selectedItem.mimeType.startsWith("image/") && !imgPreviewFailed ? (
                          <div className="flex justify-center">
                            <img
                              src={api.getPreviewUrl(selectedItem.id)}
                              alt={selectedItem.originalFilename}
                              onError={() => setImgPreviewFailed(true)}
                              className="max-h-72 rounded-xl object-contain border border-charcoal-800"
                            />
                          </div>
                        ) : (
                          <p className="font-mono text-xs text-emerald-300 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                            {selectedExtraction.rawText}
                          </p>
                        )}
                      </div>
                    </ContentShield>
                  </div>

                  {/* 2. Extracted Text & OCR Confidence */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-burgundy-900">
                        2. Extracted Text ({selectedExtraction.detectedLanguage.toUpperCase()})
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-charcoal-800">
                          Extraction Confidence:{" "}
                          <strong>{Math.round((selectedExtraction.ocrConfidence || 0) * 100)}%</strong>
                        </span>
                        {!isEditingOcr ? (
                          <button
                            onClick={() => setIsEditingOcr(true)}
                            className="text-xs text-burgundy-800 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Correct Text</span>
                          </button>
                        ) : (
                          <button
                            onClick={handleSaveCorrection}
                            disabled={isSavingCorrection}
                            className="text-xs text-emerald-700 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Save className="w-3 h-3" />
                            <span>{isSavingCorrection ? "Saving..." : "Save & Re-Analyze"}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditingOcr ? (
                      <textarea
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        rows={5}
                        className="w-full p-3.5 text-xs font-mono bg-white border border-burgundy-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-burgundy-500/30 text-charcoal-900"
                      />
                    ) : (
                      <div className="p-4 bg-white/80 rounded-2xl border border-rose-quartz/50 font-mono text-xs text-charcoal-900 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                        {editedText}
                      </div>
                    )}
                  </div>

                  {/* 3. Extracted Linguistic Entities */}
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-burgundy-900 block mb-2">
                      3. Identified Entities (Handles, Phones, URLs, Timestamps)
                    </span>
                    {selectedExtraction.entities.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedExtraction.entities.map((ent) => (
                          <div
                            key={ent.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 rounded-xl border border-rose-quartz/60 shadow-subtle text-xs"
                          >
                            <span className="text-[9px] font-bold text-burgundy-800 uppercase bg-rose-light px-1.5 py-0.5 rounded">
                              {ent.type}
                            </span>
                            <span className="font-semibold text-charcoal-900">{ent.value}</span>
                            <span className="text-[10px] text-charcoal-50">
                              ({Math.round(ent.confidence * 100)}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-charcoal-100 italic">
                        No handles, phone numbers, emails, or URLs detected in this item.
                      </p>
                    )}
                  </div>

                  {/* 4. Multilingual Abuse Risk Indicators */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-burgundy-900">
                        4. AI Abuse Risk Indicators
                      </span>
                      <span className="text-[10px] font-mono text-charcoal-100">
                        Model: {selectedExtraction.modelVersion}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {selectedExtraction.abuseIndicators.map((ind, i) => (
                        <div
                          key={i}
                          className="p-4 bg-gradient-to-r from-rose-light/80 to-white/80 rounded-2xl border border-rose-blush/50 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-burgundy-900">
                              {ind.category}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-burgundy-800 text-gold-champagne">
                                {ind.severity}
                              </span>
                              <span className="text-xs font-bold text-burgundy-900">
                                {Math.round(ind.confidence * 100)}%
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-charcoal-800 leading-relaxed">
                            {ind.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ethical Disclaimer Box */}
                  <div className="p-3.5 bg-amber-50/90 rounded-2xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Ethical AI Guardrail:</strong> These categories reflect probabilistic risk indicators, not formal legal guilt.
                    </p>
                  </div>
                </>
              )}
            </Tilt3DCard>
          ) : (
            <div className="glass-panel rounded-3xl p-12 text-center text-charcoal-100 text-xs">
              Select an evidence file from the vault or upload a new file to run DECE analysis.
            </div>
          )}
        </div>
      </div>

      {/* Real Working Guided Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-burgundy-950/50 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="glass-rose bg-white/95 rounded-3xl max-w-xl w-full p-6 shadow-modal border border-white space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-rose-quartz/50">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-burgundy-800 text-gold-champagne">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-burgundy-900">
                      Upload & Analyze Evidence (DECE)
                    </h3>
                    <p className="text-[11px] text-charcoal-100">
                      SHA-256 sealed • AES-256-GCM encrypted • Real OCR & Hinglish AI
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => !isUploading && setShowUploadModal(false)}
                  className="text-charcoal-100 hover:text-burgundy-900 p-1 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mode Switcher: File Upload vs Manual Paste/URL */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-rose-light/60 rounded-xl border border-white">
                <button
                  type="button"
                  onClick={() => setUploadTab("FILE")}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    uploadTab === "FILE"
                      ? "bg-burgundy-800 text-ivory-100 shadow-sm"
                      : "text-burgundy-900 hover:bg-white/60"
                  }`}
                >
                  <FileImage className="w-3.5 h-3.5" />
                  <span>Upload Files (OCR / Docs)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUploadTab("MANUAL")}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    uploadTab === "MANUAL"
                      ? "bg-burgundy-800 text-ivory-100 shadow-sm"
                      : "text-burgundy-900 hover:bg-white/60"
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Paste Message / URL Note</span>
                </button>
              </div>

              {uploadTab === "FILE" ? (
                <>
                  {/* Hidden Real File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.docx,.csv,.json"
                    onChange={(e) => {
                      handleFilesAdded(e.target.files);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />

                  {/* Clickable + Drag-and-Drop Zone */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer ${
                      isDragging
                        ? "border-burgundy-700 bg-rose-light/80 scale-[1.01]"
                        : "border-rose-muted/70 bg-white/70 hover:bg-rose-light/40 hover:border-burgundy-600"
                    }`}
                  >
                    <FolderLock className="w-10 h-10 text-burgundy-700 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-burgundy-900">
                      Click here to browse or drag & drop screenshots, PDFs, or chat exports
                    </p>
                    <p className="text-[11px] text-charcoal-100 mt-1">
                      Supports JPG, PNG, WEBP, PDF, TXT, DOCX, CSV, JSON (Max 50 MB)
                    </p>
                  </div>

                  {/* Queued Files Preview List */}
                  {queuedFiles.length > 0 && (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-burgundy-800 block">
                        Ready to Seal & Analyze ({queuedFiles.length})
                      </span>
                      {queuedFiles.map((file, idx) => (
                        <div
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between p-2.5 bg-white/90 rounded-xl border border-rose-quartz/60 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-burgundy-700 shrink-0" />
                            <span className="font-medium text-charcoal-900 truncate">
                              {file.name}
                            </span>
                            <span className="text-[10px] text-charcoal-100 shrink-0">
                              ({formatBytes(file.size)})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeQueuedFile(idx)}
                            className="text-charcoal-100 hover:text-rose-dark p-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Evidence Title / Reference
                    </label>
                    <input
                      type="text"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      placeholder="e.g., Threatening DM from @fake_account"
                      className="w-full text-xs p-2.5 bg-white/90 border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Message Text / Email Content / URL Reference
                    </label>
                    <textarea
                      rows={4}
                      value={manualContent}
                      onChange={(e) => setManualContent(e.target.value)}
                      placeholder="Paste English, Hindi, or Hinglish text (e.g., '@stalker_99: college me dekh lunga tujhe...')"
                      className="w-full text-xs p-2.5 bg-white/90 border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                    />
                  </div>
                </div>
              )}

              {/* Metadata Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Source Platform
                  </label>
                  <select
                    value={sourcePlatform}
                    onChange={(e) => setSourcePlatform(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white/90 border border-rose-quartz/60 rounded-xl text-charcoal-900 font-medium"
                  >
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="TELEGRAM">Telegram</option>
                    <option value="EMAIL">Email</option>
                    <option value="SMS">SMS / Call</option>
                    <option value="TWITTER_X">X (Twitter)</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Approximate Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={capturedDate}
                    onChange={(e) => setCapturedDate(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white/90 border border-rose-quartz/60 rounded-xl text-charcoal-900"
                  />
                </div>
              </div>

              {uploadTab === "FILE" && (
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Private Reference Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    placeholder="e.g., Received immediately after blocking previous handle"
                    className="w-full text-xs p-2.5 bg-white/90 border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                  />
                </div>
              )}

              {/* Live Upload Progress or Error */}
              {isUploading && (
                <div className="p-3 bg-burgundy-50 border border-burgundy-200 rounded-xl flex items-center gap-2.5 text-xs text-burgundy-900">
                  <Loader2 className="w-4 h-4 animate-spin text-burgundy-700 shrink-0" />
                  <span className="font-medium">{uploadStage}</span>
                </div>
              )}

              {uploadError && (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-2 text-xs text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-rose-quartz/50">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-charcoal-800 hover:bg-rose-light/50 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={handlePreserveAndAnalyze}
                  className="px-5 py-2.5 text-xs font-semibold bg-gradient-to-r from-burgundy-800 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 rounded-xl shadow-card flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing DECE...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-gold-champagne" />
                      <span>Preserve & Run AI Engine</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
