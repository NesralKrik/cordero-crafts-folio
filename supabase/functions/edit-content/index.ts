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
          <div style="font-family:Arial,sans-serif;background:#ffffff;padding:24px;color:#1a1a1a">
            <div style="max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;padding:32px">
              <h1 style="font-size:20px;margin:0 0 16px 0">Thank you for choosing our service, ${esc(client_name)}!</h1>
              <p style="font-size:15px;line-height:1.6;margin:0 0 12px 0">Your project <strong>${esc(project_title)}</strong> is complete. I'd really appreciate it if you could share a quick review of your experience.</p>
              <p style="text-align:center;margin:28px 0">
                <a href="${reviewUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600">⭐ Leave a Review</a>
              </p>
              <p style="font-size:14px;color:#6b7280;margin:24px 0 0 0">If the button doesn't work, paste this link:<br/><span style="word-break:break-all">${reviewUrl}</span></p>
              <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0"/>
              <p style="font-size:14px;margin:0">Best Regards,<br/><strong>Nesral</strong></p>
            </div>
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
