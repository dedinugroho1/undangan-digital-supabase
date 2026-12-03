"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { Banner } from "@/components/ui/banner";
import { Dialog } from "@/components/ui/dialog";
import { Tombol } from "@/components/ui/tombol";
import { hapusUcapan } from "@/lib/aksi/ucapan";
import { formatWaktuSingkat } from "@/lib/format";
import type { Wish } from "@/lib/types";

export function DaftarUcapan({ awal }: { awal: Wish[] }) {
  const [ucapan, setUcapan] = useState(awal);
  const [target, setTarget] = useState<Wish | null>(null);
  const [memuat, mulai] = useTransition();
  const [pesan, setPesan] = useState<{ jenis: "sukses" | "error"; teks: string } | null>(null);

  function hapus() {
    const dipilih = target;
    if (!dipilih) return;
    mulai(async () => {
      try {
        const hasil = await hapusUcapan(dipilih.id);
        if (hasil.ok) {
          setUcapan((daftar) => daftar.filter((u) => u.id !== dipilih.id));
          setPesan({ jenis: "sukses", teks: `Ucapan dari ${dipilih.nama} sudah dihapus.` });
        } else {
          setPesan({ jenis: "error", teks: hasil.error ?? "Ucapan belum bisa dihapus." });
        }
      } catch {
        setPesan({ jenis: "error", teks: "Koneksi terputus. Ucapan belum dihapus, coba lagi." });
      }
      setTarget(null);
    });
  }

  return (
    <>
      {pesan ? <Banner jenis={pesan.jenis} className="mx-5 mt-5">{pesan.teks}</Banner> : null}
      {ucapan.length === 0 ? (
        <p className="px-5 py-10 text-center text-teks-2">Belum ada ucapan.</p>
      ) : (
        <ul className="divide-y divide-garis">
          {ucapan.map((u) => (
            <li key={u.id} className="flex items-start justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-medium break-words">{u.nama}</p>
                <p className="mt-1 text-[15px] break-words whitespace-pre-line text-teks-2">{u.pesan}</p>
                <p className="mt-2 font-mono text-xs text-teks-2">{formatWaktuSingkat(u.created_at)}</p>
              </div>
              <Tombol
                varian="sekunder"
                ukuran="sm"
                onClick={() => {
                  setPesan(null);
                  setTarget(u);
                }}
                aria-label={`Hapus ucapan dari ${u.nama}`}
                ikon={<Trash2 size={16} strokeWidth={1.5} aria-hidden />}
              >
                Hapus
              </Tombol>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        terbuka={target !== null}
        onTutup={() => !memuat && setTarget(null)}
        judul="Hapus ucapan ini?"
        aksi={
          <>
            <Tombol varian="sekunder" onClick={() => setTarget(null)} disabled={memuat}>
              Batal
            </Tombol>
            <Tombol onClick={hapus} memuat={memuat}>
              {memuat ? "Menghapus..." : "Hapus"}
            </Tombol>
          </>
        }
      >
        <p>Ucapan dari {target?.nama} akan dihapus permanen dari buku ucapan dan tidak bisa dikembalikan.</p>
      </Dialog>
    </>
  );
}
