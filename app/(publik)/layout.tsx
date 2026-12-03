import { Footer } from "@/components/publik/footer";
import { Navbar } from "@/components/publik/navbar";
import { TombolWa } from "@/components/publik/tombol-wa";
import { ambilPengaturan } from "@/lib/konten";

export default async function LayoutPublik({ children }: LayoutProps<"/">) {
  const pengaturan = await ambilPengaturan();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#konten"
        className="sr-only z-50 rounded-full bg-aksen px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Lewati ke konten
      </a>
      <Navbar />
      <main id="konten" className="flex-1">
        {children}
      </main>
      <Footer pengaturan={pengaturan} />
      <TombolWa nomor={pengaturan.whatsapp_admin} />
    </div>
  );
}
