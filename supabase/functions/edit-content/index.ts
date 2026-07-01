// Edge function: edit-content
// Single entry point for all write operations from the Lovable editor.
// Auth: requires header `x-edit-secret` matching the EDIT_SECRET env var.
// Uses the service role to bypass RLS (writes are otherwise denied to the public).

import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders as baseCorsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const corsHeaders = {
  ...baseCorsHeaders,
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-edit-secret',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const EDIT_SECRET = Deno.env.get('EDIT_SECRET') ?? '';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  if (!EDIT_SECRET) return json({ error: 'Server missing EDIT_SECRET' }, 500);
  const provided = req.headers.get('x-edit-secret');
  if (!provided || provided !== EDIT_SECRET) {
    return json({ error: 'Unauthorized' }, 401);
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const action = body?.action as string | undefined;
  const payload = body?.payload ?? {};

  try {
    switch (action) {
      case 'update_site_content': {
        const { key, value } = payload;
        if (typeof key !== 'string' || typeof value !== 'string') {
          return json({ error: 'key and value required' }, 400);
        }
        const { error } = await supabase
          .from('site_content')
          .upsert({ content_key: key, content_value: value }, { onConflict: 'content_key' });
        if (error) throw error;
        return json({ ok: true });
      }

      case 'insert_project': {
        const { data, error } = await supabase
          .from('projects')
          .insert(payload.data ?? {})
          .select('id')
          .single();
        if (error) throw error;
        return json({ ok: true, data });
      }

      case 'update_project': {
        const { id, data } = payload;
        if (!id) return json({ error: 'id required' }, 400);
        const { error } = await supabase.from('projects').update(data ?? {}).eq('id', id);
        if (error) throw error;
        return json({ ok: true });
      }

      case 'delete_project': {
        const { id } = payload;
        if (!id) return json({ error: 'id required' }, 400);
        await supabase.from('project_images').delete().eq('project_id', id);
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        return json({ ok: true });
      }

      case 'replace_project_images': {
        const { project_id, images } = payload as {
          project_id: string;
          images: Array<{ image: string; image_order: number }>;
        };
        if (!project_id) return json({ error: 'project_id required' }, 400);
        const { error: delErr } = await supabase
          .from('project_images')
          .delete()
          .eq('project_id', project_id);
        if (delErr) throw delErr;
        if (Array.isArray(images) && images.length > 0) {
          const rows = images.map((img) => ({
            project_id,
            images: img.image,
            image_order: img.image_order,
          }));
          const { error: insErr } = await supabase.from('project_images').insert(rows);
          if (insErr) throw insErr;
        }
        return json({ ok: true });
      }

      case 'insert_photo': {
        const { photo } = payload;
        if (typeof photo !== 'string') return json({ error: 'photo required' }, 400);
        const { error } = await supabase.from('photo').insert({ photo, user_id: null });
        if (error) throw error;
        return json({ ok: true });
      }

      case 'upload_file': {
        const { bucket, filename, content_base64, content_type } = payload as {
          bucket: string;
          filename: string;
          content_base64: string;
          content_type?: string;
        };
        if (!bucket || !filename || !content_base64) {
          return json({ error: 'bucket, filename, content_base64 required' }, 400);
        }
        // Decode base64
        const binary = Uint8Array.from(atob(content_base64), (c) => c.charCodeAt(0));
        const { data, error } = await supabase.storage.from(bucket).upload(filename, binary, {
          contentType: content_type || 'application/octet-stream',
          upsert: false,
        });
        if (error) throw error;
        const { data: pub } = supabase.storage.from(bucket).getPublicUrl(data.path);
        return json({ ok: true, publicUrl: pub.publicUrl, path: data.path });
      }


      case 'send_review_invite': {
        const project_id = typeof payload.project_id === 'string' ? payload.project_id : null;
        const project_title = String(payload.project_title ?? '').trim();
        const client_name = String(payload.client_name ?? '').trim();
        const client_email = String(payload.client_email ?? '').trim();
        if (!project_title || project_title.length > 200) return json({ error: 'Invalid project title' }, 400);
        if (!client_name || client_name.length > 120) return json({ error: 'Invalid client name' }, 400);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client_email) || client_email.length > 254) {
          return json({ error: 'Invalid email' }, 400);
        }
        const RESEND_KEY = Deno.env.get('RESEND_API_KEY');
        if (!RESEND_KEY) return json({ error: 'Email not configured (set RESEND_API_KEY)' }, 500);
        const APP_BASE_URL = Deno.env.get('APP_BASE_URL') ?? 'https://nesral.online';

        const { data: invite, error: insErr } = await supabase
          .from('review_invites')
          .insert({ project_id, project_title_snapshot: project_title, client_name, client_email })
          .select('id, invite_token')
          .single();
        if (insErr || !invite) return json({ error: insErr?.message ?? 'Insert failed' }, 500);

        const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
        const reviewUrl = `${APP_BASE_URL}/review/${invite.invite_token}`;
        const html = `
          <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#f9fafb;padding:32px 16px">
            <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden">
              <div style="padding:24px 32px 8px 32px">
                <span style="display:inline-block;width:36px;height:36px;background:#7c3aed;border-radius:8px;text-align:center;line-height:36px;color:#fff;font-weight:700;font-size:20px;vertical-align:middle">N</span>
                <span style="font-size:20px;font-weight:800;letter-spacing:0.5px;color:#111827;margin-left:8px;vertical-align:middle">NESRAL</span>
              </div>
              <div style="padding:16px 32px 32px 32px">
                <h1 style="font-size:22px;line-height:1.35;margin:0 0 16px 0;color:#111827;font-weight:700">Thank you for choosing our service, <span style="color:#7c3aed">${esc(client_name)}</span>! 🎉</h1>
                <p style="font-size:15px;line-height:1.65;margin:0 0 14px 0;color:#374151">Your project <strong>${esc(project_title)}</strong> is now complete.</p>
                <p style="font-size:15px;line-height:1.65;margin:0 0 14px 0;color:#374151">I'd really appreciate it if you could take a moment to share a quick review of your experience working with me.</p>
                <p style="text-align:center;margin:32px 0">
                  <a href="${reviewUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff !important;text-decoration:none;padding:14px 28px;border-radius:10px;font-weight:600;font-size:15px;box-shadow:0 4px 12px rgba(124,58,237,0.25)">⭐ Leave a Review</a>
                </p>
                <div style="background:#f5f3ff;border:1px solid #ede9fe;border-radius:10px;padding:14px 16px;margin:20px 0">
                  <p style="margin:0;font-size:13px;color:#6b21a8">🔗 If the button doesn't work, copy and paste this link in your browser:</p>
                  <p style="margin:6px 0 0 0;word-break:break-all"><a href="${reviewUrl}" style="color:#7c3aed;font-size:13px">${reviewUrl}</a></p>
                </div>
                <hr style="border:none;border-top:1px solid #e5e7eb;margin:28px 0"/>
                <p style="font-size:14px;color:#374151;margin:0">Best regards,<br/><strong style="color:#7c3aed">Nesral</strong></p>
              </div>
            </div>
            <p style="text-align:center;font-size:12px;color:#9ca3af;margin:16px 0 0 0">© Nesral · <a href="https://nesral.online" style="color:#9ca3af">nesral.online</a></p>
          </div>`;
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_KEY}` },
          body: JSON.stringify({
            from: 'Nesral Reviews <reviews@nesral.online>',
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
      }

      default:
        return json({ error: `Unknown action: ${action}` }, 400);
    }
  } catch (e: any) {
    console.error('edit-content error:', e);
    return json({ error: e?.message ?? 'Internal error' }, 500);
  }
});
