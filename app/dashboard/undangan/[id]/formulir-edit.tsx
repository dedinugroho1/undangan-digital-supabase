"use client";

import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Banner } from "@/components/ui/banner";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { Tombol, kelasTombol } from "@/components/ui/tombol";
import {
  hapusFoto,
  mulaiAktivasi,
  pakaiFotoContoh,
  simpanAcara,
  simpanMempelai,
  simpanRekening,
  unggahFoto,
  type HasilSimpan,
} from "@/lib/aksi/undangan";
import { METODE_PEMBAYARAN, dataIntiLengkap, formatRupiah, namaMetode } from "@/lib/format";
import type { Foto, Invitation, Transaction } from "@/lib/types";
import { BATAS, validasiFoto, validasiMaps, validasiNomorRekening, validasiPanjang } from "@/lib/validasi";

type Props = { undangan: Invitation; galeri: Foto[]; transaksi: Transaction | null; metodeAktif: string[] | null };

type Nilai = Record<string, string>;
type Errors = Record<string, string | null>;

const ZONA = "Asia/Jakarta";

function keTanggal(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

function keJam(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

function adaError(errors: Errors) {
  return Object.values(errors).some(Boolean);
}

function wajib(nilai: string, label: string) {
  return nilai.trim().length === 0 ? `Isi ${label}.` : null;
}

export function FormulirEdit({ undangan, galeri, transaksi, metodeAktif }: Props) {
  const [tersimpan, setTersimpan] = useState(undangan);

  return (
    <div className="flex flex-col gap-6">
      <StatusRingkas status={tersimpan.status} />

      <BagianMempelai undangan={tersimpan} onTersimpan={setTersimpan} />
      <BagianAcara undangan={tersimpan} onTersimpan={setTersimpan} />
      <BagianRekening undangan={tersimpan} onTersimpan={setTersimpan} />
      <BagianGaleri invitationId={undangan.id} awal={galeri} />
      <BagianAktivasi undangan={tersimpan} transaksi={transaksi} metodeAktif={metodeAktif} />
    </div>
  );
}

function StatusRingkas({ status }: { status: Invitation["status"] }) {
  const keterangan = {
    draft: "Undangan belum bisa dibuka tamu. Lengkapi data, lalu aktifkan di bagian paling bawah.",
    menunggu_pembayaran: "Tagihan sudah dibuat. Undangan aktif setelah pembayaran diterima.",
    aktif: "Undangan sudah bisa dibuka tamu. Perubahan data langsung tampil di undangan.",
  }[status];
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-garis bg-permukaan px-5 py-4">
      <span className="text-sm font-medium">Status undangan</span>
      <LencanaStatus status={status} />
      <span className="text-sm text-teks-2">{keterangan}</span>
    </div>
  );
}

function useBagian<T extends Nilai>(awal: T) {
  const [nilai, setNilai] = useState<T>(awal);
  const [errors, setErrors] = useState<Errors>({});
  const [memuat, mulai] = useTransition();
  const [pesan, setPesan] = useState<{ jenis: "sukses" | "error"; teks: string } | null>(null);

  return {
    nilai,
    errors,
    memuat,
    pesan,
    ubah(kunci: keyof T, isi: string) {
      setNilai((n) => ({ ...n, [kunci]: isi }));
      setPesan(null);
    },
    simpan(errorBaru: Errors, kirim: () => Promise<HasilSimpan>, onTersimpan: (u: Invitation) => void) {
      setErrors(errorBaru);
      if (adaError(errorBaru)) {
        setPesan({ jenis: "error", teks: "Periksa kembali isian yang ditandai." });
        return;
      }
      setPesan(null);
      mulai(async () => {
        try {
          const hasil = await kirim();
          if (hasil.errors) setErrors(hasil.errors);
          if (hasil.undangan) {
            onTersimpan(hasil.undangan);
            setPesan({ jenis: "sukses", teks: "Bagian ini sudah tersimpan." });
          } else {
            setPesan({ jenis: "error", teks: hasil.error ?? "Periksa kembali isian yang ditandai." });
          }
        } catch {
          setPesan({ jenis: "error", teks: "Koneksi terputus. Perubahan belum tersimpan, coba lagi." });
        }
      });
    },
  };
}

function Bagian({ judul, keterangan, onSimpan, memuat, pesan, children }: {
  judul: string;
  keterangan: string;
  onSimpan: () => void;
  memuat: boolean;
  pesan: { jenis: "sukses" | "error"; teks: string } | null;
  children: ReactNode;
}) {
  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSimpan();
  }
  return (
    <form onSubmit={kirim} noValidate className="rounded-md border border-garis bg-permukaan">
      <div className="border-b border-garis px-5 py-4">
        <h2 className="font-serif text-2xl font-medium">{judul}</h2>
        <p className="mt-0.5 text-sm text-teks-2">{keterangan}</p>
      </div>
      <div className="px-5 py-5">{children}</div>
      <div className="flex flex-wrap items-center gap-4 border-t border-garis px-5 py-4">
        <Tombol type="submit" memuat={memuat}>
          {memuat ? "Menyimpan..." : "Simpan Bagian"}
        </Tombol>
        {pesan ? (
          <p role={pesan.jenis === "error" ? "alert" : "status"} className={`text-sm ${pesan.jenis === "error" ? "text-error" : "text-sukses"}`}>
            {pesan.teks}
          </p>
        ) : null}
      </div>
    </form>
  );
}

