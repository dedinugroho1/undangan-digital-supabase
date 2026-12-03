"use client";

import { CheckCircle2, CircleAlert } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type Toast = { id: number; pesan: string; jenis: "sukses" | "error" };
type Tampilkan = (pesan: string, jenis?: Toast["jenis"]) => void;

const KonteksToast = createContext<Tampilkan>(() => {});

export function useToast() {
  return useContext(KonteksToast);
}

export function PenyediaToast({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<Toast[]>([]);

  const tampilkan = useCallback<Tampilkan>((pesan, jenis = "sukses") => {
    const id = Date.now() + Math.random();
    setDaftar((d) => [...d.slice(-2), { id, pesan, jenis }]);
    setTimeout(() => setDaftar((d) => d.filter((t) => t.id !== id)), 3200);
  }, []);

  return (
    <KonteksToast.Provider value={tampilkan}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6">
        {daftar.map((t) => (
          <p
            key={t.id}
            role={t.jenis === "error" ? "alert" : "status"}
            className="flex max-w-md animate-pudar-masuk items-center gap-2 rounded-full bg-gelap px-4 py-2.5 text-sm font-medium text-white shadow-angkat"
          >
            {t.jenis === "sukses" ? <CheckCircle2 size={18} className="text-emas" aria-hidden /> : <CircleAlert size={18} className="text-[#f19a9a]" aria-hidden />}
            {t.pesan}
          </p>
        ))}
      </div>
    </KonteksToast.Provider>
  );
}
