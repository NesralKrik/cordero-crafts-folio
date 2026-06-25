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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
  const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const RESEND_KEY = Deno.env.get('RESEND_API_KEY');
  const APP_BASE_URL = Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online';

  if (!RESEND_KEY) return json({ error: 'Email not configured' }, 500);

  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) return json({ error: 'Unauthorized' }, 401);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY);
  const { data: roleRow } = await admin
    .from('user_roles')
    .select('id')
    .eq('user_id', userData.user.id)
    .eq('role', 'admin')
    .maybeSingle();
  if (!roleRow) return json({ error: 'Forbidden' }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const project_id = typeof body.project_id === 'string' ? body.project_id : null;
  const project_title = String(body.project_title ?? '').trim();
  const client_name = String(body.client_name ?? '').trim();
  const client_email = String(body.client_email ?? '').trim();

  if (!project_title || project_title.length > 200) return json({ error: 'Invalid project title' }, 400);
  if (!client_name || client_name.length > 120) return json({ error: 'Invalid client name' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client_email) || client_email.length > 254) {
    return json({ error: 'Invalid email' }, 400);
  }

  const { data: invite, error: insErr } = await admin
    .from('review_invites')
    .insert({
      project_id,
      project_title_snapshot: project_title,
      client_name,
      client_email,
    })
    .select('id, invite_token')
    .single();
  if (insErr || !invite) return json({ error: insErr?.message ?? 'Insert failed' }, 500);

  const reviewUrl = `${APP_BASE_URL}/review/${invite.invite_token}`;
  const html = `
    <div style="font-family:Arial,sans-serif;background:#ffffff;padding:24px;color:#1a1a1a">
      <div style="max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;padding:32px">
        <h1 style="font-size:20px;margin:0 0 16px 0;color:#1a1a1a">Thank you for choosing our service, ${escapeHtml(client_name)}!</h1>
        <p style="font-size:15px;line-height:1.6;margin:0 0 12px 0">
          Your project <strong>${escapeHtml(project_title)}</strong> is complete. I'd really appreciate it if you could share a quick review of your experience — it helps me grow and helps future clients trust the work.
        </p>
        <p style="text-align:center;margin:28px 0">
          <a href="${reviewUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600">⭐ Leave a Review</a>
        </p>
        <p style="font-size:14px;color:#6b7280;margin:24px 0 0 0">If the button doesn't work, copy and paste this link:<br/><span style="word-break:break-all">${reviewUrl}</span></p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0"/>
        <p style="font-size:14px;color:#1a1a1a;margin:0">Best Regards,<br/><strong>Nesral</strong></p>
      </div>
    </div>`;

  const emailRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${RESEND_KEY}`,
    },
    body: JSON.stringify({
      from: 'Nesral <onboarding@resend.dev>',
      to: [client_email],
      subject: `We'd love your feedback on ${project_title}`,
      html,
    }),
  });

  if (!emailRes.ok) {
    const errText = await emailRes.text();
    return json({ error: 'Email send failed', details: errText, invite_id: invite.id }, 502);
  }

  return json({ ok: true, invite_id: invite.id, review_url: reviewUrl });
});

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
