"use client";

import { Download, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { TabelData } from "@/components/admin/tabel-data";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { LencanaTransaksi } from "@/components/ui/lencana-status";
import { Tombol } from "@/components/ui/tombol";
import { konfirmasiManual, tandaiRefund } from "@/lib/aksi/admin";
import { unduhCsv } from "@/lib/csv";
import { LABEL_STATUS_TRANSAKSI, formatRupiah, formatWaktuSingkat, namaMetode } from "@/lib/format";
import type { StatusTransaksi } from "@/lib/types";

export type TransaksiAdmin = {
  id: string;
  orderId: string;
  slug: string;
  pemilik: string;
  jumlah: number;
  diskon: number;
  kupon: string | null;
  status: StatusTransaksi;
  metode: string | null;
  paket: string | null;
  jenis: "aktivasi" | "upgrade";
  referensi: string | null;
  catatan: string | null;
  dibuat: string;
  dibayar: string | null;
  ganda: boolean;
};

export function KelolaTransaksi({ baris }: { baris: TransaksiAdmin[] }) {
  const { proses, jalankan } = useAksiAdmin();
  const [detail, setDetail] = useState<TransaksiAdmin | null>(null);
  const [aksi, setAksi] = useState<{ jenis: "konfirmasi" | "refund"; t: TransaksiAdmin } | null>(null);
  const [catatan, setCatatan] = useState("");
  const [errorCatatan, setErrorCatatan] = useState<string | null>(null);
  const ganda = baris.filter((t) => t.ganda);

  function bukaAksi(jenis: "konfirmasi" | "refund", t: TransaksiAdmin) {
    setDetail(null);
    setCatatan("");
    setErrorCatatan(null);
    setAksi({ jenis, t });
  }

  function kirim() {
    if (!aksi) return;
    const { jenis, t } = aksi;
    jalankan(
      t.id,
      () => (jenis === "konfirmasi" ? konfirmasiManual(t.orderId, catatan) : tandaiRefund(t.orderId, catatan)),
      jenis === "konfirmasi" ? `${t.orderId} dikonfirmasi Lunas.` : `${t.orderId} ditandai Refund.`,
      (h) => {
        if (h.ok) setAksi(null);
        else setErrorCatatan(h.errors?.catatan ?? null);
      },
    );
  }

  function ekspor() {
    unduhCsv(`transaksi-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Kode pesanan", "Undangan", "Pemilik", "Jenis", "Paket", "Jumlah", "Diskon", "Kupon", "Metode", "Status", "Referensi", "Dibuat", "Dibayar", "Catatan admin"],
      ...baris.map((t) => [t.orderId, t.slug, t.pemilik, t.jenis, t.paket ?? "", t.jumlah, t.diskon, t.kupon ?? "", namaMetode(t.metode), LABEL_STATUS_TRANSAKSI[t.status], t.referensi ?? "", t.dibuat, t.dibayar ?? "", t.catatan ?? ""]),
    ]);
  }

  return (
    <>
      {ganda.length > 0 ? (
        <div role="alert" className="flex gap-3 rounded-xl border border-peringatan/30 bg-peringatan/5 px-4 py-3 text-sm text-peringatan">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            Ada {ganda.length} transaksi Lunas yang terlihat ganda (undangan dan paket sama): {[...new Set(ganda.map((t) => `/${t.slug}`))].join(", ")}. Periksa lalu tandai Refund bila perlu.
          </p>
        </div>
      ) : null}

      <TabelData
        label="Daftar transaksi"
        baris={baris}
        idBaris={(t) => t.id}
        cari={(t) => `${t.orderId} ${t.slug} ${t.pemilik} ${t.kupon ?? ""}`}
        petunjukCari="Cari kode pesanan, link, pemilik, atau kupon"
        filter={[
          { kunci: "status", label: "Status", opsi: Object.entries(LABEL_STATUS_TRANSAKSI).map(([nilai, label]) => ({ nilai, label })), cocok: (t, v) => t.status === v },
          { kunci: "jenis", label: "Jenis", opsi: [{ nilai: "aktivasi", label: "Aktivasi" }, { nilai: "upgrade", label: "Upgrade" }], cocok: (t, v) => t.jenis === v },
        ]}
        tambahan={
          <Tombol varian="sekunder" ukuran="sm" onClick={ekspor} ikon={<Download size={15} aria-hidden />}>
            Ekspor CSV
          </Tombol>
        }
        kolom={[
          {
            kunci: "order",
            label: "Pesanan",
            urut: (t) => t.orderId,
            isi: (t) => (
              <div className="min-w-44">
                <p className="font-mono text-[13px]">
                  {t.orderId}
                  {t.ganda ? <span className="ml-2 rounded-full bg-peringatan/10 px-2 py-0.5 font-sans text-[11px] font-semibold text-peringatan">Ganda</span> : null}
                </p>
                <p className="text-xs text-teks-2">
                  /{t.slug}, {t.pemilik}
                </p>
              </div>
            ),
          },
          { kunci: "paket", label: "Paket", isi: (t) => <span className="capitalize">{`${t.jenis === "upgrade" ? "Upgrade " : ""}${t.paket ?? "basic"}`}</span>, kelas: "whitespace-nowrap" },
          { kunci: "jumlah", label: "Jumlah", urut: (t) => t.jumlah, kelas: "whitespace-nowrap font-mono tabular-nums", isi: (t) => formatRupiah(t.jumlah) },
          { kunci: "metode", label: "Metode", kelas: "whitespace-nowrap text-teks-2", isi: (t) => namaMetode(t.metode) },
          { kunci: "status", label: "Status", urut: (t) => t.status, isi: (t) => <LencanaTransaksi status={t.status} /> },
          { kunci: "dibuat", label: "Dibuat", urut: (t) => t.dibuat, kelas: "whitespace-nowrap text-teks-2", isi: (t) => formatWaktuSingkat(t.dibuat) },
        ]}
        aksi={(t) => (
          <Tombol ukuran="sm" varian="sekunder" memuat={proses === t.id} disabled={proses !== null} onClick={() => setDetail(t)} aria-label={`Detail transaksi ${t.orderId}`}>
            Detail
          </Tombol>
        )}
      />

      <Dialog
        terbuka={detail !== null}
        onTutup={() => setDetail(null)}
        judul="Detail transaksi"
        aksi={
          detail?.status === "menunggu" ? (
            <Tombol ukuran="sm" onClick={() => bukaAksi("konfirmasi", detail)}>
              Konfirmasi manual
            </Tombol>
          ) : detail?.status === "lunas" ? (
            <Tombol ukuran="sm" varian="sekunder" onClick={() => bukaAksi("refund", detail)}>
              Tandai refund
            </Tombol>
          ) : undefined
        }
      >
        {detail ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {(
              [
                ["Kode pesanan", <span key="o" className="font-mono">{detail.orderId}</span>],
                ["Status", <LencanaTransaksi key="s" status={detail.status} />],
                ["Undangan", `/${detail.slug}`],
                ["Pemilik", detail.pemilik],
                ["Jenis", `${detail.jenis === "upgrade" ? "Upgrade" : "Aktivasi"} paket ${detail.paket ?? "basic"}`],
                ["Jumlah", formatRupiah(detail.jumlah)],
                ["Kupon", detail.kupon ? `${detail.kupon} (hemat ${formatRupiah(detail.diskon)})` : "Tidak ada"],
                ["Metode", namaMetode(detail.metode)],
                ["Referensi", detail.referensi ?? "Belum ada"],
                ["Dibuat", formatWaktuSingkat(detail.dibuat)],
                ["Dibayar", detail.dibayar ? formatWaktuSingkat(detail.dibayar) : "Belum dibayar"],
                ["Catatan admin", detail.catatan ?? "Tidak ada"],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-teks-2">{k}</dt>
                <dd className="min-w-0 break-words text-teks">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Dialog>

      <Dialog
        terbuka={aksi !== null}
        onTutup={() => setAksi(null)}
        judul={aksi?.jenis === "konfirmasi" ? "Konfirmasi pembayaran manual" : "Tandai refund"}
        aksi={
          <>
            <Tombol varian="sekunder" ukuran="sm" onClick={() => setAksi(null)}>
              Batal
            </Tombol>
            <Tombol ukuran="sm" memuat={proses !== null} onClick={kirim}>
              {aksi?.jenis === "konfirmasi" ? "Tandai Lunas" : "Tandai Refund"}
            </Tombol>
          </>
        }
      >
        <p className="mb-3">
          {aksi?.jenis === "konfirmasi"
            ? `Gunakan bila pembayaran ${aksi.t.orderId} sudah diterima tetapi callback Duitku tidak masuk. Undangan langsung aktif dengan paket yang dibeli.`
            : `Refund hanya penanda pembukuan untuk ${aksi?.t.orderId}. Kembalikan dananya lewat dashboard Duitku atau transfer bank.`}
        </p>
        <Textarea id="catatan-admin" label="Alasan" rows={3} maxLength={300} value={catatan} onChange={(e) => setCatatan(e.target.value)} error={errorCatatan} placeholder="Contoh: bukti transfer dikirim via WhatsApp" />
      </Dialog>
    </>
  );
}
