-- Fase 3: pembayaran Duitku. Jalankan sekali di SQL Editor Supabase bila skema.sql sudah pernah dijalankan.
-- Isinya sama dengan bagian tandai_lunas di skema.sql. Aman dijalankan berulang kali.

-- Tambahan: tandai transaksi lunas dan aktifkan undangannya dalam satu pernyataan.
-- Kondisi status = 'menunggu' membuat notifikasi Duitku yang terkirim ulang tidak mengubah apa pun.
-- Mengembalikan slug undangan yang baru diaktifkan, atau null bila tidak ada yang berubah.
create or replace function tandai_lunas(p_order_id text, p_reference text, p_metode text) returns text
language sql set search_path = public as $$
  with lunas as (
    update transactions
       set status = 'lunas', paid_at = now(), duitku_reference = p_reference, metode = coalesce(p_metode, metode)
     where order_id = p_order_id and status = 'menunggu'
     returning invitation_id
  )
  update invitations set status = 'aktif'
   where id in (select invitation_id from lunas)
  returning link_slug;
$$;

revoke execute on function tandai_lunas(text, text, text) from public, anon, authenticated;
grant execute on function tandai_lunas(text, text, text) to service_role;
