import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function formatDate(dateString?: string) {
  if (!dateString) return "N/A";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

export function truncateHash(hash: string, start = 8, end = 6) {
  if (!hash || hash.length <= start + end) return hash;
  return `${hash.substring(0, start)}...${hash.substring(hash.length - end)}`;
}

export function getStatusBadge(status: string) {
  switch (status) {
    case "COMPLETED":
      return { label: "AI Processed", class: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "ANALYZING":
      return { label: "Analyzing", class: "bg-purple-50 text-purple-700 border-purple-200 animate-pulse" };
    case "EXTRACTING":
      return { label: "Extracting OCR", class: "bg-blue-50 text-blue-700 border-blue-200 animate-pulse" };
    case "PENDING":
      return { label: "Queued", class: "bg-amber-50 text-amber-700 border-amber-200" };
    case "FAILED":
      return { label: "Failed", class: "bg-rose-50 text-rose-700 border-rose-200" };
    default:
      return { label: status, class: "bg-stone-50 text-stone-700 border-stone-200" };
  }
}
