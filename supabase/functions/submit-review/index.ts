import { createClient } from 'npm:@supabase/supabase-js@2';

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
        .select('id, project_id, project_title_snapshot, client_name, client_email, rating, comment, project_link, image_urls, edit_expires_at, status')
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

  // Confirmation email
  if (RESEND_KEY) {
    const editUrl = `${APP_BASE_URL}/review/edit/${inserted.edit_token}`;
    const html = `
      <div style="font-family:Arial,sans-serif;background:#ffffff;padding:24px;color:#1a1a1a">
        <div style="max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;padding:32px">
          <h1 style="font-size:20px;margin:0 0 16px 0">Thank you for your review!</h1>
          <p style="font-size:15px;line-height:1.6;margin:0 0 12px 0">Hi ${escapeHtml(invite.client_name)}, thank you for taking the time to review <strong>${escapeHtml(invite.project_title_snapshot)}</strong>. Your review is now pending approval and will appear publicly once verified.</p>
          <p style="font-size:14px;color:#6b7280;margin:16px 0">If you need to make any changes or updates, you may edit your review within the next <strong>48 hours</strong>:</p>
          <p style="text-align:center;margin:24px 0">
            <a href="${editUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;padding:10px 22px;border-radius:8px;font-weight:600">✏️ Edit Review</a>
          </p>
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0"/>
          <p style="font-size:14px;margin:0">Best Regards,<br/><strong>Nesral</strong></p>
        </div>
      </div>`;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
      body: JSON.stringify({
        from: 'Nesral Reviews <reviews@nesral.online>',
        to: [finalEmail],
        subject: 'Thanks for your review!',
        html,
      }),
    }).catch(() => {});
  }

  return json({ ok: true, review_id: inserted.id, edit_token: inserted.edit_token, edit_expires_at: inserted.edit_expires_at });
});

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
