"use client";

import { Share2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { kelasTombol } from "@/components/ui/tombol";

export function TombolBagikan({ url, judul }: { url: string; judul: string }) {
  const toast = useToast();

  async function bagikan() {
    if (navigator.share) {
      // Pengguna yang menutup lembar bagikan tidak perlu diberi pesan apa pun.
      await navigator.share({ title: judul, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link undangan disalin.");
    } catch {
      toast("Link belum bisa disalin. Salin manual dari kolom alamat.", "error");
    }
  }

  return (
    <button type="button" onClick={bagikan} className={kelasTombol("sekunder", "sm")}>
      <Share2 size={16} strokeWidth={1.75} aria-hidden />
      Bagikan
    </button>
  );
}
