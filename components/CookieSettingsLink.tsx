"use client";

// Re-opens the consent banner so visitors can change their choice.
// Dispatches an event the ConsentBanner listens for (see components/ConsentBanner.tsx).
export const OPEN_CONSENT_EVENT = "dh:open-consent";

export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
