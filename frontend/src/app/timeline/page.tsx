"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  PlusCircle,
  CheckCircle2,
  Filter,
  FileText,
  X,
} from "lucide-react";
import { DEMO_TIMELINE, DEMO_INCIDENT } from "@/lib/demo-data";
import { api } from "@/lib/api";
import { TimelineEvent, TimestampSource } from "@/lib/types";
import { TIMESTAMP_TYPES } from "@/lib/constants";
import { Tilt3DCard, GlassReveal } from "@/components/ui/motion-primitives";
import { formatDate } from "@/lib/utils";

export default function TimelinePage() {
  const [incidentId, setIncidentId] = useState(DEMO_INCIDENT.id);
  const [events, setEvents] = useState<TimelineEvent[]>(DEMO_TIMELINE);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");

  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventSource, setNewEventSource] = useState<TimestampSource>("USER_SPECIFIED");
  const [newEventPlatform, setNewEventPlatform] = useState("WHATSAPP");

  useEffect(() => {
    async function load() {
      const incs = await api.getIncidents();
      const activeId = incs[0]?.id || DEMO_INCIDENT.id;
      setIncidentId(activeId);
      const tl = await api.getTimeline(activeId);
      setEvents(tl);
    }
    load();
  }, []);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventTime) return;

    try {
      const created = await api.addTimelineEvent(incidentId, {
        title: newEventTitle,
        description: newEventDesc,
        eventTimestamp: newEventTime,
        timestampType: newEventSource,
        sourcePlatform: newEventPlatform,
      });
      setEvents((prev) =>
        [...prev, created].sort(
          (a, b) => new Date(a.eventTimestamp).getTime() - new Date(b.eventTimestamp).getTime()
        )
      );
    } catch {
      const fallbackEvent: TimelineEvent = {
        id: `time-${Date.now()}`,
        incidentId,
        title: newEventTitle,
        description: newEventDesc,
        eventTimestamp: newEventTime,
        timestampType: newEventSource,
        confidence: 1.0,
        isVerified: true,
        displayOrder: events.length + 1,
        sourcePlatform: newEventPlatform,
      };
      setEvents((prev) =>
        [...prev, fallbackEvent].sort(
          (a, b) => new Date(a.eventTimestamp).getTime() - new Date(b.eventTimestamp).getTime()
        )
      );
    }

    setShowAddModal(false);
    setNewEventTitle("");
    setNewEventDesc("");
  };

  const filteredEvents = events.filter((ev) => {
    if (filterType === "ALL") return true;
    return ev.timestampType === filterType;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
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
            Incident Chronology & Timeline
          </h1>
          <p className="text-xs text-charcoal-800 mt-1">
            Source-linked chronological reconstruction reconciling visual OCR dates, file EXIF metadata, and user statements.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-burgundy-800 to-rose-dark hover:from-burgundy-700 hover:to-burgundy-600 text-ivory-100 text-xs font-semibold rounded-xl shadow-card transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-gold-champagne" />
          <span>Add Context Event</span>
        </button>
      </motion.div>

      <GlassReveal className="glass-panel p-5 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-burgundy-900">
            5-Tier Timestamp Certainty Hierarchy
          </span>
          <span className="text-[11px] text-charcoal-100">
            Colors indicate timestamp provenance
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
          {Object.entries(TIMESTAMP_TYPES).map(([key, item]) => (
            <div
              key={key}
              className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${item.badgeColor}`}
            >
              <span className="font-semibold">{item.label}</span>
              <span className="text-[10px] uppercase font-bold opacity-75">{key.split("_")[0]}</span>
            </div>
          ))}
        </div>
      </GlassReveal>

      <div className="flex items-center justify-between text-xs px-1">
        <span className="font-semibold text-burgundy-900">
          Showing {filteredEvents.length} Chronological Events
        </span>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-burgundy-800" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs py-1.5 px-3 glass-panel rounded-xl text-charcoal-800 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Timestamp Types</option>
            <option value="OCR_VISIBLE">Visual Timestamp (In Screenshot)</option>
            <option value="METADATA_EXIF">File Header / EXIF</option>
            <option value="USER_SPECIFIED">User-Specified Date</option>
            <option value="AI_INFERRED">AI Inferred Order</option>
            <option value="UPLOAD_TIMESTAMP">Vault Ingest Timestamp</option>
          </select>
        </div>
      </div>

      <div className="relative pl-8 sm:pl-10 space-y-7 before:absolute before:left-3.5 sm:before:left-4.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-rose-blush/70">
        {filteredEvents.map((ev, index) => {
          const typeConfig = TIMESTAMP_TYPES[ev.timestampType] || TIMESTAMP_TYPES.UPLOAD_TIMESTAMP;
          return (
            <GlassReveal key={ev.id} delay={index * 0.04} className="relative group">
              <div className="absolute -left-8 sm:-left-10 top-1.5 w-7 h-7 rounded-full bg-white border-2 border-burgundy-800 shadow-sm flex items-center justify-center text-burgundy-800 group-hover:bg-burgundy-800 group-hover:text-white transition-colors">
                <span className="text-[10px] font-bold">{index + 1}</span>
              </div>

              <Tilt3DCard intensity={4} className="glass-panel p-5 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-sm text-burgundy-900">
                      {ev.title}
                    </span>
                    {ev.isVerified && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${typeConfig.badgeColor}`}>
                      {typeConfig.label}
                    </span>
                    {ev.sourcePlatform && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-rose-light text-burgundy-800">
                        {ev.sourcePlatform}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-charcoal-800 leading-relaxed">
                  {ev.description}
                </p>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-charcoal-100 pt-2.5 border-t border-rose-quartz/40">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal-800">
                    <Clock className="w-3.5 h-3.5 text-burgundy-800" />
                    <span>{formatDate(ev.eventTimestamp)}</span>
                  </div>

                  {ev.evidenceId && (
                    <div className="flex items-center gap-1 text-burgundy-800 font-semibold font-mono text-[10px]">
                      <FileText className="w-3 h-3" />
                      <span>Linked Evidence: {ev.evidenceId.slice(0, 14)}</span>
                    </div>
                  )}
                </div>
              </Tilt3DCard>
            </GlassReveal>
          );
        })}
      </div>

      <AnimatePresence>
        {showAddModal && (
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
              onSubmit={handleAddEvent}
              className="glass-rose bg-white/95 rounded-3xl max-w-md w-full p-6 shadow-modal border border-white space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-rose-quartz/50">
                <div className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-burgundy-800" />
                  <h3 className="font-serif font-bold text-lg text-burgundy-900">
                    Add Context Event
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="text-charcoal-50 hover:text-charcoal-900 p-1 rounded cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Blocked account on Instagram"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Event Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Timestamp Provenance
                  </label>
                  <select
                    value={newEventSource}
                    onChange={(e) => setNewEventSource(e.target.value as TimestampSource)}
                    className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 font-medium"
                  >
                    <option value="USER_SPECIFIED">User-Specified Date</option>
                    <option value="OCR_VISIBLE">Visual Screenshot</option>
                    <option value="METADATA_EXIF">EXIF Metadata</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Platform
                  </label>
                  <select
                    value={newEventPlatform}
                    onChange={(e) => setNewEventPlatform(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 font-medium"
                  >
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="EMAIL">Email</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Description / Details
                </label>
                <textarea
                  rows={3}
                  placeholder="Add contextual details regarding what transpired..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-rose-quartz/60 rounded-xl text-charcoal-900 focus:outline-none focus:border-burgundy-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-rose-quartz/40">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-charcoal-800 hover:bg-rose-light/50 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-gradient-to-r from-burgundy-800 to-rose-dark text-ivory-100 rounded-xl shadow-sm cursor-pointer"
                >
                  Add to Timeline
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