type PropsBagian = { undangan: Invitation; onTersimpan: (undangan: Invitation) => void };

function keFormData(nilai: Nilai) {
  const data = new FormData();
  Object.entries(nilai).forEach(([k, v]) => data.append(k, v));
  return data;
}

function BagianMempelai({ undangan, onTersimpan }: PropsBagian) {
  const b = useBagian({
    mempelai1_nama: undangan.mempelai1_nama ?? "",
    mempelai1_panggilan: undangan.mempelai1_panggilan ?? "",
    mempelai1_ayah: undangan.mempelai1_ayah ?? "",
    mempelai1_ibu: undangan.mempelai1_ibu ?? "",
    mempelai2_nama: undangan.mempelai2_nama ?? "",
    mempelai2_panggilan: undangan.mempelai2_panggilan ?? "",
    mempelai2_ayah: undangan.mempelai2_ayah ?? "",
    mempelai2_ibu: undangan.mempelai2_ibu ?? "",
  });
  const n = b.nilai;

  function simpan() {
    b.simpan(
      {
        mempelai1_nama: wajib(n.mempelai1_nama, "nama lengkap mempelai pria") ?? validasiPanjang(n.mempelai1_nama, BATAS.namaMempelai, "Nama mempelai"),
        mempelai1_panggilan: validasiPanjang(n.mempelai1_panggilan, BATAS.panggilan, "Nama panggilan"),
        mempelai1_ayah: validasiPanjang(n.mempelai1_ayah, BATAS.namaOrangTua, "Nama orang tua"),
        mempelai1_ibu: validasiPanjang(n.mempelai1_ibu, BATAS.namaOrangTua, "Nama orang tua"),
        mempelai2_nama: wajib(n.mempelai2_nama, "nama lengkap mempelai wanita") ?? validasiPanjang(n.mempelai2_nama, BATAS.namaMempelai, "Nama mempelai"),
        mempelai2_panggilan: validasiPanjang(n.mempelai2_panggilan, BATAS.panggilan, "Nama panggilan"),
        mempelai2_ayah: validasiPanjang(n.mempelai2_ayah, BATAS.namaOrangTua, "Nama orang tua"),
        mempelai2_ibu: validasiPanjang(n.mempelai2_ibu, BATAS.namaOrangTua, "Nama orang tua"),
      },
      () => simpanMempelai(undangan.id, {}, keFormData(n)),
      onTersimpan,
    );
  }

  const kolom = (awalan: "mempelai1" | "mempelai2", judul: string) => (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-3 font-medium">{judul}</legend>
      <Input id={`${awalan}_nama`} label="Nama lengkap" value={n[`${awalan}_nama`]} onChange={(e) => b.ubah(`${awalan}_nama`, e.target.value)} maxLength={BATAS.namaMempelai} error={b.errors[`${awalan}_nama`]} />
      <Input id={`${awalan}_panggilan`} label="Nama panggilan" value={n[`${awalan}_panggilan`]} onChange={(e) => b.ubah(`${awalan}_panggilan`, e.target.value)} maxLength={BATAS.panggilan} error={b.errors[`${awalan}_panggilan`]} petunjuk="Tampil besar di sampul undangan." />
      <Input id={`${awalan}_ayah`} label="Nama ayah" value={n[`${awalan}_ayah`]} onChange={(e) => b.ubah(`${awalan}_ayah`, e.target.value)} maxLength={BATAS.namaOrangTua} error={b.errors[`${awalan}_ayah`]} placeholder="Bapak ..." />
      <Input id={`${awalan}_ibu`} label="Nama ibu" value={n[`${awalan}_ibu`]} onChange={(e) => b.ubah(`${awalan}_ibu`, e.target.value)} maxLength={BATAS.namaOrangTua} error={b.errors[`${awalan}_ibu`]} placeholder="Ibu ..." />
    </fieldset>
  );

  return (
    <Bagian judul="Mempelai dan Orang Tua" keterangan="Nama yang tampil di sampul dan profil mempelai." onSimpan={simpan} memuat={b.memuat} pesan={b.pesan}>
      <div className="grid gap-8 md:grid-cols-2">
        {kolom("mempelai1", "Mempelai pria")}
        {kolom("mempelai2", "Mempelai wanita")}
      </div>
    </Bagian>
  );
}

