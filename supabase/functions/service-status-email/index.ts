// Edge function: service-status-email
// Called by DB triggers on the `service` table whenever a row is inserted or
// its approval_status/status changes. Sends the appropriate branded email
// (submitted / approved / rejected / completed / cancelled) via Resend.
//
// Emails are structured as TRANSACTIONAL messages (single recipient, event
// driven, plain-text alternative, List-Unsubscribe headers, no promotional
// language) so mailbox providers prefer the Primary inbox over Promotions.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { renderEmail, linkFallback } from '../_shared/email-shell.ts';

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
          project,
          statusPill: '<span style="display:inline-block;background:#fef3c7;color:#b45309;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Under Review</span>',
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
          project,
          statusPill: '<span style="display:inline-block;background:#dcfce7;color:#15803d;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Approved</span>',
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
          tone: 'danger',
          project,
          statusPill: '<span style="display:inline-block;background:#fee2e2;color:#b91c1c;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Not Accepted</span>',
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
          `,
          project,
          statusPill: '<span style="display:inline-block;background:#dcfce7;color:#15803d;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Completed</span>',
          afterButtonHtml: linkFallback(url),
          button: { href: url, label: 'Leave a Review', icon: '<span style="color:#facc15">&#9733;</span>' },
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
          tone: 'danger',
          project,
          statusPill: '<span style="display:inline-block;background:#fee2e2;color:#b91c1c;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Cancelled</span>',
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
  statusPill?: string;
  project?: string;
  button?: { href: string; label: string; icon?: string };
  extraHtml?: string;
  afterButtonHtml?: string;
  tone?: 'success' | 'danger' | 'neutral';
}

function shell(a: ShellArgs) {
  const baseUrl = Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online';
  const rows = [];
  if (a.project) rows.push({ icon: '&#128188;', label: 'Project', valueHtml: a.project });
  if (a.statusPill) rows.push({ icon: '&#128340;', label: 'Status', valueHtml: a.statusPill });
  return renderEmail({
    baseUrl,
    title: 'Nesral',
    tone: a.tone ?? 'success',
    iconGlyph: a.statusRow.icon,
    heading: a.heading,
    subline: a.nameAccent,
    bodyHtml: a.statusRow.html,
    rows,
    extraHtml: `<div style="text-align:center">${a.body}</div>${a.extraHtml ?? ''}`,
    afterButtonHtml: a.afterButtonHtml,
    button: a.button,
    disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
  });
}
