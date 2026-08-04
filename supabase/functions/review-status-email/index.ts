// review-status-email: sends a branded email when a review is approved or rejected.
// Called by the notify_review_event() DB trigger.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { renderEmail } from '../_shared/email-shell.ts';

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

  const html = renderEmail({
    baseUrl: APP_BASE_URL,
    title: heading,
    tone: isApproved ? 'success' : 'danger',
    heading: isApproved ? 'Your Review is' : 'Review',
    statusLine: isApproved ? 'Approved &#9989;' : 'Not Published',
    greeting: firstEsc,
    art: isApproved ? 'green' : 'red',
    bodyHtml: message,
    rows: [
      { icon: '&#128188;', label: 'Project', valueHtml: projectEsc },
      { icon: '&#128340;', label: 'Status', valueHtml: statusPill },
    ],
    button: isApproved ? { href: siteUrl, label: 'View on nesral.online', icon: '&#127760;' } : undefined,
    disclaimer: 'You received this because you submitted a review on nesral.online.',
  });

  const text = isApproved
    ? `Hi ${firstName},\n\nGreat news! Your review for "${review.project_title_snapshot}" has been approved and is now live on ${siteUrl}.\n\nThanks,\n— Kirk (Nesral)`
    : `Hi ${firstName},\n\nThanks for reviewing "${review.project_title_snapshot}". Unfortunately, it wasn't approved for publication.\n\n— Kirk (Nesral)`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({
      from: 'Nesral <hello@nesral.online>',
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
