-- Jalankan di Supabase SQL Editor. Aman dijalankan ulang.

create table if not exists public.tracks (
  id text primary key,
  title text not null,
  artist text not null default 'Artis tidak dikenal',
  album text not null default 'Koleksi Nada',
  audio_url text,
  cover_url text,
  mv_url text,
  duration_ms integer not null default 0,
  preserve_effects boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- audio_url boleh kosong: app memakai audio lokal dari manifest dengan id yang sama.
alter table public.tracks alter column audio_url drop not null;

alter table public.tracks enable row level security;

drop policy if exists "tracks public read" on public.tracks;
create policy "tracks public read"
  on public.tracks for select
  using (active = true);

-- Akun admin dibuat dari Supabase Auth, lalu UID-nya dimasukkan ke tabel ini.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
grant select on public.admin_users to authenticated;
drop policy if exists "admin can read own access" on public.admin_users;
create policy "admin can read own access"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "admins manage tracks" on public.tracks;
create policy "admins manage tracks"
  on public.tracks for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

-- Bucket media (public).
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = auth.uid())
  );
drop policy if exists "admins update media" on storage.objects;
create policy "admins update media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = auth.uid())
  )
  with check (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = auth.uid())
  );
drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = auth.uid())
  );

-- Contoh baris. audio_url null = pakai audio lokal dari manifest.
-- insert into public.tracks (id, title, artist, album, audio_url, cover_url, mv_url, duration_ms, preserve_effects)
-- values (
--   'a2o-lite-neon-10d', 'NEON', 'A2O LITE', '10D USE HEADPHONES!',
--   null,
--   'https://<project>.supabase.co/storage/v1/object/public/media/covers/a2o-lite-neon-10d.jpg',
--   'https://<project>.supabase.co/storage/v1/object/public/media/mv/a2o-lite-neon-10d.mp4',
--   208820, true
-- );
