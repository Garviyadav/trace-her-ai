"use client";

import React, { useState } from "react";
import {
  Clock,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Layers,
  ArrowRight,
  Filter,
  FileText,
  Sparkles,
  X,
  ShieldCheck,
} from "lucide-react";
import {
  DEMO_TIMELINE,
  DEMO_INCIDENT,
  DEMO_EVIDENCE,
} from "@/lib/demo-data";
import { TimelineEvent, TimestampSource } from "@/lib/types";
import { TIMESTAMP_TYPES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export default function TimelinePage() {
  const [events, setEvents] = useState<TimelineEvent[]>(DEMO_TIMELINE);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");

  // New Event Form State
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventSource, setNewEventSource] = useState<TimestampSource>("USER_SPECIFIED");
  const [newEventPlatform, setNewEventPlatform] = useState("WHATSAPP");

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventTime) return;

    const newEvent: TimelineEvent = {
      id: `time-${Date.now()}`,
      incidentId: DEMO_INCIDENT.id,
      title: newEventTitle,
      description: newEventDesc,
      eventTimestamp: newEventTime,
      timestampType: newEventSource,
      confidence: 1.0,
      isVerified: true,
      displayOrder: events.length + 1,
      sourcePlatform: newEventPlatform,
    };

    setEvents((prev) => [...prev, newEvent].sort((a, b) => new Date(a.eventTimestamp).getTime() - new Date(b.eventTimestamp).getTime()));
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-softgrey-300">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-burgundy-800">
            Digital Evidence Continuity Engine (DECE)
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mt-1">
            Incident Chronology & Timeline
          </h1>
          <p className="text-xs text-charcoal-100 mt-1">
            Source-linked chronological reconstruction reconciling visual OCR dates, file EXIF metadata, and user statements.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 text-xs font-semibold rounded-lg shadow-card transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-gold-light" />
          <span>Add Context Event</span>
        </button>
      </div>

      {/* Timestamp Hierarchy Legend Card */}
      <div className="bg-white p-5 rounded-2xl border border-softgrey-300 shadow-subtle space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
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
              className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${item.badgeColor}`}
            >
              <span className="font-semibold">{item.label}</span>
              <span className="text-[10px] uppercase font-bold opacity-75">{key.split("_")[0]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter by Timestamp Provenance */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="font-semibold text-charcoal-800">
          Showing {filteredEvents.length} Chronological Events
        </span>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-burgundy-800" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs py-1.5 px-2.5 bg-white border border-softgrey-300 rounded-lg text-charcoal-800 focus:outline-none"
          >
            <option value="ALL">All Timestamp Types</option>
            <option value="OCR_VISIBLE">Visual Timestamp (In Screenshot)</option>
            <option value="METADATA_EXIF">File Header / EXIF</option>
            <option value="USER_SPECIFIED">User-Specified Date</option>
            <option value="AI_INFERRED">AI Inferred Order</option>
          </select>
        </div>
      </div>

      {/* Interactive Vertical Timeline */}
      <div className="relative pl-8 sm:pl-10 space-y-8 before:absolute before:left-3.5 sm:before:left-4.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-burgundy-200">
        {filteredEvents.map((ev, index) => {
          const typeConfig = TIMESTAMP_TYPES[ev.timestampType] || TIMESTAMP_TYPES.UPLOAD_TIMESTAMP;
          return (
            <div key={ev.id} className="relative group">
              {/* Timeline Pin */}
              <div className="absolute -left-8 sm:-left-10 top-1.5 w-7 h-7 rounded-full bg-white border-2 border-burgundy-800 shadow-sm flex items-center justify-center text-burgundy-800 group-hover:bg-burgundy-800 group-hover:text-white transition-colors">
                <span className="text-[10px] font-bold">{index + 1}</span>
              </div>

              {/* Event Card */}
              <div className="bg-white p-5 rounded-2xl border border-softgrey-300 shadow-subtle hover:border-burgundy-300 transition-all space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-sm text-burgundy-900">
                      {ev.title}
                    </span>
                    {ev.isVerified && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${typeConfig.badgeColor}`}>
                      {typeConfig.label}
                    </span>
                    {ev.sourcePlatform && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-softgrey-200 text-charcoal-800">
                        {ev.sourcePlatform}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-charcoal-800 leading-relaxed">
                  {ev.description}
                </p>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-charcoal-100 pt-2.5 border-t border-softgrey-200">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal-800">
                    <Clock className="w-3.5 h-3.5 text-burgundy-800" />
                    <span>{formatDate(ev.eventTimestamp)}</span>
                  </div>

                  {ev.evidenceId && (
                    <div className="flex items-center gap-1 text-burgundy-800 font-semibold font-mono text-[10px]">
                      <FileText className="w-3 h-3" />
                      <span>Linked Evidence: {ev.evidenceId}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manual Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddEvent}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-modal border border-softgrey-300 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-softgrey-300">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-burgundy-800" />
                <h3 className="font-serif font-bold text-lg text-burgundy-900">
                  Add Context Event
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-charcoal-50 hover:text-charcoal-900 p-1 rounded"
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
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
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
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Timestamp Source Provenance
              </label>
              <select
                value={newEventSource}
                onChange={(e) => setNewEventSource(e.target.value as TimestampSource)}
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 font-medium"
              >
                <option value="USER_SPECIFIED">User-Specified Approximate Date</option>
                <option value="OCR_VISIBLE">Visual Timestamp (In Screenshot)</option>
                <option value="METADATA_EXIF">File Header / EXIF Metadata</option>
              </select>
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
                className="w-full text-xs p-2.5 bg-ivory-100 border border-softgrey-300 rounded-lg text-charcoal-900 focus:outline-none focus:border-burgundy-600"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-softgrey-200">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-xs font-semibold text-charcoal-800 hover:bg-softgrey-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 rounded-lg shadow-sm"
              >
                Add to Timeline
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
