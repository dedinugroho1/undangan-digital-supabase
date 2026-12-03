"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input, Pilihan, Textarea } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { hapusKoleksi, simpanKoleksi } from "@/lib/aksi/admin";
import { KOLEKSI, type Kolom, type NamaKoleksi, type SkemaKoleksi } from "@/lib/admin/koleksi";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { useAksiAdmin } from "./pakai-aksi";
import { TabelData } from "./tabel-data";

type Baris = Record<string, unknown>;

const LABEL_LAIN: Record<string, string> = { terpakai: "Terpakai" };

function tampilkan(nama: string, k: Kolom | undefined, v: unknown) {
  if (!k) return <span className="font-mono tabular-nums">{String(v ?? "")}</span>;
  if (k.jenis === "benar")
    return v ? <span className="rounded-full bg-sukses/10 px-2.5 py-0.5 text-xs font-semibold text-sukses">Ya</span> : <span className="rounded-full bg-kontras px-2.5 py-0.5 text-xs font-semibold text-teks-2">Tidak</span>;
  if (k.jenis === "pilihan") return k.opsi.find((o) => o.nilai === v)?.label ?? String(v ?? "");
  if (k.jenis === "tanggal") return v ? formatTanggal(String(v)) : "Tanpa batas";
  if (k.jenis === "angka") return <span className="font-mono tabular-nums">{v === null || v === undefined ? "Tanpa batas" : nama.startsWith("harga") ? formatRupiah(Number(v)) : String(v)}</span>;
  if (k.jenis === "daftar") return `${Array.isArray(v) ? v.length : 0} item`;
  return <span className={k.jenis === "teks" && k.mono ? "font-mono text-[13px]" : ""}>{String(v ?? "")}</span>;
}

// Nilai baris database diubah menjadi nilai isian formulir.
function keIsian(skema: SkemaKoleksi, b: Baris | null): Baris {
  return Object.fromEntries(
    Object.entries(skema.kolom).map(([nama, k]) => {
      const v = b?.[nama];
      if (k.jenis === "benar") return [nama, b ? v === true : nama === "aktif"];
      if (k.jenis === "daftar") return [nama, Array.isArray(v) ? v.join("\n") : ""];
      if (k.jenis === "tanggal") return [nama, typeof v === "string" ? v.slice(0, 10) : ""];
      if (k.jenis === "pilihan") return [nama, v ?? k.opsi[0].nilai];
      if (k.jenis === "angka") return [nama, v === null || v === undefined ? (k.kosong ? "" : String(k.min === 0 ? 0 : k.min)) : String(v)];
      return [nama, v ?? ""];
    }),
  );
}

