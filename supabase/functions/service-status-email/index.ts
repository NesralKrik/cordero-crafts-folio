// Edge function: service-status-email
// Called by DB triggers on the `service` table whenever a row is inserted or
// its approval_status/status changes. Sends the appropriate branded email
// (submitted / approved / rejected / completed / cancelled) via Resend.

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

  const { subject, html } = buildEmail(event, {
    clientName,
    projectTitle,
    reviewUrl,
  });
  if (!subject) return json({ error: `Unknown event: ${event}` }, 400);

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({
      from: 'Nesral <hello@nesral.online>',
      to: [svc.email],
      subject,
      html,
    }),
  });
  if (!res.ok) {
    const details = await res.text();
    return json({ error: 'Email send failed', details }, 502);
  }
  return json({ ok: true, event, sent_to: svc.email });
});

interface Ctx { clientName: string; projectTitle: string; reviewUrl: string | null }

function buildEmail(event: string, ctx: Ctx): { subject: string; html: string } {
  const name = esc(ctx.clientName);
  const project = esc(ctx.projectTitle);

  switch (event) {
    case 'submitted':
      return {
        subject: 'We received your project request',
        html: shell(`
          <h1 style="${h1}">Thank you for choosing Nesral, <span style="color:#7c3aed">${name}</span>! 🎉</h1>
          <p style="${p}">We've successfully received your project request and any files you shared for <strong>${project}</strong>.</p>
          <p style="${p}">Your submission is currently <strong>under review</strong>. I'll personally evaluate the request and get back to you as soon as possible with next steps.</p>
          <p style="${p}">Thanks for trusting Nesral with your project.</p>
          ${signature}
        `),
      };
    case 'approved':
      return {
        subject: `Your project request has been approved`,
        html: shell(`
          <h1 style="${h1}">Great news, <span style="color:#7c3aed">${name}</span>! 🎉</h1>
          <p style="${p}">Your request for <strong>${project}</strong> has been <strong>approved</strong>. I'll be starting work on it shortly and will keep you posted on progress.</p>
          <p style="${p}">If you have any additional details or references to share, feel free to reply to this email.</p>
          ${signature}
        `),
      };
    case 'rejected':
      return {
        subject: `Update on your project request`,
        html: shell(`
          <h1 style="${h1}">Hi ${name},</h1>
          <p style="${p}">Thank you for reaching out to Nesral about <strong>${project}</strong>. After careful review, I'm unable to take on this request at this time.</p>
          <p style="${p}">I truly appreciate your interest — please don't hesitate to contact me again in the future if you have other website or software development needs.</p>
          ${signature}
        `),
      };
    case 'completed': {
      const url = ctx.reviewUrl!;
      return {
        subject: `We'd love your feedback on ${ctx.projectTitle}`,
        html: shell(`
          <h1 style="${h1}">Thank you for choosing our service, <span style="color:#7c3aed">${name}</span>! 🎉</h1>
          <p style="${p}">Your project <strong>${project}</strong> is now complete.</p>
          <p style="${p}">I'd really appreciate it if you could take a moment to share a quick review of your experience working with me.</p>
          <p style="text-align:center;margin:32px 0">
            <a href="${url}" style="${btn}">⭐ Leave a Review</a>
          </p>
          <div style="background:#f5f3ff;border:1px solid #ede9fe;border-radius:10px;padding:14px 16px;margin:20px 0">
            <p style="margin:0;font-size:13px;color:#6b21a8">🔗 If the button doesn't work, copy and paste this link in your browser:</p>
            <p style="margin:6px 0 0 0;word-break:break-all"><a href="${url}" style="color:#7c3aed;font-size:13px">${url}</a></p>
          </div>
          ${signature}
        `),
      };
    }
    case 'cancelled':
      return {
        subject: `Your project request has been cancelled`,
        html: shell(`
          <h1 style="${h1}">Hi ${name},</h1>
          <p style="${p}">This is a quick note to let you know that your project request for <strong>${project}</strong> has been <strong>cancelled</strong>.</p>
          <p style="${p}">Thank you again for your interest in Nesral. If you ever need website or software development services in the future, I'd be more than happy to hear from you.</p>
          ${signature}
        `),
      };
    default:
      return { subject: '', html: '' };
  }
}

const h1 = 'font-size:22px;line-height:1.35;margin:0 0 16px 0;color:#111827;font-weight:700';
const p = 'font-size:15px;line-height:1.65;margin:0 0 14px 0;color:#374151';
const btn = 'display:inline-block;background:#7c3aed;color:#ffffff !important;text-decoration:none;padding:14px 28px;border-radius:10px;font-weight:600;font-size:15px;box-shadow:0 4px 12px rgba(124,58,237,0.25)';
const signature = `
  <hr style="border:none;border-top:1px solid #e5e7eb;margin:28px 0"/>
  <p style="font-size:14px;color:#374151;margin:0">Best regards,<br/><strong style="color:#7c3aed">Nesral</strong></p>
`;

function shell(inner: string) {
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#f9fafb;padding:32px 16px">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden">
      <div style="padding:24px 32px 8px 32px;display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;background:#7c3aed;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:#ffffff;font-weight:700;font-size:20px;font-family:Arial,sans-serif">N</div>
        <span style="font-size:20px;font-weight:800;letter-spacing:0.5px;color:#111827">NESRAL</span>
      </div>
      <div style="padding:16px 32px 32px 32px">
        ${inner}
      </div>
    </div>
    <p style="text-align:center;font-size:12px;color:#9ca3af;margin:16px 0 0 0">© Nesral · <a href="https://nesral.online" style="color:#9ca3af">nesral.online</a></p>
  </div>`;
}
