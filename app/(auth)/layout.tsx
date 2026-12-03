import { Logo } from "@/components/logo";
import { HiasanSampul } from "@/components/tema/ornamen";
import { amiri } from "@/lib/tema/font";
import { gayaTema, TEMA } from "@/lib/tema/registry";

// Layout split screen untuk Masuk dan Daftar: panel dekoratif di kiri (desktop), formulir di kanan.
export default function LayoutAuth({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside
        style={gayaTema(TEMA["sakinah-emerald"])}
        className={`${amiri.variable} relative hidden overflow-hidden bg-[linear-gradient(160deg,#0f5b4a,#0a3d33)] text-[#fbf6ec] lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-16`}
      >
        <HiasanSampul ornamen="emerald" />
        <figure className="relative max-w-md text-center">
          <p lang="ar" dir="rtl" className="font-u-arab text-[26px] leading-[2.1] text-[#f3d98b]">
            وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً
          </p>
          <blockquote className="mt-6 font-italik text-xl leading-relaxed italic">
            Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.
          </blockquote>
          <figcaption className="label-kecil mt-5 text-[#f3d98b]">QS. Ar-Rum: 21</figcaption>
        </figure>
      </aside>
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <main id="konten" className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
