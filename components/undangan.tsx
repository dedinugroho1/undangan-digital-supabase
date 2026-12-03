"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { CalendarPlus, Eye, Gift, MailOpen, MapPin, Music, Pause, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Banner } from "@/components/ui/banner";
import { Input, Pilihan, Textarea } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { TombolSalin } from "@/components/ui/tombol-salin";
import { kirimRsvp, kirimUcapan } from "@/lib/aksi/publik";
import { formatJam, formatTanggal, formatWaktuSingkat, namaPasangan } from "@/lib/format";
import type { Foto, Invitation, Kehadiran, Wish } from "@/lib/types";
import { BATAS, validasiPanjang } from "@/lib/validasi";

const Lightbox = dynamic(() => import("@/components/ui/lightbox"), { ssr: false });

// owner_id tidak ikut dikirim ke browser tamu.
type UndanganPublik = Omit<Invitation, "owner_id">;

type Props = {
  undangan: UndanganPublik;
  galeri: Foto[];
  ucapan: Wish[];
  namaTamu: string | null;
  modeContoh?: boolean;
  bannerPreview?: boolean;
  kiriman?: Kiriman;
};

// Data tersembunyi yang ikut dikirim bersama RSVP dan ucapan untuk diperiksa server.
type Kiriman = { slug: string; stempel: string; tokenTamu: string | null };

export function Undangan({ undangan, galeri, ucapan, namaTamu, modeContoh = false, bannerPreview = false, kiriman }: Props) {
  const [terbuka, setTerbuka] = useState(false);
  const musik = useMusik();

  function bukaUndangan() {
    setTerbuka(true);
    musik.mulai();
    window.scrollTo({ top: 0 });
  }

  return (
    <div data-tema={undangan.tema} className="min-h-dvh bg-latar text-[17px] leading-[1.6] text-teks">
      <div className="mx-auto min-h-dvh max-w-[480px] bg-latar sm:border-x sm:border-garis">
        {bannerPreview ? (
          <div role="status" className="sticky top-0 z-20 flex items-start gap-2 border-b border-peringatan/40 bg-kontras px-4 py-3 text-sm leading-snug text-teks">
            <Eye size={20} strokeWidth={1.5} className="shrink-0 text-peringatan" aria-hidden />
            <span>Mode Preview (Belum Aktif). Hanya Anda dan admin yang dapat melihat halaman ini.</span>
          </div>
        ) : null}

        {terbuka ? (
          <IsiUndangan undangan={undangan} galeri={galeri} ucapan={ucapan} namaTamu={namaTamu} modeContoh={modeContoh} kiriman={kiriman} />
        ) : (
          <Sampul undangan={undangan} namaTamu={namaTamu} onBuka={bukaUndangan} />
        )}
      </div>

      {terbuka ? <TombolMusik keadaan={musik.keadaan} onAlih={musik.alih} /> : null}
    </div>
  );
}

function useMusik() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [keadaan, setKeadaan] = useState<"diam" | "putar" | "jeda" | "gagal">("diam");

  useEffect(() => () => audioRef.current?.pause(), []);

  async function putar() {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      setKeadaan("putar");
    } catch {
      setKeadaan("gagal");
    }
  }

  return {
    keadaan,
    mulai() {
      // Berkas musik baru dimuat setelah tamu menekan Buka Undangan.
      if (!audioRef.current) {
        audioRef.current = new Audio("/audio/musik-latar.mp3");
        audioRef.current.loop = true;
      }
      void putar();
    },
    alih() {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) {
        void putar();
      } else {
        audio.pause();
        setKeadaan("jeda");
      }
    },
  };
}

function TombolMusik({ keadaan, onAlih }: { keadaan: "diam" | "putar" | "jeda" | "gagal"; onAlih: () => void }) {
  const gagal = keadaan === "gagal";
  const memutar = keadaan === "putar";
  const label = gagal ? "Musik tidak dapat diputar" : memutar ? "Jeda musik" : "Putar musik";
  return (
    <button
      type="button"
      onClick={onAlih}
      disabled={gagal}
      aria-label={label}
      title={label}
      className="fixed bottom-5 z-30 flex h-12 w-12 items-center justify-center rounded-md border border-garis bg-permukaan text-aksen transition-colors hover:border-aksen active:bg-kontras disabled:cursor-not-allowed disabled:text-teks-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
      style={{ right: "max(1.25rem, calc(50vw - 240px + 1.25rem))" }}
    >
      {gagal ? (
        <VolumeX size={20} strokeWidth={1.5} aria-hidden />
      ) : memutar ? (
        <Pause size={20} strokeWidth={1.5} aria-hidden />
      ) : (
        <Music size={20} strokeWidth={1.5} aria-hidden />
      )}
    </button>
  );
}

