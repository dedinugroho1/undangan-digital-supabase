import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/kepala-undangan";
import { ambilRsvpDanUcapan, ambilUndanganMilik } from "@/lib/data";
import { formatWaktuSingkat } from "@/lib/format";
import { wajibPengantin } from "@/lib/sesi";
import type { Kehadiran } from "@/lib/types";
import { DaftarUcapan } from "./daftar-ucapan";

const LABEL_KEHADIRAN: Record<Kehadiran, string> = {
  hadir: "Hadir",
  tidak_hadir: "Tidak Hadir",
  masih_ragu: "Masih Ragu",
};

export default function HalamanRekapRsvp({ params }: PageProps<"/dashboard/undangan/[id]/rsvp">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} />
    </Suspense>
  );
}

async function IsiHalaman({ params }: Pick<PageProps<"/dashboard/undangan/[id]/rsvp">, "params">) {
  const [{ id }, pengguna] = await Promise.all([params, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;

  const { rsvp, ucapan } = await ambilRsvpDanUcapan(undangan.id);
  const hitung = (k: Kehadiran) => rsvp.filter((r) => r.kehadiran === k).length;
  const totalTamu = rsvp.filter((r) => r.kehadiran === "hadir").reduce((jumlah, r) => jumlah + r.jumlah_tamu, 0);
  const ringkasan = [
    { label: "Hadir", nilai: hitung("hadir") },
    { label: "Tidak Hadir", nilai: hitung("tidak_hadir") },
    { label: "Masih Ragu", nilai: hitung("masih_ragu") },
    { label: "Total tamu hadir", nilai: totalTamu },
  ];

  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="rsvp" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-md border border-garis bg-permukaan px-5 py-4">
            <p className="text-sm text-teks-2">{r.label}</p>
            <p className="mt-1 font-mono text-[28px] leading-tight">{r.nilai}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-teks-2">Total tamu hadir dihitung dari jumlah tamu pada RSVP berstatus Hadir.</p>

      <section aria-labelledby="judul-rsvp" className="mt-8 rounded-md border border-garis bg-permukaan">
        <h2 id="judul-rsvp" className="border-b border-garis px-5 py-4 font-serif text-2xl font-medium">
          Daftar RSVP
        </h2>
        {rsvp.length === 0 ? (
          <p className="px-5 py-10 text-center text-teks-2">Belum ada RSVP yang masuk.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[15px]">
              <thead className="border-b border-garis text-sm text-teks-2">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Nama</th>
                  <th scope="col" className="px-5 py-3 font-medium">Kehadiran</th>
                  <th scope="col" className="px-5 py-3 font-medium">Jumlah</th>
                  <th scope="col" className="px-5 py-3 font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {rsvp.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3 break-words">{r.nama}</td>
                    <td className="px-5 py-3">{LABEL_KEHADIRAN[r.kehadiran]}</td>
                    <td className="px-5 py-3 font-mono">{r.jumlah_tamu}</td>
                    <td className="px-5 py-3 font-mono text-sm text-teks-2">{formatWaktuSingkat(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="judul-ucapan" className="mt-8 rounded-md border border-garis bg-permukaan">
        <div className="border-b border-garis px-5 py-4">
          <h2 id="judul-ucapan" className="font-serif text-2xl font-medium">
            Buku Ucapan
          </h2>
          <p className="mt-0.5 text-sm text-teks-2">Hapus ucapan yang tidak pantas. Ucapan yang dihapus hilang dari undangan.</p>
        </div>
        <DaftarUcapan awal={ucapan} />
      </section>
    </>
  );
}
