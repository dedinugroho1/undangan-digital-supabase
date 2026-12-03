"use client";

import { Banner } from "@/components/ui/banner";
import { Input, Pilihan } from "@/components/ui/input";
import { AYAT_BAWAAN } from "@/lib/section";
import type { ZonaWaktu } from "@/lib/types";
import { BATAS } from "@/lib/validasi";
import { DaftarIsian, Isian, Kelompok, Saklar, UnggahFoto } from "./bidang";
import { useEditor } from "./konteks";

const ZONA_IANA: Record<ZonaWaktu, string> = { WIB: "Asia/Jakarta", WITA: "Asia/Makassar", WIT: "Asia/Jayapura" };
const OFFSET: Record<ZonaWaktu, string> = { WIB: "+07:00", WITA: "+08:00", WIT: "+09:00" };

// ISO dari database diubah menjadi "YYYY-MM-DDTHH:mm" menurut zona waktu acara untuk input datetime-local.
function keLokal(iso: string | null, zona: ZonaWaktu) {
  if (!iso) return "";
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return "";
  const b = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_IANA[zona], year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(t)
      .map((p) => [p.type, p.value]),
  );
  return `${b.year}-${b.month}-${b.day}T${b.hour}:${b.minute}`;
}

export function PanelMempelai() {
  return (
    <div className="flex flex-col gap-5">
      {(["mempelai1", "mempelai2"] as const).map((m) => (
        <Kelompok key={m} judul={m === "mempelai1" ? "Mempelai pria" : "Mempelai wanita"} keterangan="Nama dan foto tampil di bagian profil mempelai.">
          <div className="flex flex-col gap-5">
            <UnggahFoto jenis={m} label="Foto mempelai" bentuk="bulat" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Isian kunci={`${m}_nama`} label="Nama lengkap" maks={BATAS.namaMempelai} />
              <Isian kunci={`${m}_panggilan`} label="Nama panggilan" maks={BATAS.panggilan} />
              <Isian kunci={`${m}_ayah`} label="Nama ayah" maks={BATAS.namaOrangTua} placeholder="Bapak ..." />
              <Isian kunci={`${m}_ibu`} label="Nama ibu" maks={BATAS.namaOrangTua} placeholder="Ibu ..." />
              <Isian kunci={`${m}_instagram`} label="Instagram (opsional)" maks={30} placeholder="tanpa @" mono />
            </div>
          </div>
        </Kelompok>
      ))}
    </div>
  );
}

export function PanelAcara() {
  const { u, ubah, errors } = useEditor();

  function ubahWaktu(kunci: "akad_waktu" | "resepsi_waktu", lokal: string) {
    ubah(kunci, lokal ? `${lokal}:00${OFFSET[u.zona_waktu]}` : null, lokal);
  }

  // Ganti zona: jam yang terlihat tetap sama, hanya zonanya yang berubah.
  function ubahZona(zona: ZonaWaktu) {
    const akad = keLokal(u.akad_waktu, u.zona_waktu);
    const resepsi = keLokal(u.resepsi_waktu, u.zona_waktu);
    ubah("zona_waktu", zona);
    if (akad) ubah("akad_waktu", `${akad}:00${OFFSET[zona]}`, akad);
    if (resepsi) ubah("resepsi_waktu", `${resepsi}:00${OFFSET[zona]}`, resepsi);
  }

  return (
    <div className="flex flex-col gap-5">
      <Kelompok judul="Zona waktu" keterangan="Jam acara di undangan ditulis sesuai zona ini.">
        <div className="max-w-xs">
          <Pilihan id="zona_waktu" label="Zona waktu acara" value={u.zona_waktu} onChange={(e) => ubahZona(e.target.value as ZonaWaktu)}>
            <option value="WIB">WIB (UTC+7)</option>
            <option value="WITA">WITA (UTC+8)</option>
            <option value="WIT">WIT (UTC+9)</option>
          </Pilihan>
        </div>
      </Kelompok>
      {(["akad", "resepsi"] as const).map((a) => (
        <Kelompok key={a} judul={a === "akad" ? "Akad Nikah" : "Resepsi"} keterangan={a === "akad" ? "Hitung mundur di undangan menuju waktu Akad." : undefined}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id={`${a}_waktu`}
              type="datetime-local"
              label={`Tanggal dan jam (${u.zona_waktu})`}
              value={keLokal(u[`${a}_waktu`], u.zona_waktu)}
              onChange={(e) => ubahWaktu(`${a}_waktu`, e.target.value)}
              error={errors[`${a}_waktu`] || null}
            />
            <Isian kunci={`${a}_lokasi`} label="Lokasi" maks={BATAS.lokasi} placeholder="Nama tempat dan alamat" />
            <div className="sm:col-span-2">
              <Isian kunci={`${a}_maps_url`} label="Tautan Google Maps" placeholder="https://maps.app.goo.gl/..." mono inputMode="url" petunjuk="Salin dari tombol Bagikan di aplikasi Google Maps." />
            </div>
          </div>
        </Kelompok>
      ))}
      <Kelompok judul="Acara tambahan" keterangan="Misalnya pengajian, siraman, atau unduh mantu. Maksimal 4 acara.">
        <DaftarIsian
          kunci="acara_tambahan"
          maks={4}
          labelItem="Acara"
          labelTambah="Tambah acara"
          kolom={[
            { k: "nama", label: "Nama acara", maks: 40, placeholder: "Unduh Mantu" },
            { k: "waktu", label: "Waktu", maks: 40, placeholder: "Minggu, 20 Juni 2027, 10.00" },
            { k: "lokasi", label: "Lokasi", maks: BATAS.lokasi },
            { k: "maps_url", label: "Tautan Google Maps", maks: 300 },
          ]}
        />
      </Kelompok>
      <Kelompok judul="Dress code">
        <Isian kunci="dress_code" label="Keterangan dress code (opsional)" maks={200} banyakBaris={2} placeholder="Nuansa sage, krem, atau putih tulang." />
      </Kelompok>
    </div>
  );
}

