import Link from "next/link";
import { Suspense } from "react";
import { GrafikBatang, GrafikGaris } from "@/components/admin/grafik";
import { KartuAngka, KepalaAdmin, KotakAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { LencanaTransaksi } from "@/components/ui/lencana-status";
import { gagalBaca, klienAdmin } from "@/lib/admin/data";
import { LABEL_TEMA, formatRupiah, formatTanggal, formatWaktuSingkat, namaPasangan, namaMetode } from "@/lib/format";
import type { Invitation, StatusTransaksi } from "@/lib/types";

export const metadata = { title: "Dashboard Admin" };

export default function HalamanAdmin() {
  return (
    <>
      <KepalaAdmin judul="Dashboard" deskripsi="Ringkasan pengguna, undangan, dan pendapatan." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiDashboard />
      </Suspense>
    </>
  );
}

type BarisUndangan = Pick<Invitation, "id" | "link_slug" | "tema" | "status" | "akad_waktu" | "resepsi_waktu" | "zona_waktu" | "mempelai1_nama" | "mempelai1_panggilan" | "mempelai2_nama" | "mempelai2_panggilan">;
type BarisTransaksi = { order_id: string; jumlah: number; status: StatusTransaksi; metode: string | null; paid_at: string | null; created_at: string; invitations: { link_slug: string } | null };

const HARI_MS = 86_400_000;
const tanggalJakarta = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

// Server Component dirender sekali per permintaan, jadi waktu sekarang dibaca di fungsi rekap ini.
function rekap(undangan: BarisUndangan[], transaksi: BarisTransaksi[]) {
  const sekarang = Date.now();
  const lunas = transaksi.filter((t) => t.status === "lunas" && t.paid_at);
  const lunas30 = lunas.filter((t) => sekarang - new Date(t.paid_at as string).getTime() < 30 * HARI_MS);
  const menunggu = transaksi.filter((t) => t.status === "menunggu").length;

  // Pendapatan per hari (WIB) selama 30 hari terakhir, termasuk hari tanpa transaksi.
  const perHari = new Map<string, number>();
  for (const t of lunas30) {
    const k = tanggalJakarta(new Date(t.paid_at as string));
    perHari.set(k, (perHari.get(k) ?? 0) + t.jumlah);
  }
  const seriPendapatan = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(sekarang - (29 - i) * HARI_MS);
    return { label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" }), nilai: perHari.get(tanggalJakarta(d)) ?? 0 };
  });

  const perTema = new Map<string, number>();
  for (const u of undangan) perTema.set(u.tema, (perTema.get(u.tema) ?? 0) + 1);
  const temaPopuler = [...perTema.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([slug, n]) => ({ label: LABEL_TEMA[slug as keyof typeof LABEL_TEMA] ?? slug, nilai: n }));

  // Acara (akad atau resepsi) dalam 7 hari ke depan.
  const acaraMinggu = undangan
    .flatMap((u) =>
      (
        [
          ["Akad", u.akad_waktu],
          ["Resepsi", u.resepsi_waktu],
        ] as const
      )
        .filter(([, w]) => w && new Date(w).getTime() >= sekarang && new Date(w).getTime() < sekarang + 7 * HARI_MS)
        .map(([jenis, w]) => ({ u, jenis, waktu: w as string })),
    )
    .sort((a, b) => a.waktu.localeCompare(b.waktu))
    .slice(0, 8);

  return { lunas30, menunggu, seriPendapatan, temaPopuler, acaraMinggu };
}

async function IsiDashboard() {
  const klien = await klienAdmin();
  const [pengguna, undangan, transaksi] = await Promise.all([
    klien.from("profiles").select("id", { count: "exact", head: true }).eq("role", "pengantin"),
    klien.from("invitations").select("id, link_slug, tema, status, akad_waktu, resepsi_waktu, zona_waktu, mempelai1_nama, mempelai1_panggilan, mempelai2_nama, mempelai2_panggilan").returns<BarisUndangan[]>(),
    klien.from("transactions").select("order_id, jumlah, status, metode, paid_at, created_at, invitations(link_slug)").order("created_at", { ascending: false }).returns<BarisTransaksi[]>(),
  ]);
  if (pengguna.error) gagalBaca("Gagal membaca pengguna", pengguna.error);
  if (undangan.error) gagalBaca("Gagal membaca undangan", undangan.error);
  if (transaksi.error) gagalBaca("Gagal membaca transaksi", transaksi.error);

  const { lunas30, menunggu, seriPendapatan, temaPopuler, acaraMinggu } = rekap(undangan.data, transaksi.data);

  const kpi = [
    { label: "Pengguna", nilai: (pengguna.count ?? 0).toLocaleString("id-ID"), catatan: "Akun pengantin terdaftar" },
    { label: "Undangan aktif", nilai: undangan.data.filter((u) => u.status === "aktif").length.toLocaleString("id-ID"), catatan: `dari ${undangan.data.length.toLocaleString("id-ID")} undangan` },
    { label: "Pendapatan 30 hari", nilai: formatRupiah(lunas30.reduce((n, t) => n + t.jumlah, 0)), catatan: `${lunas30.length} transaksi lunas` },
    { label: "Menunggu bayar", nilai: menunggu.toLocaleString("id-ID"), catatan: "Tagihan belum dibayar" },
  ];

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpi.map((k) => (
          <KartuAngka key={k.label} {...k} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-5">
        <KotakAdmin judul="Pendapatan 30 hari terakhir">
          <GrafikGaris judul="Pendapatan harian 30 hari terakhir" data={seriPendapatan} rupiah />
        </KotakAdmin>
        <KotakAdmin judul="Tema terpopuler">
          <GrafikBatang judul="Jumlah undangan per tema" data={temaPopuler} satuan="undangan" />
        </KotakAdmin>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <KotakAdmin
          judul="Transaksi terbaru"
          aksi={
            <Link href="/admin/transaksi" className="text-sm font-semibold text-aksen hover:underline">
              Lihat semua
            </Link>
          }
        >
          {transaksi.data.length === 0 ? (
            <p className="py-6 text-center text-sm text-teks-2">Belum ada transaksi.</p>
          ) : (
            <ul className="-my-2 divide-y divide-garis">
              {transaksi.data.slice(0, 6).map((t) => (
                <li key={t.order_id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[13px]">/{t.invitations?.link_slug ?? "dihapus"}</p>
                    <p className="truncate text-xs text-teks-2">
                      {namaMetode(t.metode)}, {formatWaktuSingkat(t.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-mono text-sm tabular-nums">{formatRupiah(t.jumlah)}</span>
                    <LencanaTransaksi status={t.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </KotakAdmin>

        <KotakAdmin judul="Acara minggu ini">
          {acaraMinggu.length === 0 ? (
            <p className="py-6 text-center text-sm text-teks-2">Tidak ada acara dalam 7 hari ke depan.</p>
          ) : (
            <ul className="-my-2 divide-y divide-garis">
              {acaraMinggu.map(({ u, jenis, waktu }) => (
                <li key={`${u.id}-${jenis}`} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{namaPasangan(u)}</p>
                    <p className="truncate font-mono text-xs text-teks-2">/{u.link_slug}</p>
                  </div>
                  <div className="shrink-0 text-right text-xs">
                    <p className="font-semibold">{jenis}</p>
                    <p className="text-teks-2">{formatTanggal(waktu, u.zona_waktu)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </KotakAdmin>
      </div>
    </div>
  );
}
