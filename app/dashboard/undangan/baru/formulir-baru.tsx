"use client";

import { CircleCheck, LoaderCircle } from "lucide-react";
import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { ContohSampulTema } from "@/components/contoh-sampul-tema";
import { Input } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { buatUndangan, cekLink, type HasilBuat } from "@/lib/aksi/undangan";
import { LABEL_TEMA } from "@/lib/format";
import type { Tema } from "@/lib/types";
import { validasiSlug } from "@/lib/validasi";

type Props = {
  temaAwal: Tema;
  domain: string;
};

type Cek = { keadaan: "kosong" } | { keadaan: "memeriksa" } | { keadaan: "tersedia" } | { keadaan: "error"; pesan: string };

export function FormulirBaru({ temaAwal, domain }: Props) {
  const [hasil, aksi, memuat] = useActionState<HasilBuat, FormData>(buatUndangan, {});
  const [tema, setTema] = useState<Tema>(temaAwal);
  const [slug, setSlug] = useState("");
  const [cek, setCek] = useState<Cek>({ keadaan: "kosong" });

  // Pemeriksaan ketersediaan di server berjalan 500ms setelah pengantin berhenti mengetik.
  useEffect(() => {
    if (slug.length === 0) return;
    let batal = false;
    const jeda = setTimeout(async () => {
      const errorFormat = validasiSlug(slug);
      if (errorFormat) {
        setCek({ keadaan: "error", pesan: errorFormat });
        return;
      }
      try {
        const hasilCek = await cekLink(slug);
        if (!batal) setCek(hasilCek.tersedia ? { keadaan: "tersedia" } : { keadaan: "error", pesan: hasilCek.pesan ?? "Link tidak dapat dipakai." });
      } catch {
        if (!batal) setCek({ keadaan: "error", pesan: "Ketersediaan link belum bisa diperiksa. Coba lagi." });
      }
    }, 500);
    return () => {
      batal = true;
      clearTimeout(jeda);
    };
  }, [slug]);

  function ubahSlug(nilai: string) {
    setSlug(nilai);
    setCek(nilai.length === 0 ? { keadaan: "kosong" } : { keadaan: "memeriksa" });
  }

  // onSubmit dipakai agar isian tidak dikosongkan otomatis ketika server mengembalikan error.
  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => aksi(data));
  }

  const errorTampil = cek.keadaan === "error" ? cek.pesan : cek.keadaan === "kosong" || slug === hasil.slug ? (hasil.error ?? null) : null;

  const petunjuk =
    cek.keadaan === "memeriksa" ? (
      <span className="inline-flex items-center gap-1.5">
        <LoaderCircle size={14} strokeWidth={1.5} className="animate-spin" aria-hidden />
        Memeriksa ketersediaan link...
      </span>
    ) : cek.keadaan === "tersedia" ? (
      <span className="inline-flex items-center gap-1.5 text-sukses">
        <CircleCheck size={14} strokeWidth={1.5} aria-hidden />
        Link tersedia.
      </span>
    ) : (
      "Huruf kecil, angka, dan strip. 3 sampai 40 karakter."
    );

  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-8">
      <fieldset>
        <legend className="text-sm font-medium">Pilih tema</legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {(Object.keys(LABEL_TEMA) as Tema[]).map((t) => (
            <label
              key={t}
              className={`cursor-pointer overflow-hidden rounded-md border transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen has-[:focus-visible]:ring-offset-2 ${
                tema === t ? "border-aksen ring-1 ring-aksen" : "border-garis hover:border-primer-300"
              }`}
            >
              <input type="radio" name="tema" value={t} checked={tema === t} onChange={() => setTema(t)} className="sr-only" />
              <ContohSampulTema tema={t} />
              <span className="flex items-center justify-between border-t border-garis bg-permukaan px-4 py-3">
                <span className="font-medium">{LABEL_TEMA[t]}</span>
                {tema === t ? <span className="text-sm text-aksen">Dipilih</span> : null}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="max-w-lg">
        <Input
          id="link"
          name="link"
          label="Link undangan"
          value={slug}
          onChange={(e) => ubahSlug(e.target.value)}
          placeholder="rizky-ayu"
          maxLength={40}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          error={errorTampil}
          petunjuk={petunjuk}
        />
        <p className="mt-3 text-sm text-teks-2">
          Alamat undangan: <span className="font-mono break-all text-teks">{domain}/{slug || "link-anda"}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-garis pt-6">
        <Tombol type="submit" memuat={memuat} disabled={cek.keadaan === "memeriksa"}>
          {memuat ? "Menyimpan..." : "Simpan"}
        </Tombol>
        <p className="text-sm text-teks-2">Undangan baru tersimpan sebagai Draft. Anda bisa mengisi datanya setelah ini.</p>
      </div>
    </form>
  );
}
