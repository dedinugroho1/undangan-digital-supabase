-- Hak akses eksplisit untuk role API Supabase.
-- Project Supabase baru tidak lagi memberi hak tabel otomatis ke anon, authenticated, dan service_role,
-- jadi semua hak ditulis di sini. Aman dijalankan berulang kali.

grant usage on schema public to anon, authenticated, service_role;

-- Server (service role): akses penuh, dipakai hanya di kode server setelah pemeriksaan hak akses.
grant all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions to service_role;
grant execute on function pakai_kuota_kiriman(text, int, int) to service_role;
grant execute on function is_admin() to authenticated, service_role;

-- Tamu (anon) tidak memakai API database secara langsung.
revoke all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions from anon;

-- Pengantin dan admin (authenticated): baris tetap dibatasi RLS.
revoke all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions from authenticated;
grant select on profiles, invitations, galeri, guests, rsvps, wishes, transactions to authenticated;
grant update (nama) on profiles to authenticated;
grant insert (owner_id, link_slug, tema) on invitations to authenticated;
grant update (
  mempelai1_nama, mempelai1_panggilan, mempelai1_ayah, mempelai1_ibu,
  mempelai2_nama, mempelai2_panggilan, mempelai2_ayah, mempelai2_ibu,
  akad_waktu, akad_lokasi, akad_maps_url,
  resepsi_waktu, resepsi_lokasi, resepsi_maps_url,
  rekening_bank, rekening_nomor, rekening_atas_nama
) on invitations to authenticated;
grant insert, delete on galeri to authenticated;
grant insert, delete on guests to authenticated;
grant delete on wishes to authenticated;
