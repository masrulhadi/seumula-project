-- Ensiklopedia bisa dibaca sebelum login.
--
-- Sebelumnya `plant_catalog` hanya di-grant dan di-policy untuk role
-- `authenticated`, sehingga permintaan dengan kunci publishable (role `anon`)
-- gagal 401 `42501 permission denied for table plant_catalog`. Katalog adalah
-- data referensi publik tanpa data pribadi, jadi aman dibaca `anon`.
--
-- Idempoten: aman dijalankan berulang dan pada database yang sudah ada.

grant usage on schema public to anon;

grant select on public.plant_catalog to anon;

drop policy if exists "catalog_select_anon" on public.plant_catalog;
create policy "catalog_select_anon" on public.plant_catalog
  for select to anon using (true);
