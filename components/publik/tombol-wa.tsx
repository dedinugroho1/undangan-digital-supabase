import { MessageCircle } from "lucide-react";

// Tombol WhatsApp melayang di area publik. Nomor dan sapaan diambil dari pengaturan admin.
export function TombolWa({ nomor }: { nomor: string }) {
  const pesan = encodeURIComponent("Halo, saya ingin bertanya tentang undangan digital.");
  return (
    <a
      href={`https://wa.me/${nomor}?text=${pesan}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tanya lewat WhatsApp"
      className="group fixed right-4 bottom-4 z-30 flex h-14 items-center gap-2 rounded-full bg-[#1a7a49] pr-5 pl-4 text-white shadow-angkat transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a49] focus-visible:ring-offset-2 md:right-6 md:bottom-6"
    >
      <MessageCircle size={24} strokeWidth={1.75} aria-hidden />
      <span className="text-sm font-semibold">Tanya Admin</span>
    </a>
  );
}
