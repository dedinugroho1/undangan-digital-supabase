"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, ImagePlus, Lock, Music, Pause, Play, Sparkles, Trash2, TrendingUp, Upload } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { MiniUndangan } from "@/components/tema/mini-undangan";
import { Banner } from "@/components/ui/banner";
import { Dialog } from "@/components/ui/dialog";
import { Input, Pilihan } from "@/components/ui/input";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { useToast } from "@/components/ui/toast";
import { Tombol, kelasTombol } from "@/components/ui/tombol";
import { gantiLink, gantiTema, hapusMusikUnggahan, unggahMusik } from "@/lib/aksi/editor";
import { cekLink, hapusFoto, pakaiFotoContoh, unggahFoto } from "@/lib/aksi/undangan";
import { kompresFoto } from "@/lib/kompres-foto";
import { LABEL_SECTION, SECTION, urutkanSection, type KunciSection } from "@/lib/section";
import { DAFTAR_TEMA, type SlugTema } from "@/lib/tema/registry";
import type { Foto, KecepatanGulir } from "@/lib/types";
import { BATAS, validasiFoto, validasiSlug } from "@/lib/validasi";
import { Isian, Kelompok, Saklar, TombolIkon } from "./bidang";
import { useEditor } from "./konteks";

export function PanelGaleri() {
  const { u, paket, galeri: foto, setGaleri, muatUlangPratinjau } = useEditor();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [memuat, mulai] = useTransition();
  const [target, setTarget] = useState<Foto | null>(null);
  const batas = paket?.batas_foto ?? BATAS.fotoPerUndangan;
  const sisa = Math.max(0, batas - foto.length);

  function jalankan(kerja: () => Promise<{ error?: string; galeri?: Foto[] }>, sukses: string) {
    setError(null);
    mulai(async () => {
      try {
        const hasil = await kerja();
        if (hasil.galeri) {
          setGaleri(hasil.galeri);
          muatUlangPratinjau();
        }
        if (hasil.error) setError(hasil.error);
        else toast(sukses);
      } catch {
        setError("Koneksi terputus. Coba lagi.");
      } finally {
        setStatus(null);
      }
    });
  }

  function pilihFoto(files: FileList | null) {
    if (!files || files.length === 0) return;
    const dipilih = Array.from(files);
    if (dipilih.length > sisa) return setError(`Galeri paket Anda maksimal ${batas} foto. Anda bisa menambah ${sisa} foto lagi.`);
    jalankan(async () => {
      let terakhir: { error?: string; galeri?: Foto[] } = {};
      for (const [i, asli] of dipilih.entries()) {
        setStatus(`Mengunggah foto ${i + 1} dari ${dipilih.length}...`);
        const file = await kompresFoto(asli);
        if (!file) return { ...terakhir, error: "Berkas ini bukan foto JPG, PNG, atau WEBP yang valid." };
        const salah = validasiFoto(file);
        if (salah) return { ...terakhir, error: salah };
        const data = new FormData();
        data.append("foto", file);
        terakhir = await unggahFoto(u.id, data);
        if (terakhir.galeri) setGaleri(terakhir.galeri);
        if (terakhir.error) return terakhir;
      }
      return terakhir;
    }, "Foto sudah diunggah.");
  }

  return (
    <div className="flex flex-col gap-5">
      <Kelompok
        judul="Galeri foto"
        keterangan={`Paket ${paket?.nama ?? "Basic"}: maksimal ${batas} foto, masing-masing paling besar 2 MB. Foto langsung tersimpan setelah diunggah.`}
        aksi={
          paket?.kode !== "eksklusif" ? (
            <Link href={`/dashboard/undangan/${u.id}/paket`} className="text-sm font-semibold text-aksen hover:underline">
              Tambah kuota
            </Link>
          ) : null
        }
      >
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {foto.map((f, i) => (
            <li key={f.id} className="relative aspect-[4/5] overflow-hidden rounded-xl border border-garis bg-kontras">
              <Image src={f.url} alt={f.is_contoh ? `Foto contoh nomor ${i + 1}` : `Foto galeri nomor ${i + 1}`} fill sizes="180px" className="object-cover" />
              <button
                type="button"
                onClick={() => setTarget(f)}
                disabled={memuat}
                aria-label={`Hapus foto nomor ${i + 1}`}
                className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-teks-2 shadow hover:text-error disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
              >
                <Trash2 size={15} aria-hidden />
              </button>
            </li>
          ))}
          {sisa > 0 ? (
            <li>
              <label
                className={`flex aspect-[4/5] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-garis text-center text-sm text-teks-2 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen ${
                  memuat ? "cursor-wait opacity-60" : "cursor-pointer hover:border-aksen hover:text-aksen"
                }`}
              >
                <ImagePlus size={20} aria-hidden />
                {memuat ? "Memproses..." : "Tambah foto"}
                <span className="font-mono text-xs">sisa {sisa}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={memuat}
                  className="sr-only"
                  onChange={(e) => {
                    pilihFoto(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </li>
          ) : null}
        </ul>
        <div className="mt-3 min-h-5 text-sm" aria-live="polite">
          {status ? <p className="text-teks-2">{status}</p> : null}
          {error ? (
            <p role="alert" className="text-error">
              {error}
            </p>
          ) : null}
        </div>
        {foto.length === 0 ? (
          <Tombol varian="teks" className="text-sm" disabled={memuat} onClick={() => jalankan(() => pakaiFotoContoh(u.id), "Foto contoh sudah dipasang.")}>
            Pakai foto contoh
          </Tombol>
        ) : null}
      </Kelompok>
      <Kelompok judul="Video" keterangan="Tampilkan video prewedding dari YouTube.">
        <Isian kunci="video_url" label="Link YouTube (opsional)" placeholder="https://youtu.be/..." mono inputMode="url" />
      </Kelompok>
      <Kelompok judul="Live streaming" aksi={<LencanaSegera />}>
        <p className="text-sm text-teks-2">Siarkan akad secara langsung untuk keluarga yang berhalangan hadir. Fitur ini sedang disiapkan.</p>
      </Kelompok>
      <Dialog
        terbuka={target !== null}
        onTutup={() => !memuat && setTarget(null)}
        judul="Hapus foto ini?"
        aksi={
          <>
            <Tombol varian="sekunder" onClick={() => setTarget(null)} disabled={memuat}>
              Batal
            </Tombol>
            <Tombol
              memuat={memuat}
              onClick={() => {
                const f = target;
                if (!f) return;
                jalankan(async () => {
                  const hasil = await hapusFoto(u.id, f.id);
                  setTarget(null);
                  return hasil;
                }, "Foto sudah dihapus.");
              }}
            >
              {memuat ? "Menghapus..." : "Hapus"}
            </Tombol>
          </>
        }
      >
        <p>Foto akan dihapus dari galeri undangan dan tidak bisa dikembalikan.</p>
      </Dialog>
    </div>
  );
}

const LABEL_KATEGORI_MUSIK = { islami: "Islami", romantis: "Romantis", instrumental: "Instrumental" } as const;
const DURASI_CONTOH_MS = 15_000;

function putarDariAwal(el: HTMLAudioElement, url: string) {
  el.src = url;
  el.currentTime = 0;
  return el.play();
}

export function PanelMusik() {
  const { u, ubah, paket, musik, terapkan, errors } = useEditor();
  const toast = useToast();
  const audio = useRef<HTMLAudioElement | null>(null);
  const henti = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [diputar, setDiputar] = useState<string | null>(null);
  const [memuat, mulai] = useTransition();
  const bolehPilih = Boolean(paket?.pilih_musik);
  const bolehUnggah = Boolean(paket?.upload_musik);

  useEffect(
    () => () => {
      audio.current?.pause();
      if (henti.current) clearTimeout(henti.current);
    },
    [],
  );

  function hentikan() {
    audio.current?.pause();
    if (henti.current) clearTimeout(henti.current);
    setDiputar(null);
  }

  // Contoh lagu diputar 15 detik pertama, satu lagu dalam satu waktu.
  async function putar(slug: string, berkas: string) {
    if (diputar === slug) return hentikan();
    hentikan();
    const el = audio.current ?? new Audio();
    audio.current = el;
    try {
      await putarDariAwal(el, `/music/${berkas}`);
      setDiputar(slug);
      henti.current = setTimeout(hentikan, DURASI_CONTOH_MS);
    } catch {
      toast("Berkas musik ini belum tersedia di server.", "error");
    }
  }

  function kirimMusik(berkas: File | null) {
    mulai(async () => {
      try {
        let hasil;
        if (berkas) {
          const data = new FormData();
          data.append("musik", berkas);
          hasil = await unggahMusik(u.id, data);
        } else {
          hasil = await hapusMusikUnggahan(u.id);
        }
        if (terapkan(hasil)) toast(berkas ? "Musik tersimpan." : "Musik unggahan dihapus.");
        else toast(hasil.error ?? "Musik belum bisa disimpan.", "error");
      } catch {
        toast("Koneksi terputus. Coba lagi.", "error");
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Kelompok judul="Musik latar" keterangan="Putar contoh 15 detik, lalu pilih lagu untuk undangan Anda.">
        {!bolehPilih ? (
          <div className="mb-4">
            <Banner jenis="info">
              Paket Basic memakai musik bawaan tema. Pilih lagu sendiri tersedia di paket Premium dan Eksklusif.{" "}
              <Link href={`/dashboard/undangan/${u.id}/paket`} className="font-semibold underline">
                Lihat paket
              </Link>
            </Banner>
          </div>
        ) : null}
        <div role="radiogroup" aria-label="Pilihan musik" className="flex flex-col gap-5">
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-garis px-4 py-3 has-[:checked]:border-aksen has-[:checked]:bg-aksen-lembut has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen">
            <input type="radio" name="musik" checked={!u.musik_slug} disabled={!bolehPilih} onChange={() => ubah("musik_slug", null)} className="accent-aksen" />
            <Music size={18} className="text-aksen" aria-hidden />
            <span className="text-sm font-semibold">Musik bawaan tema</span>
          </label>
          {(["islami", "romantis", "instrumental"] as const).map((k) => {
            const daftar = musik.filter((m) => m.kategori === k);
            if (daftar.length === 0) return null;
            return (
              <div key={k}>
                <p className="label-kecil mb-2 text-[11px] text-teks-2">{LABEL_KATEGORI_MUSIK[k]}</p>
                <ul className="flex flex-col gap-2">
                  {daftar.map((m) => (
                    <li key={m.slug} className="flex items-center gap-3 rounded-xl border border-garis px-3 py-2.5 has-[:checked]:border-aksen has-[:checked]:bg-aksen-lembut">
                      <button
                        type="button"
                        onClick={() => putar(m.slug, m.berkas)}
                        aria-label={diputar === m.slug ? `Hentikan ${m.judul}` : `Putar contoh ${m.judul}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-aksen text-white hover:bg-aksen-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen focus-visible:ring-offset-2"
                      >
                        {diputar === m.slug ? <Pause size={16} aria-hidden /> : <Play size={16} className="translate-x-px" aria-hidden />}
                      </button>
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            <span className="truncate">{m.judul}</span>
                            {m.is_trending ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emas/20 px-2 py-0.5 text-[10px] font-bold text-emas-gelap">
                                <TrendingUp size={11} aria-hidden />
                                Trending
                              </span>
                            ) : null}
                          </span>
                          <span className="block truncate text-xs text-teks-2">{m.artis}</span>
                        </span>
                        <input type="radio" name="musik" checked={u.musik_slug === m.slug} disabled={!bolehPilih} onChange={() => ubah("musik_slug", m.slug)} className="accent-aksen" />
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="mt-5 max-w-xs">
          <Input
            id="musik_mulai"
            type="number"
            min={0}
            max={600}
            label="Mulai dari detik ke"
            value={u.musik_mulai}
            onChange={(e) => ubah("musik_mulai", Math.max(0, Math.min(600, Math.round(Number(e.target.value) || 0))))}
            error={errors.musik_mulai || null}
            petunjuk="Lewati intro lagu, misalnya mulai dari detik ke-12."
          />
        </div>
      </Kelompok>

      <Kelompok judul="Unggah musik sendiri" aksi={!bolehUnggah ? <span className="rounded-full bg-gelap px-2.5 py-1 text-[11px] font-semibold text-emas">Eksklusif</span> : null}>
        {bolehUnggah ? (
          <div className="flex flex-wrap items-center gap-3">
            <label className={`${kelasTombol("sekunder", "sm")} cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen ${memuat ? "pointer-events-none opacity-60" : ""}`}>
              <Upload size={16} aria-hidden />
              {memuat ? "Mengunggah..." : u.musik_upload_path ? "Ganti MP3" : "Pilih MP3"}
              <input
                type="file"
                accept="audio/mpeg"
                className="sr-only"
                onChange={(e) => {
                  kirimMusik(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </label>
            {u.musik_upload_path ? (
              <>
                <span className="text-sm text-sukses">Musik unggahan aktif</span>
                <Tombol varian="teks" className="text-sm" disabled={memuat} onClick={() => kirimMusik(null)}>
                  Hapus
                </Tombol>
              </>
            ) : (
              <span className="text-sm text-teks-2">MP3, maksimal 8 MB. Unggahan menggantikan pilihan library.</span>
            )}
          </div>
        ) : (
          <p className="flex items-center gap-2 text-sm text-teks-2">
            <Lock size={15} aria-hidden />
            Unggah lagu favorit Anda sendiri di paket Eksklusif.
          </p>
        )}
      </Kelompok>

      <Kelompok judul="Gulir otomatis" keterangan="Undangan bergulir sendiri setelah dibuka, berhenti saat tamu menyentuh layar.">
        <div className="flex flex-col gap-4">
          <Saklar kunci="auto_scroll" label="Aktifkan gulir otomatis" />
          {u.auto_scroll ? (
            <div className="max-w-xs">
              <Pilihan id="auto_scroll_kecepatan" label="Kecepatan" value={u.auto_scroll_kecepatan} onChange={(e) => ubah("auto_scroll_kecepatan", e.target.value as KecepatanGulir)}>
                <option value="pelan">Pelan</option>
                <option value="normal">Normal</option>
                <option value="cepat">Cepat</option>
              </Pilihan>
            </div>
          ) : null}
        </div>
      </Kelompok>
    </div>
  );
}

export function PanelTema() {
  const { u, paket, terapkan } = useEditor();
  const toast = useToast();
  const [memuat, mulai] = useTransition();
  const [proses, setProses] = useState<SlugTema | null>(null);
  const terkunci = (tier: string) => tier === "premium" && u.status === "aktif" && !paket?.tema_premium;

  function pilih(slug: SlugTema) {
    setProses(slug);
    mulai(async () => {
      try {
        const hasil = await gantiTema(u.id, slug);
        if (terapkan(hasil)) toast("Tema diganti. Semua isian tetap aman.");
        else toast(hasil.error ?? "Tema belum bisa diganti.", "error");
      } catch {
        toast("Koneksi terputus. Coba lagi.", "error");
      } finally {
        setProses(null);
      }
    });
  }

  return (
    <Kelompok judul="Tema" keterangan="Ganti tema kapan saja. Data undangan tidak berubah.">
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {DAFTAR_TEMA.map((t) => {
          const dipakai = u.tema === t.slug;
          const kunci = terkunci(t.tier);
          return (
            <li key={t.slug}>
              <button
                type="button"
                disabled={dipakai || kunci || memuat}
                onClick={() => pilih(t.slug)}
                aria-pressed={dipakai}
                className={`group flex w-full flex-col rounded-2xl p-1.5 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen disabled:cursor-default ${dipakai ? "ring-2 ring-aksen" : "hover:shadow-lembut"}`}
              >
                <span className="relative block aspect-[9/14] overflow-hidden rounded-xl border border-garis">
                  <MiniUndangan tema={t} gulir="hover" />
                  {t.tier === "premium" ? (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-gelap/85 px-2 py-0.5 text-[10px] font-semibold text-emas">
                      <Sparkles size={10} aria-hidden />
                      Premium
                    </span>
                  ) : null}
                  {dipakai ? (
                    <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1 rounded-full bg-aksen py-1 text-xs font-semibold text-white">
                      <Check size={13} aria-hidden />
                      Dipakai
                    </span>
                  ) : null}
                  {kunci ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-gelap/40">
                      <Lock className="text-white" size={22} aria-hidden />
                    </span>
                  ) : null}
                  {proses === t.slug ? <span className="absolute inset-0 animate-pulse bg-white/40" /> : null}
                </span>
                <span className="px-1 pt-2 pb-1 font-serif text-[16px] leading-snug font-semibold">{t.nama}</span>
              </button>
              {kunci ? (
                <Link href={`/dashboard/undangan/${u.id}/paket`} className="px-1 text-xs font-semibold text-aksen hover:underline">
                  Upgrade untuk memakai
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Kelompok>
  );
}

export function PanelPengaturan() {
  const { u, ubah, terapkan } = useEditor();
  const toast = useToast();
  const [slug, setSlug] = useState(u.link_slug);
  const [errorSlug, setErrorSlug] = useState<string | null>(null);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [memuat, mulai] = useTransition();
  const urutan = urutkanSection(u.urutan_section, []);

  function periksaLink() {
    const salah = validasiSlug(slug);
    if (salah) return setErrorSlug(salah);
    mulai(async () => {
      const hasil = await cekLink(slug);
      if (hasil.tersedia) setKonfirmasi(true);
      else setErrorSlug(`${hasil.pesan ?? "Link tidak dapat dipakai."}${hasil.saran.length > 0 ? ` Saran: ${hasil.saran.join(", ")}` : ""}`);
    });
  }

  function simpanLink() {
    mulai(async () => {
      try {
        const hasil = await gantiLink(u.id, slug);
        setKonfirmasi(false);
        if (terapkan(hasil)) toast("Link undangan diganti.");
        else setErrorSlug(hasil.errors?.link_slug ?? hasil.error ?? "Link belum bisa diganti.");
      } catch {
        setErrorSlug("Koneksi terputus. Coba lagi.");
      }
    });
  }

  function geser(i: number, arah: -1 | 1) {
    const baru = [...urutan];
    [baru[i], baru[i + arah]] = [baru[i + arah], baru[i]];
    ubah("urutan_section", baru);
  }

  function alih(k: KunciSection) {
    const sembunyi = u.section_tersembunyi.includes(k);
    ubah("section_tersembunyi", sembunyi ? u.section_tersembunyi.filter((x) => x !== k) : [...u.section_tersembunyi, k]);
  }

  return (
    <div className="flex flex-col gap-5">
      <Kelompok judul="Link undangan" keterangan="Link lama langsung tidak berlaku setelah diganti. Link tamu yang sudah dibagikan ikut berubah.">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex-1">
            <Input
              id="ganti_link"
              label="Link baru"
              value={slug}
              maxLength={40}
              className="font-mono"
              onChange={(e) => {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                setErrorSlug(null);
              }}
              error={errorSlug}
            />
          </div>
          <Tombol varian="sekunder" className="sm:mt-7" disabled={slug === u.link_slug || memuat} memuat={memuat && !konfirmasi} onClick={periksaLink}>
            Ganti link
          </Tombol>
        </div>
      </Kelompok>

      <Kelompok judul="Susunan section" keterangan="Sembunyikan atau ubah urutan section undangan. Pembuka dan penutup selalu tampil.">
        <ol className="flex flex-col gap-2">
          {urutan.map((k, i) => {
            const sembunyi = u.section_tersembunyi.includes(k);
            const segera = k === "live";
            return (
              <li key={k} className={`flex items-center gap-2 rounded-xl border border-garis px-3 py-2 ${sembunyi ? "bg-kontras/60" : "bg-permukaan"}`}>
                <span className="w-6 text-center font-mono text-xs text-teks-2">{i + 1}</span>
                <span className={`flex flex-1 items-center gap-2 text-sm font-medium ${sembunyi ? "text-teks-2 line-through" : ""}`}>
                  {LABEL_SECTION[k]}
                  {segera ? <LencanaSegera /> : null}
                </span>
                <TombolIkon label={`Naikkan ${LABEL_SECTION[k]}`} disabled={i === 0} onClick={() => geser(i, -1)}>
                  <ArrowUp size={16} aria-hidden />
                </TombolIkon>
                <TombolIkon label={`Turunkan ${LABEL_SECTION[k]}`} disabled={i === SECTION.length - 1} onClick={() => geser(i, 1)}>
                  <ArrowDown size={16} aria-hidden />
                </TombolIkon>
                <TombolIkon label={sembunyi ? `Tampilkan ${LABEL_SECTION[k]}` : `Sembunyikan ${LABEL_SECTION[k]}`} disabled={segera} onClick={() => alih(k)}>
                  {sembunyi ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
                </TombolIkon>
              </li>
            );
          })}
        </ol>
      </Kelompok>

      <Dialog
        terbuka={konfirmasi}
        onTutup={() => !memuat && setKonfirmasi(false)}
        judul="Ganti link undangan?"
        aksi={
          <>
            <Tombol varian="sekunder" onClick={() => setKonfirmasi(false)} disabled={memuat}>
              Batal
            </Tombol>
            <Tombol memuat={memuat} onClick={simpanLink}>
              Ganti
            </Tombol>
          </>
        }
      >
        <p>
          Link akan berubah dari <span className="font-mono">/{u.link_slug}</span> menjadi <span className="font-mono">/{slug}</span>. Link lama tidak bisa dibuka lagi.
        </p>
      </Dialog>
    </div>
  );
}
