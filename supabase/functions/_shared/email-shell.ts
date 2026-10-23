// Shared branded email shell — implements the approved Nesral email design:
// tinted header band with the NESRAL logo + "We Build. You Grow." tagline,
// a big two-tone heading with a coloured status word, an envelope illustration,
// violet greeting, body copy, a tinted note card, optional CTA button and the
// "Best regards, Nesral Team" sign-off.

export function escapeHtml(s: string) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!)
  );
}

export interface EmailRow {
  icon: string;      // HTML entity / emoji
  label: string;     // e.g. "Project"
  valueHtml: string; // pre-escaped HTML
}

export type EmailTone = 'success' | 'danger' | 'neutral';

export interface EmailShellArgs {
  baseUrl: string;
  title: string;
  tone?: EmailTone;
  /** Illustration variant; defaults from tone. */
  art?: 'violet' | 'green' | 'red' | 'rocket';
  /** First (dark) part of the headline, e.g. "Project Request" */
  heading: string;
  /** Second (coloured) part of the headline, e.g. "Rejected" */
  statusLine?: string;
  /** Legacy alias for statusLine. */
  subline?: string;
  /** "Hi {greeting}," line in violet. */
  greeting?: string;
  bodyHtml?: string;
  rows?: EmailRow[];
  /** Tinted callout card content. */
  noteHtml?: string;
  noteIcon?: string;
  extraHtml?: string;
  afterButtonHtml?: string;
  button?: { href: string; label: string; icon?: string };
  footerNote?: string;
  disclaimer?: string;
  /** Optional custom sign-off, defaults to "Best regards, Nesral Team". */
  signOff?: string;
}

const TONES = {
  success: { color: '#16a34a', band: '#f3fbf5', note: '#f0fdf4', noteBorder: '#bbf7d0', noteIconBg: '#22c55e', art: 'green' },
  danger: { color: '#ef4356', band: '#fff5f7', note: '#fff1f3', noteBorder: '#fecdd3', noteIconBg: '#f43f5e', art: 'red' },
  neutral: { color: '#7c3aed', band: '#f8f5ff', note: '#f5f3ff', noteBorder: '#e9d5ff', noteIconBg: '#7c3aed', art: 'violet' },
} as const;

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

