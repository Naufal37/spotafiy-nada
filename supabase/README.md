# Supabase (opsional)

Tanpa Supabase, app memakai `public/audio/imports/manifest.json`. Dengan Supabase, lagu lokal beserta cover dan MV dibaca dari tabel `public.tracks`.

## Cara pasang

1. Buat project Supabase.
2. Jalankan `supabase/schema.sql` di **SQL Editor**.
3. Isi `.env.local`:

```env
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

4. Upload file ke bucket `media` (nama folder di dalamnya bebas, mis. `audio/`, `covers/`, `mv/`).
5. Isi tabel `public.tracks` dengan URL lengkap tiap file. Upload file saja tidak cukup — app membaca tabel ini.
6. Restart `npm run dev` / redeploy.
7. Cek: `node scripts/check_supabase.mjs`.

Catatan:
- `audio_url`, `cover_url`, `mv_url` harus URL lengkap (bukan cuma nama file).
- Baris hanya tampil jika `active = true`.
- `VITE_SUPABASE_ANON_KEY` aman di browser selama RLS aktif. Jangan pakai secret/service role key di frontend.
- Tanpa URL/key yang valid, app otomatis memakai `public/audio/imports/manifest.json`.
