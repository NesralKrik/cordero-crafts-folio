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

      default:
        return json({ error: `Unknown action: ${action}` }, 400);
    }
  } catch (e: any) {
    console.error('edit-content error:', e);
    return json({ error: e?.message ?? 'Internal error' }, 500);
  }
});
