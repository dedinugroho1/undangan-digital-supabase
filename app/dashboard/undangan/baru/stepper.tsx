"use client";

import { Check, CircleCheck, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { MiniUndangan } from "@/components/tema/mini-undangan";
import { Banner } from "@/components/ui/banner";
import { Input, Pilihan } from "@/components/ui/input";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { Tombol } from "@/components/ui/tombol";
import { buatUndangan, cekLink, type HasilBuat } from "@/lib/aksi/undangan";
import { formatRupiah } from "@/lib/format";
import { KATEGORI_TEMA, LABEL_KATEGORI, TEMA, type KategoriTema, type SlugTema } from "@/lib/tema/registry";
import type { Paket } from "@/lib/types";
import { validasiSlug } from "@/lib/validasi";

type Props = { tema: { slug: SlugTema; baru: boolean }[]; paket: Paket[]; temaAwal: SlugTema | null; domain: string };
type Cek = { keadaan: "kosong" | "memeriksa" | "tersedia" } | { keadaan: "error"; pesan: string; saran: string[] };

const LANGKAH = ["Tema", "Link", "Data Inti", "Paket"];

export function Stepper({ tema, paket, temaAwal, domain }: Props) {
  const [langkah, setLangkah] = useState(temaAwal ? 1 : 0);
  const [pilihTema, setPilihTema] = useState<SlugTema | null>(temaAwal);
  const [filter, setFilter] = useState<KategoriTema | "semua">("semua");
  const [slug, setSlug] = useState("");
  const [cek, setCek] = useState<Cek>({ keadaan: "kosong" });
  const [inti, setInti] = useState({
    mempelai1_nama: "",
    mempelai1_panggilan: "",
    mempelai2_nama: "",
    mempelai2_panggilan: "",
    akad_waktu: "",
    akad_lokasi: "",
    resepsi_waktu: "",
    resepsi_lokasi: "",
    zona_waktu: "WIB",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [paketKode, setPaketKode] = useState(() => (temaAwal && TEMA[temaAwal].tier === "premium" ? "premium" : (paket.find((p) => p.populer)?.kode ?? "basic")));
  const [memuat, mulai] = useTransition();

  const temaPremium = pilihTema ? TEMA[pilihTema].tier === "premium" : false;
  const daftarTema = filter === "semua" ? tema : tema.filter((t) => TEMA[t.slug].kategori === filter);

  // Ketersediaan link diperiksa di server 450ms setelah berhenti mengetik.
  useEffect(() => {
    if (slug.length === 0) return;
    let batal = false;
    const jeda = setTimeout(async () => {
      const errorFormat = validasiSlug(slug);
      if (errorFormat) {
        setCek({ keadaan: "error", pesan: errorFormat, saran: [] });
        return;
      }
      try {
        const hasil = await cekLink(slug);
        if (!batal) setCek(hasil.tersedia ? { keadaan: "tersedia" } : { keadaan: "error", pesan: hasil.pesan ?? "Link tidak dapat dipakai.", saran: hasil.saran });
      } catch {
        if (!batal) setCek({ keadaan: "error", pesan: "Ketersediaan link belum bisa diperiksa. Coba lagi.", saran: [] });
      }
    }, 450);
    return () => {
      batal = true;
      clearTimeout(jeda);
    };
  }, [slug]);

  function ubahSlug(nilai: string) {
    const bersih = nilai.toLowerCase().replace(/[^a-z0-9-]/g, "");
    setSlug(bersih);
    setCek(bersih.length === 0 ? { keadaan: "kosong" } : { keadaan: "memeriksa" });
  }

  function ubahInti(kunci: keyof typeof inti, nilai: string) {
    setInti((n) => ({ ...n, [kunci]: nilai }));
    setErrors((e) => ({ ...e, [kunci]: "" }));
  }

  function lanjut() {
    setError(null);
    if (langkah === 0 && !pilihTema) return setError("Pilih salah satu tema.");
    if (langkah === 1 && cek.keadaan !== "tersedia") return setError(cek.keadaan === "memeriksa" ? "Tunggu pemeriksaan link selesai." : "Pilih link yang tersedia.");
    if (langkah === 2) {
      const e: Record<string, string> = {};
      if (!inti.mempelai1_nama.trim()) e.mempelai1_nama = "Isi nama lengkap mempelai pria.";
      if (!inti.mempelai2_nama.trim()) e.mempelai2_nama = "Isi nama lengkap mempelai wanita.";
      setErrors(e);
      if (Object.keys(e).length > 0) return;
    }
    setLangkah((l) => l + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selesai(tujuan: "draft" | "bayar") {
    setError(null);
    mulai(async () => {
      try {
        // Saat berhasil, server mengarahkan ke halaman berikutnya sehingga hasilnya kosong.
        const hasil: HasilBuat | undefined = await buatUndangan({ tema: pilihTema ?? "", slug, inti, tujuan, paket: paketKode });
        if (!hasil) return;
        if (hasil.errors) setErrors(hasil.errors);
        if (hasil.errors?.link_slug) setCek({ keadaan: "error", pesan: hasil.errors.link_slug, saran: [] });
        if (hasil.langkah !== undefined) setLangkah(hasil.langkah);
        setError(hasil.error ?? (hasil.errors ? "Periksa kembali isian yang ditandai." : null));
      } catch {
        setError("Koneksi terputus. Coba lagi.");
      }
    });
  }

  return (
    <div>
      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Langkah membuat undangan">
        {LANGKAH.map((l, i) => (
          <li key={l}>
            <button
              type="button"
              disabled={i > langkah || memuat}
              onClick={() => setLangkah(i)}
              aria-current={i === langkah ? "step" : undefined}
              aria-label={`Langkah ${i + 1}: ${l}`}
              className="group flex w-full flex-col gap-2 text-left focus-visible:outline-none disabled:cursor-default"
            >
              <span className={`h-1.5 rounded-full transition-colors ${i <= langkah ? "bg-aksen" : "bg-kontras"}`} />
              <span className={`flex items-center gap-1.5 text-[13px] font-semibold group-focus-visible:underline ${i === langkah ? "text-aksen" : "text-teks-2"}`}>
                {i < langkah ? <Check size={14} aria-hidden /> : <span className="font-mono">{i + 1}</span>}
                <span className={i === langkah ? "" : "hidden sm:inline"}>{l}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="rounded-2xl border border-garis bg-permukaan px-5 py-6 shadow-lembut sm:px-8">
        {langkah === 0 ? (
          <section aria-labelledby="judul-tema">
            <h2 id="judul-tema" className="font-serif text-[26px]">Pilih tema</h2>
            <p className="mt-1 text-sm text-teks-2">Tema bisa diganti kapan saja tanpa kehilangan data.</p>
            <div className="tanpa-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Filter kategori tema">
              {(["semua", ...KATEGORI_TEMA] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  aria-pressed={filter === k}
                  className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen ${
                    filter === k ? "border-aksen bg-aksen text-white" : "border-garis bg-permukaan text-teks-2 hover:border-aksen hover:text-aksen"
                  }`}
                >
                  {k === "semua" ? "Semua" : LABEL_KATEGORI[k]}
                </button>
              ))}
            </div>
            {daftarTema.length === 0 ? (
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-garis px-6 py-10 text-center">
                <LencanaSegera />
                <p className="mt-3 font-serif text-xl">Tema kategori ini sedang disiapkan</p>
              </div>
            ) : (
              <div role="radiogroup" aria-label="Tema undangan" className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {daftarTema.map(({ slug: s, baru }) => {
                  const t = TEMA[s];
                  const dipilih = pilihTema === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={dipilih}
                      aria-label={`${t.nama}, ${t.tier === "premium" ? "Premium" : "Basic"}`}
                      onClick={() => {
                        setPilihTema(s);
                        if (t.tier === "premium" && paketKode === "basic") setPaketKode("premium");
                      }}
                      className={`group flex flex-col rounded-2xl p-1.5 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen ${dipilih ? "ring-2 ring-aksen" : "hover:shadow-lembut"}`}
                    >
                      <span className="relative block aspect-[9/14] overflow-hidden rounded-xl border border-garis">
                        <MiniUndangan tema={t} gulir="hover" />
                        <span className="absolute top-2 left-2 flex gap-1">
                          {t.tier === "premium" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gelap/85 px-2 py-0.5 text-[10px] font-semibold text-emas">
                              <Sparkles size={10} aria-hidden />
                              Premium
                            </span>
                          ) : null}
                          {baru ? <span className="rounded-full bg-aksen px-2 py-0.5 text-[10px] font-semibold text-white">Baru</span> : null}
                        </span>
                        {dipilih ? (
                          <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-aksen text-white">
                            <Check size={16} aria-hidden />
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-2 px-1 text-[11px] font-semibold tracking-wider text-teks-2 uppercase">{LABEL_KATEGORI[t.kategori]}</span>
                      <span className="px-1 pb-1 font-serif text-[17px] leading-snug font-semibold">{t.nama}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {langkah === 1 ? (
          <section aria-labelledby="judul-link" className="max-w-xl">
            <h2 id="judul-link" className="font-serif text-[26px]">Tentukan link undangan</h2>
            <p className="mt-1 text-sm text-teks-2">Link ini yang dibagikan ke tamu. Gunakan nama panggilan agar mudah diingat.</p>
            <div className="mt-5">
              <Input
                id="link_slug"
                label="Link undangan"
                value={slug}
                onChange={(e) => ubahSlug(e.target.value)}
                maxLength={40}
                autoComplete="off"
                autoFocus
                placeholder="rizky-ayu"
                className="font-mono"
                error={cek.keadaan === "error" ? cek.pesan : errors.link_slug || null}
                petunjuk={
                  <span className="font-mono">
                    {domain}/<strong className="text-teks">{slug || "link-anda"}</strong>
                  </span>
                }
              />
              <p className="mt-2 flex min-h-6 items-center gap-2 text-sm" aria-live="polite">
                {cek.keadaan === "memeriksa" ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin text-teks-2" aria-hidden />
                    <span className="text-teks-2">Memeriksa ketersediaan...</span>
                  </>
                ) : cek.keadaan === "tersedia" ? (
                  <>
                    <CircleCheck size={16} className="text-sukses" aria-hidden />
                    <span className="text-sukses">Link tersedia</span>
                  </>
                ) : null}
              </p>
              {cek.keadaan === "error" && cek.saran.length > 0 ? (
                <div className="mt-2">
                  <p className="text-sm text-teks-2">Saran link yang masih kosong:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {cek.saran.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => ubahSlug(s)}
                        className="rounded-full border border-garis bg-latar px-3 py-1.5 font-mono text-sm hover:border-aksen hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {langkah === 2 ? (
          <section aria-labelledby="judul-inti">
            <h2 id="judul-inti" className="font-serif text-[26px]">Data inti</h2>
            <p className="mt-1 text-sm text-teks-2">Nama mempelai wajib diisi. Waktu dan lokasi boleh dilengkapi nanti.</p>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {(["mempelai1", "mempelai2"] as const).map((m) => (
                <fieldset key={m} className="flex flex-col gap-4">
                  <legend className="mb-3 font-semibold">{m === "mempelai1" ? "Mempelai pria" : "Mempelai wanita"}</legend>
                  <Input id={`${m}_nama`} label="Nama lengkap" value={inti[`${m}_nama`]} onChange={(e) => ubahInti(`${m}_nama`, e.target.value)} error={errors[`${m}_nama`] || null} maxLength={60} />
                  <Input
                    id={`${m}_panggilan`}
                    label="Nama panggilan"
                    value={inti[`${m}_panggilan`]}
                    onChange={(e) => ubahInti(`${m}_panggilan`, e.target.value)}
                    error={errors[`${m}_panggilan`] || null}
                    maxLength={20}
                  />
                </fieldset>
              ))}
              {(["akad", "resepsi"] as const).map((a) => (
                <fieldset key={a} className="flex flex-col gap-4">
                  <legend className="mb-3 font-semibold">{a === "akad" ? "Akad Nikah" : "Resepsi"}</legend>
                  <Input id={`${a}_waktu`} type="datetime-local" label="Tanggal dan jam" value={inti[`${a}_waktu`]} onChange={(e) => ubahInti(`${a}_waktu`, e.target.value)} error={errors[`${a}_waktu`] || null} />
                  <Input id={`${a}_lokasi`} label="Lokasi" value={inti[`${a}_lokasi`]} onChange={(e) => ubahInti(`${a}_lokasi`, e.target.value)} error={errors[`${a}_lokasi`] || null} placeholder="Nama tempat dan alamat" />
                </fieldset>
              ))}
              <Pilihan id="zona_waktu" label="Zona waktu acara" value={inti.zona_waktu} onChange={(e) => ubahInti("zona_waktu", e.target.value)}>
                <option value="WIB">WIB (UTC+7)</option>
                <option value="WITA">WITA (UTC+8)</option>
                <option value="WIT">WIT (UTC+9)</option>
              </Pilihan>
            </div>
          </section>
        ) : null}

        {langkah === 3 ? (
          <section aria-labelledby="judul-paket">
            <h2 id="judul-paket" className="font-serif text-[26px]">Pilih paket</h2>
            <p className="mt-1 text-sm text-teks-2">Bayar sekarang agar undangan langsung aktif, atau simpan sebagai draft dan bayar nanti.</p>
            <div role="radiogroup" aria-label="Paket" className="mt-5 grid gap-4 md:grid-cols-3">
              {paket.map((p) => {
                const terkunci = temaPremium && !p.tema_premium;
                const dipilih = paketKode === p.kode;
                return (
                  <button
                    key={p.kode}
                    type="button"
                    role="radio"
                    aria-checked={dipilih}
                    aria-label={`Paket ${p.nama}`}
                    disabled={terkunci}
                    onClick={() => setPaketKode(p.kode)}
                    className={`relative flex flex-col rounded-2xl border px-5 py-5 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen disabled:cursor-not-allowed disabled:opacity-50 ${
                      dipilih ? "border-aksen bg-aksen-lembut ring-1 ring-aksen" : "border-garis bg-permukaan hover:shadow-lembut"
                    }`}
                  >
                    {p.populer ? <span className="absolute -top-3 right-4 rounded-full bg-emas px-3 py-0.5 text-[11px] font-bold text-gelap">Terlaris</span> : null}
                    <span className="font-serif text-xl font-semibold">{p.nama}</span>
                    <span className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-2xl font-semibold text-aksen">{formatRupiah(p.harga)}</span>
                      {p.harga_coret ? <s className="font-mono text-sm text-teks-2">{formatRupiah(p.harga_coret)}</s> : null}
                    </span>
                    <span className="mt-2 text-sm text-teks-2">{p.deskripsi}</span>
                    <ul className="mt-3 flex flex-col gap-1 text-sm">
                      {p.fitur.slice(0, 5).map((f) => (
                        <li key={f} className="flex gap-2">
                          <Check size={15} className="mt-0.5 shrink-0 text-sukses" aria-hidden />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {terkunci ? <span className="mt-3 text-[13px] font-semibold text-peringatan">Tema pilihan Anda memerlukan paket Premium.</span> : null}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {error ? (
          <div className="mt-5">
            <Banner jenis="error">{error}</Banner>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-garis pt-5 sm:flex-row sm:items-center sm:justify-between">
          {langkah > 0 ? (
            <Tombol varian="sekunder" onClick={() => setLangkah((l) => l - 1)} disabled={memuat}>
              Kembali
            </Tombol>
          ) : (
            <span />
          )}
          {langkah < 3 ? (
            <Tombol onClick={lanjut}>Lanjut</Tombol>
          ) : (
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Tombol varian="sekunder" onClick={() => selesai("draft")} disabled={memuat}>
                Simpan sebagai Draft
              </Tombol>
              <Tombol varian="emas" memuat={memuat} onClick={() => selesai("bayar")}>
                Lanjut ke Pembayaran
              </Tombol>
            </div>
          )}
        </div>
      </div>
      {langkah === 1 && pilihTema ? <p className="mt-3 text-sm text-teks-2">Tema dipilih: {TEMA[pilihTema].nama}</p> : null}
    </div>
  );
}
