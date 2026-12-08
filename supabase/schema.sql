-- ============================================================
-- Seumula Project — Skema tabel public.kopi
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor.
--
-- Catatan: policy untuk role "anon" dipakai untuk latihan CRUD
-- tanpa login. Jangan gunakan pola ini di produksi.
-- ============================================================

create table if not exists public.kopi (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  asal_daerah text not null,
  harga integer not null check (harga >= 0),
  created_at timestamptz not null default now()
);

comment on table public.kopi is 'Katalog kopi Aceh — latihan CRUD Expo + Supabase';

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table public.kopi enable row level security;

drop policy if exists "kopi_select_anon" on public.kopi;
create policy "kopi_select_anon"
  on public.kopi
  for select
  to anon
  using (true);

drop policy if exists "kopi_insert_anon" on public.kopi;
create policy "kopi_insert_anon"
  on public.kopi
  for insert
  to anon
  with check (true);

drop policy if exists "kopi_update_anon" on public.kopi;
create policy "kopi_update_anon"
  on public.kopi
  for update
  to anon
  using (true)
  with check (true);

drop policy if exists "kopi_delete_anon" on public.kopi;
create policy "kopi_delete_anon"
  on public.kopi
  for delete
  to anon
  using (true);

-- ------------------------------------------------------------
-- Hak akses untuk role anon
-- ------------------------------------------------------------
grant usage on schema public to anon;
grant select, insert, update, delete on table public.kopi to anon;

-- ------------------------------------------------------------
-- Data awal: 3 kopi Aceh (idempotent, aman dijalankan ulang)
-- ------------------------------------------------------------
insert into public.kopi (id, nama, asal_daerah, harga)
values
  ('11111111-1111-4111-8111-111111111111', 'Kopi Gayo', 'Aceh Tengah', 45000),
  ('22222222-2222-4222-8222-222222222222', 'Kopi Ulee Kareng', 'Banda Aceh', 35000),
  ('33333333-3333-4333-8333-333333333333', 'Kopi Sanger', 'Banda Aceh', 40000)
on conflict (id) do nothing;
