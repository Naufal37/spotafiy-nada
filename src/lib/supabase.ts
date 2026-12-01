import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Klien Supabase opsional. Tanpa env, app tetap jalan pakai manifest lokal. */
export function getSupabase(): SupabaseClient | null {
  const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  if (!url || !key) return null;

  if (!isHttpUrl(url)) {
    console.warn('VITE_SUPABASE_URL harus berupa URL, mis. https://xxxxx.supabase.co');
    return null;
  }
  if (key.startsWith('sb_secret_')) {
    console.error('Secret key Supabase tidak boleh dipakai di frontend. Pakai publishable/anon key.');
    return null;
  }

  if (!client) client = createClient(url, key);
  return client;
}
