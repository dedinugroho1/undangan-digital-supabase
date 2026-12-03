"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { unggahFotoKhusus } from "@/lib/aksi/editor";
import { kompresFoto } from "@/lib/kompres-foto";
import type { Invitation } from "@/lib/types";
import { validasiFoto } from "@/lib/validasi";
import { useEditor } from "./konteks";

// Komponen isian editor yang langsung terhubung ke autosave.

export function Kelompok({ judul, keterangan, aksi, children }: { judul: string; keterangan?: ReactNode; aksi?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut sm:px-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-[22px] leading-tight">{judul}</h2>
          {keterangan ? <p className="mt-1 text-sm text-teks-2">{keterangan}</p> : null}
        </div>
        {aksi}
      </div>
      {children}
    </section>
  );
}

type KolomTeks = { [K in keyof Invitation]: Invitation[K] extends string | null ? K : never }[keyof Invitation];

type PropsIsian = { kunci: KolomTeks; label: string; maks?: number; banyakBaris?: number; petunjuk?: ReactNode; placeholder?: string; mono?: boolean; inputMode?: "numeric" | "url" | "text" };

export function Isian({ kunci, label, maks, banyakBaris, petunjuk, placeholder, mono, inputMode }: PropsIsian) {
  const { u, ubah, errors } = useEditor();
  const nilai = (u[kunci] as string | null) ?? "";
  const umum = { id: kunci, label, value: nilai, maxLength: maks, petunjuk, placeholder, error: errors[kunci] || null, className: mono ? "font-mono" : "" };
  return banyakBaris ? (
    <Textarea {...umum} rows={banyakBaris} onChange={(e) => ubah(kunci, e.target.value)} />
  ) : (
    <Input {...umum} inputMode={inputMode} onChange={(e) => ubah(kunci, e.target.value)} />
  );
}

