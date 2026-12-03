"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, AtSign, CalendarDays, CalendarPlus, Eye, Heart, Home, Images, MailOpen, MapPin, MessageSquareHeart, Radio, Shirt } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { BingkaiOval, HiasanSampul, KelopakJatuh, Lentera, Pembatas, PolaGirih } from "@/components/tema/ornamen";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { formatJam, formatTanggal, namaPasangan } from "@/lib/format";
import { AYAT_BAWAAN, idYoutube, urutkanSection, type KunciSection } from "@/lib/section";
import { KELAS_FONT_TEMA } from "@/lib/tema/font";
import { ambilTema, gayaTema, type TemaUndangan } from "@/lib/tema/registry";
import type { Foto, Invitation, KecepatanGulir, Wish } from "@/lib/types";
import { BukuUcapan, FormulirRsvp, Galeri, HitungMundur, KartuAmplop, Muncul, VideoYoutube, type Kiriman } from "./interaktif";
import { TombolMusik, useMusik } from "./pemutar-musik";
import { AutoScrollButton } from "./tombol-auto-scroll";
import { LABEL_KECEPATAN, useAutoScroll } from "./use-auto-scroll";

// owner_id tidak ikut dikirim ke browser tamu.
export type UndanganPublik = Omit<Invitation, "owner_id">;
export type MediaUndangan = { musik: string | null; cover: string | null; foto1: string | null; foto2: string | null };

type Props = {
  undangan: UndanganPublik;
  galeri: Foto[];
  ucapan: Wish[];
  namaTamu: string | null;
  media: MediaUndangan;
  watermark: boolean;
  modeContoh?: boolean;
  bannerPreview?: boolean;
  kiriman?: Kiriman;
  demo?: { hrefPakai: string };
  // Pratinjau di editor dashboard: langsung terbuka tanpa sampul, musik, dan gulir otomatis.
  pratinjau?: boolean;
};

type Status = "sampul" | "membuka" | "terbuka";

const JEDA_AUTO_MULAI_MS = 1500;

export function Undangan({ undangan, galeri, ucapan, namaTamu, media, watermark, modeContoh = false, bannerPreview = false, kiriman, demo, pratinjau = false }: Props) {
  const tema = ambilTema(undangan.tema);
  const [status, setStatus] = useState<Status>(pratinjau ? "terbuka" : "sampul");
  const musik = useMusik(media.musik, undangan.musik_mulai);
  const gulir = useAutoScroll({ speed: undangan.auto_scroll_kecepatan, pauseOnInteract: true, resumeDelay: 3000 });
  const [modeAuto, setModeAuto] = useState(undangan.auto_scroll);

  // Halaman dikunci selama sampul tampil agar tamu tidak menggulir isi di belakangnya.
  useEffect(() => {
    if (status === "terbuka") return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = "";
    };
  }, [status]);

  function buka() {
    window.scrollTo({ top: 0 });
    setStatus("membuka");
    musik.mulai();
    window.setTimeout(() => setStatus("terbuka"), 900);
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (modeAuto && !kurangiGerak) window.setTimeout(gulir.mulai, JEDA_AUTO_MULAI_MS);
  }

  const { tunda } = gulir;
  const keSection = useCallback(
    (id: string) => {
      tunda();
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [tunda],
  );

  const urutan = urutkanSection(undangan.urutan_section, undangan.section_tersembunyi).filter((k) => adaIsi(k, undangan, galeri, modeContoh));

  return (
    <div style={gayaTema(tema)} className={`${KELAS_FONT_TEMA} relative min-h-dvh bg-u-latar-alt font-u-isi text-[16px] leading-relaxed text-u-teks`}>
      <div className="pointer-events-none fixed inset-0 hidden sm:block" aria-hidden>
        <div className="absolute inset-0" style={{ background: tema.latarAltGambar ?? "var(--u-latar-alt)" }} />
        <PolaGirih className="absolute inset-0 opacity-[0.08]" />
      </div>

      {demo ? <ToolbarDemo tema={tema} hrefPakai={demo.hrefPakai} modeAuto={modeAuto} setModeAuto={setModeAuto} gulir={gulir} /> : null}

      <div className={`relative mx-auto min-h-dvh max-w-[480px] overflow-x-clip bg-u-latar shadow-angkat ${demo ? "pt-14" : ""}`}>
        {bannerPreview ? (
          <div role="status" className="sticky top-0 z-30 flex items-start gap-2 bg-gelap px-4 py-3 text-sm leading-snug text-white">
            <Eye size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-emas" aria-hidden />
            <span>Mode Preview (Belum Aktif). Hanya Anda dan admin yang dapat melihat halaman ini.</span>
          </div>
        ) : null}

        {status !== "sampul" ? (
          <IsiUndangan undangan={undangan} tema={tema} urutan={urutan} galeri={galeri} ucapan={ucapan} namaTamu={namaTamu} media={media} modeContoh={modeContoh} kiriman={kiriman} watermark={watermark} />
        ) : null}

        {status !== "terbuka" ? <Sampul undangan={undangan} tema={tema} namaTamu={namaTamu} cover={media.cover} membuka={status === "membuka"} onBuka={buka} demo={Boolean(demo)} /> : null}
      </div>

      {status === "terbuka" ? (
        <>
          <div className="fixed bottom-24 z-40 flex flex-col items-end gap-2.5" style={{ right: "max(1rem, calc(50vw - 240px + 1rem))" }}>
            <AutoScrollButton keadaan={gulir.keadaan} kecepatan={gulir.kecepatan} onAlih={gulir.alih} onKecepatan={gulir.setKecepatan} />
            <TombolMusik keadaan={musik.keadaan} onAlih={musik.alih} />
          </div>
          <NavBawah urutan={urutan} onPilih={keSection} />
        </>
      ) : null}
    </div>
  );
}

