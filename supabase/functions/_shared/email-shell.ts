// Shared branded email shell — master design reference is the "Review Approved"
// email: NESRAL logo header, sparkle-flanked status circle, big heading with a
// violet accent subline, bordered info card, full-width button, split footer.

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

export interface EmailShellArgs {
  baseUrl: string;
  title: string;
  tone?: 'success' | 'danger' | 'neutral';
  iconGlyph?: string;
  heading: string;
  subline?: string;
  bodyHtml?: string;
  rows?: EmailRow[];
  extraHtml?: string;
  afterButtonHtml?: string;
  button?: { href: string; label: string; icon?: string };
  footerNote?: string;
  disclaimer?: string;
}

const TONES = {
  success: { border: '#bbf7d0', bg: '#f0fdf4', color: '#16a34a', glyph: '&#10003;' },
  danger: { border: '#fecaca', bg: '#fef2f2', color: '#dc2626', glyph: '&#10005;' },
  neutral: { border: '#ddd6fe', bg: '#f5f3ff', color: '#4f46e5', glyph: '&#10003;' },
};

const sparkle = (size: number, opacity: number) =>
  `<span style="display:inline-block;color:#c4b5fd;opacity:${opacity};font-size:${size}px;line-height:1">&#10022;</span>`;

export function renderEmail(a: EmailShellArgs): string {
  const tone = TONES[a.tone ?? 'success'];
  const glyph = a.iconGlyph ?? tone.glyph;
  const logoUrl = `${a.baseUrl}/nesral-mark.png`;

  const rowsHtml = (a.rows ?? []).length
    ? `<tr><td style="padding:24px 40px 0 40px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #eeecf3;border-radius:14px">
          ${(a.rows ?? [])
            .map(
              (r, i, arr) => `<tr><td style="padding:18px 20px;${i < arr.length - 1 ? 'border-bottom:1px solid #eeecf3' : ''}">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
                <td width="52" valign="middle" style="padding-right:14px">
                  <div style="width:44px;height:44px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:44px;font-size:18px">${r.icon}</div>
                </td>
                <td valign="middle">
                  <div style="font-size:13px;color:#6b7280">${r.label}</div>
                  <div style="font-size:17px;color:#111827;font-weight:700;margin-top:2px">${r.valueHtml}</div>
                </td>
              </tr></table>
            </td></tr>`
            )
            .join('')}
        </table>
      </td></tr>`
    : '';

  const buttonHtml = a.button
    ? `<tr><td style="padding:18px 40px 8px 40px">
        <a href="${a.button.href}" style="display:block;background:#4f46e5;color:#ffffff !important;text-decoration:none;text-align:center;padding:16px 24px;border-radius:12px;font-weight:700;font-size:16px;box-shadow:0 6px 20px rgba(79,70,229,0.35)">
          ${a.button.icon ? `<span style="margin-right:8px">${a.button.icon}</span>` : ''}${a.button.label}
        </a>
      </td></tr>`
    : '';

  return `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${a.title}</title></head>
  <body style="margin:0;padding:0;background:#f4f4f7">
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#f4f4f7;padding:32px 16px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #ececf1;border-radius:16px">
        <tr><td style="padding:36px 40px 8px 40px;text-align:center">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
            <td valign="middle" style="padding-right:12px">
              <img src="${logoUrl}" alt="Nesral" width="44" height="44" style="display:block;width:44px;height:44px;border:0;outline:none"/>
            </td>
            <td valign="middle"><span style="font-size:26px;font-weight:800;letter-spacing:2px;color:#111827;font-family:Arial,sans-serif">NESRAL</span></td>
          </tr></table>
        </td></tr>

        <tr><td align="center" style="padding:18px 40px 0 40px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
            <td valign="middle" style="padding-right:14px;text-align:right;width:70px">
              ${sparkle(16, 0.9)} &nbsp; ${sparkle(10, 0.6)}<br/>
              ${sparkle(11, 0.7)}
            </td>
            <td valign="middle">
              <div style="display:inline-block;width:64px;height:64px;border-radius:999px;border:2px solid ${tone.border};background:${tone.bg};text-align:center;line-height:60px;font-size:28px;color:${tone.color}">${glyph}</div>
            </td>
            <td valign="middle" style="padding-left:14px;text-align:left;width:70px">
              ${sparkle(16, 0.9)} &nbsp; ${sparkle(10, 0.6)}<br/>
              ${sparkle(11, 0.7)}
            </td>
          </tr></table>
        </td></tr>

        <tr><td align="center" style="padding:16px 40px 0 40px">
          <h1 style="font-size:28px;line-height:1.2;margin:0;color:#111827;font-weight:800">${a.heading}</h1>
          ${a.subline ? `<p style="margin:8px 0 0 0;font-size:16px;color:#4f46e5;font-weight:600">${a.subline}</p>` : ''}
        </td></tr>

        ${a.bodyHtml ? `<tr><td align="center" style="padding:14px 40px 0 40px"><p style="margin:0;font-size:15px;color:#4b5563;line-height:1.55">${a.bodyHtml}</p></td></tr>` : ''}

        ${rowsHtml}
        ${a.extraHtml ? `<tr><td style="padding:18px 40px 0 40px">${a.extraHtml}</td></tr>` : ''}
        ${buttonHtml}
        ${a.afterButtonHtml ? `<tr><td style="padding:14px 40px 0 40px">${a.afterButtonHtml}</td></tr>` : ''}

        <tr><td style="padding:16px 40px 24px 40px">
          <hr style="border:none;border-top:1px solid #eeecf3;margin:0 0 16px 0"/>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
            <td width="50%" valign="middle" style="padding-right:12px">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td valign="middle" style="padding-right:10px">
                  <div style="width:36px;height:36px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:36px;font-size:16px">&#9993;</div>
                </td>
                <td valign="middle" style="font-size:13px;color:#111827;line-height:1.4">
                  <strong>Need help?</strong><br/>
                  <a href="mailto:nesralart@gmail.com" style="color:#4f46e5;text-decoration:none">nesralart@gmail.com</a>
                </td>
              </tr></table>
            </td>
            <td width="50%" valign="middle" style="border-left:1px solid #eeecf3;padding-left:16px">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td valign="middle" style="padding-right:10px">
                  <div style="width:36px;height:36px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:36px;font-size:16px">&#127760;</div>
                </td>
                <td valign="middle" style="font-size:13px;color:#111827;line-height:1.4">
                  <strong>Visit our website</strong><br/>
                  <a href="https://nesral.online" style="color:#4f46e5;text-decoration:none">nesral.online</a>
                </td>
              </tr></table>
            </td>
          </tr></table>
        </td></tr>

        <tr><td style="background:#f5f3ff;border-top:1px solid #eeecf3;padding:14px 40px;text-align:center;font-size:13px;color:#4b5563;border-bottom-left-radius:16px;border-bottom-right-radius:16px">
          <span style="color:#4f46e5">&#9825;</span> ${a.footerNote ?? 'Thank you for helping us grow and improve!'}
        </td></tr>
      </table>
      <p style="text-align:center;font-size:11px;color:#9ca3af;margin:14px 0 0 0">${a.disclaimer ?? 'You received this because you contacted Nesral on nesral.online.'}</p>
    </div>
  </body></html>`;
}

// Violet "copy this link" fallback block, matching the master card styling.
export function linkFallback(url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f9f7ff;border:1px solid #ede9fe;border-radius:14px">
    <tr>
      <td width="52" valign="top" style="padding:16px 0 16px 16px">
        <div style="width:36px;height:36px;border-radius:999px;background:#ede9fe;text-align:center;line-height:36px;font-size:16px;color:#4f46e5">&#128279;</div>
      </td>
      <td valign="middle" style="padding:16px;font-size:13px;color:#4b5563;line-height:1.55">
        If the button doesn't work, copy and paste this link in your browser:
        <div style="margin-top:6px;word-break:break-all"><a href="${url}" style="color:#4f46e5;text-decoration:none">${url}</a></div>
      </td>
    </tr>
  </table>`;
}