export function Saklar({ kunci, label, keterangan }: { kunci: "tampilkan_ayat" | "auto_scroll"; label: string; keterangan?: string }) {
  const { u, ubah } = useEditor();
  const nyala = u[kunci];
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-garis bg-latar px-4 py-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {keterangan ? <span className="mt-0.5 block text-[13px] text-teks-2">{keterangan}</span> : null}
      </span>
      <input type="checkbox" role="switch" checked={nyala} onChange={(e) => ubah(kunci, e.target.checked)} className="peer sr-only" />
      <span aria-hidden className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${nyala ? "bg-aksen" : "bg-garis"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${nyala ? "translate-x-[22px]" : "translate-x-0.5"}`} />
      </span>
    </label>
  );
}

const BASIS_GALERI = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/galeri/`;
const KOLOM_FOTO = { cover: "cover_path", mempelai1: "mempelai1_foto_path", mempelai2: "mempelai2_foto_path" } as const;

export function UnggahFoto({ jenis, label, bentuk = "potret" }: { jenis: keyof typeof KOLOM_FOTO; label: string; bentuk?: "potret" | "bulat" }) {
  const { u, terapkan } = useEditor();
  const toast = useToast();
  const [memuat, mulai] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const path = u[KOLOM_FOTO[jenis]];

  function kirim(berkas: File | null) {
    setError(null);
    mulai(async () => {
      const data = new FormData();
      if (berkas) {
        const file = await kompresFoto(berkas);
        const salah = file ? validasiFoto(file) : "Berkas ini bukan foto yang valid.";
        if (salah || !file) return setError(salah);
        data.append("foto", file);
      }
      try {
        const hasil = await unggahFotoKhusus(u.id, jenis, data);
        if (terapkan(hasil)) toast(berkas ? "Foto tersimpan." : "Foto dihapus.");
        else setError(hasil.error ?? "Foto belum bisa disimpan.");
      } catch {
        setError("Koneksi terputus. Coba lagi.");
      }
    });
  }

  const kelasBentuk = bentuk === "bulat" ? "aspect-square w-28 rounded-full" : "aspect-[4/5] w-32 rounded-xl";
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 flex items-center gap-4">
        <div className={`relative shrink-0 overflow-hidden border border-garis bg-kontras ${kelasBentuk}`}>
          {path ? <Image src={BASIS_GALERI + path} alt={label} fill sizes="128px" className="object-cover" /> : <ImagePlus className="absolute inset-0 m-auto text-teks-2/60" size={24} aria-hidden />}
        </div>
        <div className="flex flex-col items-start gap-2">
          <label
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-garis bg-permukaan px-4 text-sm font-semibold hover:border-aksen hover:text-aksen has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen ${memuat ? "pointer-events-none opacity-60" : ""}`}
          >
            <ImagePlus size={16} aria-hidden />
            {memuat ? "Memproses..." : path ? "Ganti foto" : "Unggah foto"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={memuat}
              onChange={(e) => {
                kirim(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
          </label>
          {path ? (
            <button type="button" disabled={memuat} onClick={() => kirim(null)} className="rounded-full px-1 text-sm text-teks-2 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
              Hapus foto
            </button>
          ) : null}
          <p className="text-xs text-teks-2">JPG, PNG, atau WEBP. Foto besar dikecilkan otomatis.</p>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-[13px] text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type Kolom = { k: string; label: string; maks: number; baris?: number; placeholder?: string };

// Daftar isian berulang (cerita cinta, acara tambahan) dengan tambah, hapus, dan ubah urutan.
export function DaftarIsian({ kunci, kolom, maks, labelTambah, labelItem }: { kunci: "cerita" | "acara_tambahan"; kolom: Kolom[]; maks: number; labelTambah: string; labelItem: string }) {
  const { u, ubah, errors } = useEditor();
  const daftar = u[kunci] as Record<string, string>[];

  const set = (baru: Record<string, string>[]) => ubah(kunci, baru);
  const kosong = Object.fromEntries(kolom.map((c) => [c.k, ""]));

  return (
    <div className="flex flex-col gap-4">
      {daftar.length === 0 ? <p className="rounded-xl border border-dashed border-garis px-4 py-6 text-center text-sm text-teks-2">Belum ada {labelItem.toLowerCase()}.</p> : null}
      {daftar.map((item, i) => (
        <fieldset key={i} className="rounded-xl border border-garis bg-latar px-4 py-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <legend className="text-sm font-semibold">
              {labelItem} {i + 1}
            </legend>
            <div className="flex gap-1">
              <TombolIkon label={`Naikkan ${labelItem} ${i + 1}`} disabled={i === 0} onClick={() => set(daftar.map((x, j) => (j === i - 1 ? daftar[i] : j === i ? daftar[i - 1] : x)))}>
                <ArrowUp size={16} aria-hidden />
              </TombolIkon>
              <TombolIkon label={`Turunkan ${labelItem} ${i + 1}`} disabled={i === daftar.length - 1} onClick={() => set(daftar.map((x, j) => (j === i + 1 ? daftar[i] : j === i ? daftar[i + 1] : x)))}>
                <ArrowDown size={16} aria-hidden />
              </TombolIkon>
              <TombolIkon label={`Hapus ${labelItem} ${i + 1}`} onClick={() => set(daftar.filter((_, j) => j !== i))}>
                <Trash2 size={16} aria-hidden />
              </TombolIkon>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {kolom.map((c) => {
              const umum = {
                id: `${kunci}-${i}-${c.k}`,
                label: c.label,
                value: item[c.k] ?? "",
                maxLength: c.maks,
                placeholder: c.placeholder,
              };
              const ganti = (v: string) => set(daftar.map((x, j) => (j === i ? { ...x, [c.k]: v } : x)));
              return c.baris ? (
                <div key={c.k} className="sm:col-span-2">
                  <Textarea {...umum} rows={c.baris} onChange={(e) => ganti(e.target.value)} />
                </div>
              ) : (
                <Input key={c.k} {...umum} onChange={(e) => ganti(e.target.value)} />
              );
            })}
          </div>
        </fieldset>
      ))}
      {errors[kunci] ? (
        <p role="alert" className="text-[13px] text-error">
          {errors[kunci]}
        </p>
      ) : null}
      {daftar.length < maks ? (
        <button
          type="button"
          onClick={() => set([...daftar, kosong])}
          className="inline-flex h-10 items-center justify-center gap-1.5 self-start rounded-full border border-dashed border-aksen px-4 text-sm font-semibold text-aksen hover:bg-aksen-lembut focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
        >
          <Plus size={16} aria-hidden />
          {labelTambah}
        </button>
      ) : (
        <p className="text-sm text-teks-2">Maksimal {maks} item.</p>
      )}
    </div>
  );
}

export function TombolIkon({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-9 w-9 items-center justify-center rounded-full text-teks-2 hover:bg-aksen-lembut hover:text-aksen disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
    >
      {children}
    </button>
  );
}
