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

    const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Review received</title></head>
    <body style="margin:0;padding:0;background:#f4f4f7">
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#f4f4f7;padding:32px 16px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #ececf1;border-radius:16px">
          <tr><td style="padding:36px 40px 8px 40px;text-align:center">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
              <td valign="middle" style="padding-right:10px">
                <div style="display:inline-block;width:38px;height:38px;background:#4f46e5;color:#ffffff;font-weight:800;font-size:22px;font-family:Arial,sans-serif;text-align:center;line-height:38px;border-radius:8px">N</div>
              </td>
              <td valign="middle"><span style="font-size:26px;font-weight:800;letter-spacing:2px;color:#111827;font-family:Arial,sans-serif">NESRAL</span></td>
            </tr></table>
          </td></tr>

          <tr><td align="center" style="padding:18px 40px 0 40px">
            <div style="display:inline-block;width:64px;height:64px;border-radius:999px;border:2px solid #bbf7d0;background:#f0fdf4;text-align:center;line-height:60px;font-size:28px;color:#16a34a">&#10003;</div>
          </td></tr>

          <tr><td align="center" style="padding:16px 40px 0 40px">
            <h1 style="font-size:28px;line-height:1.2;margin:0;color:#111827;font-weight:800">Review Received</h1>
            <p style="margin:8px 0 0 0;font-size:16px;color:#4f46e5;font-weight:600">Thanks, ${firstEsc}! &#127881;</p>
          </td></tr>

          <tr><td align="center" style="padding:14px 40px 0 40px">
            <p style="margin:0;font-size:15px;color:#4b5563;line-height:1.55">
              We've received your review for <strong style="color:#111827">${projectEsc}</strong>.<br/>It's now pending approval.
            </p>
          </td></tr>

          <tr><td style="padding:24px 40px 0 40px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #eeecf3;border-radius:14px">
              <tr>
                <td style="padding:18px 20px;border-bottom:1px solid #eeecf3">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td width="52" valign="middle" style="padding-right:14px">
                        <div style="width:44px;height:44px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:44px;font-size:18px">&#128188;</div>
                      </td>
                      <td valign="middle">
                        <div style="font-size:13px;color:#6b7280">Project</div>
                        <div style="font-size:17px;color:#111827;font-weight:700;margin-top:2px">${projectEsc}</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding:18px 20px">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td width="52" valign="middle" style="padding-right:14px">
                        <div style="width:44px;height:44px;border-radius:999px;background:#f5f3ff;color:#4f46e5;text-align:center;line-height:44px;font-size:18px">&#128340;</div>
                      </td>
                      <td valign="middle">
                        <div style="font-size:13px;color:#6b7280">Status</div>
                        <div style="margin-top:4px">
                          <span style="display:inline-block;background:#fef3c7;color:#b45309;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px">&bull; Pending Approval</span>
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td></tr>

          <tr><td style="padding:18px 40px 0 40px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f9f7ff;border:1px solid #ede9fe;border-radius:14px">
              <tr>
                <td width="120" valign="middle" style="padding:18px 6px 18px 18px;text-align:center">
                  <div style="width:72px;height:72px;border-radius:999px;background:#ede9fe;color:#4f46e5;line-height:72px;font-size:34px;text-align:center;margin:0 auto">&#128197;</div>
                </td>
                <td valign="middle" style="padding:18px 18px 18px 6px">
                  <div style="font-size:17px;color:#111827;font-weight:700;margin-bottom:4px">Need to make changes?</div>
                  <div style="font-size:14px;color:#4b5563;line-height:1.55">
                    You can edit your review within the next <strong style="color:#4f46e5">48 hours</strong>.
                  </div>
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
            </table>
          </td></tr>

          <tr><td style="padding:18px 40px 8px 40px">
            <a href="${editUrl}" style="display:block;background:#4f46e5;color:#ffffff !important;text-decoration:none;text-align:center;padding:16px 24px;border-radius:12px;font-weight:700;font-size:16px;box-shadow:0 6px 20px rgba(79,70,229,0.35)">
              <span style="margin-right:8px">&#9998;</span>Edit My Review
            </a>
          </td></tr>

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

    const text = `Hi ${firstName},\n\nWe've received your review for "${invite.project_title_snapshot}". It's now pending approval.\n\nNeed to make changes? You can edit your review within the next 48 hours (until ${availableUntil}):\n${editUrl}\n\nThanks,\n— Nesral`;

    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
      body: JSON.stringify({
        from: 'Kirk at Nesral <hello@nesral.online>',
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
          'Message-ID': `<review.${inserted.id}@nesral.online>`,
        },
        tags: [
          { name: 'category', value: 'transactional' },
          { name: 'event', value: 'review-received' },
        ],
      }),
    }).catch(() => {});
  }


  return json({ ok: true, review_id: inserted.id, edit_token: inserted.edit_token, edit_expires_at: inserted.edit_expires_at });
});

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
