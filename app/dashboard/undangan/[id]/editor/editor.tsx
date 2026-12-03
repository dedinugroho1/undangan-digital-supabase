"use client";

import { CircleAlert, CircleCheck, Eye, LoaderCircle, Smartphone, X } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import { Banner } from "@/components/ui/banner";
import type { Foto, Invitation, Paket, TrekMusik } from "@/lib/types";
import { PenyediaEditor, useEditor, type StatusSimpan } from "./konteks";
import { TAB_EDITOR, type KunciTab } from "./tab";
import { PanelAcara, PanelAmplop, PanelCerita, PanelMempelai, PanelSampul } from "./panel-isi";
import { PanelGaleri, PanelMusik, PanelPengaturan, PanelTema } from "./panel-media";

const PANEL: Record<KunciTab, ComponentType> = {
  mempelai: PanelMempelai,
  acara: PanelAcara,
  sampul: PanelSampul,
  galeri: PanelGaleri,
  cerita: PanelCerita,
  amplop: PanelAmplop,
  musik: PanelMusik,
  tema: PanelTema,
  pengaturan: PanelPengaturan,
};

type Props = { undangan: Invitation; semuaPaket: Paket[]; musik: TrekMusik[]; galeri: Foto[]; tabAwal: KunciTab; baru: boolean };

export function Editor({ undangan, semuaPaket, musik, galeri, tabAwal, baru }: Props) {
  return (
    <PenyediaEditor awal={undangan} semuaPaket={semuaPaket} musik={musik} galeri={galeri}>
      <IsiEditor tabAwal={tabAwal} baru={baru} />
    </PenyediaEditor>
  );
}

const TEKS_STATUS: Record<StatusSimpan, string> = {
  tersimpan: "Tersimpan",
  menunggu: "Belum tersimpan",
  menyimpan: "Menyimpan...",
  gagal: "Gagal menyimpan",
};

function IndikatorSimpan() {
  const { status, simpanSekarang } = useEditor();
  return (
    <div className="flex items-center gap-2 text-sm" aria-live="polite">
      {status === "menyimpan" ? <LoaderCircle size={16} className="animate-spin text-teks-2" aria-hidden /> : null}
      {status === "tersimpan" ? <CircleCheck size={16} className="text-sukses" aria-hidden /> : null}
      {status === "gagal" ? <CircleAlert size={16} className="text-error" aria-hidden /> : null}
      <span className={status === "gagal" ? "font-semibold text-error" : status === "tersimpan" ? "text-sukses" : "text-teks-2"}>{TEKS_STATUS[status]}</span>
      {status === "gagal" || status === "menunggu" ? (
        <button type="button" onClick={simpanSekarang} className="rounded-full px-2 py-0.5 font-semibold text-aksen hover:bg-aksen-lembut focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
          Simpan sekarang
        </button>
      ) : null}
    </div>
  );
}

function BingkaiPratinjau({ className = "" }: { className?: string }) {
  const { u, versiPratinjau } = useEditor();
  return (
    <div className={`relative mx-auto aspect-[9/19] w-full max-w-[330px] overflow-hidden rounded-[2.6rem] border-[10px] border-gelap bg-gelap shadow-angkat ${className}`}>
      <span className="absolute top-2 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-gelap" aria-hidden />
      <iframe key={versiPratinjau} src={`/${u.link_slug}?pratinjau=1`} title="Pratinjau undangan" className="h-full w-full rounded-[1.9rem] bg-white" loading="lazy" />
    </div>
  );
}

function IsiEditor({ tabAwal, baru }: { tabAwal: KunciTab; baru: boolean }) {
  const { errors } = useEditor();
  const [tab, setTab] = useState<KunciTab>(tabAwal);
  const [pratinjauHp, setPratinjauHp] = useState(false);
  const Panel = PANEL[tab];

  function pilihTab(k: KunciTab) {
    setTab(k);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", k);
    url.searchParams.delete("baru");
    window.history.replaceState(null, "", url);
  }

  useEffect(() => {
    if (!pratinjauHp) return;
    document.body.style.overflow = "hidden";
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && setPratinjauHp(false);
    window.addEventListener("keydown", tutup);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", tutup);
    };
  }, [pratinjauHp]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        {baru ? (
          <div className="mb-4">
            <Banner jenis="sukses">Undangan berhasil dibuat. Lengkapi isinya di sini; setiap perubahan tersimpan otomatis.</Banner>
          </div>
        ) : null}
        <div className="sticky top-16 z-20 -mx-4 border-b border-garis bg-latar/95 px-4 pt-2 pb-3 backdrop-blur sm:mx-0 sm:px-0 lg:top-0">
          <div className="flex items-center justify-between gap-3">
            <IndikatorSimpan />
            <button
              type="button"
              onClick={() => setPratinjauHp(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-garis bg-permukaan px-3 py-1.5 text-sm font-semibold lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
            >
              <Smartphone size={16} aria-hidden />
              Pratinjau
            </button>
          </div>
          <div role="tablist" aria-label="Bagian editor" className="tanpa-scrollbar mt-3 flex gap-2 overflow-x-auto lg:flex-wrap">
            {TAB_EDITOR.map((t) => (
              <button
                key={t.kunci}
                type="button"
                role="tab"
                id={`tab-${t.kunci}`}
                aria-selected={tab === t.kunci}
                aria-controls="panel-editor"
                onClick={() => pilihTab(t.kunci)}
                className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen ${
                  tab === t.kunci ? "border-aksen bg-aksen text-white" : "border-garis bg-permukaan text-teks-2 hover:border-aksen hover:text-aksen"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {errors._umum ? (
          <div className="mt-4">
            <Banner jenis="error">{errors._umum}</Banner>
          </div>
        ) : null}
        <div id="panel-editor" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-5">
          <Panel />
        </div>
      </div>

      <aside className="hidden lg:block" aria-label="Pratinjau">
        <div className="sticky top-6">
          <p className="mb-3 flex items-center justify-center gap-2 text-sm text-teks-2">
            <Eye size={16} aria-hidden />
            Pratinjau langsung
          </p>
          <BingkaiPratinjau />
        </div>
      </aside>

      {pratinjauHp ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-gelap/95 px-4 pt-4 pb-6 lg:hidden" role="dialog" aria-modal="true" aria-label="Pratinjau undangan">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setPratinjauHp(false)}
              aria-label="Tutup pratinjau"
              autoFocus
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emas"
            >
              <X size={22} aria-hidden />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <BingkaiPratinjau className="h-full !w-auto" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
