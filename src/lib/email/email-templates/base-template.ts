export function escapeHtml(str?: string | number | null): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface BaseTemplateOptions {
  preheader?: string;
  badge?: string;
  heading: string;
  recipientName?: string;
  intro: string;
  details?: { label: string; value: string }[];
  bodyParagraphs?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  securityNotice?: string;
  siteUrl?: string;
}

export function renderBaseEmailTemplate(opts: BaseTemplateOptions): { html: string; text: string } {
  const siteUrl = opts.siteUrl || "https://creativetanks.online";
  const publicOrigin =
    siteUrl.includes("localhost") || siteUrl.includes("127.0.0.1")
      ? "https://creativetanks.online"
      : siteUrl.replace(/\/+$/, "");
  const logoUrl = `${publicOrigin}/images/logo.png`;
  const greeting = opts.recipientName ? `Hi ${escapeHtml(opts.recipientName)},` : "Hello,";

  const detailsRows = (opts.details || [])
    .filter((d) => d.value)
    .map(
      (d) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #242C38;color:#8B96A5;font-size:12px;font-weight:600;width:38%;vertical-align:top;">${escapeHtml(
          d.label
        )}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #242C38;color:#F5F7FA;font-size:13px;font-weight:500;vertical-align:top;">${escapeHtml(
          d.value
        )}</td>
      </tr>`
    )
    .join("");

  const detailsBlock = detailsRows
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background:#08090D;border:1px solid #242C38;border-radius:10px;border-collapse:collapse;overflow:hidden;">${detailsRows}</table>`
    : "";

  const extraParagraphs = (opts.bodyParagraphs || [])
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin:0 0 12px;color:#CBD5E1;font-size:14px;line-height:1.65;">${escapeHtml(
          p
        ).replace(/\n/g, "<br/>")}</p>`
    )
    .join("");

  const ctaBlock =
    opts.ctaLabel && opts.ctaUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px;">
          <tr>
            <td style="border-radius:10px;background:#FF6B2C;">
              <a href="${escapeHtml(opts.ctaUrl)}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">${escapeHtml(
                opts.ctaLabel
              )}</a>
            </td>
          </tr>
        </table>
        <p style="margin:8px 0 0;font-size:11px;color:#8B96A5;word-break:break-all;">Or open: <a href="${escapeHtml(
          opts.ctaUrl
        )}" style="color:#FF9B45;text-decoration:underline;">${escapeHtml(opts.ctaUrl)}</a></p>`
      : "";

  const securityBlock = opts.securityNotice
    ? `<div style="margin-top:20px;padding:12px 14px;background:#0D1117;border-left:3px solid #FF6B2C;border-radius:6px;color:#94A3B8;font-size:12px;line-height:1.5;">${escapeHtml(
        opts.securityNotice
      )}</div>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(opts.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#08090D;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F5F7FA;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#08090D;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#121720;border:1px solid #242C38;border-radius:16px;overflow:hidden;">
          <!-- Top Brand Bar -->
          <tr>
            <td style="padding:22px 28px;background:linear-gradient(135deg,#161C28 0%,#0E121A 100%);border-bottom:1px solid #242C38;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding-right:12px;vertical-align:middle;">
                          <img src="${escapeHtml(logoUrl)}" alt="Creative Tanks" width="42" height="42" style="display:block;width:42px;height:42px;border-radius:10px;border:1px solid rgba(255,107,44,0.45);object-fit:cover;background:#08090D;" />
                        </td>
                        <td style="vertical-align:middle;">
                          <span style="font-size:18px;font-weight:900;letter-spacing:0.6px;color:#FFFFFF;">CREATIVE <span style="color:#FF6B2C;">TANKS</span></span>
                          <div style="font-size:11px;color:#8B96A5;margin-top:2px;">Agency Operating System · Innovation Collective</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  ${
                    opts.badge
                      ? `<td align="right" style="vertical-align:middle;"><span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,107,44,0.15);border:1px solid rgba(255,107,44,0.35);color:#FF9B45;font-size:11px;font-weight:700;">${escapeHtml(
                          opts.badge
                        )}</span></td>`
                      : ""
                  }
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:800;color:#FFFFFF;">${escapeHtml(
                opts.heading
              )}</h1>
              <p style="margin:0 0 12px;color:#E2E8F0;font-size:14px;font-weight:600;">${greeting}</p>
              <p style="margin:0 0 14px;color:#CBD5E1;font-size:14px;line-height:1.65;">${escapeHtml(
                opts.intro
              ).replace(/\n/g, "<br/>")}</p>
              ${detailsBlock}
              ${extraParagraphs}
              ${ctaBlock}
              ${securityBlock}
            </td>
          </tr>

          <!-- Footer & Leadership Signature -->
          <tr>
            <td style="padding:20px 28px;background-color:#0B0E14;border-top:1px solid #242C38;font-size:12px;color:#94A3B8;line-height:1.6;">
              <div style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #1E2532;">
                <div style="color:#FFFFFF;font-weight:700;font-size:12px;margin-bottom:4px;">Creative Tanks Leadership</div>
                <div style="color:#CBD5E1;font-size:12px;">
                  <strong style="color:#FF9B45;">Founder &amp; CEO:</strong> Sumit Kumar &nbsp;|&nbsp;
                  <strong style="color:#FF9B45;">Co-Founder:</strong> Virat Choudhary
                </div>
              </div>
              <div style="font-size:11px;color:#64748B;">
                <div><strong style="color:#94A3B8;">Creative Tanks</strong> · Web, Mobile, SaaS &amp; AI Engineering</div>
                <div><a href="${escapeHtml(publicOrigin)}" style="color:#FF6B2C;text-decoration:none;">${escapeHtml(
                  publicOrigin
                )}</a> · Automated notification from Creative Tanks Agency OS.</div>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `CREATIVE TANKS — ${opts.heading}`,
    ``,
    opts.recipientName ? `Hi ${opts.recipientName},` : `Hello,`,
    opts.intro,
    ...(opts.details || []).filter((d) => d.value).map((d) => `${d.label}: ${d.value}`),
    ...(opts.bodyParagraphs || []),
    opts.ctaUrl ? `\n${opts.ctaLabel || "Open"}: ${opts.ctaUrl}` : "",
    opts.securityNotice ? `\nSecurity Notice: ${opts.securityNotice}` : "",
    `\n— Creative Tanks Leadership`,
    `Founder & CEO: Sumit Kumar | Co-Founder: Virat Choudhary`,
    `${publicOrigin}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { html, text };
}