function adaIsi(k: KunciSection, u: UndanganPublik, galeri: Foto[], modeContoh: boolean): boolean {
  switch (k) {
    case "ayat":
      return u.tampilkan_ayat;
    case "cerita":
      return u.cerita.length > 0;
    case "turut":
      return Boolean(u.turut_mengundang?.trim());
    case "video":
      return idYoutube(u.video_url) !== null;
    case "live":
      return modeContoh;
    case "galeri":
      return galeri.length > 0;
    case "amplop":
      return Boolean(u.rekening_nomor || u.ewallet_nomor || u.kado_alamat);
    case "dresscode":
      return Boolean(u.dress_code?.trim());
    default:
      return true;
  }
}

function ToolbarDemo({
  tema,
  hrefPakai,
  modeAuto,
  setModeAuto,
  gulir,
}: {
  tema: TemaUndangan;
  hrefPakai: string;
  modeAuto: boolean;
  setModeAuto: (v: boolean) => void;
  gulir: ReturnType<typeof useAutoScroll>;
}) {
  const kelasPilih = (aktif: boolean) =>
    `h-8 rounded-full px-3 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emas ${aktif ? "bg-white text-gelap" : "text-white/80 hover:text-white"}`;
  return (
    <div className="fixed inset-x-0 top-0 z-[60] bg-gelap/95 text-white backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-5">
        <Link href="/tema" aria-label="Kembali ke katalog tema" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emas">
          <ArrowLeft size={20} strokeWidth={1.75} aria-hidden />
        </Link>
        <p className="hidden min-w-0 truncate font-serif text-lg sm:block">{tema.nama}</p>
        <div className="ml-auto flex items-center gap-1 rounded-full bg-white/10 p-1" role="group" aria-label="Mode gulir">
          <button
            type="button"
            aria-pressed={modeAuto}
            onClick={() => {
              setModeAuto(true);
              gulir.mulai();
            }}
            className={kelasPilih(modeAuto)}
          >
            Auto
          </button>
          <button
            type="button"
            aria-pressed={!modeAuto}
            onClick={() => {
              setModeAuto(false);
              gulir.jeda();
            }}
            className={kelasPilih(!modeAuto)}
          >
            Manual
          </button>
        </div>
        <label className="sr-only" htmlFor="demo-kecepatan">
          Kecepatan gulir
        </label>
        <select
          id="demo-kecepatan"
          value={gulir.kecepatan}
          onChange={(e) => gulir.setKecepatan(e.target.value as KecepatanGulir)}
          className="hidden h-10 rounded-full border border-white/20 bg-transparent px-3 text-[13px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emas sm:block [&>option]:text-gelap"
        >
          {(Object.keys(LABEL_KECEPATAN) as KecepatanGulir[]).map((k) => (
            <option key={k} value={k}>
              {LABEL_KECEPATAN[k]}
            </option>
          ))}
        </select>
        <Link
          href={hrefPakai}
          className="inline-flex h-10 shrink-0 items-center rounded-full bg-emas px-4 text-[13px] font-bold text-gelap transition-colors hover:bg-[#d8b56b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Pakai Tema Ini
        </Link>
      </div>
    </div>
  );
}

