"use client";

import React, { useState } from "react";
import { Eye, EyeOff, ShieldAlert } from "lucide-react";

interface ContentShieldProps {
  children: React.ReactNode;
  label?: string;
  defaultBlurred?: boolean;
}

export function ContentShield({
  children,
  label = "Sensitive Evidence Content",
  defaultBlurred = true,
}: ContentShieldProps) {
  const [isBlurred, setIsBlurred] = useState(defaultBlurred);

  return (
    <div className="relative overflow-hidden rounded-lg group">
      <div className={isBlurred ? "shield-blur select-none" : "shield-unblurred"}>
        {children}
      </div>

      {isBlurred && (
        <div className="absolute inset-0 bg-charcoal-900/60 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center z-10 transition-all duration-300">
          <div className="p-3 bg-burgundy-900/80 rounded-full border border-burgundy-700 mb-2 shadow-card text-rose-muted">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <span className="text-xs uppercase tracking-wider font-semibold text-ivory-200 mb-1">
            Protected Preview
          </span>
          <p className="text-xs text-softgrey-300 max-w-xs mb-3">
            {label}. Content is masked to avoid public exposure or distress.
          </p>
          <button
            type="button"
            onClick={() => setIsBlurred(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ivory-100 hover:bg-white text-burgundy-800 text-xs font-semibold rounded-md shadow-sm transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Reveal Content
          </button>
        </div>
      )}

      {!isBlurred && (
        <button
          type="button"
          onClick={() => setIsBlurred(true)}
          className="absolute top-2 right-2 bg-charcoal-900/70 hover:bg-charcoal-900 text-ivory-100 p-1.5 rounded-md text-xs flex items-center gap-1 z-20 backdrop-blur-sm transition-opacity"
          title="Shield content"
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span className="text-[10px]">Mask</span>
        </button>
      )}
    </div>
  );
}
