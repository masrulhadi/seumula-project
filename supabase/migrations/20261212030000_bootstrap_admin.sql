-- Admin pertama harus bisa ditetapkan lewat SQL Editor / migrasi.
--
-- Trigger `profiles_protect_role` sebelumnya menolak semua perubahan peran
-- yang bukan dari admin. Akibatnya tidak ada jalan untuk membuat admin
-- pertama. Sekarang pemilik database (postgres / service_role / supabase_admin)
-- boleh melewati pemeriksaan; pengguna aplikasi tetap tidak bisa menaikkan
-- perannya sendiri.
--
-- Idempoten: aman dijalankan berulang.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('postgres', 'service_role', 'supabase_admin') then
    return new;
  end if;

  if tg_op = 'UPDATE' and new.role is distinct from old.role
     and not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengubah peran.'
      using errcode = '42501';
  end if;

  if tg_op = 'INSERT' and new.role is distinct from 'user'
     and not public.is_admin() then
    new.role := 'user';
  end if;

  return new;
end;
$$;
