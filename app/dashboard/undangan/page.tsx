import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ExternalLink, ListChecks, PenLine, Plus, Users } from "lucide-react";
import { Suspense } from "react";
import { MemuatHalaman } from "@/components/dashboard/kepala-undangan";
import { HiasanSampul } from "@/components/tema/ornamen";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { TautanTombol } from "@/components/ui/tombol";
import { ambilDaftarUndangan } from "@/lib/data";
import { LABEL_TEMA, formatTanggal } from "@/lib/format";
import { wajibPengantin } from "@/lib/sesi";
import { ambilTema, gayaTema } from "@/lib/tema/registry";

export const metadata: Metadata = { title: "Undangan Saya" };

const KELAS_AKSI =
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-teks-2 hover:bg-aksen-lembut hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export default function HalamanUndanganSaya() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] leading-tight font-medium">Undangan Saya</h1>
          <p className="mt-1 text-teks-2">Kelola undangan, tamu, dan RSVP Anda.</p>
        </div>
        <TautanTombol href="/dashboard/undangan/baru" ikon={<Plus size={18} aria-hidden />}>
          Buat Undangan
        </TautanTombol>
      </div>
      <Suspense fallback={<div className="mt-8"><MemuatHalaman /></div>}>
        <DaftarUndangan />
      </Suspense>
    </>
  );
}

async function DaftarUndangan() {
  const pengguna = await wajibPengantin();
  const daftar = await ambilDaftarUndangan(pengguna.id);

  if (daftar.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-garis px-6 py-14 text-center">
        <p className="font-serif text-2xl">Belum ada undangan.</p>
        <p className="mt-1 text-teks-2">Buat undangan pertama Anda dan pilih temanya.</p>
      </div>
    );
  }

  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-2">
      {daftar.map((u) => {
        const tema = ambilTema(u.tema);
        const nama = [u.mempelai1_panggilan || u.mempelai1_nama, u.mempelai2_panggilan || u.mempelai2_nama].filter(Boolean);
        const dasar = `/dashboard/undangan/${u.id}`;
        return (
          <li key={u.id} className="overflow-hidden rounded-2xl border border-garis bg-permukaan shadow-lembut">
            <Link href={dasar} style={gayaTema(tema)} className="relative flex h-44 flex-col items-center justify-center gap-2 overflow-hidden bg-u-latar text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen focus-visible:ring-inset">
              <HiasanSampul ornamen={tema.ornamen} ringan />
              <span className="relative font-u-judul text-[11px] tracking-[0.3em] text-u-teks-2 uppercase">The Wedding of</span>
              <span className="relative font-u-nama text-[34px] leading-tight text-u-utama">{nama.length === 2 ? `${nama[0]} & ${nama[1]}` : "Nama Mempelai"}</span>
              <span className="sr-only">Buka editor</span>
            </Link>
            <div className="px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-sm text-teks-2">/{u.link_slug}</p>
                <LencanaStatus status={u.status} />
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-teks-2">
                <span>Tema {LABEL_TEMA[u.tema]}</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={14} aria-hidden />
                  {u.akad_waktu ? formatTanggal(u.akad_waktu, u.zona_waktu) : "Tanggal belum diisi"}
                </span>
              </p>
              <div className="-mx-2 mt-3 flex flex-wrap gap-1 border-t border-garis pt-3">
                <Link href={dasar} className={KELAS_AKSI}>
                  <PenLine size={15} aria-hidden />
                  Edit
                </Link>
                <Link href={`${dasar}/tamu`} className={KELAS_AKSI}>
                  <Users size={15} aria-hidden />
                  Tamu
                </Link>
                <Link href={`${dasar}/rsvp`} className={KELAS_AKSI}>
                  <ListChecks size={15} aria-hidden />
                  RSVP
                </Link>
                <Link href={`/${u.link_slug}`} target="_blank" className={KELAS_AKSI}>
                  <ExternalLink size={15} aria-hidden />
                  Lihat
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
