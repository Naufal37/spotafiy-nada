import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Konfigurasi publik untuk frontend. Client ID Spotify memang publik (wajib
 * ada di URL authorize PKCE), tapi Client Secret tidak pernah ikut ke sini.
 * File ini sengaja tanpa import lokal agar aman di fungsi serverless.
 *
 * Supabase publishable/anon key juga aman di browser selama RLS aktif.
 * Secret key sengaja tidak pernah dikirim ke frontend.
 */
export default function handler(_req: IncomingMessage, res: ServerResponse): void {
  const clientId = (process.env.SPOTIFY_CLIENT_ID ?? '').trim() || null;
  const secret = (process.env.SPOTIFY_CLIENT_SECRET ?? '').trim();

  const supabaseUrl = (process.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '').trim() || null;
  const rawKey = (
    process.env.VITE_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_ANON_KEY ??
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    ''
  ).trim();
  const keyIsSecret = rawKey.startsWith('sb_secret_');
  const supabaseAnonKey = rawKey && !keyIsSecret ? rawKey : null;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(
    JSON.stringify({
      spotifyConfigured: Boolean(clientId && secret),
      clientId,
      supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
      supabaseUrl,
      supabaseAnonKey,
      supabaseKeyPresent: Boolean(rawKey),
      supabaseKeyIsSecret: keyIsSecret,
    }),
  );
}