function Sampul({
  undangan,
  tema,
  namaTamu,
  cover,
  membuka,
  onBuka,
  demo,
}: {
  undangan: UndanganPublik;
  tema: TemaUndangan;
  namaTamu: string | null;
  cover: string | null;
  membuka: boolean;
  onBuka: () => void;
  demo: boolean;
}) {
  const satu = undangan.mempelai1_panggilan || undangan.mempelai1_nama || "Mempelai";
  const dua = undangan.mempelai2_panggilan || undangan.mempelai2_nama || "Mempelai";
  return (
    <section
      aria-label="Sampul undangan"
      className={`fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[480px] flex-col items-center justify-center overflow-hidden bg-u-latar px-8 text-center transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.7,0,.3,1)] ${
        demo ? "top-14" : "top-0"
      } ${membuka ? "-translate-y-full opacity-0" : ""}`}
    >
      {cover ? (
        <>
          <Image src={cover} alt="" fill priority sizes="480px" className="object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.15),var(--u-latar)_88%)]" aria-hidden />
        </>
      ) : null}
      <HiasanSampul ornamen={tema.ornamen} />
      <div className="relative animate-naik">
        <p className="text-[12px] font-semibold tracking-[0.35em] text-u-teks-2 uppercase">The Wedding of</p>
        <h1 className="mt-5 font-u-nama text-[64px] leading-[0.95] text-u-utama">
          {satu}
          <span className="my-1 block text-[40px] text-u-emas" aria-hidden>
            &amp;
          </span>
          <span className="sr-only"> dan </span>
          {dua}
        </h1>
        {undangan.akad_waktu ? <p className="mt-5 font-u-judul text-[15px] tracking-[0.2em] uppercase">{formatTanggal(undangan.akad_waktu, undangan.zona_waktu)}</p> : null}
        <div className="mx-auto mt-9 w-full max-w-[300px] rounded-3xl border border-white/60 bg-white/55 px-6 py-5 shadow-lembut backdrop-blur-md">
          <p className="text-[13px] text-u-teks-2">Kepada Yth. Bapak/Ibu/Saudara/i</p>
          <p className="mt-1.5 font-u-judul text-[22px] leading-snug break-words text-u-teks">{namaTamu ?? "Tamu Undangan"}</p>
          <p className="mt-2 text-[11px] text-u-teks-2">Mohon maaf bila ada kesalahan penulisan nama dan gelar</p>
        </div>
        <button
          type="button"
          onClick={onBuka}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-u-utama px-7 font-semibold text-white shadow-angkat transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-emas focus-visible:ring-offset-2"
        >
          <MailOpen size={18} strokeWidth={1.75} aria-hidden />
          Buka Undangan
        </button>
      </div>
    </section>
  );
}

function JudulBagian({ label, judul, tema }: { label: string; judul: string; tema: TemaUndangan }) {
  return (
    <Muncul className="mb-9 flex flex-col items-center text-center">
      <p className="text-[12px] font-semibold tracking-[0.3em] uppercase opacity-80">{label}</p>
      <h2 className="mt-2 font-u-judul text-[32px] leading-tight">{judul}</h2>
      <Pembatas ornamen={tema.ornamen} className="mt-3" />
    </Muncul>
  );
}

function Bagian({ id, alt, tema, children }: { id?: string; alt: boolean; tema: TemaUndangan; children: ReactNode }) {
  const gelap = alt && tema.altGelap;
  return (
    <section
      id={id}
      className={`relative scroll-mt-4 overflow-hidden px-6 py-16 ${gelap ? "text-u-teks-alt" : "text-u-teks"}`}
      style={alt ? { background: tema.latarAltGambar ?? "var(--u-latar-alt)" } : undefined}
    >
      {alt && tema.ornamen === "emerald" ? <PolaGirih className="pointer-events-none absolute inset-0 opacity-[0.07]" /> : null}
      <div className="relative">{children}</div>
    </section>
  );
}

