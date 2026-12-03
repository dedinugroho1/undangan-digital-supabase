"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Check, Copy, Pin, Play } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { kirimRsvp, kirimUcapan } from "@/lib/aksi/publik";
import { formatWaktuSingkat } from "@/lib/format";
import { bersihkanTeks } from "@/lib/section";
import type { Foto, Kehadiran, Wish } from "@/lib/types";
import { BATAS, validasiPanjang } from "@/lib/validasi";

const Lightbox = dynamic(() => import("@/components/ui/lightbox"), { ssr: false });

// Data tersembunyi yang ikut dikirim bersama RSVP dan ucapan untuk diperiksa server.
export type Kiriman = { slug: string; stempel: string; tokenTamu: string | null };

// Elemen muncul perlahan dari bawah saat masuk layar.
export function Muncul({ children, className = "", tunda = 0 }: { children: ReactNode; className?: string; tunda?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const amati = new IntersectionObserver(
      ([entri]) => {
        if (entri.isIntersecting) {
          el.dataset.muncul = "ya";
          amati.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    amati.observe(el);
    return () => amati.disconnect();
  }, []);
  return (
    <div ref={ref} data-muncul="" className={className} style={tunda ? { transitionDelay: `${tunda}ms` } : undefined}>
      {children}
    </div>
  );
}

export function HitungMundur({ target }: { target: string }) {
  const [sisa, setSisa] = useState<number | null>(null);

  useEffect(() => {
    const hitung = () => setSisa(new Date(target).getTime() - Date.now());
    hitung();
    const jeda = setInterval(hitung, 1000);
    return () => clearInterval(jeda);
  }, [target]);

  if (sisa !== null && sisa <= 0) {
    return <p className="text-center font-u-judul text-xl">Alhamdulillah, acara telah berlangsung</p>;
  }

  const detik = sisa === null ? null : Math.floor(sisa / 1000);
  const satuan = [
    { label: "Hari", nilai: detik === null ? null : Math.floor(detik / 86400) },
    { label: "Jam", nilai: detik === null ? null : Math.floor((detik % 86400) / 3600) },
    { label: "Menit", nilai: detik === null ? null : Math.floor((detik % 3600) / 60) },
    { label: "Detik", nilai: detik === null ? null : detik % 60 },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5" role="timer" aria-label="Hitung mundur menuju Akad Nikah">
      {satuan.map((s) => (
        <div key={s.label} className="rounded-2xl bg-u-utama px-1 py-4 text-center text-white shadow-lembut ring-1 ring-u-emas/40">
          <p className="font-u-judul text-[28px] leading-none tabular-nums">{s.nilai === null ? "--" : String(s.nilai).padStart(2, "0")}</p>
          <p className="mt-2 text-[12px] tracking-wide opacity-85">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

// Galeri masonry dua kolom; foto dibuka di lightbox yang bisa digeser.
export function Galeri({ galeri }: { galeri: Foto[] }) {
  const [indeks, setIndeks] = useState<number | null>(null);
  const foto = galeri.map((f) => ({ url: f.url, alt: f.is_contoh ? `Foto contoh nomor ${f.urutan}` : `Foto galeri pasangan nomor ${f.urutan}` }));

  return (
    <>
      <div className="columns-2 gap-3">
        {foto.map((f, i) => (
          <button
            key={f.url}
            type="button"
            onClick={() => setIndeks(i)}
            aria-label={`Perbesar ${f.alt}`}
            className="group mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl ring-1 ring-u-garis focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama"
          >
            <Image
              src={f.url}
              alt={f.alt}
              width={480}
              height={i % 3 === 0 ? 640 : 480}
              sizes="(max-width: 480px) 50vw, 230px"
              className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
      {indeks !== null ? <Lightbox foto={foto} indeks={indeks} onGanti={setIndeks} onTutup={() => setIndeks(null)} /> : null}
    </>
  );
}

function useSalin() {
  const [pesan, setPesan] = useState<string | null>(null);
  useEffect(() => {
    if (!pesan) return;
    const jeda = setTimeout(() => setPesan(null), 2000);
    return () => clearTimeout(jeda);
  }, [pesan]);
  async function salin(teks: string) {
    try {
      await navigator.clipboard.writeText(teks);
      setPesan("Tersalin");
    } catch {
      setPesan("Gagal menyalin. Salin manual ya.");
    }
  }
  return { pesan, salin };
}

function Toast({ pesan }: { pesan: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center">
      {pesan ? (
        <span className="inline-flex animate-muncul items-center gap-2 rounded-full bg-gelap px-5 py-2.5 text-sm font-semibold text-white shadow-angkat">
          <Check size={16} strokeWidth={2.2} aria-hidden />
          {pesan}
        </span>
      ) : null}
    </div>
  );
}

// Kartu bergaya kartu ATM untuk rekening dan e-wallet, plus kartu alamat kado.
export function KartuAmplop({
  kartu,
  kado,
}: {
  kartu: { jenis: string; nomor: string; atasNama: string }[];
  kado: { penerima: string; alamat: string } | null;
}) {
  const { pesan, salin } = useSalin();
  return (
    <div className="flex flex-col gap-4">
      {kartu.map((k) => (
        <div key={`${k.jenis}-${k.nomor}`} className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--u-utama),var(--u-utama-gelap))] p-6 text-white shadow-angkat">
          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10" aria-hidden />
          <div className="absolute -bottom-16 -left-6 h-40 w-40 rounded-full bg-white/5" aria-hidden />
          <div className="relative flex items-start justify-between">
            <svg viewBox="0 0 44 34" className="h-8 w-11" aria-hidden>
              <rect x="1" y="1" width="42" height="32" rx="6" fill="#e9cf8a" stroke="#b8892e" />
              <path d="M1 12 H15 M1 22 H15 M29 12 H43 M29 22 H43 M15 1 V33 M29 1 V33" stroke="#b8892e" strokeWidth="1" />
            </svg>
            <p className="font-u-judul text-lg tracking-wide">{k.jenis}</p>
          </div>
          <p className="relative mt-7 font-mono text-[22px] tracking-[0.12em]">{k.nomor.replace(/(.{4})/g, "$1 ").trim()}</p>
          <div className="relative mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] tracking-widest uppercase opacity-75">Atas nama</p>
              <p className="font-semibold">{k.atasNama}</p>
            </div>
            <button
              type="button"
              onClick={() => salin(k.nomor)}
              aria-label={`Salin nomor ${k.jenis}`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Copy size={15} strokeWidth={2} aria-hidden />
              Salin
            </button>
          </div>
        </div>
      ))}
      {kado ? (
        <div className="rounded-3xl bg-u-permukaan p-6 text-left shadow-lembut ring-1 ring-u-garis">
          <p className="font-u-judul text-lg text-u-utama">Kirim Kado</p>
          <p className="mt-2 font-semibold">{kado.penerima}</p>
          <p className="mt-1 text-[15px] leading-relaxed whitespace-pre-line text-u-teks-2">{kado.alamat}</p>
          <button
            type="button"
            onClick={() => salin(`${kado.penerima}\n${kado.alamat}`)}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-u-garis px-4 text-sm font-semibold text-u-utama transition-colors hover:border-u-utama focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama"
          >
            <Copy size={15} strokeWidth={2} aria-hidden />
            Salin Alamat
          </button>
        </div>
      ) : null}
      <Toast pesan={pesan} />
    </div>
  );
}

// Video YouTube dimuat setelah diketuk agar halaman tetap ringan.
export function VideoYoutube({ id }: { id: string }) {
  const [main, setMain] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-gelap shadow-lembut ring-1 ring-u-garis">
      {main ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title="Video pasangan"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setMain(true)} aria-label="Putar video" className="group absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-emas">
          <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill sizes="480px" className="object-cover opacity-80" unoptimized />
          <span className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-u-utama shadow-angkat transition-transform group-hover:scale-110">
            <Play size={26} strokeWidth={2} className="ml-1" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}

const PILIHAN_HADIR: { nilai: Kehadiran; label: string }[] = [
  { nilai: "hadir", label: "Hadir" },
  { nilai: "tidak_hadir", label: "Tidak Hadir" },
  { nilai: "masih_ragu", label: "Masih Ragu" },
];

const LABEL_HADIR: Record<Kehadiran, string> = { hadir: "Hadir", tidak_hadir: "Tidak hadir", masih_ragu: "Masih ragu" };

const KELAS_KONTROL =
  "w-full rounded-xl border border-u-garis bg-white/90 px-4 text-[15px] text-u-teks placeholder:text-u-teks-2/70 focus:border-u-utama focus:outline-none focus-visible:ring-2 focus-visible:ring-u-utama disabled:cursor-not-allowed disabled:opacity-60";

function Bidang({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function KolomTersembunyi({ id, kiriman }: { id: string; kiriman?: Kiriman }) {
  // Kolom honeypot: tidak terlihat oleh manusia, sering diisi oleh bot.
  return (
    <>
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-situs-web`}>Situs web</label>
        <input id={`${id}-situs-web`} name="situs_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {kiriman ? (
        <>
          <input type="hidden" name="slug" value={kiriman.slug} />
          <input type="hidden" name="stempel" value={kiriman.stempel} />
          <input type="hidden" name="tamu" value={kiriman.tokenTamu ?? ""} />
        </>
      ) : null}
    </>
  );
}

function PesanForm({ jenis, children }: { jenis: "sukses" | "error" | "info"; children: ReactNode }) {
  const warna = jenis === "sukses" ? "bg-sukses/10 text-sukses ring-sukses/30" : jenis === "error" ? "bg-error/10 text-error ring-error/30" : "bg-u-latar text-u-teks-2 ring-u-garis";
  return (
    <p role={jenis === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-left text-sm ring-1 ${warna}`}>
      {children}
    </p>
  );
}

function TombolKirim({ memuat, children }: { memuat: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={memuat}
      className="h-12 rounded-full bg-u-utama px-6 font-semibold text-white shadow-lembut transition-colors hover:bg-u-utama-gelap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama focus-visible:ring-offset-2 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

const CATATAN_CONTOH = "Ini contoh tema. Formulir tidak bisa diisi dan tidak tersimpan.";

export function FormulirRsvp({ namaAwal, modeContoh, kiriman }: { namaAwal: string; modeContoh: boolean; kiriman?: Kiriman }) {
  const [nama, setNama] = useState(namaAwal);
  const [kehadiran, setKehadiran] = useState<Kehadiran | "">("");
  const [jumlah, setJumlah] = useState("1");
  const [error, setError] = useState<{ nama?: string; kehadiran?: string; jumlah?: string; umum?: string }>({});
  const [memuat, mulai] = useTransition();
  const [terkirim, setTerkirim] = useState(false);

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errorBaru = {
      nama: nama.trim().length === 0 ? "Isi nama Anda." : (validasiPanjang(nama, BATAS.namaTamu, "Nama") ?? undefined),
      kehadiran: kehadiran === "" ? "Pilih salah satu konfirmasi kehadiran." : undefined,
    };
    setError(errorBaru);
    if (errorBaru.nama || errorBaru.kehadiran || !kiriman) return;
    const data = new FormData(e.currentTarget);
    mulai(async () => {
      try {
        const hasil = await kirimRsvp({}, data);
        if (hasil.ok) setTerkirim(true);
        else setError({ ...hasil.errors, umum: hasil.error });
      } catch {
        setError({ umum: "Koneksi terputus. RSVP belum terkirim, coba lagi." });
      }
    });
  }

  if (terkirim) return <PesanForm jenis="sukses">Terima kasih, {nama.trim()}. Konfirmasi kehadiran Anda sudah kami terima.</PesanForm>;

  return (
    <form onSubmit={kirim} noValidate className="relative rounded-3xl bg-u-permukaan p-6 text-u-teks shadow-lembut ring-1 ring-u-garis">
      <fieldset disabled={modeContoh} className="flex flex-col gap-5">
        <legend className="sr-only">Formulir konfirmasi kehadiran</legend>
        {modeContoh ? <PesanForm jenis="info">{CATATAN_CONTOH}</PesanForm> : null}
        <KolomTersembunyi id="rsvp" kiriman={kiriman} />
        {error.umum ? <PesanForm jenis="error">{error.umum}</PesanForm> : null}
        <Bidang id="rsvp-nama" label="Nama" error={error.nama}>
          <input
            id="rsvp-nama"
            name="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            maxLength={BATAS.namaTamu}
            autoComplete="name"
            aria-invalid={error.nama ? true : undefined}
            aria-describedby={error.nama ? "rsvp-nama-error" : undefined}
            className={`${KELAS_KONTROL} h-12`}
          />
        </Bidang>
        <div role="radiogroup" aria-labelledby="rsvp-kehadiran-label" aria-describedby={error.kehadiran ? "rsvp-kehadiran-error" : undefined} className="text-left">
          <p id="rsvp-kehadiran-label" className="mb-1.5 text-sm font-semibold">
            Konfirmasi kehadiran
          </p>
          <div className="grid grid-cols-3 gap-2">
            {PILIHAN_HADIR.map((p) => (
              <label
                key={p.nilai}
                className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border text-[13px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-u-utama has-[:disabled]:cursor-not-allowed ${
                  kehadiran === p.nilai ? "border-u-utama bg-u-utama text-white" : "border-u-garis bg-white/80 hover:border-u-utama"
                }`}
              >
                <input type="radio" name="kehadiran" value={p.nilai} checked={kehadiran === p.nilai} onChange={() => setKehadiran(p.nilai)} className="sr-only" />
                {p.label}
              </label>
            ))}
          </div>
          {error.kehadiran ? (
            <p id="rsvp-kehadiran-error" role="alert" className="mt-1.5 text-[13px] text-error">
              {error.kehadiran}
            </p>
          ) : null}
        </div>
        <Bidang id="rsvp-jumlah" label="Jumlah tamu" error={error.jumlah}>
          <select id="rsvp-jumlah" name="jumlah_tamu" value={jumlah} onChange={(e) => setJumlah(e.target.value)} className={`${KELAS_KONTROL} h-12`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} orang
              </option>
            ))}
          </select>
        </Bidang>
        <TombolKirim memuat={memuat}>{memuat ? "Mengirim..." : "Kirim Konfirmasi"}</TombolKirim>
      </fieldset>
    </form>
  );
}

const PER_HALAMAN = 5;

export function BukuUcapan({ awal, namaAwal, modeContoh, kiriman }: { awal: Wish[]; namaAwal: string; modeContoh: boolean; kiriman?: Kiriman }) {
  const [daftar, setDaftar] = useState(awal);
  const [tampil, setTampil] = useState(PER_HALAMAN);
  const [nama, setNama] = useState(namaAwal);
  const [pesan, setPesan] = useState("");
  const [kehadiran, setKehadiran] = useState<Kehadiran | "">("");
  const [error, setError] = useState<{ nama?: string; pesan?: string; umum?: string }>({});
  const [memuat, mulai] = useTransition();

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errorBaru = {
      nama: nama.trim().length === 0 ? "Isi nama Anda." : (validasiPanjang(nama, BATAS.namaTamu, "Nama") ?? undefined),
      pesan: pesan.trim().length === 0 ? "Tulis ucapan Anda." : (validasiPanjang(pesan, BATAS.ucapan, "Ucapan") ?? undefined),
    };
    setError(errorBaru);
    if (errorBaru.nama || errorBaru.pesan || !kiriman) return;
    const data = new FormData(e.currentTarget);
    mulai(async () => {
      try {
        const hasil = await kirimUcapan({}, data);
        const baru = hasil.ucapan;
        if (baru) {
          setDaftar((d) => [baru, ...d]);
          setPesan("");
        } else {
          setError({ ...hasil.errors, umum: hasil.error });
        }
      } catch {
        setError({ umum: "Koneksi terputus. Ucapan belum terkirim, coba lagi." });
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={kirim} noValidate className="relative rounded-3xl bg-u-permukaan p-6 text-u-teks shadow-lembut ring-1 ring-u-garis">
        <fieldset disabled={modeContoh} className="flex flex-col gap-5">
          <legend className="sr-only">Formulir buku ucapan</legend>
          {modeContoh ? <PesanForm jenis="info">{CATATAN_CONTOH}</PesanForm> : null}
          <KolomTersembunyi id="ucapan" kiriman={kiriman} />
          {error.umum ? <PesanForm jenis="error">{error.umum}</PesanForm> : null}
          <Bidang id="ucapan-nama" label="Nama" error={error.nama}>
            <input
              id="ucapan-nama"
              name="nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              maxLength={BATAS.namaTamu}
              autoComplete="name"
              aria-invalid={error.nama ? true : undefined}
              aria-describedby={error.nama ? "ucapan-nama-error" : undefined}
              className={`${KELAS_KONTROL} h-12`}
            />
          </Bidang>
          <Bidang id="ucapan-pesan" label="Ucapan dan doa" error={error.pesan}>
            <textarea
              id="ucapan-pesan"
              name="pesan"
              rows={4}
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              maxLength={BATAS.ucapan}
              aria-invalid={error.pesan ? true : undefined}
              aria-describedby={error.pesan ? "ucapan-pesan-error" : undefined}
              className={`${KELAS_KONTROL} py-3 leading-relaxed`}
            />
            <span className="self-end font-mono text-xs text-u-teks-2">
              {pesan.length}/{BATAS.ucapan}
            </span>
          </Bidang>
          <Bidang id="ucapan-kehadiran" label="Kehadiran (opsional)">
            <select id="ucapan-kehadiran" name="kehadiran" value={kehadiran} onChange={(e) => setKehadiran(e.target.value as Kehadiran | "")} className={`${KELAS_KONTROL} h-12`}>
              <option value="">Tidak disebutkan</option>
              {PILIHAN_HADIR.map((p) => (
                <option key={p.nilai} value={p.nilai}>
                  {p.label}
                </option>
              ))}
            </select>
          </Bidang>
          <TombolKirim memuat={memuat}>{memuat ? "Mengirim..." : "Kirim Ucapan"}</TombolKirim>
        </fieldset>
      </form>

      <p className="font-u-judul text-lg">{daftar.length} ucapan</p>
      {daftar.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-u-garis px-5 py-6 text-[15px] opacity-80">Belum ada ucapan. Jadilah yang pertama mendoakan.</p>
      ) : (
        <ul className="flex flex-col gap-3 text-left" aria-label="Daftar ucapan">
          {daftar.slice(0, tampil).map((u) => (
            <li key={u.id} className="animate-muncul rounded-2xl bg-u-permukaan px-5 py-4 text-u-teks shadow-sm ring-1 ring-u-garis">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-u-utama font-u-judul text-white" aria-hidden>
                  {u.nama.trim()[0]?.toUpperCase()}
                </span>
                <p className="font-semibold break-words">{u.nama}</p>
                {u.kehadiran ? (
                  <span className="rounded-full bg-u-latar px-2.5 py-0.5 text-[11px] font-semibold text-u-utama ring-1 ring-u-garis">{LABEL_HADIR[u.kehadiran]}</span>
                ) : null}
                {u.disematkan ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-u-teks-2">
                    <Pin size={12} strokeWidth={2} aria-hidden />
                    Disematkan
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-[15px] leading-relaxed break-words whitespace-pre-line text-u-teks-2">{bersihkanTeks(u.pesan)}</p>
              <p className="mt-2 text-xs text-u-teks-2/80">{formatWaktuSingkat(u.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
      {daftar.length > tampil ? (
        <button
          type="button"
          onClick={() => setTampil((t) => t + PER_HALAMAN)}
          className="mx-auto h-11 rounded-full border border-current/30 px-6 text-sm font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama"
        >
          Muat lebih banyak
        </button>
      ) : null}
    </div>
  );
}
