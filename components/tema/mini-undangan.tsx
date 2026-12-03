import { HiasanSampul, Pembatas } from "@/components/tema/ornamen";
import { gayaTema, type TemaUndangan } from "@/lib/tema/registry";

// Miniatur undangan tiga panel (sampul, mempelai, acara) untuk mockup HP dan kartu katalog.
// Ukuran huruf memakai satuan cqw sehingga proporsinya sama di lebar berapa pun.
// gulir: "otomatis" bergulir sendiri (mockup hero), "hover" bergulir saat kartu disorot, "diam" hanya sampul.

type Props = { tema: TemaUndangan; gulir?: "otomatis" | "hover" | "diam"; namaTamu?: string };

export function MiniUndangan({ tema, gulir = "diam", namaTamu = "Bapak Dedi Kurniawan" }: Props) {
  const kelasGulir =
    gulir === "otomatis"
      ? "animate-gulir-mini"
      : gulir === "hover"
        ? "transition-transform duration-[5s] ease-in-out group-hover:-translate-y-2/3 group-focus-within:-translate-y-2/3"
        : "";
  const latarAlt = tema.latarAltGambar ?? "var(--u-latar-alt)";
  const teksAlt = tema.altGelap ? "text-u-teks-alt" : "text-u-teks";

  return (
    <div style={gayaTema(tema)} className="relative h-full w-full overflow-hidden bg-u-latar font-u-isi text-u-teks [container-type:inline-size]" aria-hidden>
      <div className={`flex h-[300%] flex-col motion-reduce:animate-none ${kelasGulir}`}>
        <div className="relative flex h-1/3 flex-col items-center justify-center px-[10%] text-center">
          <HiasanSampul ornamen={tema.ornamen} ringan />
          <p className="relative text-[3.6cqw] tracking-[0.3em] text-u-teks-2 uppercase">The Wedding of</p>
          <p className="relative mt-[3cqw] font-u-nama text-[15cqw] leading-none text-u-utama">Rizky</p>
          <p className="relative font-u-nama text-[8cqw] leading-none text-u-emas">&amp;</p>
          <p className="relative font-u-nama text-[15cqw] leading-none text-u-utama">Ayu</p>
          <p className="relative mt-[4cqw] font-u-judul text-[4.2cqw] tracking-[0.18em] text-u-teks uppercase">12 . 06 . 2027</p>
          <div className="relative mt-[6cqw] w-[78%] rounded-[4cqw] border border-white/60 bg-white/55 px-[4cqw] py-[3cqw] backdrop-blur-sm">
            <p className="text-[3.2cqw] text-u-teks-2">Kepada Yth.</p>
            <p className="truncate font-u-judul text-[4.6cqw] text-u-teks">{namaTamu}</p>
          </div>
          <span className="relative mt-[5cqw] rounded-full bg-u-utama px-[6cqw] py-[2.4cqw] text-[3.6cqw] font-semibold text-white">Buka Undangan</span>
        </div>

        <div className={`relative flex h-1/3 flex-col items-center justify-center px-[10%] text-center ${teksAlt}`} style={{ background: latarAlt }}>
          <p className="font-u-judul text-[4.4cqw] tracking-[0.2em] uppercase opacity-90">Bismillahirrahmanirrahim</p>
          <Pembatas ornamen={tema.ornamen} className="mt-[3cqw] !w-[44%]" />
          <div className="mt-[6cqw] grid w-full grid-cols-2 gap-[4cqw]">
            {[
              { nama: "Rizky", lengkap: "Rizky Ramadhan", ortu: "Putra Bapak Hendra" },
              { nama: "Ayu", lengkap: "Ayu Lestari", ortu: "Putri Bapak Wahyu" },
            ].map((m) => (
              <div key={m.nama} className="flex flex-col items-center">
                <div className="flex aspect-[3/4] w-[80%] items-center justify-center rounded-t-full border border-u-emas/70 bg-white/15">
                  <span className="font-u-nama text-[12cqw] text-u-emas">{m.nama[0]}</span>
                </div>
                <p className="mt-[2.5cqw] font-u-nama text-[8cqw] leading-none">{m.nama}</p>
                <p className="mt-[1.5cqw] text-[3cqw] opacity-80">{m.ortu}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex h-1/3 flex-col items-center justify-center px-[9%] text-center">
          <p className="font-u-judul text-[6cqw] text-u-utama">Save the Date</p>
          <div className="mt-[4cqw] grid w-full grid-cols-4 gap-[2cqw]">
            {[
              ["186", "Hari"],
              ["08", "Jam"],
              ["24", "Menit"],
              ["51", "Detik"],
            ].map(([angka, label]) => (
              <div key={label} className="rounded-[3cqw] bg-u-utama py-[2.5cqw] text-white">
                <p className="font-u-judul text-[6cqw] leading-none">{angka}</p>
                <p className="mt-[1cqw] text-[2.6cqw] opacity-85">{label}</p>
              </div>
            ))}
          </div>
          {["Akad Nikah", "Resepsi"].map((acara, i) => (
            <div key={acara} className="mt-[4cqw] w-full rounded-[4cqw] border border-u-garis bg-u-permukaan px-[4cqw] py-[3.5cqw] shadow-sm">
              <p className="font-u-judul text-[5cqw] text-u-utama">{acara}</p>
              <p className="mt-[1cqw] text-[3.2cqw] text-u-teks-2">Sabtu, 12 Juni 2027, {i === 0 ? "08.00" : "11.00"} WIB</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
