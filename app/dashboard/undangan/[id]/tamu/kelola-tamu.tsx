"use client";

import { Copy, FileUp, MessageCircle, QrCode, RotateCcw, Search, Trash2, UserPlus } from "lucide-react";
import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { Banner } from "@/components/ui/banner";
import { Dialog } from "@/components/ui/dialog";
import { Input, Pilihan, Textarea } from "@/components/ui/input";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { useToast } from "@/components/ui/toast";
import { Tombol } from "@/components/ui/tombol";
import { hapusTamu, imporTamu, tandaiTerkirim, type BarisImpor, type HasilTamu } from "@/lib/aksi/tamu";
import { formatWaktuSingkat } from "@/lib/format";
import type { Guest } from "@/lib/types";
import { BATAS } from "@/lib/validasi";

type Props = { invitationId: string; tamuAwal: Guest[]; dasarLink: string; templateBawaan: string; aktif: boolean };
type FilterStatus = "semua" | "belum" | "terkirim" | "dibuka";

const EVENT_TEMPLATE = "template-wa-berubah";

// Template pesan disimpan di perangkat (localStorage) per undangan, dibaca lewat useSyncExternalStore agar aman saat hydrate.
function useTemplate(kunci: string) {
  const tersimpan = useSyncExternalStore(
    (ubah) => {
      window.addEventListener(EVENT_TEMPLATE, ubah);
      window.addEventListener("storage", ubah);
      return () => {
        window.removeEventListener(EVENT_TEMPLATE, ubah);
        window.removeEventListener("storage", ubah);
      };
    },
    () => localStorage.getItem(kunci),
    () => null,
  );
  const simpan = (nilai: string | null) => {
    if (nilai === null) localStorage.removeItem(kunci);
    else localStorage.setItem(kunci, nilai);
    window.dispatchEvent(new Event(EVENT_TEMPLATE));
  };
  return [tersimpan, simpan] as const;
}

// CSV sederhana: kolom pertama nama, kolom kedua grup (opsional). Pemisah koma atau titik koma, tanda kutip didukung.
function uraiCsv(teks: string): BarisImpor[] {
  const hasil: BarisImpor[] = [];
  for (const [i, baris] of teks.split(/\r?\n/).entries()) {
    if (!baris.trim()) continue;
    const pemisah = baris.includes(";") && !baris.includes(",") ? ";" : ",";
    const sel: string[] = [];
    let isi = "";
    let kutip = false;
    for (const h of baris) {
      if (h === '"') kutip = !kutip;
      else if (h === pemisah && !kutip) {
        sel.push(isi);
        isi = "";
      } else isi += h;
    }
    sel.push(isi);
    const [nama = "", grup = ""] = sel.map((s) => s.trim());
    if (i === 0 && nama.toLowerCase() === "nama") continue;
    if (nama) hasil.push({ nama, grup });
  }
  return hasil;
}

