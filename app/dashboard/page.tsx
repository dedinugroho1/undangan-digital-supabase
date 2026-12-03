import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { Suspense } from "react";
import { MemuatHalaman } from "@/components/kepala-undangan";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { TautanTombol } from "@/components/ui/tombol";
import { ambilDaftarUndangan } from "@/lib/data";
import { LABEL_TEMA, formatTanggal, namaPasangan } from "@/lib/format";
import { wajibPengantin } from "@/lib/sesi";

const KELAS_TAUTAN =
  "rounded-sm text-sm text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export default function HalamanUndanganSaya() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[40px] leading-tight font-medium">Undangan Saya</h1>
          <p className="mt-1 text-teks-2">Kelola undangan, link tamu, dan RSVP Anda.</p>
        </div>
        <TautanTombol href="/dashboard/undangan/baru" ikon={<Plus size={20} strokeWidth={1.5} aria-hidden />}>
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

  return (
    <>
      {daftar.length === 0 ? (
        <div className="mt-8 rounded-md border border-dashed border-garis px-6 py-14 text-center">
          <p className="font-serif text-2xl">Belum ada undangan.</p>
          <p className="mt-1 text-teks-2">Buat undangan pertama Anda dan pilih temanya.</p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {daftar.map((u) => (
            <li key={u.id} className="rounded-md border border-garis bg-permukaan px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-medium">
                    <Link href={`/dashboard/undangan/${u.id}`} className="rounded-sm hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                      {namaPasangan(u)}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-teks-2">
                    <span className="font-mono">/{u.link_slug}</span> · Tema {LABEL_TEMA[u.tema]}
                    {u.akad_waktu ? ` · ${formatTanggal(u.akad_waktu)}` : ""}
                  </p>
                </div>
                <LencanaStatus status={u.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-garis pt-4">
                <Link href={`/dashboard/undangan/${u.id}`} className={KELAS_TAUTAN}>
                  Edit Data
                </Link>
                <Link href={`/dashboard/undangan/${u.id}/tamu`} className={KELAS_TAUTAN}>
                  Link Tamu
                </Link>
                <Link href={`/dashboard/undangan/${u.id}/rsvp`} className={KELAS_TAUTAN}>
                  Rekap RSVP
                </Link>
                <Link href={`/${u.link_slug}`} target="_blank" className={`${KELAS_TAUTAN} inline-flex items-center gap-1`}>
                  Lihat Undangan
                  <ExternalLink size={14} strokeWidth={1.5} aria-hidden />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
