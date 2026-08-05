import { Resend } from "resend";

/**
 * Minimal Resend wrapper shared by the API routes and admin actions.
 * Returns a result object (never throws) so callers can surface a message.
 * `from` defaults to CONTACT_FROM; set it to a verified domain sender
 * (e.g. "Double Helix Pharma <info@doublehelixpharma.co.uk>") in production.
 */
export async function sendEmail(opts: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "Email is not configured (RESEND_API_KEY missing)." };

  const from = process.env.CONTACT_FROM || "Double Helix Pharma <onboarding@resend.dev>";
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      text: opts.text,
      ...(opts.html ? { html: opts.html } : {}),
    });
    if (error) return { ok: false, error: error.message || String(error) };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Send failed." };
  }
}