export function EditorKoleksi({ nama, baris, label }: { nama: NamaKoleksi; baris: Baris[]; label: string }) {
  const skema: SkemaKoleksi = KOLEKSI[nama];
  const { proses, jalankan } = useAksiAdmin();
  const [edit, setEdit] = useState<{ kunci: string | null; isian: Baris } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hapus, setHapus] = useState<Baris | null>(null);
  const kunciBaris = (b: Baris) => String(b[skema.kunci]);
  const judulBaris = (b: Baris) => String(b.nama ?? b.judul ?? b.tanya ?? b.kode ?? b[skema.kunci]);

  function buka(b: Baris | null) {
    setErrors({});
    setEdit({ kunci: b ? kunciBaris(b) : null, isian: keIsian(skema, b) });
  }

  function ubah(kolom: string, nilai: unknown) {
    setEdit((e) => (e ? { ...e, isian: { ...e.isian, [kolom]: nilai } } : e));
  }

  function simpan() {
    if (!edit) return;
    jalankan("simpan", () => simpanKoleksi(nama, edit.isian, edit.kunci), edit.kunci ? "Perubahan disimpan." : `${label} ditambahkan.`, (h) => {
      if (h.ok) setEdit(null);
      else setErrors(h.errors ?? {});
    });
  }

  return (
    <>
      <TabelData
        label={`Daftar ${label.toLowerCase()}`}
        baris={baris}
        idBaris={kunciBaris}
        cari={(b) => skema.ringkas.map((k) => String(b[k] ?? "")).join(" ")}
        petunjukCari={`Cari ${label.toLowerCase()}`}
        tambahan={
          skema.bolehBuat ? (
            <Tombol ukuran="sm" onClick={() => buka(null)} ikon={<Plus size={15} aria-hidden />}>
              Tambah {label.toLowerCase()}
            </Tombol>
          ) : undefined
        }
        kolom={skema.ringkas.map((k) => ({
          kunci: k,
          label: skema.kolom[k]?.label ?? LABEL_LAIN[k] ?? k,
          urut: (b: Baris) => (typeof b[k] === "number" ? (b[k] as number) : String(b[k] ?? "")),
          kelas: k === skema.ringkas[0] ? "min-w-40 font-semibold" : "whitespace-nowrap",
          isi: (b: Baris) => tampilkan(k, skema.kolom[k], b[k]),
        }))}
        aksi={(b) => (
          <div className="flex justify-end gap-2">
            <Tombol ukuran="sm" varian="sekunder" disabled={proses !== null} onClick={() => buka(b)} ikon={<Pencil size={14} aria-hidden />} aria-label={`Ubah ${judulBaris(b)}`}>
              Ubah
            </Tombol>
            {skema.bolehHapus ? (
              <button
                type="button"
                disabled={proses !== null}
                onClick={() => setHapus(b)}
                aria-label={`Hapus ${judulBaris(b)}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-garis hover:border-error hover:text-error disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
              >
                <Trash2 size={15} aria-hidden />
              </button>
            ) : null}
          </div>
        )}
      />

      <Dialog
        terbuka={edit !== null}
        onTutup={() => setEdit(null)}
        judul={edit?.kunci ? `Ubah ${label.toLowerCase()}` : `Tambah ${label.toLowerCase()}`}
        aksi={
          <>
            <Tombol varian="sekunder" ukuran="sm" onClick={() => setEdit(null)}>
              Batal
            </Tombol>
            <Tombol ukuran="sm" memuat={proses === "simpan"} onClick={simpan}>
              Simpan
            </Tombol>
          </>
        }
      >
        {edit ? (
          <div className="flex flex-col gap-4 text-teks">
            {edit.kunci && !skema.kunciOtomatis && !(skema.kunci in skema.kolom) ? (
              <p className="text-sm text-teks-2">
                Kode: <span className="font-mono text-teks">{edit.kunci}</span>
              </p>
            ) : null}
            {Object.entries(skema.kolom).map(([n, k]) => {
              const id = `isian-${nama}-${n}`;
              const v = edit.isian[n];
              const err = errors[n];
              if (k.jenis === "benar")
                return (
                  <label key={n} className="flex items-center gap-3 text-[15px]">
                    <input type="checkbox" checked={v === true} onChange={(e) => ubah(n, e.target.checked)} className="h-5 w-5 accent-aksen" />
                    {k.label}
                  </label>
                );
              if (k.jenis === "pilihan")
                return (
                  <Pilihan key={n} id={id} label={k.label} value={String(v)} onChange={(e) => ubah(n, e.target.value)} error={err}>
                    {k.opsi.map((o) => (
                      <option key={o.nilai} value={o.nilai}>
                        {o.label}
                      </option>
                    ))}
                  </Pilihan>
                );
              if (k.jenis === "panjang" || k.jenis === "daftar")
                return (
                  <Textarea key={n} id={id} label={k.label} rows={k.jenis === "daftar" ? 5 : 3} value={String(v)} onChange={(e) => ubah(n, e.target.value)} error={err} petunjuk={k.jenis === "daftar" ? k.petunjuk : undefined} maxLength={k.jenis === "panjang" ? k.maks : undefined} />
                );
              return (
                <Input
                  key={n}
                  id={id}
                  label={k.label}
                  type={k.jenis === "angka" ? "number" : k.jenis === "tanggal" ? "date" : "text"}
                  inputMode={k.jenis === "angka" ? "numeric" : undefined}
                  value={String(v)}
                  onChange={(e) => ubah(n, e.target.value)}
                  error={err}
                  petunjuk={"petunjuk" in k ? k.petunjuk : undefined}
                  disabled={Boolean(edit.kunci) && n === skema.kunci}
                  maxLength={k.jenis === "teks" ? k.maks : undefined}
                  className={k.jenis === "teks" && k.mono ? "font-mono" : ""}
                />
              );
            })}
          </div>
        ) : null}
      </Dialog>

      <Dialog
        terbuka={hapus !== null}
        onTutup={() => setHapus(null)}
        judul={`Hapus ${label.toLowerCase()}?`}
        aksi={
          <>
            <Tombol varian="sekunder" ukuran="sm" onClick={() => setHapus(null)}>
              Batal
            </Tombol>
            <Tombol
              ukuran="sm"
              onClick={() => {
                if (!hapus) return;
                const b = hapus;
                setHapus(null);
                jalankan(kunciBaris(b), () => hapusKoleksi(nama, kunciBaris(b)), `${label} dihapus.`);
              }}
            >
              Hapus
            </Tombol>
          </>
        }
      >
        {hapus ? `${judulBaris(hapus)} dihapus permanen. Bila hanya ingin menyembunyikannya, ubah lalu matikan Aktif.` : null}
      </Dialog>
    </>
  );
}
