<div align="center">
  <img src="public/nada-mark.svg" width="112" alt="Logo Nada" />
  <h1>Nada</h1>
  <p><strong>Temukan musik yang pas untuk suasana kamu.</strong></p>
  <p>Pemutar musik web dengan pencarian Spotify, koleksi pribadi, antrean, dan lirik.</p>
  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  </p>
  <p><a href="#fitur">Lihat fitur</a> · <a href="#menjalankan-di-komputer">Jalankan lokal</a> · <a href="#deploy-ke-vercel">Panduan deploy</a></p>
</div>

---

## Fitur

- Cari lagu dan artis dari katalog Spotify, lalu buka hasil pencarian dalam halaman khusus.
- Putar lagu lewat Spotify Web Playback SDK atau dengarkan preview jika Spotify menyediakannya.
- Simpan lagu favorit, riwayat, antrean, dan playlist di browser.
- Lihat lirik tersinkron dari LRCLIB jika tersedia.
- Buka panel lirik, antrean, dan info lagu saat pemutar aktif.
- Tambahkan audio, cover, dan video musik untuk koleksi Nada melalui manifest lokal atau Supabase.
- Gunakan efek audio untuk lagu lokal yang mendukungnya.

## Teknologi

- React 19, TypeScript, dan Vite 6
- Spotify Web API untuk katalog dan pencarian
- Spotify Web Playback SDK untuk pemutaran penuh di browser
- LRCLIB untuk lirik
- Supabase opsional untuk data lagu dan file media

## Menjalankan di komputer

**Persiapan:** Node.js 20 atau lebih baru.

1. Pasang dependency:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env.local`, lalu isi kredensial yang diperlukan:

   ```env
   SPOTIFY_CLIENT_ID=client_id_kamu
   SPOTIFY_CLIENT_SECRET=client_secret_kamu

   # Opsional, untuk koleksi Supabase
   VITE_SUPABASE_URL=https://project-kamu.supabase.co
   VITE_SUPABASE_ANON_KEY=anon_key_kamu
   ```

   `SPOTIFY_CLIENT_SECRET` hanya digunakan oleh handler server di folder `api/`. Jangan masukkan nilainya ke kode frontend atau commit file `.env.local`.

3. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

4. Buka <http://127.0.0.1:5173>.

Di Windows PowerShell, kalau perintah `npm` terhalang execution policy, jalankan `npm.cmd` sebagai gantinya.

## Menyiapkan Spotify

1. Buat aplikasi di [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
2. Tambahkan Redirect URI berikut di pengaturan aplikasi Spotify:

   ```text
   http://127.0.0.1:5173/
   ```

   Untuk deployment, tambahkan juga alamat domain Nada, misalnya `https://nama-aplikasi.vercel.app/`.

3. Isi `SPOTIFY_CLIENT_ID` dan `SPOTIFY_CLIENT_SECRET` di `.env.local`.
4. Untuk memutar lagu penuh di browser, login dengan akun Spotify yang memenuhi persyaratan Spotify Web Playback SDK. Lagu tanpa `preview_url` tidak dapat diputar sebagai preview.

Katalog dan pencarian memakai kredensial server. Login Spotify di aplikasi digunakan untuk fitur pemutaran penuh.

## Koleksi lagu dan video musik

### Manifest lokal

Daftar lagu lokal berada di `public/audio/imports/manifest.json`. Setiap entri dapat berisi `id`, `title`, `artist`, `album`, `file`, dan metadata opsional seperti `durationMs`, `stems`, `preserveEffects`, serta `mvUrl`. Gunakan URL file yang bisa diakses aplikasi. Cover lagu lokal dapat diatur melalui data lagu di Supabase.

Contoh sederhana:

```json
[
  {
    "id": "lagu-contoh",
    "title": "Lagu Contoh",
    "artist": "Artis",
    "album": "Album",
    "file": "/audio/imports/lagu-contoh.mp3",
    "mvUrl": "/media/lagu-contoh.mp4"
  }
]
```

### Supabase (opsional)

Jalankan `supabase/schema.sql` melalui Supabase SQL Editor. Aplikasi membaca tabel `tracks` dan bucket publik `media`. Masukkan URL dan anon key Supabase ke environment variables. Kolom `mv_url` adalah alamat video untuk lagu terkait.

#### Admin Nada

Menu **Admin Nada** ada di bagian bawah panel kiri. Admin memakai login Supabase terpisah dari Spotify. Untuk mengaktifkannya:

1. Di Supabase Dashboard, buka **Authentication → Users**, lalu buat pengguna admin dengan email dan password milikmu. Jangan aktifkan pendaftaran publik untuk akun admin.
2. Salin UID pengguna tersebut. Setelah menjalankan `supabase/schema.sql`, buka SQL Editor dan jalankan `insert into public.admin_users (user_id) values ('UID_ADMIN_KAMU');` dengan UID tadi.
3. Masuk ke Nada → **Admin Nada** dengan email dan password tersebut.

Hanya UID yang terdaftar di `admin_users` dapat mengunggah media dan menambah lagu. Kebijakan RLS di schema membatasi akses ini di database; jangan pernah memasukkan `service_role` key ke aplikasi.

Spotify Web API tidak menyediakan URL video musik per lagu untuk fitur MV Nada. Karena itu, MV harus disediakan sendiri melalui `mvUrl` pada manifest atau `mv_url` di Supabase.

## Build

```bash
npm run build
npm run preview
```

`npm run build` menjalankan pemeriksaan TypeScript, lalu membuat hasil produksi ke folder `dist/`.

## Deploy ke Vercel

1. Hubungkan repository GitHub ke Vercel dengan preset **Vite**.
2. Tambahkan environment variables `SPOTIFY_CLIENT_ID` dan `SPOTIFY_CLIENT_SECRET`.
3. Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` jika memakai Supabase.
4. Daftarkan URL deployment sebagai Redirect URI di Spotify Developer Dashboard.
5. Deploy. Endpoint serverless `/api/config` dan `/api/spotify` digunakan oleh aplikasi.

## Catatan

- Preview Spotify hanya tersedia jika Spotify menyertakan `preview_url` untuk lagu tersebut.
- Status akun dan ketersediaan pemutaran langsung mengikuti dukungan Spotify Web Playback SDK.
- Lirik hanya ditampilkan jika LRCLIB memiliki data yang cocok.
- Data favorit, playlist, dan riwayat disimpan di browser pengguna.

## Struktur proyek

```text
api/                         Handler serverless konfigurasi dan proxy Spotify
public/audio/imports/        Manifest koleksi audio lokal
src/components/              Navigasi, pemutar, pencarian, panel, dan detail lagu
src/lib/                     Integrasi Spotify, player, lirik, koleksi, dan Supabase
src/views/                   Beranda, Koleksi, dan halaman hasil pencarian
src/styles/                  Gaya dan tata letak aplikasi
supabase/schema.sql          Skema tabel dan bucket media
```
