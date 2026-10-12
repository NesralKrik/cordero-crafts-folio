// Helper for invoking the `edit-content` edge function from the Lovable editor.
// Public visitors never call this — UI surfaces are gated by `isEditableEnv`.

import { supabase } from '@/integrations/supabase/client';

const STORAGE_KEY = 'NESRAL_EDIT_SECRET';

const ADMIN_FLAG_KEY = 'NESRAL_ADMIN_MODE';

// Hostnames Lovable serves previews/editor from vary between sessions
// (id-preview--*.lovable.app, *.lovableproject.com, *.sandbox.lovable.dev, ...),
// which made admin-only UI appear/disappear. Match all of them, plus allow an
// explicit opt-in via ?admin=1 (persisted) for any other environment.
const isEditableHost = (): boolean => {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  const hostMatch =
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h.endsWith('.local') ||
    h.includes('lovable.app') ||
    h.includes('lovable.dev') ||
    h.includes('lovableproject.com') ||
    h.includes('lovable.page');

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1') {
      window.localStorage.setItem(ADMIN_FLAG_KEY, '1');
      return true;
    }
    if (params.get('admin') === '0') {
      window.localStorage.removeItem(ADMIN_FLAG_KEY);
      return hostMatch;
    }
    if (window.localStorage.getItem(ADMIN_FLAG_KEY) === '1') return true;
  } catch {
    /* storage blocked — fall back to host match */
  }

  return hostMatch;
};

export const isEditableEnv = isEditableHost();


export const getEditSecret = (): string | null => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STORAGE_KEY);
};

export const setEditSecret = (value: string) => {
  window.localStorage.setItem(STORAGE_KEY, value);
};

export const clearEditSecret = () => {
  window.localStorage.removeItem(STORAGE_KEY);
};

const promptForSecret = (): string | null => {
  const v = window.prompt(
    'Enter your edit key to save changes (set as EDIT_SECRET in Lovable):',
  );
  if (v && v.trim()) {
    setEditSecret(v.trim());
    return v.trim();
  }
  return null;
};

export async function callEditFn<T = any>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<T> {
  if (!isEditableEnv) {
    throw new Error('Editing is disabled on the public site.');
  }
  let secret = getEditSecret();
  if (!secret) {
    secret = promptForSecret();
    if (!secret) throw new Error('Edit key required.');
  }

  const invoke = async (key: string) =>
    supabase.functions.invoke('edit-content', {
      body: { action, payload },
      headers: { 'x-edit-secret': key },
    });

  let { data, error } = await invoke(secret);

  // If unauthorized, clear and re-prompt once
  if (error && (error as any).context?.status === 401) {
    clearEditSecret();
    const retrySecret = promptForSecret();
    if (!retrySecret) throw new Error('Edit key required.');
    ({ data, error } = await invoke(retrySecret));
  }

  if (error) {
    // Turn non-2xx responses into a readable Error instead of a raw failure.
    let message = (error as any)?.message ?? 'Request failed';
    try {
      const ctx = (error as any).context;
      if (ctx && typeof ctx.json === 'function') {
        const body = await ctx.json();
        if (body?.error) message = body.error;
      }
    } catch {
      /* ignore parse errors */
    }
    throw new Error(message);
  }
  if (data && (data as any).error) throw new Error((data as any).error);
  return data as T;
}

// Helper: upload a file via the edge function (avoids direct storage writes).
export async function uploadFileViaEdge(
  bucket: string,
  file: File,
): Promise<string> {
  const filename = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
  const content_base64 = await fileToBase64(file);
  const res = await callEditFn<{ publicUrl: string }>('upload_file', {
    bucket,
    filename,
    content_base64,
    content_type: file.type,
  });
  return res.publicUrl;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // strip "data:<mime>;base64," prefix
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