function FotoMempelai({ url, nama, tema }: { url: string | null; nama: string; tema: TemaUndangan }) {
  const bentuk = { emerald: "rounded-t-full", bloom: "rounded-[50%]", editorial: "rounded-md", olive: "rounded-full" }[tema.ornamen];
  return (
    <div className={`relative mx-auto ${tema.ornamen === "olive" ? "aspect-square" : "aspect-[3/4]"} w-44`}>
      <div className={`absolute inset-0 overflow-hidden ${bentuk} bg-u-latar-alt ring-2 ring-u-emas ring-offset-4 ring-offset-transparent`}>
        {url ? (
          <Image src={url} alt={`Foto ${nama}`} fill sizes="176px" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center font-u-nama text-[72px] text-u-emas" aria-hidden>
            {nama.trim()[0]}
          </span>
        )}
      </div>
      {tema.ornamen === "bloom" ? <BingkaiOval className="absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)]" /> : null}
      {tema.ornamen === "editorial" ? <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-md border border-u-emas -z-10" aria-hidden /> : null}
    </div>
  );
}

function ProfilMempelai({
  nama,
  panggilan,
  keterangan,
  ayah,
  ibu,
  instagram,
  foto,
  tema,
}: {
  nama: string | null;
  panggilan: string | null;
  keterangan: string;
  ayah: string | null;
  ibu: string | null;
  instagram: string | null;
  foto: string | null;
  tema: TemaUndangan;
}) {
  const orangTua = [ayah, ibu].filter(Boolean).join(" dan ");
  const tampil = nama ?? "Nama mempelai";
  return (
    <Muncul className="text-center">
      <FotoMempelai url={foto} nama={panggilan || tampil} tema={tema} />
      <p className="mt-6 font-u-nama text-[44px] leading-none text-u-utama">{panggilan || tampil}</p>
      <h3 className="mt-2 font-u-judul text-xl">{tampil}</h3>
      {orangTua ? (
        <p className="mx-auto mt-2 max-w-[30ch] text-[15px] opacity-80">
          {keterangan} {orangTua}
        </p>
      ) : null}
      {instagram ? (
        <a
          href={`https://instagram.com/${instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full border border-u-garis px-4 text-sm font-semibold text-u-utama hover:border-u-utama focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama"
        >
          <AtSign size={15} strokeWidth={2} aria-hidden />
          {instagram}
        </a>
      ) : null}
    </Muncul>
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

function KartuAcara({ judul, waktu, lokasi, maps, undangan }: { judul: string; waktu: string | null; lokasi: string | null; maps: string | null; undangan: UndanganPublik }) {
  if (!waktu || !lokasi) {
    return <div className="rounded-3xl border border-dashed border-u-garis px-5 py-6 text-[15px] opacity-80">Detail {judul} belum diisi.</div>;
  }
  return (
    <Muncul className="rounded-3xl bg-u-permukaan px-6 py-7 text-u-teks shadow-lembut ring-1 ring-u-garis">
      <CalendarDays size={26} strokeWidth={1.5} className="mx-auto text-u-emas" aria-hidden />
      <h3 className="mt-3 font-u-judul text-[26px] text-u-utama">{judul}</h3>
      <p className="mt-3 font-semibold">{formatTanggal(waktu, undangan.zona_waktu)}</p>
      <p className="text-[15px] text-u-teks-2">Pukul {formatJam(waktu, undangan.zona_waktu)} sampai selesai</p>
      <p className="mx-auto mt-4 max-w-[32ch] text-[15px] text-u-teks-2">{lokasi}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        {maps ? (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-u-utama px-4 text-sm font-semibold text-white transition-colors hover:bg-u-utama-gelap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama focus-visible:ring-offset-2"
          >
            <MapPin size={16} strokeWidth={1.75} aria-hidden />
            Buka Maps
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => unduhIcs(`${judul} ${namaPasangan(undangan)}`, waktu, lokasi)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-u-garis px-4 text-sm font-semibold text-u-utama transition-colors hover:border-u-utama focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama"
        >
          <CalendarPlus size={16} strokeWidth={1.75} aria-hidden />
          Simpan Tanggal
        </button>
      </div>
    </Muncul>
  );
}

type PropsIsi = {
  undangan: UndanganPublik;
  tema: TemaUndangan;
  urutan: KunciSection[];
  galeri: Foto[];
  ucapan: Wish[];
  namaTamu: string | null;
  media: MediaUndangan;
  modeContoh: boolean;
  kiriman?: Kiriman;
  watermark: boolean;
};

function IsiUndangan({ undangan, tema, urutan, galeri, ucapan, namaTamu, media, modeContoh, kiriman, watermark }: PropsIsi) {
  const u = undangan;
  const isi: Record<KunciSection, () => ReactNode> = {
    ayat: () => {
      const bawaan = !u.ayat_teks?.trim();
      return (
        <Muncul className="mx-auto max-w-[36ch] text-center">
          {tema.ornamen === "emerald" ? (
            <div className="mb-6 flex justify-center gap-10" aria-hidden>
              <Lentera className="h-20 w-8 origin-top animate-ayun" />
              <Lentera className="h-20 w-8 origin-top animate-ayun [animation-delay:-1.6s]" />
            </div>
          ) : null}
          {bawaan ? (
            <p lang="ar" dir="rtl" className="font-u-arab text-[24px] leading-[2.1] text-u-emas">
              {AYAT_BAWAAN.arab}
            </p>
          ) : null}
          <p className="mt-5 font-italik text-[19px] leading-relaxed italic">{bawaan ? AYAT_BAWAAN.arti : u.ayat_teks}</p>
          <p className="mt-4 text-[12px] font-semibold tracking-[0.25em] uppercase opacity-80">{bawaan ? AYAT_BAWAAN.sumber : u.ayat_sumber}</p>
        </Muncul>
      );
    },
    mempelai: () => (
      <>
        <JudulBagian label="Bismillahirrahmanirrahim" judul="Kedua Mempelai" tema={tema} />
        <Muncul className="mx-auto mb-12 max-w-[34ch] text-center text-[15px] opacity-85">
          Dengan memohon rahmat dan ridha Allah Subhanahu wa Ta&apos;ala, kami bermaksud menyelenggarakan pernikahan putra-putri kami:
        </Muncul>
        <div className="flex flex-col gap-12">
          <ProfilMempelai nama={u.mempelai1_nama} panggilan={u.mempelai1_panggilan} keterangan="Putra dari" ayah={u.mempelai1_ayah} ibu={u.mempelai1_ibu} instagram={u.mempelai1_instagram} foto={media.foto1} tema={tema} />
          <p className="text-center font-u-nama text-[56px] leading-none text-u-emas" aria-hidden>
            &amp;
          </p>
          <ProfilMempelai nama={u.mempelai2_nama} panggilan={u.mempelai2_panggilan} keterangan="Putri dari" ayah={u.mempelai2_ayah} ibu={u.mempelai2_ibu} instagram={u.mempelai2_instagram} foto={media.foto2} tema={tema} />
        </div>
      </>
    ),
    cerita: () => (
      <>
        <JudulBagian label="Perjalanan kami" judul="Cerita Cinta" tema={tema} />
        <ol className="relative mx-auto max-w-sm border-l border-current/30 pl-7 text-left">
          {u.cerita.map((c, i) => (
            <li key={`${c.judul}-${i}`} className="relative mb-9 last:mb-0">
              <span className="absolute top-1 -left-[35px] flex h-4 w-4 items-center justify-center rounded-full bg-u-emas ring-4 ring-current/10" aria-hidden />
              <Muncul>
                <p className="text-[12px] font-semibold tracking-[0.2em] uppercase opacity-80">{c.waktu}</p>
                <h3 className="mt-1 font-u-judul text-xl">{c.judul}</h3>
                <p className="mt-2 text-[15px] leading-relaxed opacity-85">{c.isi}</p>
              </Muncul>
            </li>
          ))}
        </ol>
      </>
    ),
    acara: () => (
      <>
        <JudulBagian label="Save the date" judul="Waktu dan Tempat" tema={tema} />
        {u.akad_waktu ? (
          <Muncul className="mb-8">
            <HitungMundur target={u.akad_waktu} />
          </Muncul>
        ) : null}
        <div className="flex flex-col gap-5 text-center">
          <KartuAcara judul="Akad Nikah" waktu={u.akad_waktu} lokasi={u.akad_lokasi} maps={u.akad_maps_url} undangan={u} />
          <KartuAcara judul="Resepsi" waktu={u.resepsi_waktu} lokasi={u.resepsi_lokasi} maps={u.resepsi_maps_url} undangan={u} />
          {u.acara_tambahan.map((a, i) => (
            <KartuAcara key={`${a.nama}-${i}`} judul={a.nama} waktu={a.waktu} lokasi={a.lokasi} maps={a.maps_url || null} undangan={u} />
          ))}
        </div>
      </>
    ),
    turut: () => (
      <>
        <JudulBagian label="Dengan hormat" judul="Turut Mengundang" tema={tema} />
        <Muncul>
          <ul className="flex flex-col gap-1.5 text-center text-[15px]">
            {(u.turut_mengundang ?? "")
              .split("\n")
              .map((b) => b.trim())
              .filter(Boolean)
              .map((b) => (
                <li key={b}>{b}</li>
              ))}
          </ul>
        </Muncul>
      </>
    ),
    video: () => {
      const id = idYoutube(u.video_url);
      return (
        <>
          <JudulBagian label="Momen kami" judul="Video" tema={tema} />
          <Muncul>{id ? <VideoYoutube id={id} /> : null}</Muncul>
        </>
      );
    },
    live: () => (
      <>
        <JudulBagian label="Saksikan dari jauh" judul="Live Streaming" tema={tema} />
        <Muncul className="rounded-3xl bg-u-permukaan px-6 py-8 text-center text-u-teks shadow-lembut ring-1 ring-u-garis">
          <Radio size={28} strokeWidth={1.5} className="mx-auto text-u-utama" aria-hidden />
          <LencanaSegera className="mt-3" />
          <p className="mt-3 text-[15px] text-u-teks-2">Tamu yang berhalangan hadir bisa menyaksikan akad secara langsung dari undangan ini.</p>
        </Muncul>
      </>
    ),
    galeri: () => (
      <>
        <JudulBagian label="Kenangan" judul="Galeri" tema={tema} />
        <Muncul>
          <Galeri galeri={galeri} />
        </Muncul>
      </>
    ),
    amplop: () => {
      const kartu = [
        ...(u.rekening_nomor ? [{ jenis: u.rekening_bank ?? "Rekening", nomor: u.rekening_nomor, atasNama: u.rekening_atas_nama ?? "" }] : []),
        ...(u.ewallet_nomor ? [{ jenis: u.ewallet_nama ?? "E-Wallet", nomor: u.ewallet_nomor, atasNama: u.ewallet_atas_nama ?? "" }] : []),
      ];
      return (
        <>
          <JudulBagian label="Tanda kasih" judul="Amplop Digital" tema={tema} />
          <Muncul className="mx-auto mb-8 max-w-[34ch] text-center text-[15px] opacity-85">
            Doa restu Anda adalah karunia yang sangat berarti. Bila ingin memberi tanda kasih, dapat melalui:
          </Muncul>
          <Muncul>
            <KartuAmplop kartu={kartu} kado={u.kado_alamat ? { penerima: u.kado_penerima ?? namaPasangan(u), alamat: u.kado_alamat } : null} />
          </Muncul>
        </>
      );
    },
    dresscode: () => (
      <>
        <JudulBagian label="Busana" judul="Dress Code" tema={tema} />
        <Muncul className="mx-auto max-w-[34ch] text-center">
          <Shirt size={30} strokeWidth={1.5} className="mx-auto text-u-emas" aria-hidden />
          <p className="mt-3 text-[15px] leading-relaxed">{u.dress_code}</p>
        </Muncul>
      </>
    ),
    rsvp: () => (
      <>
        <JudulBagian label="Konfirmasi kehadiran" judul="RSVP" tema={tema} />
        <Muncul>
          <FormulirRsvp namaAwal={namaTamu ?? ""} modeContoh={modeContoh} kiriman={kiriman} />
        </Muncul>
      </>
    ),
    ucapan: () => (
      <>
        <JudulBagian label="Doa dan harapan" judul="Buku Ucapan" tema={tema} />
        <BukuUcapan awal={ucapan} namaAwal={namaTamu ?? ""} modeContoh={modeContoh} kiriman={kiriman} />
      </>
    ),
  };

  // Section bergantian warna latar; salam pembuka memakai latar utama.
  return (
    <div className="animate-pudar-masuk pb-28">
      <section id="pembuka" className="relative overflow-hidden px-6 pt-20 pb-16 text-center">
        <HiasanSampul ornamen={tema.ornamen} ringan />
        <Muncul className="relative">
          <p className="text-[12px] font-semibold tracking-[0.3em] text-u-teks-2 uppercase">Assalamualaikum Warahmatullahi Wabarakatuh</p>
          <p className="mx-auto mt-10 font-u-nama text-[60px] leading-[0.95] text-u-utama">
            {u.mempelai1_panggilan || u.mempelai1_nama}
            <span className="block text-[36px] text-u-emas">&amp;</span>
            {u.mempelai2_panggilan || u.mempelai2_nama}
          </p>
          {u.akad_waktu ? <p className="mt-6 font-u-judul tracking-[0.2em] uppercase">{formatTanggal(u.akad_waktu, u.zona_waktu)}</p> : null}
        </Muncul>
        {tema.ornamen === "bloom" ? <KelopakJatuh /> : null}
      </section>

      {urutan.map((k, i) => (
        <Bagian key={k} id={k} alt={i % 2 === 0} tema={tema}>
          {isi[k]()}
        </Bagian>
      ))}

      <section className="relative overflow-hidden px-6 pt-16 pb-10 text-center">
        <HiasanSampul ornamen={tema.ornamen} ringan />
        <Muncul className="relative">
          <p className="mx-auto max-w-[34ch] text-[15px] leading-relaxed text-u-teks-2">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
          </p>
          <p className="mt-6 text-[12px] font-semibold tracking-[0.3em] uppercase">Wassalamualaikum Warahmatullahi Wabarakatuh</p>
          <p className="mt-8 text-[13px] text-u-teks-2">Kami yang berbahagia</p>
          <p className="mt-2 font-u-nama text-[48px] leading-none text-u-utama">{namaPasangan(u).replace(" dan ", " & ")}</p>
        </Muncul>
        {watermark ? (
          <Link href="/" className="relative mt-14 inline-flex rounded-full px-3 py-1 text-[12px] text-u-teks-2 hover:text-u-utama focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama">
            Dibuat dengan Undangan Digital
          </Link>
        ) : null}
      </section>
    </div>
  );
}

const IKON_NAV: Partial<Record<KunciSection, { ikon: typeof Home; label: string }>> = {
  mempelai: { ikon: Heart, label: "Mempelai" },
  acara: { ikon: CalendarDays, label: "Acara" },
  galeri: { ikon: Images, label: "Galeri" },
  ucapan: { ikon: MessageSquareHeart, label: "Ucapan" },
};

function NavBawah({ urutan, onPilih }: { urutan: KunciSection[]; onPilih: (id: string) => void }) {
  const item = [{ id: "pembuka", ikon: Home, label: "Beranda" }, ...urutan.filter((k) => IKON_NAV[k]).map((k) => ({ id: k, ...IKON_NAV[k]! }))];
  const [aktif, setAktif] = useState("pembuka");
  const daftarId = item.map((i) => i.id).join(",");

  useEffect(() => {
    const amati = new IntersectionObserver(
      (entri) => {
        const terlihat = entri.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (terlihat) setAktif(terlihat.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );
    daftarId.split(",").forEach((id) => {
      const el = document.getElementById(id);
      if (el) amati.observe(el);
    });
    return () => amati.disconnect();
  }, [daftarId]);

  return (
    <nav aria-label="Navigasi undangan" className="fixed bottom-4 left-1/2 z-40 w-[min(440px,calc(100%-2rem))] -translate-x-1/2">
      <ul className="flex items-center justify-between rounded-full bg-u-permukaan/90 px-2 py-1.5 shadow-angkat ring-1 ring-u-garis backdrop-blur-md">
        {item.map((i) => (
          <li key={i.id}>
            <button
              type="button"
              onClick={() => onPilih(i.id)}
              aria-label={i.label}
              aria-current={aktif === i.id ? "true" : undefined}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama ${
                aktif === i.id ? "bg-u-utama text-white" : "text-u-teks-2 hover:text-u-utama"
              }`}
            >
              <i.ikon size={20} strokeWidth={1.75} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
