import { Suspense } from "react";
import { GrafikBatang, GrafikGaris } from "@/components/admin/grafik";
import { KartuAngka, KepalaAdmin, KotakAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { ambilSemua, klienAdmin } from "@/lib/admin/data";
import { formatRupiah, namaMetode } from "@/lib/format";
import type { StatusTransaksi, StatusUndangan } from "@/lib/types";

export const metadata = { title: "Laporan" };

export default function HalamanLaporan() {
  return (
    <>
      <KepalaAdmin
        judul="Laporan"
        deskripsi="Pendapatan bulanan, konversi, dan rincian per paket."
        aksi={
          <button type="button" disabled className="inline-flex h-9 items-center gap-2 rounded-full border border-garis bg-permukaan px-4 text-sm font-semibold text-teks-2">
            Unduh PDF <LencanaSegera />
          </button>
        }
      />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiLaporan />
      </Suspense>
    </>
  );
}

type Trx = { jumlah: number; status: StatusTransaksi; paket: string | null; metode: string | null; paid_at: string | null; diskon: number; kupon: string | null };

async function IsiLaporan() {
  const klien = await klienAdmin();
  const [trx, undangan] = await Promise.all([
    ambilSemua<Trx>("Gagal membaca transaksi", (a, b) => klien.from("transactions").select("jumlah, status, paket, metode, paid_at, diskon, kupon").range(a, b)),
    ambilSemua<{ status: StatusUndangan }>("Gagal membaca undangan", (a, b) => klien.from("invitations").select("status").range(a, b)),
  ]);
  const lunas = trx.filter((t) => t.status === "lunas" && t.paid_at);

  // Pendapatan 12 bulan terakhir (WIB), termasuk bulan tanpa transaksi.
  const bulanKe = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).slice(0, 7);
  const perBulan = new Map<string, number>();
  for (const t of lunas) perBulan.set(bulanKe(t.paid_at as string), (perBulan.get(bulanKe(t.paid_at as string)) ?? 0) + t.jumlah);
  const kini = new Date();
  const seri = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth() - 11 + i, 15));
    const kunci = d.toISOString().slice(0, 7);
    return { label: d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" }), nilai: perBulan.get(kunci) ?? 0 };
  });

  const perPaket = new Map<string, { n: number; total: number }>();
  for (const t of lunas) {
    const k = t.paket ?? "basic";
    const x = perPaket.get(k) ?? { n: 0, total: 0 };
    perPaket.set(k, { n: x.n + 1, total: x.total + t.jumlah });
  }
  const perMetode = new Map<string, number>();
  for (const t of lunas) perMetode.set(namaMetode(t.metode), (perMetode.get(namaMetode(t.metode)) ?? 0) + 1);

  const total = lunas.reduce((n, t) => n + t.jumlah, 0);
  const aktif = undangan.filter((u) => u.status === "aktif").length;
  const pakaiKupon = lunas.filter((t) => t.kupon);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KartuAngka label="Pendapatan total" nilai={formatRupiah(total)} catatan={`${lunas.length} transaksi lunas`} />
        <KartuAngka label="Rata-rata transaksi" nilai={formatRupiah(lunas.length ? Math.round(total / lunas.length) : 0)} />
        <KartuAngka label="Konversi undangan" nilai={undangan.length ? `${Math.round((aktif / undangan.length) * 100)}%` : "0%"} catatan={`${aktif} aktif dari ${undangan.length} dibuat`} />
        <KartuAngka label="Potongan kupon" nilai={formatRupiah(pakaiKupon.reduce((n, t) => n + t.diskon, 0))} catatan={`${pakaiKupon.length} transaksi memakai kupon`} />
      </div>

      <KotakAdmin judul="Pendapatan 12 bulan terakhir">
        <GrafikGaris judul="Pendapatan bulanan 12 bulan terakhir" data={seri} rupiah />
      </KotakAdmin>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <KotakAdmin judul="Per paket">
          <table className="w-full text-sm">
            <thead className="text-left text-[12.5px] text-teks-2">
              <tr>
                <th scope="col" className="pb-2 font-semibold">Paket</th>
                <th scope="col" className="pb-2 text-right font-semibold">Transaksi</th>
                <th scope="col" className="pb-2 text-right font-semibold">Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {[...perPaket.entries()].length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-teks-2">Belum ada transaksi lunas.</td>
                </tr>
              ) : (
                [...perPaket.entries()]
                  .sort((a, b) => b[1].total - a[1].total)
                  .map(([paket, x]) => (
                    <tr key={paket}>
                      <th scope="row" className="py-2.5 text-left font-semibold capitalize">{paket}</th>
                      <td className="py-2.5 text-right font-mono tabular-nums">{x.n}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums">{formatRupiah(x.total)}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </KotakAdmin>
        <KotakAdmin judul="Metode pembayaran">
          <GrafikBatang
            judul="Jumlah transaksi lunas per metode pembayaran"
            satuan="transaksi"
            data={[...perMetode.entries()].sort((a, b) => b[1] - a[1]).map(([label, nilai]) => ({ label, nilai }))}
          />
        </KotakAdmin>
      </div>
    </div>
  );
}
