import { createClient } from 'npm:@supabase/supabase-js@2';
import { renderEmail } from '../_shared/email-shell-classic.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const RESEND_KEY = Deno.env.get('RESEND_API_KEY');
  const APP_BASE_URL = Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online';
  const admin = createClient(SUPABASE_URL, SERVICE_KEY);

  const url = new URL(req.url);

  // GET: fetch invite or review for prefill
  if (req.method === 'GET') {
    const inviteToken = url.searchParams.get('invite_token');
    const editToken = url.searchParams.get('edit_token');

    if (inviteToken) {
      const { data: invite } = await admin
        .from('review_invites')
        .select('id, project_id, project_title_snapshot, client_name, client_email, status')
        .eq('invite_token', inviteToken)
        .maybeSingle();
      if (!invite) return json({ error: 'Invalid invite' }, 404);
      if (invite.status === 'used') return json({ error: 'This invite has already been used' }, 410);
      return json({ mode: 'create', invite });
    }
    if (editToken) {
      const { data: review } = await admin
        .from('reviews')
        .select('id, project_id, project_title_snapshot, client_name, client_email, rating, comment, project_link, image_urls, edit_expires_at, approval_status')
        .eq('edit_token', editToken)
        .maybeSingle();
      if (!review) return json({ error: 'Invalid edit link' }, 404);
      if (new Date(review.edit_expires_at).getTime() < Date.now())
        return json({ error: 'Edit window has expired' }, 410);
      return json({ mode: 'edit', review });
    }
    return json({ error: 'Missing token' }, 400);
  }

  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const rating = Number(body.rating);
  const comment = String(body.comment ?? '').trim();
  const project_link = body.project_link ? String(body.project_link).trim() : null;
  const image_urls: string[] = Array.isArray(body.image_urls)
    ? body.image_urls.slice(0, 4).map((s: unknown) => String(s)).filter(Boolean)
    : [];
  const client_email_in = String(body.client_email ?? '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: 'Rating must be 1–5' }, 400);
  if (!comment || comment.length > 2000) return json({ error: 'Comment is required (max 2000 chars)' }, 400);
  if (image_urls.length === 0) return json({ error: 'At least one project image is required' }, 400);
  if (project_link && (project_link.length > 500 || !/^https?:\/\//i.test(project_link)))
    return json({ error: 'Invalid project link' }, 400);


  // EDIT mode
  if (body.edit_token) {
    const editToken = String(body.edit_token);
    const { data: existing } = await admin
      .from('reviews')
      .select('id, edit_expires_at, client_email')
      .eq('edit_token', editToken)
      .maybeSingle();
    if (!existing) return json({ error: 'Invalid edit link' }, 404);
    if (new Date(existing.edit_expires_at).getTime() < Date.now())
      return json({ error: 'Edit window has expired' }, 410);

    const { error: updErr } = await admin
      .from('reviews')
      .update({
        rating, comment, project_link, image_urls,
        approval_status: 'pending', // re-queue for approval on edit
      })
      .eq('id', existing.id);
    if (updErr) return json({ error: updErr.message }, 500);
    return json({ ok: true, edited: true });
  }

  // CREATE mode
  const inviteToken = String(body.invite_token ?? '');
  if (!inviteToken) return json({ error: 'Missing invite_token' }, 400);

  const { data: invite } = await admin
    .from('review_invites')
    .select('id, project_id, project_title_snapshot, client_name, client_email, status')
    .eq('invite_token', inviteToken)
    .maybeSingle();
  if (!invite) return json({ error: 'Invalid invite' }, 404);
  if (invite.status === 'used') return json({ error: 'This invite has already been used' }, 410);

  const finalEmail = client_email_in && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client_email_in)
    ? client_email_in
    : invite.client_email;

  const { data: inserted, error: insErr } = await admin
    .from('reviews')
    .insert({
      invite_id: invite.id,
      project_id: invite.project_id,
      project_title_snapshot: invite.project_title_snapshot,
      client_name: invite.client_name,
      client_email: finalEmail,
      rating, comment, project_link, image_urls,
    })
    .select('id, edit_token, edit_expires_at')
    .single();
  if (insErr || !inserted) return json({ error: insErr?.message ?? 'Insert failed' }, 500);

  await admin.from('review_invites').update({ status: 'used' }).eq('id', invite.id);

  // Confirmation email — branded "Review Received" transactional message.
  if (RESEND_KEY) {
    const editUrl = `${APP_BASE_URL}/review/edit/${inserted.edit_token}`;
    const firstName = (invite.client_name || 'there').split(' ')[0];
    const availableUntil = new Date(Date.now() + 48 * 60 * 60 * 1000).toLocaleDateString('en-US', {
      month: 'long', day: '2-digit', year: 'numeric',
    });
    const projectEsc = escapeHtml(invite.project_title_snapshot);
    const firstEsc = escapeHtml(firstName);

    const html = renderEmail({
      baseUrl: APP_BASE_URL,
      title: 'Review received',
      tone: 'success',
      heading: 'Review Received',
      subline: `Thanks, ${firstEsc}! &#127881;`,
      bodyHtml: `We've received your review for <strong style="color:#111827">${projectEsc}</strong>.<br/>It's now pending approval.`,
      rows: [
        { icon: '&#128188;', label: 'Project', valueHtml: projectEsc },
        {
          icon: '&#128340;',
          label: 'Status',
          valueHtml:
            '<span style="display:inline-block;background:#fef3c7;color:#b45309;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Pending Approval</span>',
        },
      ],
      extraHtml: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f9f7ff;border:1px solid #ede9fe;border-radius:14px">
        <tr>
          <td width="110" valign="middle" style="padding:18px 6px 18px 18px;text-align:center">
            <div style="width:64px;height:64px;border-radius:999px;background:#ede9fe;color:#4f46e5;line-height:64px;font-size:30px;text-align:center;margin:0 auto">&#128197;</div>
          </td>
          <td valign="middle" style="padding:18px 18px 18px 6px">
            <div style="font-size:17px;color:#111827;font-weight:700;margin-bottom:4px">Need to make changes?</div>
            <div style="font-size:14px;color:#4b5563;line-height:1.55">You can edit your review within the next <strong style="color:#4f46e5">48 hours</strong>.</div>
            <div style="margin-top:10px;background:#ffffff;border:1px solid #ede9fe;border-radius:10px;padding:10px 12px;display:inline-block">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td valign="middle" style="padding-right:8px;color:#4f46e5;font-size:16px">&#128197;</td>
                <td valign="middle" style="font-size:12px;color:#6b7280">
                  Available until<br/>
                  <span style="color:#4f46e5;font-weight:700;font-size:14px">${escapeHtml(availableUntil)}</span>
                </td>
              </tr></table>
            </div>
          </td>
        </tr>
      </table>`,
      button: { href: editUrl, label: 'Edit My Review', icon: '&#9998;' },
      disclaimer: 'You received this because you submitted a review on nesral.online.',
    });
    const text = `Hi ${firstName},\n\nWe've received your review for "${invite.project_title_snapshot}". It's now pending approval.\n\nNeed to make changes? You can edit your review within the next 48 hours (until ${availableUntil}):\n${editUrl}\n\nThanks,\n— Nesral`;

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
        body: JSON.stringify({
          from: 'Nesral <hello@nesral.online>',
          to: [finalEmail],
          reply_to: 'nesralart@gmail.com',
          subject: `Review received — ${invite.project_title_snapshot}`,
          html,
          text,
          headers: {
            'X-Entity-Ref-ID': String(inserted.id),
            'Auto-Submitted': 'auto-generated',
            'X-Auto-Response-Suppress': 'All',
            'Precedence': 'transactional',
            'List-Unsubscribe': `<mailto:nesralart@gmail.com?subject=unsubscribe>, <${APP_BASE_URL}/unsubscribe>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
          tags: [
            { name: 'category', value: 'transactional' },
            { name: 'event', value: 'review-received' },
          ],
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) console.error('[submit-review] Resend failed', res.status, JSON.stringify(out));
      else console.log('[submit-review] confirmation email sent', JSON.stringify(out), 'to', finalEmail);
    } catch (e) {
      console.error('[submit-review] Resend threw', String(e));
    }
  } else {
    console.error('[submit-review] RESEND_API_KEY missing — confirmation email skipped');
  }


  return json({ ok: true, review_id: inserted.id, edit_token: inserted.edit_token, edit_expires_at: inserted.edit_expires_at });
});


function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
