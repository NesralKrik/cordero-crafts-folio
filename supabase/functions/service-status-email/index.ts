// Edge function: service-status-email
// Called by DB triggers on the `service` table whenever a row is inserted or
// its approval_status/status changes. Sends the appropriate branded email
// (submitted / approved / rejected / completed / cancelled) via Resend.
//
// Emails are structured as TRANSACTIONAL messages (single recipient, event
// driven, plain-text alternative, List-Unsubscribe headers, no promotional
// language) so mailbox providers prefer the Primary inbox over Promotions.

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

const esc = (s: string) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!),
  );

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const RESEND_KEY = Deno.env.get('RESEND_API_KEY');
  const APP_BASE_URL = Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online';
  if (!RESEND_KEY) return json({ error: 'RESEND_API_KEY not configured' }, 500);

  let payload: any;
  try { payload = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const service_id = payload?.service_id;
  const event = String(payload?.event ?? '');
  if (!service_id || !event) return json({ error: 'service_id and event required' }, 400);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY);

  const { data: svc, error } = await admin
    .from('service')
    .select('id, name, email, project')
    .eq('id', service_id)
    .maybeSingle();
  if (error || !svc) return json({ error: 'Service not found' }, 404);
  if (!svc.email) return json({ error: 'Service has no email' }, 400);

  const clientName = svc.name || 'there';
  const firstName = clientName.split(' ')[0];
  const projectTitle = svc.project?.slice(0, 200) || 'your project';

  // For the completed event, provision a review invite and produce the review URL.
  let reviewUrl: string | null = null;
  if (event === 'completed') {
    const { data: invite, error: invErr } = await admin
      .from('review_invites')
      .insert({
        project_id: null,
        project_title_snapshot: projectTitle,
        client_name: clientName,
        client_email: svc.email,
      })
      .select('invite_token')
      .single();
    if (invErr || !invite) return json({ error: invErr?.message ?? 'Invite create failed' }, 500);
    reviewUrl = `${APP_BASE_URL}/review/${invite.invite_token}`;
  }

  const built = buildEmail(event, {
    clientName,
    firstName,
    projectTitle,
    reviewUrl,
  });
  if (!built.subject) return json({ error: `Unknown event: ${event}` }, 400);

  const messageId = `${event}.${service_id}@nesral.online`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({
      from: 'Kirk at Nesral <hello@nesral.online>',
      to: [svc.email],
      reply_to: 'nesralart@gmail.com',
      subject: built.subject,
      html: built.html,
      text: built.text,
      headers: {
        'X-Entity-Ref-ID': String(service_id),
        'Auto-Submitted': 'auto-generated',
        'X-Auto-Response-Suppress': 'All',
        'Precedence': 'transactional',
        'List-Unsubscribe': `<mailto:nesralart@gmail.com?subject=unsubscribe>, <${APP_BASE_URL}/unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        'Message-ID': `<${messageId}>`,
      },
      tags: [
        { name: 'category', value: 'transactional' },
        { name: 'event', value: event },
      ],
    }),
  });
  if (!res.ok) {
    const details = await res.text();
    return json({ error: 'Email send failed', details }, 502);
  }
  return json({ ok: true, event, sent_to: svc.email });
});

interface Ctx {
  clientName: string;
  firstName: string;
  projectTitle: string;
  reviewUrl: string | null;
}

function buildEmail(event: string, ctx: Ctx): { subject: string; html: string; text: string } {
  const name = esc(ctx.clientName);
  const first = esc(ctx.firstName);
  const project = esc(ctx.projectTitle);

  switch (event) {
    case 'submitted':
      return {
        subject: `We received your request for ${ctx.projectTitle}`,
        html: shell({
          icon: iconInbox,
          heading: `Thanks for your request,`,
          nameAccent: `${first}.`,
          statusRow: {
            icon: iconCheck,
            html: `Your request for <strong style="color:#111827">${project}</strong> has been received.`,
          },
          body: `
            <p style="${p}">I'll personally review the details you shared and get back to you shortly with next steps.</p>
            <p style="${p}">If you'd like to add anything to your request, simply reply to this email.</p>
          `,
        }),
        text: `Hi ${ctx.firstName},\n\nI've received your request for "${ctx.projectTitle}" and will review it shortly. If you'd like to add anything, just reply to this email.\n\n— Kirk (Nesral)\n${'https://nesral.online'}`,
      };
    case 'approved':
      return {
        subject: `Your request for ${ctx.projectTitle} is approved`,
        html: shell({
          icon: iconCheckCircle,
          heading: `Good news,`,
          nameAccent: `${first}!`,
          statusRow: {
            icon: iconCheck,
            html: `Your request for <strong style="color:#111827">${project}</strong> has been approved.`,
          },
          body: `
            <p style="${p}">I'll start working on it shortly and keep you posted on progress.</p>
            <p style="${p}">If you have any references or additional details you'd like me to consider, feel free to reply directly to this email.</p>
          `,
        }),
        text: `Hi ${ctx.firstName},\n\nYour request for "${ctx.projectTitle}" has been approved. I'll start on it shortly and keep you posted.\n\n— Kirk (Nesral)`,
      };
    case 'rejected':
      return {
        subject: `Update on your request for ${ctx.projectTitle}`,
        html: shell({
          icon: iconInfo,
          heading: `Hi`,
          nameAccent: `${first},`,
          statusRow: {
            icon: iconClose,
            html: `I'm unable to take on <strong style="color:#111827">${project}</strong> at this time.`,
          },
          body: `
            <p style="${p}">Thank you for reaching out and considering me for this work. I truly appreciate your interest.</p>
            <p style="${p}">Please don't hesitate to contact me again in the future if you have other website or software development needs.</p>
          `,
        }),
        text: `Hi ${ctx.firstName},\n\nAfter review, I'm unable to take on "${ctx.projectTitle}" at this time. Thank you for reaching out — please feel welcome to contact me again in the future.\n\n— Kirk (Nesral)`,
      };
    case 'completed': {
      const url = ctx.reviewUrl!;
      return {
        subject: `${ctx.projectTitle} is complete — a quick favor?`,
        html: shell({
          icon: iconParty,
          heading: `Thank you for choosing our service,`,
          nameAccent: `${first}!`,
          statusRow: {
            icon: iconCheck,
            html: `Your project <strong style="color:#111827">${project}</strong> is now complete.`,
          },
          body: `
            <p style="${p}">I'd really appreciate it if you could take a moment to share a quick review of your experience working with me.</p>
            <p style="text-align:center;margin:28px 0 20px 0">
              <a href="${url}" style="${btn}">
                <span style="color:#facc15;margin-right:8px">&#9733;</span>Leave a Review
              </a>
            </p>
            <div style="background:#f5f3ff;border:1px solid #ede9fe;border-radius:12px;padding:14px 16px;margin:8px 0 4px 0">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td width="36" valign="top" style="padding-right:12px">
                    <div style="width:36px;height:36px;border-radius:999px;background:#ede9fe;text-align:center;line-height:36px;font-size:16px;color:#7c3aed">&#128279;</div>
                  </td>
                  <td valign="top" style="font-size:13px;color:#374151;line-height:1.55">
                    If the button doesn't work, copy and paste this link in your browser:
                    <div style="margin-top:6px;word-break:break-all"><a href="${url}" style="color:#7c3aed;text-decoration:none">${url}</a></div>
                  </td>
                </tr>
              </table>
            </div>
          `,
        }),
        text: `Hi ${ctx.firstName},\n\nYour project "${ctx.projectTitle}" is complete. If you have a moment, I'd love a quick review:\n${url}\n\nThanks again,\n— Kirk (Nesral)`,
      };
    }
    case 'cancelled':
      return {
        subject: `Your request for ${ctx.projectTitle} was cancelled`,
        html: shell({
          icon: iconInfo,
          heading: `Hi`,
          nameAccent: `${first},`,
          statusRow: {
            icon: iconClose,
            html: `Your request for <strong style="color:#111827">${project}</strong> has been cancelled.`,
          },
          body: `
            <p style="${p}">Thank you again for your interest in Nesral. If you ever need website or software development services in the future, I'd be more than happy to hear from you.</p>
          `,
        }),
        text: `Hi ${ctx.firstName},\n\nYour request for "${ctx.projectTitle}" has been cancelled. Thanks again for your interest — feel welcome to reach out anytime.\n\n— Kirk (Nesral)`,
      };
    default:
      return { subject: '', html: '', text: '' };
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Shared branded shell — matches the mockup: Nesral logo, purple accent icon
// bubble, big heading with purple accent name, status row card, action area,
// footer with "Need help?" and "Visit our website".
// ────────────────────────────────────────────────────────────────────────────

const p = 'font-size:15px;line-height:1.65;margin:0 0 14px 0;color:#374151;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Arial,sans-serif';
const btn = 'display:inline-block;background:#4f46e5;color:#ffffff !important;text-decoration:none;padding:14px 34px;border-radius:12px;font-weight:700;font-size:16px;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Arial,sans-serif;box-shadow:0 6px 20px rgba(79,70,229,0.35)';

const iconCheck = '&#10003;';
const iconClose = '&#10005;';
const iconCheckCircle = '&#9989;';
const iconInbox = '&#128231;';
const iconInfo = '&#128712;';
const iconParty = '&#127881;';

interface ShellArgs {
  icon: string;
  heading: string;
  nameAccent: string;
  statusRow: { icon: string; html: string };
  body: string;
}

function shell(a: ShellArgs) {
  const logoUrl = `${Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online'}/nesral-mark.png`;
  const sparkle = (size: number, opacity: number) =>
    `<span style="display:inline-block;color:#c4b5fd;opacity:${opacity};font-size:${size}px;line-height:1">&#10022;</span>`;
  return `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Nesral</title></head>
  <body style="margin:0;padding:0;background:#f4f4f7">
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#f4f4f7;padding:32px 16px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #ececf1;border-radius:16px">
        <tr><td style="padding:36px 40px 8px 40px;text-align:center">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
            <tr>
              <td valign="middle" style="padding-right:12px">
                <img src="${logoUrl}" alt="Nesral" width="44" height="44" style="display:block;width:44px;height:44px;border:0;outline:none"/>
              </td>
              <td valign="middle">
                <span style="font-size:26px;font-weight:800;letter-spacing:2px;color:#111827;font-family:Arial,sans-serif">NESRAL</span>
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td align="center" style="padding:20px 40px 0 40px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
            <td valign="middle" style="padding-right:14px;text-align:right;width:70px">
              ${sparkle(16, 0.9)} &nbsp; ${sparkle(10, 0.6)}<br/>
              ${sparkle(11, 0.7)}
            </td>
            <td valign="middle">
              <div style="display:inline-block;width:64px;height:64px;border-radius:999px;background:#f5f3ff;text-align:center;line-height:64px;font-size:28px">${a.icon}</div>
            </td>
            <td valign="middle" style="padding-left:14px;text-align:left;width:70px">
              ${sparkle(16, 0.9)} &nbsp; ${sparkle(10, 0.6)}<br/>
              ${sparkle(11, 0.7)}
            </td>
          </tr></table>
        </td></tr>


        <tr><td style="padding:20px 40px 0 40px">
          <h1 style="font-size:30px;line-height:1.2;margin:0;color:#111827;font-weight:800;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
            ${a.heading} <span style="color:#4f46e5">${a.nameAccent}</span>
          </h1>
        </td></tr>

        <tr><td style="padding:24px 40px 0 40px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            <tr>
              <td width="52" valign="middle" style="padding-right:14px">
                <div style="width:44px;height:44px;border-radius:10px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:44px;font-size:18px;font-weight:700">${a.statusRow.icon}</div>
              </td>
              <td valign="middle" style="font-size:17px;color:#374151;line-height:1.5">
                ${a.statusRow.html}
              </td>
            </tr>
          </table>
          <hr style="border:none;border-top:1px solid #eeecf3;margin:22px 0 22px 0"/>
        </td></tr>

        <tr><td style="padding:0 40px 12px 40px">${a.body}</td></tr>

        <tr><td style="padding:20px 40px 24px 40px">
          <hr style="border:none;border-top:1px solid #eeecf3;margin:0 0 20px 0"/>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            <tr>
              <td width="50%" valign="middle" style="padding-right:12px">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td valign="middle" style="padding-right:10px">
                      <div style="width:36px;height:36px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:36px;font-size:16px">&#9993;</div>
                    </td>
                    <td valign="middle" style="font-size:13px;color:#111827;line-height:1.4">
                      <strong>Need help?</strong><br/>
                      <a href="mailto:nesralart@gmail.com" style="color:#4f46e5;text-decoration:none">nesralart@gmail.com</a>
                    </td>
                  </tr>
                </table>
              </td>
              <td width="50%" valign="middle" style="border-left:1px solid #eeecf3;padding-left:16px">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td valign="middle" style="padding-right:10px">
                      <div style="width:36px;height:36px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:36px;font-size:16px">&#127760;</div>
                    </td>
                    <td valign="middle" style="font-size:13px;color:#111827;line-height:1.4">
                      <strong>Visit our website</strong><br/>
                      <a href="https://nesral.online" style="color:#4f46e5;text-decoration:none">nesral.online</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="background:#f5f3ff;border-top:1px solid #eeecf3;padding:14px 40px;text-align:center;font-size:13px;color:#4b5563;border-bottom-left-radius:16px;border-bottom-right-radius:16px">
          <span style="color:#4f46e5">&#9825;</span> Thank you for helping us grow and improve!
        </td></tr>
      </table>
      <p style="text-align:center;font-size:11px;color:#9ca3af;margin:14px 0 0 0">You are receiving this because you submitted a request on nesral.online.</p>
    </div>
  </body></html>`;
}
