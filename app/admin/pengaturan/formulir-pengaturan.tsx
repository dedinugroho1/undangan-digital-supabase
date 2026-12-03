"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { KotakAdmin } from "@/components/admin/kepala";
import { Input, Textarea } from "@/components/ui/input";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { Tombol } from "@/components/ui/tombol";
import { simpanPengaturan } from "@/lib/aksi/admin";
import type { Pengaturan } from "@/lib/types";

type Props = { brand: Pengaturan["brand"]; whatsapp: string; template: string; duitkuSandbox: boolean };

export function FormulirPengaturan({ brand, whatsapp, template, duitkuSandbox }: Props) {
  const { proses, jalankan } = useAksiAdmin();
  const [isiBrand, setIsiBrand] = useState(brand);
  const [wa, setWa] = useState(whatsapp);
  const [tpl, setTpl] = useState(template);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function simpan(kunci: string, nilai: unknown) {
    return (e: FormEvent) => {
      e.preventDefault();
      setErrors((x) => ({ ...x, [kunci]: "" }));
      jalankan(kunci, () => simpanPengaturan(kunci, nilai), "Pengaturan disimpan.", (h) => h.errors && setErrors((x) => ({ ...x, ...h.errors })));
    };
  }

  const tombol = (kunci: string) => (
    <div>
      <Tombol type="submit" ukuran="sm" memuat={proses === kunci} disabled={proses !== null && proses !== kunci}>
        Simpan
      </Tombol>
    </div>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <KotakAdmin judul="Brand">
        <form onSubmit={simpan("brand", isiBrand)} className="flex flex-col gap-4">
          <Input id="brand-nama" label="Nama brand" maxLength={40} value={isiBrand.nama} onChange={(e) => setIsiBrand({ ...isiBrand, nama: e.target.value })} />
          <Input id="brand-tagline" label="Tagline" maxLength={120} value={isiBrand.tagline} onChange={(e) => setIsiBrand({ ...isiBrand, tagline: e.target.value })} />
          <Input id="brand-email" label="Email kontak" type="email" value={isiBrand.email} onChange={(e) => setIsiBrand({ ...isiBrand, email: e.target.value })} error={errors.brand} />
          {tombol("brand")}
        </form>
      </KotakAdmin>

      <KotakAdmin judul="Kontak admin">
        <form onSubmit={simpan("whatsapp_admin", wa)} className="flex flex-col gap-4">
          <Input id="wa-admin" label="Nomor WhatsApp admin" inputMode="numeric" value={wa} onChange={(e) => setWa(e.target.value.replace(/\D/g, ""))} petunjuk="Format 62xxxxxxxxxx. Dipakai tombol bantuan di dashboard dan landing." error={errors.whatsapp_admin} />
          {tombol("whatsapp_admin")}
        </form>
      </KotakAdmin>

      <KotakAdmin judul="Template pesan WhatsApp" className="lg:col-span-2">
        <form onSubmit={simpan("template_wa", tpl)} className="flex flex-col gap-4">
          <Textarea id="template-wa" label="Template bawaan untuk pengantin" rows={6} maxLength={1500} value={tpl} onChange={(e) => setTpl(e.target.value)} petunjuk="Gunakan {nama} untuk nama tamu dan {link} untuk link undangan. Pengantin tetap bisa mengubahnya." error={errors.template_wa} />
          {tombol("template_wa")}
        </form>
      </KotakAdmin>

      <KotakAdmin judul="Sistem" className="lg:col-span-2">
        <ul className="divide-y divide-garis text-sm">
          <Baris judul="Pembayaran Duitku" isi={duitkuSandbox ? "Mode Sandbox (uji coba). Ganti DUITKU_BASE_URL untuk produksi." : "Mode Produksi."} />
          <Baris judul="Mode maintenance" isi="Tutup sementara halaman publik saat perawatan." segera />
          <Baris judul="Notifikasi email" isi="Email otomatis saat pembayaran lunas dan RSVP masuk." segera />
        </ul>
      </KotakAdmin>
    </div>
  );
}

function Baris({ judul, isi, segera }: { judul: string; isi: ReactNode; segera?: boolean }) {
  return (
    <li className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div>
        <p className="font-semibold">{judul}</p>
        <p className="text-teks-2">{isi}</p>
      </div>
      {segera ? <LencanaSegera /> : null}
    </li>
  );
}
