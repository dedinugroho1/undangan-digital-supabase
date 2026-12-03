"use client";

import { useState, useTransition } from "react";
import { Banner } from "@/components/ui/banner";
import { LencanaStatus, LencanaTransaksi } from "@/components/ui/lencana-status";
import { Tombol } from "@/components/ui/tombol";
import { ubahStatusUndangan } from "@/lib/aksi/admin";
import { LABEL_TEMA, formatRupiah, formatWaktuSingkat, namaMetode } from "@/lib/format";
import type { StatusTransaksi, StatusUndangan, Tema } from "@/lib/types";

export type BarisUndangan = { id: string; pasangan: string; slug: string; pemilik: string; tema: Tema; status: StatusUndangan };
export type BarisTransaksi = { id: string; orderId: string; undangan: string; jumlah: number; metode: string | null; status: StatusTransaksi; paidAt: string | null };

const TH = "px-4 py-3 font-medium whitespace-nowrap";
const TD = "px-4 py-3";

export function PanelAdmin({ undanganAwal, transaksi }: { undanganAwal: BarisUndangan[]; transaksi: BarisTransaksi[] }) {
  const [undangan, setUndangan] = useState(undanganAwal);
  const [proses, setProses] = useState<string | null>(null);
  const [, mulai] = useTransition();
  const [pesan, setPesan] = useState<{ jenis: "sukses" | "error"; teks: string } | null>(null);

  const pendapatan = transaksi.filter((t) => t.status === "lunas").reduce((jumlah, t) => jumlah + t.jumlah, 0);
  const ringkasan = [
    { label: "Undangan Draft", nilai: String(undangan.filter((u) => u.status === "draft").length) },
    { label: "Undangan Aktif", nilai: String(undangan.filter((u) => u.status === "aktif").length) },
    { label: "Total pendapatan", nilai: formatRupiah(pendapatan) },
  ];

  function ubahStatus(baris: BarisUndangan) {
    setProses(baris.id);
    setPesan(null);
    mulai(async () => {
      try {
        const hasil = await ubahStatusUndangan(baris.id, baris.status !== "aktif");
        const statusBaru = hasil.status;
        if (statusBaru) {
          setUndangan((daftar) => daftar.map((u) => (u.id === baris.id ? { ...u, status: statusBaru } : u)));
          setPesan({ jenis: "sukses", teks: `Undangan /${baris.slug} sekarang berstatus ${statusBaru === "aktif" ? "Aktif" : "Draft"}.` });
        } else {
          setPesan({ jenis: "error", teks: hasil.error ?? "Status belum bisa diubah." });
        }
      } catch {
        setPesan({ jenis: "error", teks: "Koneksi terputus. Status belum diubah, coba lagi." });
      }
      setProses(null);
    });
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-md border border-garis bg-permukaan px-5 py-4">
            <p className="text-sm text-teks-2">{r.label}</p>
            <p className="mt-1 font-mono text-[28px] leading-tight">{r.nilai}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-teks-2">Total pendapatan dihitung dari transaksi berstatus Lunas.</p>

      <section aria-labelledby="judul-tabel-undangan" className="mt-10 rounded-md border border-garis bg-permukaan">
        <h2 id="judul-tabel-undangan" className="border-b border-garis px-4 py-4 font-serif text-2xl font-medium">
          Undangan
        </h2>
        {pesan ? <Banner jenis={pesan.jenis} className="mx-4 mt-4">{pesan.teks}</Banner> : null}
        {undangan.length === 0 ? (
          <p className="px-4 py-10 text-center text-teks-2">Belum ada undangan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[15px]">
              <thead className="border-b border-garis text-sm text-teks-2">
                <tr>
                  <th scope="col" className={TH}>Mempelai</th>
                  <th scope="col" className={TH}>Link</th>
                  <th scope="col" className={TH}>Pemilik</th>
                  <th scope="col" className={TH}>Tema</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={TH}><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {undangan.map((u) => (
                  <tr key={u.id}>
                    <td className={TD}>{u.pasangan}</td>
                    <td className={`${TD} font-mono text-sm`}>/{u.slug}</td>
                    <td className={TD}>{u.pemilik}</td>
                    <td className={`${TD} whitespace-nowrap`}>{LABEL_TEMA[u.tema]}</td>
                    <td className={TD}><LencanaStatus status={u.status} /></td>
                    <td className={`${TD} text-right`}>
                      <Tombol
                        varian={u.status === "aktif" ? "sekunder" : "primer"}
                        ukuran="sm"
                        memuat={proses === u.id}
                        disabled={proses !== null && proses !== u.id}
                        onClick={() => ubahStatus(u)}
                        aria-label={`${u.status === "aktif" ? "Nonaktifkan" : "Aktifkan"} undangan /${u.slug}`}
                      >
                        {u.status === "aktif" ? "Nonaktifkan" : "Aktifkan"}
                      </Tombol>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="judul-tabel-transaksi" className="mt-10 rounded-md border border-garis bg-permukaan">
        <h2 id="judul-tabel-transaksi" className="border-b border-garis px-4 py-4 font-serif text-2xl font-medium">
          Transaksi
        </h2>
        {transaksi.length === 0 ? (
          <p className="px-4 py-10 text-center text-teks-2">Belum ada transaksi.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[15px]">
              <thead className="border-b border-garis text-sm text-teks-2">
                <tr>
                  <th scope="col" className={TH}>Kode pesanan</th>
                  <th scope="col" className={TH}>Undangan</th>
                  <th scope="col" className={TH}>Jumlah</th>
                  <th scope="col" className={TH}>Metode</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={TH}>Waktu bayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {transaksi.map((t) => (
                  <tr key={t.id}>
                    <td className={`${TD} font-mono text-sm whitespace-nowrap`}>{t.orderId}</td>
                    <td className={`${TD} font-mono text-sm`}>/{t.undangan}</td>
                    <td className={`${TD} font-mono text-sm`}>{formatRupiah(t.jumlah)}</td>
                    <td className={`${TD} whitespace-nowrap`}>{namaMetode(t.metode)}</td>
                    <td className={TD}><LencanaTransaksi status={t.status} /></td>
                    <td className={`${TD} font-mono text-sm whitespace-nowrap text-teks-2`}>{t.paidAt ? formatWaktuSingkat(t.paidAt) : "Belum dibayar"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
