/**
 * Cek koneksi Supabase tanpa menampilkan key:
 *   node scripts/check_supabase.mjs
 *
 * Memeriksa env, tabel `tracks`, dan URL file di bucket `media`.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function readEnv(file) {
  const map = {};
  try {
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      let value = match[2];
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      map[match[1]] = value;
    }
  } catch {
    /* file tidak ada */
  }
  return map;
}

const env = readEnv(resolve(root, '.env.local'));

let localIds = new Set();
try {
  const manifest = JSON.parse(readFileSync(resolve(root, 'public/audio/imports/manifest.json'), 'utf8'));
  if (Array.isArray(manifest)) localIds = new Set(manifest.map((entry) => `local:${entry.id}`));
} catch {
  /* manifest tidak ada */
}
const url = (process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim();
const key = (process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();

const ok = (message) => console.log(`[OK]   ${message}`);
const warn = (message) => console.log(`[WARN] ${message}`);
const fail = (message) => {
  console.log(`[FAIL] ${message}`);
  process.exitCode = 1;
};

if (!url) {
  fail('VITE_SUPABASE_URL kosong. Isi Project URL, mis. https://xxxxx.supabase.co');
} else if (!/^https?:\/\//i.test(url)) {
  fail(`VITE_SUPABASE_URL bukan URL (prefix: ${url.slice(0, 14)}...).`);
} else {
  ok('VITE_SUPABASE_URL berbentuk URL.');
}

if (!key) {
  fail('VITE_SUPABASE_ANON_KEY kosong.');
} else if (key.startsWith('sb_secret_')) {
  fail('VITE_SUPABASE_ANON_KEY berisi SECRET key. Pakai publishable/anon key, bukan secret.');
} else if (key.startsWith('sb_publishable_') || key.startsWith('eyJ')) {
  ok('Key memakai publishable/anon key.');
} else {
  warn('Format key tidak dikenali.');
}

if (process.exitCode) process.exit();

const headers = { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' };

async function checkFile(label, value, required) {
  if (!value) {
    if (required) fail(`${label}: kosong (wajib).`);
    else warn(`${label}: kosong (opsional).`);
    return;
  }
  if (!/^https?:\/\//i.test(value)) {
    fail(`${label}: bukan URL absolut (${value.slice(0, 40)}...).`);
    return;
  }
  try {
    const response = await fetch(value, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    if (response.ok) ok(`${label}: bisa diakses (HTTP ${response.status}).`);
    else fail(`${label}: HTTP ${response.status}. Cek bucket public/policy atau URL.`);
  } catch (error) {
    fail(`${label}: gagal diakses (${error.name}).`);
  }
}

try {
  const response = await fetch(
    `${url}/rest/v1/tracks?select=id,title,active,audio_url,cover_url,mv_url&order=created_at.asc`,
    { headers, signal: AbortSignal.timeout(15000) },
  );

  if (!response.ok) {
    const body = (await response.text()).slice(0, 300);
    fail(`Tabel tracks tidak bisa dibaca (HTTP ${response.status}): ${body}`);
    if (response.status === 404) warn('Tabel belum ada. Jalankan supabase/schema.sql.');
    if (response.status === 401 || response.status === 403) warn('Key/RLS bermasalah.');
  } else {
    const rows = await response.json();
    if (!Array.isArray(rows)) {
      fail('Respons tracks bukan array.');
    } else if (rows.length === 0) {
      warn('Tabel tracks kosong. File di Storage belum akan muncul di app.');
    } else {
      ok(`Tabel tracks terbaca: ${rows.length} baris.`);
      for (const row of rows) {
        console.log(`\n- ${row.title ?? '(tanpa judul)'} [${row.id ?? '?'}]`);
        if (row.active !== true) warn('  active bukan true, baris tidak muncul di app.');
        if (!row.audio_url) {
          if (localIds.has(`local:${row.id}`)) {
            ok('  audio_url kosong → pakai audio lokal dari manifest.');
          } else {
            fail('  audio_url kosong dan tidak ada audio lokal dengan id yang sama.');
          }
        } else {
          await checkFile('  audio_url', row.audio_url, true);
        }
        await checkFile('  cover_url', row.cover_url, false);
        await checkFile('  mv_url', row.mv_url, false);
      }
    }
  }
} catch (error) {
  fail(`Gagal menghubungi Supabase (${error.name}).`);
}

try {
  const response = await fetch(`${url}/storage/v1/object/list/media`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix: '', limit: 100, offset: 0, sortBy: { column: 'name', order: 'asc' } }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    warn(`Bucket media tidak bisa dibaca (HTTP ${response.status}). Cek nama bucket/policy.`);
  } else {
    const items = await response.json();
    const names = Array.isArray(items) ? items.map((item) => item.name).filter(Boolean) : [];
    ok(`Bucket media terbaca. Isi root: ${names.length ? names.join(', ') : '(kosong)'}`);
  }
} catch (error) {
  warn(`Daftar bucket media gagal diambil (${error.name}).`);
}