function Sampul({ undangan, namaTamu, onBuka }: { undangan: UndanganPublik; namaTamu: string | null; onBuka: () => void }) {
  return (
    <section className="flex min-h-[calc(100dvh-1px)] animate-muncul flex-col items-center justify-center px-8 py-16 text-center">
      <p className="text-sm tracking-[0.2em] text-teks-2 uppercase">Undangan Pernikahan</p>
      <div className="my-6 h-px w-16 bg-aksen-2" aria-hidden />
      <h1 className="font-serif text-[44px] leading-tight font-medium">{namaPasangan(undangan)}</h1>
      {undangan.akad_waktu ? <p className="mt-3 text-teks-2">{formatTanggal(undangan.akad_waktu)}</p> : null}

      <div className="mt-14 w-full rounded-md border border-garis bg-permukaan px-6 py-6">
        <p className="text-sm text-teks-2">Kepada Yth. Bapak/Ibu/Saudara/i</p>
        <p className="mt-2 font-serif text-[28px] leading-snug font-medium break-words">{namaTamu ?? "Tamu Undangan"}</p>
      </div>

      <Tombol onClick={onBuka} className="mt-8" ikon={<MailOpen size={20} strokeWidth={1.5} aria-hidden />}>
        Buka Undangan
      </Tombol>
    </section>
  );
}

function Bagian({ judul, label, children }: { judul: string; label?: string; children: ReactNode }) {
  return (
    <section className="animate-muncul border-t border-garis px-6 py-14">
      {label ? <p className="text-center text-sm tracking-[0.2em] text-teks-2 uppercase">{label}</p> : null}
      <h2 className="mt-2 text-center font-serif text-[32px] leading-tight font-medium">{judul}</h2>
      <div className="mx-auto mt-4 mb-8 h-px w-12 bg-aksen-2" aria-hidden />
      {children}
    </section>
  );
}