function BagianAcara({ undangan, onTersimpan }: PropsBagian) {
  const b = useBagian({
    akad_tanggal: keTanggal(undangan.akad_waktu),
    akad_jam: keJam(undangan.akad_waktu),
    akad_lokasi: undangan.akad_lokasi ?? "",
    akad_maps_url: undangan.akad_maps_url ?? "",
    resepsi_tanggal: keTanggal(undangan.resepsi_waktu),
    resepsi_jam: keJam(undangan.resepsi_waktu),
    resepsi_lokasi: undangan.resepsi_lokasi ?? "",
    resepsi_maps_url: undangan.resepsi_maps_url ?? "",
  });
  const n = b.nilai;

  function simpan() {
    b.simpan(
      {
        akad_jam: Boolean(n.akad_tanggal) !== Boolean(n.akad_jam) ? "Isi tanggal dan jam Akad dengan lengkap." : null,
        akad_lokasi: validasiPanjang(n.akad_lokasi, BATAS.lokasi, "Lokasi"),
        akad_maps_url: validasiMaps(n.akad_maps_url.trim()),
        resepsi_jam: Boolean(n.resepsi_tanggal) !== Boolean(n.resepsi_jam) ? "Isi tanggal dan jam Resepsi dengan lengkap." : null,
        resepsi_lokasi: validasiPanjang(n.resepsi_lokasi, BATAS.lokasi, "Lokasi"),
        resepsi_maps_url: validasiMaps(n.resepsi_maps_url.trim()),
      },
      () => simpanAcara(undangan.id, {}, keFormData(n)),
      onTersimpan,
    );
  }

  const kolom = (awalan: "akad" | "resepsi", judul: string) => (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-3 font-medium">{judul}</legend>
      <div className="grid grid-cols-2 gap-3">
        <Input id={`${awalan}_tanggal`} type="date" label="Tanggal" value={n[`${awalan}_tanggal`]} onChange={(e) => b.ubah(`${awalan}_tanggal`, e.target.value)} />
        <Input id={`${awalan}_jam`} type="time" label="Jam (WIB)" value={n[`${awalan}_jam`]} onChange={(e) => b.ubah(`${awalan}_jam`, e.target.value)} error={b.errors[`${awalan}_jam`]} />
      </div>
      <Input id={`${awalan}_lokasi`} label="Lokasi" value={n[`${awalan}_lokasi`]} onChange={(e) => b.ubah(`${awalan}_lokasi`, e.target.value)} maxLength={BATAS.lokasi} error={b.errors[`${awalan}_lokasi`]} placeholder="Nama tempat dan alamat" />
      <Input
        id={`${awalan}_maps_url`}
        type="url"
        label="Tautan Google Maps"
        value={n[`${awalan}_maps_url`]}
        onChange={(e) => b.ubah(`${awalan}_maps_url`, e.target.value)}
        error={b.errors[`${awalan}_maps_url`]}
        placeholder="https://maps.app.goo.gl/..."
        className="font-mono text-sm"
        petunjuk="Salin dari tombol Bagikan di aplikasi Google Maps."
      />
    </fieldset>
  );

  return (
    <Bagian judul="Akad dan Resepsi" keterangan="Waktu memakai zona WIB. Hitung mundur di undangan menuju waktu Akad." onSimpan={simpan} memuat={b.memuat} pesan={b.pesan}>
      <div className="grid gap-8 md:grid-cols-2">
        {kolom("akad", "Akad Nikah")}
        {kolom("resepsi", "Resepsi")}
      </div>
    </Bagian>
  );
}

