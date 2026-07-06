// review-status-email: sends a branded email when a review is approved or rejected.
// Called by the notify_review_event() DB trigger.

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const RESEND_KEY = Deno.env.get('RESEND_API_KEY');
  const APP_BASE_URL = Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online';

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const reviewId = String(body.review_id ?? '');
  const event = String(body.event ?? '');
  if (!reviewId || !['approved', 'rejected'].includes(event)) {
    return json({ error: 'Invalid payload' }, 400);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_KEY);
  const { data: review, error } = await admin
    .from('reviews')
    .select('id, project_title_snapshot, client_name, client_email, edit_token, edit_expires_at, rating')
    .eq('id', reviewId)
    .maybeSingle();
  if (error || !review) return json({ error: error?.message ?? 'Review not found' }, 404);
  if (!RESEND_KEY) return json({ ok: true, skipped: 'no RESEND_KEY' });

  const firstName = (review.client_name || 'there').split(' ')[0];
  const firstEsc = escapeHtml(firstName);
  const projectEsc = escapeHtml(review.project_title_snapshot);
  const editUrl = `${APP_BASE_URL}/review/edit/${review.edit_token}`;
  const siteUrl = APP_BASE_URL;

  const isApproved = event === 'approved';
  const heading = isApproved ? 'Review Approved' : 'Review Update';
  const statusPill = isApproved
    ? '<span style="display:inline-block;background:#dcfce7;color:#15803d;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Approved &amp; Live</span>'
    : '<span style="display:inline-block;background:#fee2e2;color:#b91c1c;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Not Published</span>';
  const message = isApproved
    ? `Great news! Your review for <strong style="color:#111827">${projectEsc}</strong> has been approved and is now live on the website.`
    : `Thanks for taking the time to review <strong style="color:#111827">${projectEsc}</strong>. Unfortunately, it wasn't approved for publication this time.`;
  const subject = isApproved
    ? `Your review for ${review.project_title_snapshot} is now live`
    : `Update on your review for ${review.project_title_snapshot}`;

  const logoUrl = `${APP_BASE_URL}/nesral-mark.png`;
  const sparkle = (size: number, opacity: number) =>
    `<span style="display:inline-block;color:#c4b5fd;opacity:${opacity};font-size:${size}px;line-height:1">&#10022;</span>`;

  const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${heading}</title></head>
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
              <div style="display:inline-block;width:64px;height:64px;border-radius:999px;border:2px solid ${isApproved ? '#bbf7d0' : '#fecaca'};background:${isApproved ? '#f0fdf4' : '#fef2f2'};text-align:center;line-height:60px;font-size:28px;color:${isApproved ? '#16a34a' : '#dc2626'}">${isApproved ? '&#10003;' : '&#10005;'}</div>
            </td>
            <td valign="middle" style="padding-left:14px;text-align:left;width:70px">
              ${sparkle(16, 0.9)} &nbsp; ${sparkle(10, 0.6)}<br/>
              ${sparkle(11, 0.7)}
            </td>
          </tr></table>
        </td></tr>


        <tr><td align="center" style="padding:16px 40px 0 40px">
          <h1 style="font-size:28px;line-height:1.2;margin:0;color:#111827;font-weight:800">${heading}</h1>
          <p style="margin:8px 0 0 0;font-size:16px;color:#4f46e5;font-weight:600">Hi, ${firstEsc}! ${isApproved ? '&#127881;' : ''}</p>
        </td></tr>

        <tr><td align="center" style="padding:14px 40px 0 40px">
          <p style="margin:0;font-size:15px;color:#4b5563;line-height:1.55">${message}</p>
        </td></tr>

        <tr><td style="padding:24px 40px 0 40px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #eeecf3;border-radius:14px">
            <tr>
              <td style="padding:18px 20px;border-bottom:1px solid #eeecf3">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
                  <td width="52" valign="middle" style="padding-right:14px">
                    <div style="width:44px;height:44px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:44px;font-size:18px">&#128188;</div>
                  </td>
                  <td valign="middle">
                    <div style="font-size:13px;color:#6b7280">Project</div>
                    <div style="font-size:17px;color:#111827;font-weight:700;margin-top:2px">${projectEsc}</div>
                  </td>
                </tr></table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 20px">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
                  <td width="52" valign="middle" style="padding-right:14px">
                    <div style="width:44px;height:44px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:44px;font-size:18px">&#128340;</div>
                  </td>
                  <td valign="middle">
                    <div style="font-size:13px;color:#6b7280">Status</div>
                    <div style="margin-top:4px">${statusPill}</div>
                  </td>
                </tr></table>
              </td>
            </tr>
          </table>
        </td></tr>

        ${isApproved ? `
        <tr><td style="padding:18px 40px 8px 40px">
          <a href="${siteUrl}" style="display:block;background:#4f46e5;color:#ffffff !important;text-decoration:none;text-align:center;padding:16px 24px;border-radius:12px;font-weight:700;font-size:16px;box-shadow:0 6px 20px rgba(79,70,229,0.35)">
            <span style="margin-right:8px">&#127760;</span>View on nesral.online
          </a>
        </td></tr>` : ''}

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
          <span style="color:#4f46e5">&#9825;</span> Thank you for helping us grow and improve!
        </td></tr>
      </table>
      <p style="text-align:center;font-size:11px;color:#9ca3af;margin:14px 0 0 0">You received this because you submitted a review on nesral.online.</p>
    </div>
  </body></html>`;

  const text = isApproved
    ? `Hi ${firstName},\n\nGreat news! Your review for "${review.project_title_snapshot}" has been approved and is now live on ${siteUrl}.\n\nThanks,\n— Kirk (Nesral)`
    : `Hi ${firstName},\n\nThanks for reviewing "${review.project_title_snapshot}". Unfortunately, it wasn't approved for publication.\n\n— Kirk (Nesral)`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({
      from: 'Kirk at Nesral <hello@nesral.online>',
      to: [review.client_email],
      reply_to: 'nesralart@gmail.com',
      subject,
      html,
      text,
      headers: {
        'X-Entity-Ref-ID': String(review.id),
        'Auto-Submitted': 'auto-generated',
        'X-Auto-Response-Suppress': 'All',
        'Precedence': 'transactional',
        'List-Unsubscribe': `<mailto:nesralart@gmail.com?subject=unsubscribe>, <${APP_BASE_URL}/unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        'Message-ID': `<review-${event}.${review.id}@nesral.online>`,
      },
      tags: [
        { name: 'category', value: 'transactional' },
        { name: 'event', value: `review-${event}` },
      ],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return json({ error: 'Resend failed', detail: data }, 500);
  return json({ ok: true });
});
