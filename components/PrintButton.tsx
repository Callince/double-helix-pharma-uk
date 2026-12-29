"use client";

import { Icon } from "@/components/ui/Icon";

/** Triggers the browser's native print dialog (Save as PDF). No PDF library needed. */
export function PrintButton({
  label = "Download / print as PDF",
  variant = "solid",
  className = "",
}: {
  label?: string;
  variant?: "solid" | "outline";
  className?: string;
}) {
  const look =
    variant === "outline"
      ? "text-navy ring-1 ring-inset ring-navy/20 hover:bg-navy/[0.04] hover:ring-navy/45"
      : "bg-navy text-white hover:bg-navy-deep";
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[0.95rem] font-medium tracking-tight transition-all duration-200 ${look} ${className}`}
    >
      <Icon name={variant === "outline" ? "file-text" : "download"} className="size-4" />
      {label}
    </button>
  );
}
