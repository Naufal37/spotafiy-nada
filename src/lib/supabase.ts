import { createClient, type SupabaseClient } from '@supabase/supabase-js';

interface SupabaseConfig {
  url: string;
  key: string;
}

let client: SupabaseClient | null = null;
let configPromise: Promise<SupabaseConfig | null> | null = null;

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function toConfig(urlValue: unknown, keyValue: unknown): SupabaseConfig | null {
  const url = typeof urlValue === 'string' ? urlValue.trim() : '';
  const key = typeof keyValue === 'string' ? keyValue.trim() : '';
  if (!url || !key) return null;

  if (!isHttpUrl(url)) {
    console.warn('VITE_SUPABASE_URL harus berupa URL, mis. https://xxxxx.supabase.co');
    return null;
  }
  if (key.startsWith('sb_secret_')) {
    console.error('Secret key Supabase tidak boleh dipakai di frontend. Pakai publishable/anon key.');
    return null;
  }

  return { url, key };
}

/** Env build-time (Vite). Kosong kalau tidak diisi saat build. */
function buildConfig(): SupabaseConfig | null {
  return toConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
}

/**
 * Env runtime dari `/api/config`. Dipakai kalau env tidak ikut saat build,
 * supaya ganti key tidak perlu build ulang.
 */
async function runtimeConfig(): Promise<SupabaseConfig | null> {
  try {
    const response = await fetch('/api/config', { cache: 'no-store' });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      supabaseUrl?: unknown;
      supabaseAnonKey?: unknown;
    };
    return toConfig(data.supabaseUrl, data.supabaseAnonKey);
  } catch {
    return null;
  }
}

function resolveConfig(): Promise<SupabaseConfig | null> {
  const direct = buildConfig();
  if (direct) return Promise.resolve(direct);
  if (!configPromise) configPromise = runtimeConfig();
  return configPromise;
}

/** Klien Supabase opsional. Tanpa konfigurasi, app tetap jalan pakai manifest lokal. */
export async function getSupabase(): Promise<SupabaseClient | null> {
  const config = await resolveConfig();
  if (!config) return null;
  if (!client) client = createClient(config.url, config.key);
  return client;
}
