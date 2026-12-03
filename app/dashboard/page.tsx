import Link from "next/link";
import { ArrowRight, BookHeart, CheckCircle2, Circle, Eye, ListChecks, Plus, Send, Sparkles, Users } from "lucide-react";
import { Suspense } from "react";
import { HitungMundurAcara } from "@/components/dashboard/hitung-mundur";
import { MemuatHalaman } from "@/components/dashboard/kepala-undangan";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { TautanTombol, kelasTombol } from "@/components/ui/tombol";
import { ambilDaftarUndangan } from "@/lib/data";
import { formatTanggal, formatWaktuSingkat, namaPasangan } from "@/lib/format";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientServer } from "@/lib/supabase/server";
import type { Invitation, Wish } from "@/lib/types";

export default function HalamanBeranda() {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiBeranda />
    </Suspense>
  );
}

// Daftar periksa kelengkapan undangan. Bobot sama, jadi persentase = jumlah selesai dibagi total.
function kelengkapan(u: Invitation, jumlahFoto: number) {
  return [
    { label: "Nama kedua mempelai", selesai: Boolean(u.mempelai1_nama && u.mempelai2_nama), bagian: "mempelai" },
    { label: "Waktu dan lokasi Akad", selesai: Boolean(u.akad_waktu && u.akad_lokasi), bagian: "acara" },
    { label: "Waktu dan lokasi Resepsi", selesai: Boolean(u.resepsi_waktu && u.resepsi_lokasi), bagian: "acara" },
    { label: "Foto sampul", selesai: Boolean(u.cover_path), bagian: "sampul" },
    { label: "Galeri foto", selesai: jumlahFoto > 0, bagian: "galeri" },
    { label: "Cerita cinta", selesai: u.cerita.length > 0, bagian: "cerita" },
    { label: "Amplop digital", selesai: Boolean(u.rekening_nomor || u.ewallet_nomor), bagian: "amplop" },
    { label: "Musik latar", selesai: Boolean(u.musik_slug || u.musik_upload_path), bagian: "musik" },
  ];
}

async function ringkasan(invitationId: string) {
  const supabase = await buatClientServer();
  const hitung = (tabel: "guests" | "wishes" | "galeri") => supabase.from(tabel).select("id", { count: "exact", head: true }).eq("invitation_id", invitationId);
  const [tamu, dibuka, dikirim, foto, rsvp, ucapan] = await Promise.all([
    hitung("guests"),
    hitung("guests").not("dibuka_at", "is", null),
    hitung("guests").not("dikirim_at", "is", null),
    hitung("galeri").eq("is_contoh", false),
    supabase.from("rsvps").select("kehadiran, jumlah_tamu").eq("invitation_id", invitationId),
    supabase.from("wishes").select("id, nama, pesan, created_at").eq("invitation_id", invitationId).order("created_at", { ascending: false }).limit(3),
  ]);
  const hadir = (rsvp.data ?? []).filter((r) => r.kehadiran === "hadir");
  return {
    tamu: tamu.count ?? 0,
    dibuka: dibuka.count ?? 0,
    dikirim: dikirim.count ?? 0,
    foto: foto.count ?? 0,
    rsvp: rsvp.data?.length ?? 0,
    hadir: hadir.reduce((n, r) => n + r.jumlah_tamu, 0),
    ucapanTerbaru: (ucapan.data ?? []) as Pick<Wish, "id" | "nama" | "pesan" | "created_at">[],
  };
}

