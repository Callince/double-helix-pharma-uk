"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { OPEN_CONSENT_EVENT } from "@/components/CookieSettingsLink";

// Free, in-house cookie consent banner driving Google Consent Mode v2.
// Consent defaults to "denied" in the root layout; this flips analytics/ads
// to "granted" only if the visitor accepts. Choice is remembered in
// localStorage, so the banner shows once until they clear it or it's revoked.
const STORAGE_KEY = "dh-consent"; // "granted" | "denied"

type Choice = "granted" | "denied";

function applyConsent(choice: Choice) {
  // Re-declare gtag locally (same shape as the snippet) in case it's not global yet.
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  function gtag(...args: unknown[]) {
    w.dataLayer!.push(args);
  }
  gtag("consent", "update", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
}

export function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* localStorage blocked — treat as no prior choice */
    }
    if (saved === "granted" || saved === "denied") {
      applyConsent(saved); // re-apply prior choice on every load
    } else {
      setShow(true); // first visit — ask
    }

    // Let the footer "Cookie settings" link re-open the banner.
    const reopen = () => setShow(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  function choose(choice: Choice) {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      /* ignore */
    }
    applyConsent(choice);
    setShow(false);
  }

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-2xl border border-line bg-white p-5 shadow-[0_8px_30px_rgba(13,39,64,0.16)] sm:inset-x-4 sm:bottom-4"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-ink">
          We use cookies to analyse site traffic and improve your experience. You can accept or
          decline analytics cookies. See our{" "}
          <Link href="/privacy" className="font-medium text-teal-ink underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2.5">
          <button
            onClick={() => choose("denied")}
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-navy transition hover:bg-surface"
          >
            Decline
          </button>
          <button
            onClick={() => choose("granted")}
            className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-deep"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
