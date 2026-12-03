"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  terbuka: boolean;
  onTutup: () => void;
  judul: string;
  children: ReactNode;
  aksi?: ReactNode;
};

export function Dialog({ terbuka, onTutup, judul, children, aksi }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (terbuka && !dialog.open) dialog.showModal();
    if (!terbuka && dialog.open) dialog.close();
  }, [terbuka]);

  return (
    <dialog
      ref={ref}
      onClose={onTutup}
      aria-labelledby="judul-dialog"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-garis bg-permukaan p-0 text-teks shadow-angkat open:animate-muncul"
    >
      <div className="flex items-start justify-between gap-4 border-b border-garis px-5 py-4">
        <h2 id="judul-dialog" className="font-serif text-2xl font-medium">
          {judul}
        </h2>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="rounded-full p-1.5 text-teks-2 hover:text-teks focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
        >
          <X size={20} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
      <div className="px-5 py-4 text-[15px] leading-relaxed text-teks-2">{children}</div>
      {aksi ? <div className="flex justify-end gap-3 border-t border-garis px-5 py-4">{aksi}</div> : null}
    </dialog>
  );
}