function BagianRekening({ undangan, onTersimpan }: PropsBagian) {
  const b = useBagian({
    rekening_bank: undangan.rekening_bank ?? "",
    rekening_nomor: undangan.rekening_nomor ?? "",
    rekening_atas_nama: undangan.rekening_atas_nama ?? "",
  });
  const n = b.nilai;

  function simpan() {
    b.simpan(
      {
        rekening_bank: validasiPanjang(n.rekening_bank, BATAS.namaBank, "Nama bank"),
        rekening_nomor: validasiNomorRekening(n.rekening_nomor.trim()),
        rekening_atas_nama: validasiPanjang(n.rekening_atas_nama, BATAS.atasNama, "Atas nama"),
      },
      () => simpanRekening(undangan.id, {}, keFormData(n)),
      onTersimpan,
    );
  }

  return (
    <Bagian judul="Amplop Digital" keterangan="Kosongkan bila tidak ingin menampilkan rekening. Layanan ini tidak memverifikasi rekening." onSimpan={simpan} memuat={b.memuat} pesan={b.pesan}>
      <div className="grid gap-4 md:grid-cols-3">
        <Input id="rekening_bank" label="Nama bank" value={n.rekening_bank} onChange={(e) => b.ubah("rekening_bank", e.target.value)} maxLength={BATAS.namaBank} error={b.errors.rekening_bank} placeholder="BCA" />
        <Input
          id="rekening_nomor"
          label="Nomor rekening"
          inputMode="numeric"
          value={n.rekening_nomor}
          onChange={(e) => b.ubah("rekening_nomor", e.target.value)}
          maxLength={20}
          error={b.errors.rekening_nomor}
          className="font-mono"
          petunjuk="Hanya angka, 6 sampai 20 digit."
        />
        <Input id="rekening_atas_nama" label="Atas nama" value={n.rekening_atas_nama} onChange={(e) => b.ubah("rekening_atas_nama", e.target.value)} maxLength={BATAS.atasNama} error={b.errors.rekening_atas_nama} />
      </div>
    </Bagian>
  );
}