export function renderEmail(a: EmailShellArgs): string {
  const tone = TONES[a.tone ?? 'neutral'];
  const status = a.statusLine ?? a.subline ?? '';
  // Images are hosted on Supabase Storage so they survive website domain changes.
  const ASSET_BASE = 'https://dbfmuhbknhhcovwbpklk.supabase.co/storage/v1/object/public/service-attachments';
  const logoUrl = `${ASSET_BASE}/email/nesral-mark.png`;
  const artUrl = `${ASSET_BASE}/email/envelope-${a.art ?? tone.art}.png`;

  const rowsHtml = (a.rows ?? []).length
    ? `<tr><td class="p" style="padding:6px 24px 0 24px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #eeecf3;border-radius:12px">
          ${(a.rows ?? [])
            .map(
              (r, i, arr) => `<tr><td style="padding:11px 14px;${i < arr.length - 1 ? 'border-bottom:1px solid #eeecf3' : ''}">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
                <td width="42" valign="middle" style="padding-right:10px">
                  <div style="width:32px;height:32px;border-radius:999px;background:#f5f3ff;color:#7c3aed;text-align:center;line-height:32px;font-size:14px">${r.icon}</div>
                </td>
                <td valign="middle">
                  <div style="font-size:11.5px;color:#6b7280">${r.label}</div>
                  <div style="font-size:14px;color:#111827;font-weight:700;margin-top:2px">${r.valueHtml}</div>
                </td>
              </tr></table>
            </td></tr>`
            )
            .join('')}
        </table>
      </td></tr>`
    : '';

  const noteHtml = a.noteHtml
    ? `<tr><td class="p" style="padding:6px 24px 0 24px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${tone.note};border:1px solid ${tone.noteBorder};border-radius:12px">
          <tr>
            <td width="48" valign="top" style="padding:13px 0 13px 13px">
              <div style="width:28px;height:28px;border-radius:999px;background:${tone.noteIconBg};color:#ffffff;text-align:center;line-height:28px;font-size:14px;font-weight:700">${a.noteIcon ?? '&#8505;'}</div>
            </td>
            <td valign="middle" style="padding:13px;font-size:13.5px;color:#374151;line-height:1.55">${a.noteHtml}</td>
          </tr>
        </table>
      </td></tr>`
    : '';

  const buttonHtml = a.button
    ? `<tr><td class="p" style="padding:14px 24px 0 24px">
        <a href="${a.button.href}" style="display:block;background:#7c3aed;color:#ffffff !important;text-decoration:none;text-align:center;padding:12px 20px;border-radius:10px;font-weight:700;font-size:14.5px;box-shadow:0 4px 14px rgba(124,58,237,0.28)">
          ${a.button.icon ? `<span style="margin-right:8px">${a.button.icon}</span>` : ''}${a.button.label}
        </a>
      </td></tr>`
    : '';

  // Consistent, responsive image frame used by every template.
  const artBlock = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="right" style="background:#ffffff;border:1px solid ${tone.noteBorder};border-radius:14px;box-shadow:0 3px 12px rgba(17,24,39,0.06)">
      <tr><td class="artcell" align="center" valign="middle" style="padding:10px;width:132px;height:110px">
        <img class="art" src="${artUrl}" alt="" width="112" height="90" style="display:block;width:112px;max-width:112px;height:auto;border:0;outline:none"/>
      </td></tr>
    </table>`;

  return `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${a.title}</title>
  <style>
    @media only screen and (max-width:600px){
      .p{padding-left:16px !important;padding-right:16px !important}
      .h1,.h2{font-size:20px !important;line-height:1.2 !important}
      .art{width:84px !important;max-width:84px !important}
      .artcell{width:100px !important;height:84px !important;padding:8px !important}
      .artwrap{width:110px !important}
      .tagline{display:none !important}
      .wrap{padding:14px 8px !important}
    }
  </style></head>
  <body style="margin:0;padding:0;background:#f4f4f7">
    <div class="wrap" style="font-family:${FONT};background:#f4f4f7;padding:20px 12px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #ececf1;border-radius:16px;overflow:hidden">

        <!-- Header band -->
        <tr><td class="p" style="background:${tone.band};padding:16px 24px 4px 24px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
            <td valign="middle">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td valign="middle" style="padding-right:8px">
                  <img src="${logoUrl}" alt="Nesral" width="28" height="28" style="display:block;width:28px;height:28px;border:0;outline:none"/>
                </td>
                <td valign="middle"><span style="font-size:18px;font-weight:800;letter-spacing:1.3px;color:#111827;font-family:Arial,sans-serif">NESRAL</span></td>
              </tr></table>
            </td>
            <td class="tagline" valign="middle" align="right" style="font-size:12px;color:#4b5563">We Build. You Grow.</td>
          </tr></table>
        </td></tr>

        <!-- Headline + illustration -->
        <tr><td class="p" style="background:${tone.band};padding:8px 24px 20px 24px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
            <td valign="middle" style="padding-right:10px">
              <h1 class="h1" style="margin:0;font-size:23px;line-height:1.2;color:#111827;font-weight:800">${a.heading}</h1>
              ${status ? `<div class="h2" style="margin:2px 0 0 0;font-size:23px;line-height:1.2;font-weight:800;color:${tone.color}">${status}</div>` : ''}
              <div style="margin-top:10px;width:38px;height:3px;border-radius:999px;background:${tone.color}"></div>
            </td>
            <td class="artwrap" valign="middle" align="right" width="146">${artBlock}</td>
          </tr></table>
        </td></tr>

        <!-- Body -->
        ${a.greeting ? `<tr><td class="p" style="padding:18px 24px 0 24px"><p style="margin:0;font-size:14.5px;color:#111827">Hi <span style="color:#7c3aed;font-weight:700">${a.greeting}</span>,</p></td></tr>` : ''}
        ${a.bodyHtml ? `<tr><td class="p" style="padding:10px 24px 0 24px"><div style="font-size:14px;color:#374151;line-height:1.6">${a.bodyHtml}</div></td></tr>` : ''}
        ${rowsHtml}
        ${noteHtml}
        ${a.extraHtml ? `<tr><td class="p" style="padding:12px 24px 0 24px">${a.extraHtml}</td></tr>` : ''}
        ${buttonHtml}
        ${a.afterButtonHtml ? `<tr><td class="p" style="padding:12px 24px 0 24px">${a.afterButtonHtml}</td></tr>` : ''}

        <tr><td class="p" style="padding:16px 24px 4px 24px">
          <p style="margin:0;font-size:14px;color:#374151;line-height:1.55">${a.signOff ?? 'Best regards,'}<br/><span style="color:#7c3aed;font-weight:700">Nesral Team</span></p>
        </td></tr>

        <!-- Footer -->
        <tr><td class="p" style="padding:14px 24px 18px 24px">
          <hr style="border:none;border-top:1px solid #eeecf3;margin:0 0 12px 0"/>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
            <td width="50%" valign="middle" style="padding-right:8px">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td valign="middle" style="padding-right:8px">
                  <div style="width:28px;height:28px;border-radius:999px;background:#f5f3ff;color:#7c3aed;text-align:center;line-height:28px;font-size:13px">&#9993;</div>
                </td>
                <td valign="middle" style="font-size:11.5px;color:#111827;line-height:1.4">
                  <strong>Need help?</strong><br/>
                  <a href="mailto:nesralart@gmail.com" style="color:#7c3aed;text-decoration:none">nesralart@gmail.com</a>
                </td>
              </tr></table>
            </td>
            <td width="50%" valign="middle" style="border-left:1px solid #eeecf3;padding-left:12px">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td valign="middle" style="padding-right:8px">
                  <div style="width:28px;height:28px;border-radius:999px;background:#f5f3ff;color:#7c3aed;text-align:center;line-height:28px;font-size:13px">&#127760;</div>
                </td>
                <td valign="middle" style="font-size:11.5px;color:#111827;line-height:1.4">
                  <strong>Visit our website</strong><br/>
                  <a href="https://nesral.cloud" style="color:#7c3aed;text-decoration:none">nesral.cloud</a>
                </td>
              </tr></table>
            </td>
          </tr></table>
        </td></tr>

        <tr><td class="p" style="background:#f8f5ff;border-top:1px solid #eeecf3;padding:11px 24px;text-align:center;font-size:11.5px;color:#4b5563">
          <span style="color:#7c3aed">&#9825;</span> ${a.footerNote ?? 'Thank you for helping us grow and improve!'}
        </td></tr>
      </table>
      <p style="text-align:center;font-size:11px;color:#9ca3af;margin:12px 0 0 0">${a.disclaimer ?? 'You received this because you contacted Nesral on nesral.cloud.'}</p>
    </div>
  </body></html>`;
}

// Violet "copy this link" fallback block, matching the card styling.
export function linkFallback(url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f9f7ff;border:1px solid #ede9fe;border-radius:12px">
    <tr>
      <td width="46" valign="top" style="padding:13px 0 13px 13px">
        <div style="width:28px;height:28px;border-radius:999px;background:#ede9fe;text-align:center;line-height:28px;font-size:13px;color:#7c3aed">&#128279;</div>
      </td>
      <td valign="middle" style="padding:13px;font-size:12.5px;color:#4b5563;line-height:1.5">
        If the button doesn't work, copy and paste this link in your browser:
        <div style="margin-top:6px;word-break:break-all"><a href="${url}" style="color:#7c3aed;text-decoration:none">${url}</a></div>
      </td>
    </tr>
  </table>`;
}
