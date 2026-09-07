// Edge function: service-status-email
// Called by DB triggers on the `service` table whenever a row is inserted or
// its approval_status/status changes. Sends the appropriate branded email
// (submitted / approved / in_progress / rejected / completed / cancelled).

import { createClient } from 'npm:@supabase/supabase-js@2';
import { renderEmail, linkFallback } from '../_shared/email-shell-classic.ts';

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
  const recipient = String(svc.email).trim();
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(recipient)) {
    return json({ error: `Invalid recipient email address: "${recipient}"` }, 400);
  }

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

  const built = buildEmail(event, { baseUrl: APP_BASE_URL, clientName, projectTitle, reviewUrl });
  if (!built.subject) return json({ error: `Unknown event: ${event}` }, 400);

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({
      from: 'Nesral <hello@nesral.online>',
      to: [recipient],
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
  return json({ ok: true, event, sent_to: recipient });
});

interface Ctx {
  baseUrl: string;
  clientName: string;
  projectTitle: string;
  reviewUrl: string | null;
}

const P = 'margin:0 0 12px 0';

function buildEmail(event: string, ctx: Ctx): { subject: string; html: string; text: string } {
  const name = esc(ctx.clientName);
  const project = esc(ctx.projectTitle);
  const base = { baseUrl: ctx.baseUrl, title: 'Nesral', greeting: name };

  switch (event) {
    case 'submitted':
      return {
        subject: `We received your request for ${ctx.projectTitle}`,
        html: renderEmail({
          ...base,
          tone: 'neutral',
          art: 'violet',
          heading: 'Thank you for<br/>choosing Nesral,',
          statusLine: `${name}! &#127881;`,
          bodyHtml: `
            <p style="${P}">We've received your project request and all the attached files <strong style="color:#7c3aed">successfully.</strong></p>
            <p style="${P}">Our team is now reviewing your requirements to make sure we understand your needs clearly.</p>
          `,
          noteHtml: `You will hear from us soon <strong style="color:#7c3aed">once your request has been reviewed.</strong>`,
          extraHtml: `<p style="margin:0;font-size:15px;color:#374151;line-height:1.65">Thank you once again for choosing Nesral.<br/>We look forward to working with you! &#128588;</p>`,
          disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
        }),
        text: `Hi ${ctx.clientName},\n\nWe've received your project request for "${ctx.projectTitle}" successfully. Our team is reviewing your requirements and you'll hear from us soon.\n\nBest regards,\nNesral Team`,
      };

    case 'approved':
      return {
        subject: `Your request for ${ctx.projectTitle} is approved`,
        html: renderEmail({
          ...base,
          tone: 'success',
          art: 'green',
          heading: 'Great news! Your project<br/>has been',
          statusLine: 'Approved &#9989;',
          bodyHtml: `
            <p style="${P}">We're happy to inform you that your project request has been <strong style="color:#16a34a">approved</strong> by our team.</p>
            <p style="${P}">We will now move forward with the planning and execution of your project. You'll be kept updated every step of the way.</p>
          `,
          noteHtml: `<strong style="color:#111827">What happens next?</strong><br/>
            &#9989; Project planning &amp; preparation<br/>
            &#9989; Resource allocation<br/>
            &#9989; Development &amp; progress updates<br/>
            &#9989; Quality testing &amp; final delivery`,
          noteIcon: '&#10003;',
          extraHtml: `<p style="margin:0;font-size:15px;color:#374151;line-height:1.65">If you have any additional details or questions, feel free to reply to this email anytime.</p>`,
          disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
        }),
        text: `Hi ${ctx.clientName},\n\nYour project request "${ctx.projectTitle}" has been approved. We'll move forward with planning and keep you updated.\n\nBest regards,\nNesral Team`,
      };

    case 'in_progress':
      return {
        subject: `Your project ${ctx.projectTitle} is now in progress`,
        html: renderEmail({
          ...base,
          tone: 'neutral',
          art: 'rocket',
          heading: 'Your Project is',
          statusLine: 'In Progress!',
          bodyHtml: `
            <p style="${P}">Great news! &#127881; Your project has officially entered the development phase.</p>
            <p style="${P}">Our team is now working on your project and making great progress.</p>
            <p style="${P}">We will keep you updated regularly and let you know if we need anything from you along the way.</p>
          `,
          noteHtml: `You can expect consistent updates as we move forward. We're committed to delivering the best results for you!`,
          extraHtml: `<p style="margin:0;font-size:15px;color:#374151;line-height:1.65">If you have any questions or additional requests, feel free to reach out anytime. &#128155;</p>`,
          disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
        }),
        text: `Hi ${ctx.clientName},\n\nYour project "${ctx.projectTitle}" has entered the development phase. We'll keep you updated regularly.\n\nBest regards,\nNesral Team`,
      };

    case 'rejected':
      return {
        subject: `Update on your request for ${ctx.projectTitle}`,
        html: renderEmail({
          ...base,
          tone: 'danger',
          art: 'red',
          heading: 'Project Request',
          statusLine: 'Rejected',
          bodyHtml: `
            <p style="${P}">Thank you for trusting Nesral with your project request.</p>
            <p style="${P}">After careful review, we regret to inform you that we are <strong style="color:#ef4356">not able to proceed with your project at this time.</strong></p>
            <p style="${P}">This decision was not made lightly and may be due to factors such as project scope, resource availability, or our current focus.</p>
          `,
          noteHtml: `We truly appreciate the time you took to reach out and for considering Nesral. Your project is important, and we hope to have the opportunity to work together in the future.`,
          noteIcon: '&#9825;',
          extraHtml: `<p style="margin:0;font-size:15px;color:#374151;line-height:1.65">Please don't hesitate to contact us again if you need assistance with future projects. We'd be happy to help! &#128155;</p>`,
          footerNote: 'We hope to work with you in the future!',
          disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
        }),
        text: `Hi ${ctx.clientName},\n\nAfter careful review, we are not able to proceed with "${ctx.projectTitle}" at this time. Thank you for considering Nesral — please reach out again for future projects.\n\nBest regards,\nNesral Team`,
      };

    case 'cancelled':
      return {
        subject: `Your request for ${ctx.projectTitle} was cancelled`,
        html: renderEmail({
          ...base,
          tone: 'danger',
          art: 'red',
          heading: 'Project Request',
          statusLine: 'Cancelled &#10060;',
          bodyHtml: `
            <p style="${P}">We regret to inform you that your project request has been <strong style="color:#ef4356">cancelled.</strong></p>
            <p style="${P}">This could be due to various reasons such as project scope, feasibility, or current workload.</p>
            <p style="${P}">We truly appreciate the time you took to reach out to us and for considering Nesral for your project.</p>
          `,
          noteHtml: `We'd love the opportunity to work with you in the future. Feel free to <strong style="color:#ef4356">contact us</strong> anytime!`,
          noteIcon: '&#9825;',
          signOff: 'Thank you and best regards,',
          footerNote: 'We hope to work with you in the future!',
          disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
        }),
        text: `Hi ${ctx.clientName},\n\nYour project request "${ctx.projectTitle}" has been cancelled. We appreciate your interest and hope to work with you in the future.\n\nThank you and best regards,\nNesral Team`,
      };

    case 'completed': {
      const url = ctx.reviewUrl!;
      return {
        subject: `${ctx.projectTitle} is complete — a quick favor?`,
        html: renderEmail({
          ...base,
          tone: 'success',
          art: 'green',
          heading: 'Your Project is',
          statusLine: 'Completed &#127881;',
          bodyHtml: `
            <p style="${P}">Your project <strong style="color:#111827">${project}</strong> is now complete. It was a pleasure working with you!</p>
            <p style="${P}">We'd really appreciate it if you could take a moment to share a quick review of your experience.</p>
          `,
          noteHtml: `Your feedback helps us grow and improve. It only takes a minute — thank you!`,
          noteIcon: '&#9733;',
          button: { href: url, label: 'Leave a Review', icon: '<span style="color:#facc15">&#9733;</span>' },
          afterButtonHtml: linkFallback(url),
          footerNote: 'Thank you for helping us grow and improve!',
          disclaimer: 'You are receiving this because you submitted a request on nesral.online.',
        }),
        text: `Hi ${ctx.clientName},\n\nYour project "${ctx.projectTitle}" is complete. If you have a moment, we'd love a quick review:\n${url}\n\nBest regards,\nNesral Team`,
      };
    }

    default:
      return { subject: '', html: '', text: '' };
  }
}