function IsiUndangan({ undangan, galeri, ucapan, namaTamu, modeContoh, kiriman }: Omit<Props, "bannerPreview"> & { modeContoh: boolean }) {
  return (
    <div className="pb-24">
      <section className="animate-muncul px-6 pt-16 pb-14 text-center">
        <p className="text-sm tracking-[0.2em] text-teks-2 uppercase">Assalamualaikum Warahmatullahi Wabarakatuh</p>
        <p className="mx-auto mt-6 max-w-[34ch] text-teks-2">
          Dengan memohon rahmat dan ridha Allah, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari pernikahan kami.
        </p>
        <h1 className="mt-8 font-serif text-[44px] leading-tight font-medium">{namaPasangan(undangan)}</h1>
        {undangan.akad_waktu ? <p className="mt-3 text-teks-2">{formatTanggal(undangan.akad_waktu)}</p> : null}
      </section>

      {undangan.akad_waktu ? (
        <Bagian label="Menuju hari bahagia" judul="Hitung Mundur">
          <HitungMundur target={undangan.akad_waktu} />
        </Bagian>
      ) : null}

      <Bagian label="Mempelai" judul="Kedua Mempelai">
        <div className="flex flex-col gap-10 text-center">
          <ProfilMempelai nama={undangan.mempelai1_nama} keterangan="Putra dari" ayah={undangan.mempelai1_ayah} ibu={undangan.mempelai1_ibu} />
          <p className="font-serif text-3xl text-teks-2" aria-hidden>
            dan
          </p>
          <ProfilMempelai nama={undangan.mempelai2_nama} keterangan="Putri dari" ayah={undangan.mempelai2_ayah} ibu={undangan.mempelai2_ibu} />
        </div>
      </Bagian>

      <Bagian label="Waktu dan tempat" judul="Rangkaian Acara">
        <div className="flex flex-col gap-5">
          <KartuAcara judul="Akad Nikah" waktu={undangan.akad_waktu} lokasi={undangan.akad_lokasi} maps={undangan.akad_maps_url} pasangan={namaPasangan(undangan)} />
          <KartuAcara judul="Resepsi" waktu={undangan.resepsi_waktu} lokasi={undangan.resepsi_lokasi} maps={undangan.resepsi_maps_url} pasangan={namaPasangan(undangan)} />
        </div>
      </Bagian>

      <Bagian label="Kenangan" judul="Galeri Foto">
        <Galeri galeri={galeri} />
      </Bagian>

      {undangan.rekening_nomor ? (
        <Bagian label="Tanda kasih" judul="Amplop Digital">
          <p className="mx-auto mb-6 max-w-[34ch] text-center text-teks-2">
            Doa restu Bapak/Ibu sudah sangat berarti. Bila ingin memberi tanda kasih, dapat melalui rekening berikut.
          </p>
          <div className="rounded-md border border-garis bg-permukaan px-5 py-6 text-center">
            <Gift size={20} strokeWidth={1.5} className="mx-auto text-aksen" aria-hidden />
            <p className="mt-3 font-medium">{undangan.rekening_bank}</p>
            <p className="mt-1 font-mono text-base tracking-wide">{undangan.rekening_nomor}</p>
            <p className="mt-1 text-[15px] text-teks-2">a.n. {undangan.rekening_atas_nama}</p>
            <div className="mt-4">
              <TombolSalin teks={undangan.rekening_nomor} label="Salin Nomor" labelAria={`Salin nomor rekening ${undangan.rekening_bank}`} />
            </div>
          </div>
        </Bagian>
      ) : null}

      <Bagian label="Konfirmasi kehadiran" judul="RSVP">
        <FormulirRsvp namaAwal={namaTamu ?? ""} modeContoh={modeContoh} kiriman={kiriman} />
      </Bagian>

      <Bagian label="Doa dan harapan" judul="Buku Ucapan">
        <BukuUcapan awal={ucapan} namaAwal={namaTamu ?? ""} modeContoh={modeContoh} kiriman={kiriman} />
      </Bagian>

      <section className="animate-muncul border-t border-garis px-6 pt-14 text-center">
        <p className="mx-auto max-w-[34ch] text-teks-2">
          Terima kasih atas doa dan kehadiran Bapak/Ibu/Saudara/i. Wassalamualaikum Warahmatullahi Wabarakatuh.
        </p>
        <p className="mt-6 font-serif text-[32px] font-medium">{namaPasangan(undangan)}</p>
      </section>
    </div>
  );
}

function ProfilMempelai({ nama, keterangan, ayah, ibu }: { nama: string | null; keterangan: string; ayah: string | null; ibu: string | null }) {
  const orangTua = [ayah, ibu].filter(Boolean).join(" dan ");
  return (
    <div>
      <h3 className="font-serif text-[28px] leading-tight font-medium">{nama ?? "Nama mempelai belum diisi"}</h3>
      {orangTua ? (
        <p className="mt-2 text-[15px] text-teks-2">
          {keterangan} {orangTua}
        </p>
      ) : null}
    </div>
  );
}

