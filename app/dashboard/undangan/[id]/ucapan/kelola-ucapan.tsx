"use client";

import { Eye, EyeOff, Pin, PinOff, Trash2 } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { Tombol } from "@/components/ui/tombol";
import { aturUcapan, hapusUcapan } from "@/lib/aksi/ucapan";
import { formatWaktuSingkat } from "@/lib/format";
import type { Wish } from "@/lib/types";

const LABEL_HADIR = { hadir: "Hadir", tidak_hadir: "Tidak hadir", masih_ragu: "Masih ragu" } as const;

function urutkan(daftar: Wish[]) {
  return [...daftar].sort((a, b) => Number(b.disematkan) - Number(a.disematkan) || b.created_at.localeCompare(a.created_at));
}

export function KelolaUcapan({ awal }: { awal: Wish[] }) {
  const toast = useToast();
  const [ucapan, setUcapan] = useState(() => urutkan(awal));
  const [target, setTarget] = useState<Wish | null>(null);
  const [memuat, mulai] = useTransition();
  const tersembunyi = ucapan.filter((w) => w.disembunyikan).length;

  function atur(w: Wish, perubahan: { disematkan?: boolean; disembunyikan?: boolean }, sukses: string) {
    mulai(async () => {
      try {
        const hasil = await aturUcapan(w.id, perubahan);
        if (!hasil.ok) return toast(hasil.error ?? "Ucapan belum bisa diubah.", "error");
        setUcapan((d) => urutkan(d.map((x) => (x.id === w.id ? { ...x, ...perubahan } : x))));
        toast(sukses);
      } catch {
        toast("Koneksi terputus. Coba lagi.", "error");
      }
    });
  }

  function hapus() {
    const w = target;
    if (!w) return;
    mulai(async () => {
      try {
        const hasil = await hapusUcapan(w.id);
        if (!hasil.ok) toast(hasil.error ?? "Ucapan belum bisa dihapus.", "error");
        else {
          setUcapan((d) => d.filter((x) => x.id !== w.id));
          toast(`Ucapan dari ${w.nama} dihapus.`);
        }
      } catch {
        toast("Koneksi terputus. Coba lagi.", "error");
      }
      setTarget(null);
    });
  }

  return (
    <section aria-labelledby="judul-ucapan" className="rounded-2xl border border-garis bg-permukaan shadow-lembut">
      <div className="border-b border-garis px-5 py-4">
        <h2 id="judul-ucapan" className="font-serif text-[22px]">
          Buku ucapan
        </h2>
        <p className="mt-1 text-sm text-teks-2">
          {ucapan.length} ucapan{tersembunyi > 0 ? `, ${tersembunyi} disembunyikan` : ""}. Sematkan ucapan favorit agar tampil paling atas, atau sembunyikan tanpa menghapus.
        </p>
      </div>
      {ucapan.length === 0 ? (
        <p className="px-5 py-10 text-center text-teks-2">Belum ada ucapan dari tamu.</p>
      ) : (
        <ul className="divide-y divide-garis">
          {ucapan.map((w) => (
            <li key={w.id} className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start ${w.disembunyikan ? "bg-kontras/50" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold break-words">{w.nama}</span>
                  {w.kehadiran ? <span className="rounded-full bg-sage-lembut px-2 py-0.5 text-[11px] font-semibold text-sage">{LABEL_HADIR[w.kehadiran]}</span> : null}
                  {w.disematkan ? <span className="rounded-full bg-emas/20 px-2 py-0.5 text-[11px] font-semibold text-emas-gelap">Disematkan</span> : null}
                  {w.disembunyikan ? <span className="rounded-full bg-garis px-2 py-0.5 text-[11px] font-semibold text-teks-2">Disembunyikan</span> : null}
                </p>
                <p className={`mt-1 text-[15px] leading-relaxed break-words whitespace-pre-line ${w.disembunyikan ? "text-teks-2" : ""}`}>{w.pesan}</p>
                <p className="mt-1 font-mono text-xs text-teks-2">{formatWaktuSingkat(w.created_at)}</p>
              </div>
              <div className="flex gap-1">
                <TombolAksi label={w.disematkan ? "Lepas sematan" : "Sematkan"} disabled={memuat} onClick={() => atur(w, { disematkan: !w.disematkan }, w.disematkan ? "Sematan dilepas." : "Ucapan disematkan.")}>
                  {w.disematkan ? <PinOff size={16} aria-hidden /> : <Pin size={16} aria-hidden />}
                </TombolAksi>
                <TombolAksi
                  label={w.disembunyikan ? "Tampilkan" : "Sembunyikan"}
                  disabled={memuat}
                  onClick={() => atur(w, { disembunyikan: !w.disembunyikan }, w.disembunyikan ? "Ucapan ditampilkan lagi." : "Ucapan disembunyikan.")}
                >
                  {w.disembunyikan ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}
                </TombolAksi>
                <TombolAksi label="Hapus" disabled={memuat} onClick={() => setTarget(w)}>
                  <Trash2 size={16} aria-hidden />
                </TombolAksi>
              </div>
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
            <Tombol memuat={memuat} onClick={hapus}>
              Hapus
            </Tombol>
          </>
        }
      >
        <p>Ucapan dari {target?.nama} akan dihapus permanen. Pilih Sembunyikan bila hanya ingin menyembunyikannya.</p>
      </Dialog>
    </section>
  );
}

function TombolAksi({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-9 items-center gap-1.5 rounded-full border border-garis px-3 text-[13px] font-semibold text-teks-2 hover:border-aksen hover:text-aksen disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
