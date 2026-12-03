import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { Suspense } from "react";
import { ambilFaq, ambilPengaturan } from "@/lib/konten";

export const metadata: Metadata = { title: "Bantuan" };

const PANDUAN = [
  { judul: "Membuat undangan", isi: "Buka Undangan Saya lalu tekan Buat Undangan. Pilih tema, tentukan link, isi nama mempelai, lalu simpan sebagai draft atau langsung bayar." },
  { judul: "Mengisi data di editor", isi: "Setiap perubahan tersimpan otomatis. Tanda Tersimpan di atas editor menunjukkan semua isian sudah masuk, dan pratinjau di samping ikut diperbarui." },
  { judul: "Mengirim ke tamu", isi: "Buka Tamu dan Kirim, tempel daftar nama atau impor CSV, lalu tekan Kirim WA pada setiap tamu. Status berubah menjadi Dibuka saat tamu membuka link pribadinya." },
  { judul: "Mengaktifkan undangan", isi: "Buka Paket, pilih paket, pakai kupon bila ada, lalu bayar lewat Virtual Account atau QRIS. Status berubah menjadi Aktif otomatis setelah pembayaran diterima." },
  { judul: "Upgrade paket", isi: "Undangan aktif bisa naik ke paket lebih tinggi dengan membayar selisih harganya. Data undangan tidak berubah." },
];

export default function HalamanBantuan() {
  return (
    <>
      <h1 className="font-serif text-[34px] leading-tight font-medium">Bantuan</h1>
      <p className="mt-1 mb-6 text-teks-2">Panduan singkat dan pertanyaan yang sering diajukan.</p>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="judul-panduan" className="rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut sm:px-6">
          <h2 id="judul-panduan" className="font-serif text-[22px]">
            Panduan cepat
          </h2>
          <ol className="mt-4 flex flex-col gap-4">
            {PANDUAN.map((p, i) => (
              <li key={p.judul} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-aksen-lembut font-mono text-sm font-semibold text-aksen">{i + 1}</span>
                <div>
                  <h3 className="font-semibold">{p.judul}</h3>
                  <p className="mt-0.5 text-sm text-teks-2">{p.isi}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <Suspense fallback={<div className="h-64 rounded-2xl bg-kontras" aria-busy="true" />}>
          <KontakDanFaq />
        </Suspense>
      </div>
    </>
  );
}

async function KontakDanFaq() {
  const [faq, pengaturan] = await Promise.all([ambilFaq(), ambilPengaturan()]);
  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-2xl bg-gelap px-5 py-5 text-white sm:px-6">
        <h2 className="font-serif text-[22px]">Butuh bantuan langsung?</h2>
        <p className="mt-1 text-sm text-white/75">Tim kami siap membantu setiap hari pukul 08.00 sampai 21.00 WIB.</p>
        <a
          href={`https://wa.me/${pengaturan.whatsapp_admin}?text=${encodeURIComponent("Halo, saya butuh bantuan untuk undangan digital saya.")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#1f8a4c] px-5 text-sm font-semibold text-white hover:bg-[#18703d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emas"
        >
          <MessageCircle size={18} aria-hidden />
          Chat WhatsApp
        </a>
      </section>
      <section aria-labelledby="judul-faq" className="rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut sm:px-6">
        <h2 id="judul-faq" className="font-serif text-[22px]">
          Pertanyaan umum
        </h2>
        <div className="mt-3 divide-y divide-garis">
          {faq.map((f) => (
            <details key={f.id} name="faq-bantuan" className="group py-3">
              <summary className="cursor-pointer list-none font-semibold marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">{f.tanya}</summary>
              <p className="mt-2 text-sm text-teks-2">{f.jawab}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