function HitungMundur({ target }: { target: string }) {
  const [sisa, setSisa] = useState<number | null>(null);

  useEffect(() => {
    const hitung = () => setSisa(new Date(target).getTime() - Date.now());
    hitung();
    const jeda = setInterval(hitung, 1000);
    return () => clearInterval(jeda);
  }, [target]);

  if (sisa !== null && sisa <= 0) {
    return <p className="text-center text-teks-2">Acara telah berlangsung</p>;
  }

  const detikTotal = sisa === null ? null : Math.floor(sisa / 1000);
  const satuan = [
    { label: "Hari", nilai: detikTotal === null ? null : Math.floor(detikTotal / 86400) },
    { label: "Jam", nilai: detikTotal === null ? null : Math.floor((detikTotal % 86400) / 3600) },
    { label: "Menit", nilai: detikTotal === null ? null : Math.floor((detikTotal % 3600) / 60) },
    { label: "Detik", nilai: detikTotal === null ? null : detikTotal % 60 },
  ];

  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Hitung mundur menuju Akad Nikah">
      {satuan.map((s) => (
        <div key={s.label} className="rounded-md border border-garis bg-permukaan px-1 py-4 text-center">
          <p className="font-mono text-2xl tabular-nums">{s.nilai === null ? "--" : String(s.nilai).padStart(2, "0")}</p>
          <p className="mt-1 text-[13px] text-teks-2">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function teksIcs(nilai: string) {
  return nilai.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
}

function waktuIcs(tanggal: Date) {
  return tanggal.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function unduhIcs(judul: string, waktu: string, lokasi: string) {
  const mulai = new Date(waktu);
  // Durasi acara tidak disimpan, sehingga kalender memakai perkiraan 2 jam.
  const selesai = new Date(mulai.getTime() + 2 * 60 * 60 * 1000);
  const isi = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Undangan Digital//ID",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${mulai.getTime()}-${judul.replace(/\s+/g, "-").toLowerCase()}@undangan-digital`,
    `DTSTAMP:${waktuIcs(new Date())}`,
    `DTSTART:${waktuIcs(mulai)}`,
    `DTEND:${waktuIcs(selesai)}`,
    `SUMMARY:${teksIcs(judul)}`,
    `LOCATION:${teksIcs(lokasi)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([isi], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${judul.replace(/\s+/g, "-").toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

function KartuAcara({ judul, waktu, lokasi, maps, pasangan }: { judul: string; waktu: string | null; lokasi: string | null; maps: string | null; pasangan: string }) {
  if (!waktu || !lokasi) {
    return (
      <div className="rounded-md border border-dashed border-garis px-5 py-6 text-center text-[15px] text-teks-2">
        Detail {judul} belum diisi.
      </div>
    );
  }
  return (
    <div className="rounded-md border border-garis bg-permukaan px-5 py-6 text-center">
      <h3 className="font-serif text-[26px] font-medium">{judul}</h3>
      <p className="mt-3">{formatTanggal(waktu)}</p>
      <p className="font-mono text-[15px]">Pukul {formatJam(waktu)}</p>
      <p className="mx-auto mt-3 max-w-[32ch] text-[15px] text-teks-2">{lokasi}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {maps ? (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-sm border border-garis bg-permukaan px-3 text-sm font-medium transition-colors hover:border-aksen hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
          >
            <MapPin size={16} strokeWidth={1.5} aria-hidden />
            Buka Google Maps
          </a>
        ) : null}
        <Tombol
          varian="sekunder"
          ukuran="sm"
          onClick={() => unduhIcs(`${judul} ${pasangan}`, waktu, lokasi)}
          ikon={<CalendarPlus size={16} strokeWidth={1.5} aria-hidden />}
        >
          Simpan ke Kalender
        </Tombol>
      </div>
    </div>
  );
}

function Galeri({ galeri }: { galeri: Foto[] }) {
  const [indeks, setIndeks] = useState<number | null>(null);
  const foto = galeri.map((f) => ({
    url: f.url,
    alt: f.is_contoh ? `Foto contoh nomor ${f.urutan}` : `Foto galeri pasangan nomor ${f.urutan}`,
  }));

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {foto.map((f, i) => (
          <button
            key={f.url}
            type="button"
            onClick={() => setIndeks(i)}
            aria-label={`Perbesar ${f.alt}`}
            className="group relative aspect-[4/5] overflow-hidden rounded-md border border-garis focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
          >
            <Image src={f.url} alt={f.alt} fill sizes="(max-width: 480px) 50vw, 230px" className="object-cover transition-opacity group-hover:opacity-90" />
          </button>
        ))}
      </div>
      {indeks !== null ? <Lightbox foto={foto} indeks={indeks} onGanti={setIndeks} onTutup={() => setIndeks(null)} /> : null}
    </>
  );
}

const PILIHAN_HADIR: { nilai: Kehadiran; label: string }[] = [
  { nilai: "hadir", label: "Hadir" },
  { nilai: "tidak_hadir", label: "Tidak Hadir" },
  { nilai: "masih_ragu", label: "Masih Ragu" },
];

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

function CatatanContoh() {
  return <Banner className="mb-5">Ini contoh tema. Formulir tidak bisa diisi dan tidak tersimpan.</Banner>;
}

function FormulirRsvp({ namaAwal, modeContoh, kiriman }: { namaAwal: string; modeContoh: boolean; kiriman?: Kiriman }) {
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

  if (terkirim) {
    return <Banner jenis="sukses">Terima kasih, {nama.trim()}. Konfirmasi kehadiran Anda sudah kami terima.</Banner>;
  }

  return (
    <form onSubmit={kirim} noValidate className="relative">
      {modeContoh ? <CatatanContoh /> : null}
      <fieldset disabled={modeContoh} className="flex flex-col gap-5">
        <legend className="sr-only">Formulir konfirmasi kehadiran</legend>
        <KolomTersembunyi id="rsvp" kiriman={kiriman} />
        {error.umum ? <Banner jenis="error">{error.umum}</Banner> : null}
        <Input id="rsvp-nama" name="nama" label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} maxLength={BATAS.namaTamu} error={error.nama} autoComplete="name" />
        <div role="radiogroup" aria-labelledby="rsvp-kehadiran-label" aria-describedby={error.kehadiran ? "rsvp-kehadiran-error" : undefined}>
          <p id="rsvp-kehadiran-label" className="mb-1.5 text-sm font-medium">
            Konfirmasi kehadiran
          </p>
          <div className="grid grid-cols-3 gap-2">
            {PILIHAN_HADIR.map((p) => (
              <label
                key={p.nilai}
                className={`flex h-11 cursor-pointer items-center justify-center rounded-sm border text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 ${
                  kehadiran === p.nilai ? "border-aksen bg-aksen text-white" : "border-garis bg-permukaan hover:border-aksen"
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
        <Pilihan id="rsvp-jumlah" name="jumlah_tamu" label="Jumlah tamu" value={jumlah} onChange={(e) => setJumlah(e.target.value)} error={error.jumlah}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} orang
            </option>
          ))}
        </Pilihan>
        <Tombol type="submit" memuat={memuat}>
          {memuat ? "Mengirim..." : "Kirim RSVP"}
        </Tombol>
      </fieldset>
    </form>
  );
}

function BukuUcapan({ awal, namaAwal, modeContoh, kiriman }: { awal: Wish[]; namaAwal: string; modeContoh: boolean; kiriman?: Kiriman }) {
  const [daftar, setDaftar] = useState(awal);
  const [nama, setNama] = useState(namaAwal);
  const [pesan, setPesan] = useState("");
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
    <div className="flex flex-col gap-8">
      <form onSubmit={kirim} noValidate className="relative">
        {modeContoh ? <CatatanContoh /> : null}
        <fieldset disabled={modeContoh} className="flex flex-col gap-5">
          <legend className="sr-only">Formulir buku ucapan</legend>
          <KolomTersembunyi id="ucapan" kiriman={kiriman} />
          {error.umum ? <Banner jenis="error">{error.umum}</Banner> : null}
          <Input id="ucapan-nama" name="nama" label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} maxLength={BATAS.namaTamu} error={error.nama} autoComplete="name" />
          <Textarea
            id="ucapan-pesan"
            name="pesan"
            label="Ucapan"
            rows={4}
            value={pesan}
            onChange={(e) => setPesan(e.target.value)}
            error={error.pesan}
            petunjuk={<span className="font-mono">{pesan.length}/{BATAS.ucapan}</span>}
          />
          <Tombol type="submit" memuat={memuat}>
            {memuat ? "Mengirim..." : "Kirim Ucapan"}
          </Tombol>
        </fieldset>
      </form>

      {daftar.length === 0 ? (
        <p className="rounded-md border border-dashed border-garis px-5 py-6 text-center text-[15px] text-teks-2">Belum ada ucapan. Tulis ucapan pertama Anda.</p>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Daftar ucapan">
          {daftar.map((u) => (
            <li key={u.id} className="animate-muncul rounded-md border border-garis bg-permukaan px-5 py-4">
              <p className="font-medium break-words">{u.nama}</p>
              <p className="mt-1 text-[15px] break-words whitespace-pre-line text-teks-2">{u.pesan}</p>
              <p className="mt-2 font-mono text-xs text-teks-2">{formatWaktuSingkat(u.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
