"use client";

import Link from "next/link";
import { Check, FileText, Sparkles, TicketPercent } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Banner } from "@/components/ui/banner";
import { Input } from "@/components/ui/input";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { LencanaTransaksi } from "@/components/ui/lencana-status";
import { Tombol, kelasTombol } from "@/components/ui/tombol";
import { cekKupon, mulaiPembayaran } from "@/lib/aksi/pembayaran";
import { METODE_PEMBAYARAN, formatRupiah, formatWaktuSingkat, namaMetode } from "@/lib/format";
import { TEMA } from "@/lib/tema/registry";
import type { Invitation, Paket, Transaction } from "@/lib/types";

type Props = {
  undangan: Invitation;
  semuaPaket: Paket[];
  riwayat: Transaction[];
  metodeAktif: string[] | null;
  paketAwal: string | null;
  intiLengkap: boolean;
};

// Halaman diperbarui berkala selama menunggu pembayaran, supaya status dari callback Duitku langsung terlihat.
const JEDA_PERIKSA_MS = 5000;

export function PilihPaket({ undangan, semuaPaket, riwayat, metodeAktif, paketAwal, intiLengkap }: Props) {
  const router = useRouter();
  const aktif = undangan.status === "aktif";
  const sekarang = semuaPaket.find((p) => p.kode === undangan.paket);
  const temaPremium = TEMA[undangan.tema].tier === "premium";
  // Undangan aktif hanya bisa naik paket; harga upgrade = selisih harga.
  const pilihan = semuaPaket.map((p) => {
    const terkunci = (temaPremium && !p.tema_premium) || (aktif && (!sekarang || p.harga <= sekarang.harga));
    const harga = aktif && sekarang ? p.harga - sekarang.harga : p.harga;
    return { ...p, terkunci, bayar: harga };
  });
  const bawaan = pilihan.find((p) => p.kode === paketAwal && !p.terkunci) ?? pilihan.find((p) => p.populer && !p.terkunci) ?? pilihan.find((p) => !p.terkunci);
  const [kode, setKode] = useState(bawaan?.kode ?? "");
  const [kupon, setKupon] = useState("");
  const [hasilKupon, setHasilKupon] = useState<{ jumlah: number; diskon: number; pesan: string } | null>(null);
  const [errorKupon, setErrorKupon] = useState<string | null>(null);
  const [metode, setMetode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [memuat, mulai] = useTransition();
  const tagihan = riwayat.find((t) => t.status === "menunggu");
  const dipilih = pilihan.find((p) => p.kode === kode);
  const total = hasilKupon?.jumlah ?? dipilih?.bayar ?? 0;
  const bisaBayar = pilihan.some((p) => !p.terkunci);

  useEffect(() => {
    if (undangan.status !== "menunggu_pembayaran") return;
    const jeda = setInterval(() => document.visibilityState === "visible" && router.refresh(), JEDA_PERIKSA_MS);
    return () => clearInterval(jeda);
  }, [undangan.status, router]);

  function pilihPaket(k: string) {
    setKode(k);
    setHasilKupon(null);
    setErrorKupon(null);
  }

  function pakaiKupon() {
    if (!kupon.trim()) return setErrorKupon("Isi kode kupon.");
    setErrorKupon(null);
    mulai(async () => {
      try {
        const hasil = await cekKupon(undangan.id, kode, kupon);
        if (hasil.error || hasil.jumlah === undefined) {
          setHasilKupon(null);
          setErrorKupon(hasil.error ?? "Kupon tidak berlaku.");
        } else setHasilKupon({ jumlah: hasil.jumlah, diskon: hasil.diskon ?? 0, pesan: hasil.pesan ?? "" });
      } catch {
        setErrorKupon("Koneksi terputus. Coba lagi.");
      }
    });
  }

  function bayar() {
    if (!intiLengkap) return setError("Lengkapi nama mempelai, waktu, dan lokasi acara di editor sebelum membayar.");
    if (!metode) return setError("Pilih metode pembayaran.");
    setError(null);
    mulai(async () => {
      try {
        const hasil = await mulaiPembayaran(undangan.id, metode, kode, hasilKupon ? kupon : "");
        if (hasil.paymentUrl) window.location.assign(hasil.paymentUrl);
        else setError(hasil.error ?? "Tagihan belum bisa dibuat.");
      } catch {
        setError("Koneksi terputus. Coba lagi.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {aktif ? (
        <Banner jenis="sukses">
          Undangan aktif dengan paket {sekarang?.nama}. {undangan.paket === "eksklusif" ? "Semua fitur sudah terbuka." : "Upgrade kapan saja dengan membayar selisih harga."}
        </Banner>
      ) : null}

      {tagihan ? (
        <section className="rounded-2xl border border-peringatan/30 bg-peringatan/5 px-5 py-5">
          <p className="font-semibold">Menunggu pembayaran</p>
          <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-teks-2">Kode pesanan</dt>
            <dd className="font-mono">{tagihan.order_id}</dd>
            <dt className="text-teks-2">Paket</dt>
            <dd>{semuaPaket.find((p) => p.kode === tagihan.paket)?.nama ?? tagihan.paket}</dd>
            <dt className="text-teks-2">Metode</dt>
            <dd>{namaMetode(tagihan.metode)}</dd>
            <dt className="text-teks-2">Jumlah</dt>
            <dd className="font-mono">{formatRupiah(tagihan.jumlah)}</dd>
          </dl>
          <p className="mt-3 text-sm text-teks-2">Status berubah otomatis setelah pembayaran diterima. Tagihan berlaku 60 menit.</p>
          {tagihan.payment_url ? (
            <a href={tagihan.payment_url} className={`${kelasTombol("primer", "md")} mt-4`}>
              Lanjutkan Pembayaran
            </a>
          ) : null}
        </section>
      ) : null}

      {bisaBayar ? (
        <section aria-labelledby="judul-pilih" className="rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut sm:px-6">
          <h2 id="judul-pilih" className="font-serif text-[22px]">
            {aktif ? "Upgrade paket" : "Pilih paket"}
          </h2>
          {temaPremium ? <p className="mt-1 text-sm text-teks-2">Tema {TEMA[undangan.tema].nama} termasuk tema Premium.</p> : null}
          <div role="radiogroup" aria-label="Paket" className="mt-5 grid gap-4 md:grid-cols-3">
            {pilihan.map((p) => {
              const sekarangIni = aktif && p.kode === undangan.paket;
              return (
                <button
                  key={p.kode}
                  type="button"
                  role="radio"
                  aria-checked={kode === p.kode}
                  aria-label={`Paket ${p.nama}`}
                  disabled={p.terkunci}
                  onClick={() => pilihPaket(p.kode)}
                  className={`relative flex flex-col rounded-2xl border px-5 py-5 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen disabled:cursor-not-allowed ${
                    kode === p.kode ? "border-aksen bg-aksen-lembut ring-1 ring-aksen" : p.terkunci ? "border-garis bg-kontras/40 opacity-60" : "border-garis bg-permukaan hover:shadow-lembut"
                  }`}
                >
                  {p.populer ? <span className="absolute -top-3 right-4 rounded-full bg-emas px-3 py-0.5 text-[11px] font-bold text-gelap">Terlaris</span> : null}
                  <span className="flex items-center gap-2 font-serif text-xl font-semibold">
                    {p.kode === "eksklusif" ? <Sparkles size={16} className="text-emas" aria-hidden /> : null}
                    {p.nama}
                  </span>
                  <span className="mt-2 font-mono text-2xl font-semibold text-aksen">{sekarangIni ? "Paket Anda" : formatRupiah(Math.max(0, p.bayar))}</span>
                  {aktif && !p.terkunci ? <span className="text-xs text-teks-2">Selisih dari {formatRupiah(p.harga)}</span> : null}
                  {!aktif && p.harga_coret ? <s className="font-mono text-sm text-teks-2">{formatRupiah(p.harga_coret)}</s> : null}
                  <ul className="mt-3 flex flex-col gap-1 text-sm">
                    {p.fitur.map((f) => (
                      <li key={f} className="flex gap-2">
                        <Check size={15} className="mt-0.5 shrink-0 text-sukses" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold">Kupon</p>
              <div className="mt-2 flex items-start gap-2">
                <div className="flex-1">
                  <Input
                    id="kupon"
                    label="Kode kupon"
                    value={kupon}
                    onChange={(e) => {
                      setKupon(e.target.value.toUpperCase());
                      setHasilKupon(null);
                    }}
                    maxLength={30}
                    className="font-mono uppercase"
                    placeholder="NIKAHHEMAT"
                    error={errorKupon}
                  />
                </div>
                <Tombol varian="sekunder" className="mt-7" onClick={pakaiKupon} disabled={memuat || !kode} ikon={<TicketPercent size={16} aria-hidden />}>
                  Pakai
                </Tombol>
              </div>
              {hasilKupon ? <p className="mt-2 text-sm font-semibold text-sukses">{hasilKupon.pesan}</p> : null}
            </div>

            <div>
              <p className="text-sm font-semibold">Metode pembayaran</p>
              {metodeAktif === null ? (
                <div className="mt-2">
                  <Banner jenis="error">Metode pembayaran belum bisa dimuat. Muat ulang halaman beberapa saat lagi.</Banner>
                </div>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {metodeAktif.map((m) => (
                    <label
                      key={m}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-garis bg-latar px-4 py-3 text-sm has-[:checked]:border-aksen has-[:checked]:bg-aksen-lembut has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen"
                    >
                      <input type="radio" name="metode" value={m} checked={metode === m} onChange={() => setMetode(m)} className="accent-aksen" />
                      <span>
                        {METODE_PEMBAYARAN[m]?.nama ?? m}
                        <span className="block text-xs text-teks-2">{METODE_PEMBAYARAN[m]?.jenis}</span>
                      </span>
                    </label>
                  ))}
                  {metodeAktif.length === 0 ? <p className="text-sm text-teks-2">Belum ada metode Virtual Account atau QRIS yang aktif.</p> : null}
                </div>
              )}
            </div>
          </div>

          {!intiLengkap ? (
            <div className="mt-5">
              <Banner jenis="peringatan">
                Data inti belum lengkap.{" "}
                <Link href={`/dashboard/undangan/${undangan.id}?tab=acara`} className="font-semibold underline">
                  Lengkapi di editor
                </Link>{" "}
                sebelum membayar.
              </Banner>
            </div>
          ) : null}
          {error ? (
            <div className="mt-5">
              <Banner jenis="error">{error}</Banner>
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 border-t border-garis pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-teks-2">Total bayar</p>
              <p className="font-mono text-[28px] leading-tight font-semibold">
                {formatRupiah(total)}
                {hasilKupon ? <s className="ml-2 text-base font-normal text-teks-2">{formatRupiah(dipilih?.bayar ?? 0)}</s> : null}
              </p>
            </div>
            <Tombol varian="emas" ukuran="lg" memuat={memuat} onClick={bayar} disabled={!dipilih || metodeAktif === null || metodeAktif.length === 0}>
              {memuat ? "Membuat tagihan..." : aktif ? "Bayar Upgrade" : "Bayar dan Aktifkan"}
            </Tombol>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="judul-riwayat" className="rounded-2xl border border-garis bg-permukaan shadow-lembut">
        <h2 id="judul-riwayat" className="border-b border-garis px-5 py-4 font-serif text-[22px]">
          Riwayat pembayaran
        </h2>
        {riwayat.length === 0 ? (
          <p className="px-5 py-10 text-center text-teks-2">Belum ada transaksi.</p>
        ) : (
          <ul className="divide-y divide-garis">
            {riwayat.map((t) => (
              <li key={t.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    {t.jenis === "upgrade" ? "Upgrade" : "Aktivasi"} paket {semuaPaket.find((p) => p.kode === t.paket)?.nama ?? t.paket}
                    <LencanaTransaksi status={t.status} />
                  </p>
                  <p className="mt-1 font-mono text-xs text-teks-2">
                    {t.order_id} · {formatWaktuSingkat(t.created_at)} · {namaMetode(t.metode)}
                    {t.kupon ? ` · kupon ${t.kupon}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold">{formatRupiah(t.jumlah)}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-teks-2/70" title="Unduh invoice PDF">
                    <FileText size={15} aria-hidden />
                    Invoice
                    <LencanaSegera />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