// Foto di atas 2 MB dikecilkan di browser (Bab 8) sebelum dikirim. Server tetap menolak berkas di atas 2 MB.
// Mengembalikan null bila berkas tidak bisa dibaca sebagai gambar.
async function kompresFoto(file: File): Promise<File | null> {
  if (file.size <= BATAS.ukuranFotoByte) return file;
  const gambar = await createImageBitmap(file).catch(() => null);
  if (!gambar) return null;
  const skala = Math.min(1, 2000 / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  kanvas.getContext("2d")?.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  for (const kualitas of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((selesai) => kanvas.toBlob(selesai, "image/webp", kualitas));
    if (blob && blob.size <= BATAS.ukuranFotoByte) return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
  }
  return file;
}

function BagianGaleri({ invitationId, awal }: { invitationId: string; awal: Foto[] }) {
  const [foto, setFoto] = useState(awal);
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [memuat, mulai] = useTransition();
  const [target, setTarget] = useState<Foto | null>(null);
  const sisa = BATAS.fotoPerUndangan - foto.length;

  function jalankan(kerja: () => Promise<{ error?: string; galeri?: Foto[] }>, sukses: string) {
    setError(null);
    setPesan(null);
    mulai(async () => {
      try {
        const hasil = await kerja();
        if (hasil.galeri) setFoto(hasil.galeri);
        if (hasil.error) setError(hasil.error);
        else setPesan(sukses);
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
    if (dipilih.length > sisa) {
      setError(`Galeri maksimal ${BATAS.fotoPerUndangan} foto. Anda bisa menambah ${sisa} foto lagi.`);
      return;
    }
    jalankan(async () => {
      let terakhir: { error?: string; galeri?: Foto[] } = {};
      for (const [i, asli] of dipilih.entries()) {
        setStatus(`Mengunggah foto ${i + 1} dari ${dipilih.length}...`);
        if (!["image/jpeg", "image/png", "image/webp"].includes(asli.type)) return { error: "Format foto harus JPG, PNG, atau WEBP." };
        const file = await kompresFoto(asli);
        if (!file) return { ...terakhir, error: "Berkas ini bukan foto JPG, PNG, atau WEBP yang valid." };
        const errorFoto = validasiFoto(file);
        if (errorFoto) return { ...terakhir, error: errorFoto };
        const data = new FormData();
        data.append("foto", file);
        terakhir = await unggahFoto(invitationId, data);
        if (terakhir.galeri) setFoto(terakhir.galeri);
        if (terakhir.error) return terakhir;
      }
      return terakhir;
    }, "Foto sudah diunggah.");
  }

  return (
    <section aria-labelledby="judul-galeri" className="rounded-md border border-garis bg-permukaan">
      <div className="border-b border-garis px-5 py-4">
        <h2 id="judul-galeri" className="font-serif text-2xl font-medium">
          Galeri Foto
        </h2>
        <p className="mt-0.5 text-sm text-teks-2">
          Maksimal 6 foto, masing-masing paling besar 2 MB (JPG, PNG, atau WEBP). Foto langsung tersimpan setelah diunggah. Bila kosong, undangan menampilkan foto contoh.
        </p>
      </div>
      <div className="px-5 py-5">
        {foto.length === 0 ? (
          <p className="mb-4 rounded-md border border-dashed border-garis px-4 py-5 text-center text-sm text-teks-2">Belum ada foto. Undangan akan menampilkan foto contoh.</p>
        ) : null}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {foto.map((f, i) => (
            <li key={f.id} className="relative aspect-[4/5] overflow-hidden rounded-md border border-garis bg-kontras">
              <Image src={f.url} alt={f.is_contoh ? `Foto contoh nomor ${i + 1}` : `Foto galeri pasangan nomor ${i + 1}`} fill sizes="200px" className="object-cover" />
              <button
                type="button"
                onClick={() => setTarget(f)}
                disabled={memuat}
                aria-label={`Hapus foto nomor ${i + 1}`}
                className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-sm border border-garis bg-permukaan text-teks-2 hover:border-aksen hover:text-aksen disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
              >
                <Trash2 size={16} strokeWidth={1.5} aria-hidden />
              </button>
            </li>
          ))}
          {sisa > 0 ? (
            <li>
              <label
                className={`flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-garis text-sm text-teks-2 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen ${
                  memuat ? "cursor-wait opacity-60" : "cursor-pointer hover:border-aksen hover:text-aksen"
                }`}
              >
                <ImagePlus size={20} strokeWidth={1.5} aria-hidden />
                {memuat ? "Memproses..." : "Tambah foto"}
                <span className="font-mono text-xs">sisa {sisa}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={memuat}
                  className="sr-only"
                  aria-describedby={error ? "error-foto" : undefined}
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
            <p id="error-foto" role="alert" className="text-error">
              {error}
            </p>
          ) : null}
          {pesan && !error ? <p className="text-sukses">{pesan}</p> : null}
        </div>
        {foto.length === 0 ? (
          <Tombol varian="teks" className="mt-2 text-sm" disabled={memuat} onClick={() => jalankan(() => pakaiFotoContoh(invitationId), "Foto contoh sudah dipasang.")}>
            Pakai foto contoh
          </Tombol>
        ) : null}
      </div>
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
                  const hasil = await hapusFoto(invitationId, f.id);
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
    </section>
  );
}

const LABEL_TRANSAKSI_SELESAI: Partial<Record<Transaction["status"], string>> = {
  gagal: "Tagihan sebelumnya gagal dibayar. Pilih metode pembayaran untuk membuat tagihan baru.",
  kedaluwarsa: "Tagihan sebelumnya sudah kedaluwarsa. Pilih metode pembayaran untuk membuat tagihan baru.",
};

// Halaman diperbarui berkala selama menunggu pembayaran, supaya status Aktif dari callback Duitku langsung terlihat.
const JEDA_PERIKSA_MS = 5000;

function BagianAktivasi({ undangan, transaksi, metodeAktif }: { undangan: Invitation; transaksi: Transaction | null; metodeAktif: string[] | null }) {
  const router = useRouter();
  const [metode, setMetode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [memuat, mulai] = useTransition();
  const aktif = undangan.status === "aktif";
  const menunggu = undangan.status === "menunggu_pembayaran";
  const tagihanBerjalan = transaksi?.status === "menunggu" ? transaksi : null;

  useEffect(() => {
    if (!menunggu) return;
    const jeda = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, JEDA_PERIKSA_MS);
    return () => clearInterval(jeda);
  }, [menunggu, router]);

  function aktifkan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dataIntiLengkap(undangan)) {
      setError("Lengkapi data inti sebelum mengaktifkan undangan.");
      return;
    }
    if (!metode) {
      setError("Pilih metode pembayaran.");
      return;
    }
    setError(null);
    mulai(async () => {
      try {
        const hasil = await mulaiAktivasi(undangan.id, metode);
        if (hasil.paymentUrl) window.location.assign(hasil.paymentUrl);
        else setError(hasil.error ?? null);
      } catch {
        setError("Koneksi terputus. Coba lagi.");
      }
    });
  }

  return (
    <section className="rounded-md border border-garis bg-permukaan" aria-labelledby="judul-aktivasi">
      <div className="border-b border-garis px-5 py-4">
        <h2 id="judul-aktivasi" className="font-serif text-2xl font-medium">
          Aktivasi Undangan
        </h2>
        <p className="mt-0.5 text-sm text-teks-2">
          Undangan bisa dibuka tamu setelah aktif. Data inti: nama kedua mempelai, waktu dan lokasi Akad, serta waktu dan lokasi Resepsi.
        </p>
      </div>
      <div className="flex flex-col gap-4 px-5 py-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium">Status</span>
          <LencanaStatus status={undangan.status} />
        </div>

        {aktif ? (
          <Banner jenis="sukses">
            {transaksi?.status === "lunas" ? "Pembayaran diterima. Undangan Anda sudah aktif." : "Undangan Anda aktif dan sudah bisa dibuka oleh tamu."}
          </Banner>
        ) : null}

        {!aktif && tagihanBerjalan ? (
          <div className="rounded-md border border-garis bg-latar px-4 py-4">
            <p className="text-sm font-medium">Menunggu pembayaran</p>
            <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-teks-2">Kode pesanan</dt>
              <dd className="font-mono">{tagihanBerjalan.order_id}</dd>
              <dt className="text-teks-2">Metode</dt>
              <dd>{namaMetode(tagihanBerjalan.metode)}</dd>
              <dt className="text-teks-2">Jumlah</dt>
              <dd className="font-mono">{formatRupiah(tagihanBerjalan.jumlah)}</dd>
            </dl>
            <p className="mt-3 text-sm text-teks-2">Status berubah menjadi Aktif otomatis setelah pembayaran diterima. Tagihan berlaku 60 menit.</p>
            {tagihanBerjalan.payment_url ? (
              <a href={tagihanBerjalan.payment_url} className={`${kelasTombol("primer", "md")} mt-4`}>
                Lanjutkan Pembayaran
              </a>
            ) : null}
          </div>
        ) : null}

        {!aktif && transaksi && LABEL_TRANSAKSI_SELESAI[transaksi.status] ? (
          <Banner jenis="peringatan">{LABEL_TRANSAKSI_SELESAI[transaksi.status]}</Banner>
        ) : null}

        {aktif ? (
          <Tombol disabled>Undangan Aktif</Tombol>
        ) : metodeAktif === null ? (
          <Banner jenis="error">Metode pembayaran belum bisa dimuat. Muat ulang halaman beberapa saat lagi.</Banner>
        ) : (
          <form onSubmit={aktifkan} className="flex flex-col gap-4" noValidate>
            <fieldset disabled={memuat}>
              <legend className="text-sm font-medium">{tagihanBerjalan ? "Ganti metode pembayaran" : "Metode pembayaran"}</legend>
              {(["Virtual Account", "QRIS"] as const).map((jenis) => {
                const daftar = metodeAktif.filter((kode) => METODE_PEMBAYARAN[kode].jenis === jenis);
                if (daftar.length === 0) return null;
                return (
                  <div key={jenis} className="mt-3">
                    <p className="text-[13px] text-teks-2">{jenis}</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {daftar.map((kode) => (
                        <label
                          key={kode}
                          className="flex cursor-pointer items-center gap-3 rounded-md border border-garis bg-latar px-4 py-3 text-sm has-[:checked]:border-aksen has-[:checked]:bg-aksen-lembut has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aksen"
                        >
                          <input type="radio" name="metode" value={kode} checked={metode === kode} onChange={() => setMetode(kode)} className="accent-aksen" />
                          {METODE_PEMBAYARAN[kode].nama}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
              {metodeAktif.length === 0 ? <p className="mt-2 text-sm text-teks-2">Belum ada metode Virtual Account atau QRIS yang aktif.</p> : null}
            </fieldset>
            {error ? <Banner jenis="error">{error}</Banner> : null}
            <div className="flex flex-wrap items-center gap-4">
              <Tombol type="submit" memuat={memuat} disabled={metodeAktif.length === 0}>
                {memuat ? "Membuat tagihan..." : "Aktifkan Undangan (Rp99.000)"}
              </Tombol>
              <p className="font-mono text-sm text-teks-2">Rp99.000 sekali bayar, aktif selamanya</p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
