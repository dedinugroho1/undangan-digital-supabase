"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import type { HasilAdmin } from "@/lib/aksi/admin";

// Menjalankan aksi admin satu per satu: tanda proses per baris, toast hasil, lalu muat ulang data halaman.
export function useAksiAdmin() {
  const router = useRouter();
  const toast = useToast();
  const [proses, setProses] = useState<string | null>(null);
  const [, mulai] = useTransition();

  function jalankan(id: string, aksi: () => Promise<HasilAdmin>, pesanSukses: string, setelah?: (hasil: HasilAdmin) => void) {
    setProses(id);
    mulai(async () => {
      try {
        const hasil = await aksi();
        if (hasil.ok) {
          toast(pesanSukses);
          router.refresh();
        } else if (hasil.error) {
          // Kesalahan per isian (errors) ditampilkan di formulir masing-masing, bukan lewat toast.
          toast(hasil.error, "error");
        }
        setelah?.(hasil);
      } catch {
        toast("Koneksi terputus. Coba lagi.", "error");
      }
      setProses(null);
    });
  }

  return { proses, jalankan };
}
