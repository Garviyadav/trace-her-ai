"use client";

import React, { useState } from "react";
import { ShieldCheck, PhoneCall, ExternalLink, X, ChevronUp } from "lucide-react";
import { HELPLINES } from "@/lib/constants";

export function HelplineBanner() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-burgundy-800 hover:bg-burgundy-700 text-ivory-100 px-3.5 py-2 rounded-full shadow-card text-xs font-medium border border-burgundy-600 transition-all cursor-pointer group"
        >
          <ShieldCheck className="w-4 h-4 text-gold-light group-hover:scale-110 transition-transform" />
          <span>Emergency & Cyber Helplines</span>
          <ChevronUp className="w-3.5 h-3.5 text-softgrey-300" />
        </button>
      ) : (
        <div className="bg-white border border-softgrey-300 rounded-xl shadow-modal p-4 w-80 text-charcoal-900 transition-all animate-fadeIn">
          <div className="flex items-center justify-between border-b border-softgrey-200 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-burgundy-800" />
              <h4 className="font-semibold text-xs tracking-tight text-burgundy-800">
                Official Emergency Helplines (India)
              </h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-charcoal-50 hover:text-charcoal-900 p-0.5 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            {HELPLINES.map((hl) => (
              <div
                key={hl.label}
                className="p-2.5 bg-ivory-100 hover:bg-ivory-200 rounded-lg border border-softgrey-200 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-charcoal-900">{hl.name}</span>
                  {hl.number ? (
                    <a
                      href={`tel:${hl.number}`}
                      className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 bg-burgundy-100 text-burgundy-800 rounded border border-burgundy-200 hover:bg-burgundy-200"
                    >
                      <PhoneCall className="w-3 h-3" />
                      {hl.number}
                    </a>
                  ) : (
                    <a
                      href={hl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy-800 hover:underline"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-charcoal-100 mt-1">{hl.desc}</p>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-charcoal-50 text-center mt-3 pt-2 border-t border-softgrey-200">
            Confidential & 24/7 Official Support Services
          </p>
        </div>
      )}
    </div>
  );
}
