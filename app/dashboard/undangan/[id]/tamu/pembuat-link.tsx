"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Banner } from "@/components/ui/banner";
import { Textarea } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { TombolSalin } from "@/components/ui/tombol-salin";
import { buatLinkTamu } from "@/lib/aksi/tamu";
import { pesanWhatsApp } from "@/lib/format";
import type { Guest } from "@/lib/types";
import { BATAS, uraiNamaTamu, type BarisTamu } from "@/lib/validasi";

type Props = { tamuAwal: Guest[]; dasarLink: string; invitationId: string };

export function PembuatLink({ tamuAwal, dasarLink, invitationId }: Props) {
  const [tamu, setTamu] = useState(tamuAwal);
  const [teks, setTeks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ditolak, setDitolak] = useState<BarisTamu[]>([]);
  const [hasil, setHasil] = useState<string | null>(null);
  const [memuat, mulai] = useTransition();
  const sisa = BATAS.tamuPerUndangan - tamu.length;

  function buat(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHasil(null);
    const baris = uraiNamaTamu(teks);
    const valid = baris.filter((b) => !b.error);
    setDitolak(baris.filter((b) => b.error));
    if (baris.length === 0) {
      setError("Tempel minimal satu nama tamu.");
      return;
    }
    if (valid.length > sisa) {
      setError(`Maksimal ${BATAS.tamuPerUndangan} tamu per undangan. Anda bisa menambah ${sisa} tamu lagi.`);
      return;
    }
    setError(null);
    if (valid.length === 0) return;
    mulai(async () => {
      try {
        const hasilServer = await buatLinkTamu(invitationId, teks);
        if (hasilServer.tamu) setTamu(hasilServer.tamu);
        setDitolak(hasilServer.ditolak ?? []);
        setError(hasilServer.error ?? null);
        if (hasilServer.jumlahDibuat) {
          setHasil(`${hasilServer.jumlahDibuat} link tamu dibuat.`);
          setTeks((hasilServer.ditolak ?? []).map((b) => b.nama).join("\n"));
        }
      } catch {
        setError("Koneksi terputus. Link tamu belum dibuat, coba lagi.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={buat} noValidate className="rounded-md border border-garis bg-permukaan">
        <div className="border-b border-garis px-5 py-4">
          <h2 className="font-serif text-2xl font-medium">Tambah Tamu</h2>
          <p className="mt-0.5 text-sm text-teks-2">Tempel daftar nama, satu nama per baris. Baris kosong diabaikan.</p>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <Textarea
            id="daftar-nama"
            label="Nama tamu"
            rows={7}
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder={"Bapak Dedi Kurniawan\nIbu Rina Marlina\nSdr. Fajar Nugroho"}
            error={error}
            petunjuk={
              <span>
                Nama maksimal {BATAS.namaTamu} karakter. <span className="font-mono">{tamu.length}/{BATAS.tamuPerUndangan}</span> tamu.
              </span>
            }
          />
          {ditolak.length > 0 ? (
            <Banner jenis="error">
              <p>{ditolak.length} baris tidak dibuat karena lebih dari {BATAS.namaTamu} karakter. Perbaiki lalu tekan Buat Link lagi:</p>
              <ul className="mt-2 list-disc pl-5">
                {ditolak.map((b, i) => (
                  <li key={i} className="break-all">
                    {b.nama}
                  </li>
                ))}
              </ul>
            </Banner>
          ) : null}
          {hasil ? <Banner jenis="sukses">{hasil}</Banner> : null}
        </div>
        <div className="border-t border-garis px-5 py-4">
          <Tombol type="submit" memuat={memuat} disabled={sisa <= 0}>
            {memuat ? "Membuat link..." : "Buat Link"}
          </Tombol>
        </div>
      </form>

      <section aria-labelledby="judul-daftar-tamu" className="rounded-md border border-garis bg-permukaan">
        <div className="border-b border-garis px-5 py-4">
          <h2 id="judul-daftar-tamu" className="font-serif text-2xl font-medium">
            Link per Tamu
          </h2>
        </div>
        {tamu.length === 0 ? (
          <p className="px-5 py-10 text-center text-teks-2">Belum ada link tamu. Tempel nama tamu di atas untuk membuat link.</p>
        ) : (
          <ul className="divide-y divide-garis">
            {tamu.map((t) => {
              const link = `${dasarLink}?tamu=${t.token}`;
              return (
                <li key={t.id} className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium break-words">{t.nama}</p>
                    <p className="mt-0.5 font-mono text-sm break-all text-teks-2">{link}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <TombolSalin teks={link} label="Salin Link" labelAria={`Salin link untuk ${t.nama}`} />
                    <TombolSalin teks={pesanWhatsApp(t.nama, link)} label="Salin Pesan WhatsApp" labelAria={`Salin pesan WhatsApp untuk ${t.nama}`} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