export function KelolaTamu({ invitationId, tamuAwal, dasarLink, templateBawaan, aktif }: Props) {
  const toast = useToast();
  const [tamu, setTamu] = useState(tamuAwal);
  const [mode, setMode] = useState<"tempel" | "csv">("tempel");
  const [teks, setTeks] = useState("");
  const [grupBaru, setGrupBaru] = useState("");
  const [csv, setCsv] = useState<BarisImpor[] | null>(null);
  const [ditolak, setDitolak] = useState<{ nama: string; error: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cari, setCari] = useState("");
  const [filterGrup, setFilterGrup] = useState("semua");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("semua");
  const [hapus, setHapus] = useState<Guest | null>(null);
  const [memuat, mulai] = useTransition();
  const [templateTersimpan, simpanTemplate] = useTemplate(`template-wa:${invitationId}`);
  const template = templateTersimpan ?? templateBawaan;

  const grup = useMemo(() => [...new Set(tamu.map((t) => t.grup).filter((g): g is string => Boolean(g)))].sort(), [tamu]);
  const tampil = tamu.filter((t) => {
    if (cari && !t.nama.toLowerCase().includes(cari.toLowerCase())) return false;
    if (filterGrup !== "semua" && (t.grup ?? "") !== (filterGrup === "tanpa" ? "" : filterGrup)) return false;
    if (filterStatus === "belum") return !t.dikirim_at;
    if (filterStatus === "terkirim") return Boolean(t.dikirim_at) && !t.dibuka_at;
    if (filterStatus === "dibuka") return Boolean(t.dibuka_at);
    return true;
  });
  const statistik = [
    { label: "Total tamu", nilai: tamu.length },
    { label: "Terkirim", nilai: tamu.filter((t) => t.dikirim_at).length },
    { label: "Dibuka", nilai: tamu.filter((t) => t.dibuka_at).length },
  ];

  const linkTamu = (t: Guest) => `${dasarLink}?tamu=${t.token}`;
  const pesan = (t: Guest) => template.replaceAll("{nama}", t.nama).replaceAll("{link}", linkTamu(t));

  function jalankan(kerja: () => Promise<HasilTamu>, sukses?: (h: HasilTamu) => string | null) {
    setError(null);
    mulai(async () => {
      try {
        const hasil = await kerja();
        if (hasil.tamu) setTamu(hasil.tamu);
        setDitolak(hasil.ditolak ?? []);
        if (hasil.error) setError(hasil.error);
        else {
          const teksSukses = sukses?.(hasil);
          if (teksSukses) toast(teksSukses);
        }
      } catch {
        setError("Koneksi terputus. Coba lagi.");
      }
    });
  }

  function impor() {
    const baris =
      mode === "csv"
        ? (csv ?? [])
        : teks
            .split("\n")
            .map((n) => ({ nama: n.trim(), grup: grupBaru }))
            .filter((b) => b.nama);
    if (baris.length === 0) return setError(mode === "csv" ? "Pilih berkas CSV terlebih dahulu." : "Tempel minimal satu nama tamu.");
    jalankan(
      () => imporTamu(invitationId, baris),
      (h) => {
        if (!h.jumlahDibuat) return null;
        setTeks("");
        setCsv(null);
        return `${h.jumlahDibuat} tamu ditambahkan.`;
      },
    );
  }

  async function salin(t: Guest) {
    try {
      await navigator.clipboard.writeText(linkTamu(t));
      toast(`Link untuk ${t.nama} disalin.`);
    } catch {
      toast("Link belum bisa disalin.", "error");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {!aktif ? <Banner jenis="peringatan">Undangan belum aktif. Tamu yang membuka link akan melihat halaman pratinjau sampai undangan diaktifkan.</Banner> : null}

      <ul className="grid grid-cols-3 gap-3">
        {statistik.map((s) => (
          <li key={s.label} className="rounded-2xl border border-garis bg-permukaan px-4 py-3">
            <p className="font-mono text-[26px] leading-none">{s.nilai}</p>
            <p className="mt-1 text-[13px] text-teks-2">{s.label}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="judul-tambah" className="rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut">
          <h2 id="judul-tambah" className="font-serif text-[22px]">
            Tambah tamu
          </h2>
          <div className="mt-3 inline-flex rounded-full bg-kontras p-1" role="group" aria-label="Cara menambah tamu">
            {(["tempel", "csv"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen ${mode === m ? "bg-permukaan text-aksen shadow" : "text-teks-2"}`}
              >
                {m === "tempel" ? "Tempel nama" : "Impor CSV"}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-4">
            {mode === "tempel" ? (
              <>
                <Textarea id="nama-tamu" label="Nama tamu, satu per baris" rows={5} value={teks} onChange={(e) => setTeks(e.target.value)} placeholder={"Bapak Ahmad dan Keluarga\nIbu Siti Rahma\nSdr. Fajar"} />
                <Input id="grup-tamu" label="Grup (opsional)" list="daftar-grup" maxLength={30} value={grupBaru} onChange={(e) => setGrupBaru(e.target.value)} placeholder="Keluarga, Kantor, Teman SMA" />
                <datalist id="daftar-grup">
                  {grup.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </>
            ) : (
              <div>
                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-garis px-4 py-8 text-center text-sm text-teks-2 hover:border-aksen hover:text-aksen has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen">
                  <FileUp size={22} aria-hidden />
                  {csv ? `${csv.length} nama siap diimpor` : "Pilih berkas CSV"}
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (!f) return;
                      if (f.size > 200_000) return setError("Berkas CSV maksimal 200 KB.");
                      setError(null);
                      setCsv(uraiCsv(await f.text()));
                    }}
                  />
                </label>
                <p className="mt-2 text-[13px] text-teks-2">Kolom pertama nama, kolom kedua grup (opsional). Baris judul &quot;nama&quot; dilewati.</p>
              </div>
            )}
            {error ? <Banner jenis="error">{error}</Banner> : null}
            {ditolak.length > 0 ? (
              <Banner jenis="peringatan">
                {ditolak.length} nama dilewati: {ditolak.map((d) => `${d.nama.slice(0, 30)} (${d.error})`).join(", ")}
              </Banner>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-teks-2">
                Sisa kuota {BATAS.tamuPerUndangan - tamu.length} dari {BATAS.tamuPerUndangan} tamu
              </span>
              <Tombol memuat={memuat} onClick={impor} ikon={<UserPlus size={16} aria-hidden />}>
                Tambahkan
              </Tombol>
            </div>
          </div>
        </section>

        <section aria-labelledby="judul-template" className="rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut">
          <div className="flex items-start justify-between gap-3">
            <h2 id="judul-template" className="font-serif text-[22px]">
              Template pesan WhatsApp
            </h2>
            {templateTersimpan !== null ? (
              <button type="button" onClick={() => simpanTemplate(null)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-semibold text-aksen hover:bg-aksen-lembut focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                <RotateCcw size={14} aria-hidden />
                Pakai bawaan
              </button>
            ) : null}
          </div>
          <div className="mt-3">
            <Textarea
              id="template-wa"
              label="Isi pesan"
              rows={9}
              maxLength={1500}
              value={template}
              onChange={(e) => simpanTemplate(e.target.value)}
              petunjuk={
                <>
                  Gunakan <code className="rounded bg-kontras px-1 font-mono">{"{nama}"}</code> untuk nama tamu dan <code className="rounded bg-kontras px-1 font-mono">{"{link}"}</code> untuk link undangan. Template disimpan di perangkat ini.
                </>
              }
            />
          </div>
        </section>
      </div>

      <section aria-labelledby="judul-daftar" className="rounded-2xl border border-garis bg-permukaan shadow-lembut">
        <div className="flex flex-col gap-3 border-b border-garis px-5 py-4">
          <h2 id="judul-daftar" className="font-serif text-[22px]">
            Daftar tamu
          </h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <label className="relative">
              <span className="sr-only">Cari nama tamu</span>
              <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-teks-2" aria-hidden />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama"
                className="h-11 w-full rounded-md border border-garis bg-permukaan pr-3 pl-10 text-[15px] focus:border-aksen focus:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
              />
            </label>
            <Pilihan id="filter-grup" label="Grup" value={filterGrup} onChange={(e) => setFilterGrup(e.target.value)}>
              <option value="semua">Semua grup</option>
              <option value="tanpa">Tanpa grup</option>
              {grup.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Pilihan>
            <Pilihan id="filter-status" label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}>
              <option value="semua">Semua status</option>
              <option value="belum">Belum dikirim</option>
              <option value="terkirim">Terkirim</option>
              <option value="dibuka">Dibuka</option>
            </Pilihan>
          </div>
        </div>
        {tampil.length === 0 ? (
          <p className="px-5 py-10 text-center text-teks-2">{tamu.length === 0 ? "Belum ada tamu. Tambahkan nama tamu di atas." : "Tidak ada tamu yang cocok."}</p>
        ) : (
          <ul className="divide-y divide-garis">
            {tampil.map((t) => (
              <li key={t.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="break-words">{t.nama}</span>
                    {t.grup ? <span className="rounded-full bg-sage-lembut px-2 py-0.5 text-[11px] font-semibold text-sage">{t.grup}</span> : null}
                  </p>
                  <p className="mt-1 text-[13px] text-teks-2">
                    {t.dibuka_at ? (
                      <span className="font-semibold text-sukses">
                        Dibuka {t.dibuka_kali} kali, terakhir {formatWaktuSingkat(t.dibuka_at)}
                      </span>
                    ) : t.dikirim_at ? (
                      <span className="font-semibold text-peringatan">Terkirim {formatWaktuSingkat(t.dikirim_at)}, belum dibuka</span>
                    ) : (
                      "Belum dikirim"
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(pesan(t))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => jalankan(() => tandaiTerkirim(invitationId, t.id))}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1f8a4c] px-4 text-sm font-semibold text-white hover:bg-[#18703d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen focus-visible:ring-offset-2"
                  >
                    <MessageCircle size={16} aria-hidden />
                    Kirim WA
                    <span className="sr-only"> ke {t.nama}</span>
                  </a>
                  <button type="button" onClick={() => salin(t)} aria-label={`Salin link ${t.nama}`} title="Salin link" className="flex h-9 w-9 items-center justify-center rounded-full text-teks-2 hover:bg-aksen-lembut hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                    <Copy size={16} aria-hidden />
                  </button>
                  <span className="inline-flex h-9 items-center gap-1 rounded-full px-2 text-teks-2/60" title="Kode QR untuk check-in tamu">
                    <QrCode size={16} aria-hidden />
                    <LencanaSegera />
                  </span>
                  <button type="button" onClick={() => setHapus(t)} aria-label={`Hapus ${t.nama}`} title="Hapus tamu" className="flex h-9 w-9 items-center justify-center rounded-full text-teks-2 hover:bg-error/10 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                    <Trash2 size={16} aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog
        terbuka={hapus !== null}
        onTutup={() => !memuat && setHapus(null)}
        judul="Hapus tamu ini?"
        aksi={
          <>
            <Tombol varian="sekunder" onClick={() => setHapus(null)} disabled={memuat}>
              Batal
            </Tombol>
            <Tombol
              memuat={memuat}
              onClick={() => {
                const t = hapus;
                if (!t) return;
                setHapus(null);
                jalankan(() => hapusTamu(invitationId, t.id), () => "Tamu dihapus.");
              }}
            >
              Hapus
            </Tombol>
          </>
        }
      >
        <p>Link pribadi {hapus?.nama} tidak lagi menampilkan nama tamu setelah dihapus.</p>
      </Dialog>
    </div>
  );
}