export function PanelSampul() {
  const { u } = useEditor();
  return (
    <div className="flex flex-col gap-5">
      <Kelompok judul="Foto sampul" keterangan="Tampil di halaman pembuka sebelum tamu menekan Buka Undangan. Tanpa foto, sampul memakai ornamen tema.">
        <UnggahFoto jenis="cover" label="Foto sampul" />
      </Kelompok>
      <Kelompok judul="Ayat pembuka">
        <div className="flex flex-col gap-4">
          <Saklar kunci="tampilkan_ayat" label="Tampilkan ayat atau kutipan" keterangan="Kosongkan teks untuk memakai QS. Ar-Rum: 21." />
          {u.tampilkan_ayat ? (
            <>
              <Isian kunci="ayat_teks" label="Teks ayat atau kutipan (opsional)" maks={600} banyakBaris={4} placeholder={AYAT_BAWAAN.arti} />
              <Isian kunci="ayat_sumber" label="Sumber" maks={80} placeholder={AYAT_BAWAAN.sumber} />
            </>
          ) : null}
        </div>
      </Kelompok>
      <Kelompok judul="Turut mengundang" keterangan="Satu nama keluarga per baris.">
        <Isian kunci="turut_mengundang" label="Daftar turut mengundang" maks={1000} banyakBaris={5} placeholder={"Keluarga Besar Bapak ...\nKeluarga Besar Ibu ..."} />
      </Kelompok>
    </div>
  );
}

export function PanelCerita() {
  const { paket } = useEditor();
  return (
    <Kelompok judul="Cerita cinta" keterangan="Kisah singkat perjalanan Anda berdua, tampil sebagai linimasa. Maksimal 8 momen.">
      {paket?.kode === "basic" ? (
        <div className="mb-4">
          <Banner jenis="info">Cerita Cinta tampil di undangan untuk paket Premium dan Eksklusif. Anda tetap bisa menulisnya sekarang.</Banner>
        </div>
      ) : null}
      <DaftarIsian
        kunci="cerita"
        maks={8}
        labelItem="Momen"
        labelTambah="Tambah momen"
        kolom={[
          { k: "judul", label: "Judul", maks: 60, placeholder: "Pertama Bertemu" },
          { k: "waktu", label: "Waktu", maks: 40, placeholder: "Maret 2021" },
          { k: "isi", label: "Cerita", maks: 400, baris: 3 },
        ]}
      />
    </Kelompok>
  );
}

export function PanelAmplop() {
  return (
    <div className="flex flex-col gap-5">
      <Kelompok judul="Rekening bank" keterangan="Kosongkan bila tidak ingin menampilkan. Layanan ini tidak memverifikasi rekening.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Isian kunci="rekening_bank" label="Nama bank" maks={BATAS.namaBank} placeholder="BCA" />
          <Isian kunci="rekening_nomor" label="Nomor rekening" maks={20} inputMode="numeric" mono />
          <Isian kunci="rekening_atas_nama" label="Atas nama" maks={BATAS.atasNama} />
        </div>
      </Kelompok>
      <Kelompok judul="E-wallet">
        <div className="grid gap-4 sm:grid-cols-3">
          <Isian kunci="ewallet_nama" label="Nama e-wallet" maks={30} placeholder="GoPay" />
          <Isian kunci="ewallet_nomor" label="Nomor" maks={20} inputMode="numeric" mono />
          <Isian kunci="ewallet_atas_nama" label="Atas nama" maks={BATAS.atasNama} />
        </div>
      </Kelompok>
      <Kelompok judul="Kirim kado" keterangan="Alamat untuk tamu yang ingin mengirim kado fisik.">
        <div className="grid gap-4">
          <Isian kunci="kado_penerima" label="Nama penerima" maks={60} />
          <Isian kunci="kado_alamat" label="Alamat lengkap" maks={300} banyakBaris={3} />
        </div>
      </Kelompok>
    </div>
  );
}