async function IsiBeranda() {
  const pengguna = await wajibPengantin();
  const daftar = await ambilDaftarUndangan(pengguna.id);
  const sapaan = `Halo, ${pengguna.nama.split(" ")[0]}`;

  if (daftar.length === 0) {
    return (
      <>
        <h1 className="font-serif text-[34px] leading-tight font-medium">{sapaan}</h1>
        <div className="mt-6 overflow-hidden rounded-2xl bg-gelap px-6 py-12 text-center text-white sm:px-12">
          <Sparkles className="mx-auto text-emas" size={28} aria-hidden />
          <h2 className="mt-4 font-serif text-[30px] leading-tight">Mulai undangan pertama Anda</h2>
          <p className="mx-auto mt-2 max-w-md text-white/75">Pilih tema, tentukan link, isi data inti. Kurang dari 5 menit, dan Anda bisa menyimpannya sebagai draft dulu.</p>
          <TautanTombol href="/dashboard/undangan/baru" varian="emas" className="mt-6" ikon={<Plus size={18} aria-hidden />}>
            Buat Undangan
          </TautanTombol>
        </div>
      </>
    );
  }

  const u = daftar[0];
  const data = await ringkasan(u.id);
  const cek = kelengkapan(u, data.foto);
  const persen = Math.round((cek.filter((c) => c.selesai).length / cek.length) * 100);
  const editor = `/dashboard/undangan/${u.id}`;
  const statistik = [
    { label: "Tamu terdaftar", nilai: data.tamu, ikon: Users, href: `${editor}/tamu` },
    { label: "Link terkirim", nilai: data.dikirim, ikon: Send, href: `${editor}/tamu` },
    { label: "Undangan dibuka", nilai: data.dibuka, ikon: Eye, href: `${editor}/tamu` },
    { label: "Tamu hadir (RSVP)", nilai: data.hadir, ikon: ListChecks, href: `${editor}/rsvp` },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] leading-tight font-medium">{sapaan}</h1>
          <p className="mt-1 text-teks-2">Ringkasan undangan {namaPasangan(u)}.</p>
        </div>
        <TautanTombol href={editor} ikon={<ArrowRight size={18} aria-hidden />}>
          Buka Editor
        </TautanTombol>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="judul-hitung" className="relative overflow-hidden rounded-2xl bg-gelap px-6 py-6 text-white">
          <div className="flex flex-wrap items-center gap-2">
            <LencanaStatus status={u.status} />
            <span className="font-mono text-sm text-white/70">/{u.link_slug}</span>
          </div>
          <h2 id="judul-hitung" className="mt-4 font-serif text-[26px] leading-tight">
            {u.akad_waktu ? `Menuju hari bahagia, ${formatTanggal(u.akad_waktu, u.zona_waktu)}` : "Tanggal akad belum diisi"}
          </h2>
          <div className="mt-5">
            {u.akad_waktu ? (
              <HitungMundurAcara waktu={u.akad_waktu} />
            ) : (
              <Link href={`${editor}?tab=acara`} className={kelasTombol("emas", "sm")}>
                Isi tanggal acara
              </Link>
            )}
          </div>
        </section>

        <section aria-labelledby="judul-lengkap" className="rounded-2xl border border-garis bg-permukaan px-6 py-6 shadow-lembut">
          <div className="flex items-center justify-between gap-4">
            <h2 id="judul-lengkap" className="font-serif text-[22px]">
              Kelengkapan
            </h2>
            <span className="font-mono text-lg font-semibold text-aksen">{persen}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-kontras" role="progressbar" aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100} aria-label="Kelengkapan undangan">
            <div className="h-full rounded-full bg-aksen transition-[width]" style={{ width: `${persen}%` }} />
          </div>
          <ul className="mt-4 grid gap-1.5 text-sm">
            {cek.map((c) => (
              <li key={c.label}>
                <Link href={`${editor}?tab=${c.bagian}`} className="flex items-center gap-2 rounded-md py-0.5 hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                  {c.selesai ? <CheckCircle2 size={16} className="text-sukses" aria-hidden /> : <Circle size={16} className="text-teks-2/60" aria-hidden />}
                  <span className={c.selesai ? "text-teks-2 line-through decoration-teks-2/40" : ""}>{c.label}</span>
                  <span className="sr-only">{c.selesai ? "(sudah)" : "(belum)"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statistik.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="flex h-full flex-col gap-3 rounded-2xl border border-garis bg-permukaan px-5 py-4 transition-shadow hover:shadow-lembut focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-aksen-lembut text-aksen">
                <s.ikon size={18} aria-hidden />
              </span>
              <span>
                <span className="block font-mono text-[28px] leading-none">{s.nilai}</span>
                <span className="mt-1 block text-sm text-teks-2">{s.label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        {u.status !== "aktif" ? (
          <section className="rounded-2xl border border-emas/40 bg-[#fbf4e6] px-6 py-6">
            <p className="label-kecil text-[11px] text-emas-gelap">Langkah berikutnya</p>
            <h2 className="mt-2 font-serif text-[24px] leading-tight">Aktifkan undangan agar bisa dibuka tamu</h2>
            <p className="mt-2 text-sm text-teks-2">Pilih paket Basic, Premium, atau Eksklusif. Sekali bayar, aktif selamanya.</p>
            <Link href={`${editor}/paket`} className={`${kelasTombol("emas", "md")} mt-4`}>
              Pilih Paket
            </Link>
          </section>
        ) : u.paket !== "eksklusif" ? (
          <section className="rounded-2xl border border-emas/40 bg-[#fbf4e6] px-6 py-6">
            <p className="label-kecil text-[11px] text-emas-gelap">Upgrade</p>
            <h2 className="mt-2 font-serif text-[24px] leading-tight">{u.paket === "basic" ? "Buka tema Premium, pilihan musik, dan galeri lebih banyak" : "Unggah musik sendiri dan galeri hingga 40 foto"}</h2>
            <p className="mt-2 text-sm text-teks-2">Cukup bayar selisih harganya. Data undangan tetap aman.</p>
            <Link href={`${editor}/paket`} className={`${kelasTombol("emas", "md")} mt-4`}>
              Lihat Paket Upgrade
            </Link>
          </section>
        ) : (
          <section className="rounded-2xl border border-garis bg-permukaan px-6 py-6">
            <p className="label-kecil text-[11px] text-sage">Paket Eksklusif</p>
            <h2 className="mt-2 font-serif text-[24px] leading-tight">Semua fitur sudah terbuka</h2>
            <p className="mt-2 text-sm text-teks-2">Kirim undangan ke tamu lewat WhatsApp dari menu Tamu dan Kirim.</p>
            <Link href={`${editor}/tamu`} className={`${kelasTombol("sekunder", "md")} mt-4`}>
              Kirim ke Tamu
            </Link>
          </section>
        )}

        <section aria-labelledby="judul-ucapan" className="rounded-2xl border border-garis bg-permukaan px-6 py-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="judul-ucapan" className="flex items-center gap-2 font-serif text-[22px]">
              <BookHeart size={20} className="text-aksen" aria-hidden />
              Ucapan terbaru
            </h2>
            <Link href={`${editor}/ucapan`} className="rounded-sm text-sm font-semibold text-aksen hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
              Semua
            </Link>
          </div>
          {data.ucapanTerbaru.length === 0 ? (
            <p className="mt-4 text-sm text-teks-2">Belum ada ucapan. Ucapan dari tamu akan muncul di sini.</p>
          ) : (
            <ul className="mt-3 divide-y divide-garis">
              {data.ucapanTerbaru.map((w) => (
                <li key={w.id} className="py-3">
                  <p className="flex items-baseline justify-between gap-3 text-sm font-semibold">
                    {w.nama}
                    <span className="font-mono text-xs font-normal text-teks-2">{formatWaktuSingkat(w.created_at)}</span>
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-teks-2">{w.pesan}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
