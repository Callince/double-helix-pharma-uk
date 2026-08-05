import { site } from "@/lib/site";

const NAVY = "#0d2740";
const TEAL = "#0e7c86";
const INK = "#1f2937";
const MUTED = "#6b7280";
const LINE = "#e5e7eb";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Turn a plain-text body (as typed in the admin) into HTML paragraphs. */
function paragraphs(text: string): string {
  return text
    .trim()
    .split(/\n{2,}/)
    .map(
      (block) =>
        `<p style="margin:0 0 16px;color:${INK};font-size:15px;line-height:1.6;">${esc(block).replace(/\n/g, "<br/>")}</p>`,
    )
    .join("");
}

/**
 * Branded, email-client-safe HTML for outgoing mail (table layout, inline
 * styles, absolute PNG logo). `bodyText` is the plain message typed by the
 * admin; it's escaped and converted to paragraphs.
 */
export function renderBrandedEmail(bodyText: string): string {
  const c = site.contact;
  const logo = `${site.url}/logo-email.png`;
  const year = "2026"; // static — new Date() is unavailable in this runtime; bump as needed

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(site.shortName)}</title></head>
<body style="margin:0;padding:0;background:#f3f4f6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#ffffff;border:1px solid ${LINE};border-radius:12px;overflow:hidden;">
        <!-- accent bar -->
        <tr><td style="height:4px;background:${NAVY};font-size:0;line-height:0;">&nbsp;</td></tr>
        <!-- logo -->
        <tr><td align="center" style="padding:28px 32px 8px;">
          <img src="${logo}" alt="${esc(site.name)}" width="200" style="width:200px;max-width:60%;height:auto;display:block;" />
        </td></tr>
        <!-- body -->
        <tr><td style="padding:16px 32px 8px;">
          ${paragraphs(bodyText)}
        </td></tr>
        <!-- signature -->
        <tr><td style="padding:8px 32px 24px;">
          <table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};padding-top:16px;width:100%;">
            <tr><td style="padding-top:16px;">
              <p style="margin:0;color:${NAVY};font-size:15px;font-weight:600;">${esc(site.founder.name)}</p>
              <p style="margin:2px 0 0;color:${MUTED};font-size:13px;">${esc(site.founder.role)} · ${esc(site.founder.credentials)}</p>
              <p style="margin:10px 0 0;color:${MUTED};font-size:13px;line-height:1.6;">
                <a href="mailto:${c.email}" style="color:${TEAL};text-decoration:none;">${c.email}</a>&nbsp;·&nbsp;
                <a href="tel:${c.phoneHref}" style="color:${TEAL};text-decoration:none;">${c.phoneDisplay}</a><br/>
                <a href="${site.url}" style="color:${TEAL};text-decoration:none;">${site.url.replace(/^https?:\/\//, "")}</a>
              </p>
            </td></tr>
          </table>
        </td></tr>
        <!-- footer -->
        <tr><td style="background:${NAVY};padding:20px 32px;">
          <p style="margin:0;color:#ffffff;font-size:13px;font-weight:600;">${esc(site.name)}</p>
          <p style="margin:4px 0 0;color:rgba(255,255,255,0.65);font-size:12px;line-height:1.6;">
            ${esc(site.tagline)}<br/>
            ${esc(c.street)}, ${esc(c.locality)}, ${esc(c.region)} ${esc(c.postcode)}, ${esc(c.country)}<br/>
            Company No. ${esc(site.companyNumber)} · Registered in England &amp; Wales
          </p>
        </td></tr>
      </table>
      <p style="margin:16px 0 0;color:${MUTED};font-size:11px;">© ${year} ${esc(site.legalName)}</p>
    </td></tr>
  </table>
</body>
</html>`;
}
