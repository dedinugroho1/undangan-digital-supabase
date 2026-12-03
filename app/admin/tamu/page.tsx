import { Suspense } from "react";
import { KartuAngka, KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { ambilSemua, gagalBaca, klienAdmin } from "@/lib/admin/data";
import { namaPasangan } from "@/lib/format";
import type { Invitation, Kehadiran } from "@/lib/types";
import { TabelRekapTamu, type RekapUndangan } from "./tabel-rekap";

export const metadata = { title: "Tamu dan RSVP" };

export default function HalamanTamuAdmin() {
  return (
    <>
      <KepalaAdmin judul="Tamu dan RSVP" deskripsi="Rekap tamu, link terkirim, dan konfirmasi kehadiran di semua undangan." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiTamu />
      </Suspense>
    </>
  );
}

type BarisUndangan = Pick<Invitation, "id" | "link_slug" | "mempelai1_nama" | "mempelai1_panggilan" | "mempelai2_nama" | "mempelai2_panggilan">;

async function IsiTamu() {
  const klien = await klienAdmin();
  const [undangan, tamu, rsvp, ucapan] = await Promise.all([
    klien.from("invitations").select("id, link_slug, mempelai1_nama, mempelai1_panggilan, mempelai2_nama, mempelai2_panggilan").returns<BarisUndangan[]>(),
    ambilSemua<{ invitation_id: string; dikirim_at: string | null; dibuka_at: string | null }>("Gagal membaca tamu", (a, b) => klien.from("guests").select("invitation_id, dikirim_at, dibuka_at").range(a, b)),
    ambilSemua<{ invitation_id: string; kehadiran: Kehadiran; jumlah_tamu: number }>("Gagal membaca RSVP", (a, b) => klien.from("rsvps").select("invitation_id, kehadiran, jumlah_tamu").range(a, b)),
    ambilSemua<{ invitation_id: string }>("Gagal membaca ucapan", (a, b) => klien.from("wishes").select("invitation_id").range(a, b)),
  ]);
  if (undangan.error) gagalBaca("Gagal membaca undangan", undangan.error);

  const rekap = new Map<string, RekapUndangan>(
    undangan.data.map((u) => [u.id, { id: u.id, pasangan: namaPasangan(u), slug: u.link_slug, tamu: 0, dikirim: 0, dibuka: 0, hadir: 0, tidakHadir: 0, ragu: 0, orang: 0, ucapan: 0 }]),
  );
  for (const t of tamu) {
    const r = rekap.get(t.invitation_id);
    if (!r) continue;
    r.tamu++;
    if (t.dikirim_at) r.dikirim++;
    if (t.dibuka_at) r.dibuka++;
  }
  for (const x of rsvp) {
    const r = rekap.get(x.invitation_id);
    if (!r) continue;
    if (x.kehadiran === "hadir") {
      r.hadir++;
      r.orang += x.jumlah_tamu;
    } else if (x.kehadiran === "tidak_hadir") r.tidakHadir++;
    else r.ragu++;
  }
  for (const w of ucapan) {
    const r = rekap.get(w.invitation_id);
    if (r) r.ucapan++;
  }

  const persen = (a: number, b: number) => (b === 0 ? "0%" : `${Math.round((a / b) * 100)}%`);
  const totalTamu = tamu.length;
  const dikirim = tamu.filter((t) => t.dikirim_at).length;
  const dibuka = tamu.filter((t) => t.dibuka_at).length;
  const orang = rsvp.filter((r) => r.kehadiran === "hadir").reduce((n, r) => n + r.jumlah_tamu, 0);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KartuAngka label="Total tamu" nilai={totalTamu.toLocaleString("id-ID")} catatan={`di ${rekap.size} undangan`} />
        <KartuAngka label="Link terkirim" nilai={persen(dikirim, totalTamu)} catatan={`${dikirim.toLocaleString("id-ID")} tamu`} />
        <KartuAngka label="Link dibuka" nilai={persen(dibuka, dikirim)} catatan="dari link yang terkirim" />
        <KartuAngka label="Akan hadir" nilai={orang.toLocaleString("id-ID")} catatan={`orang dari ${rsvp.length.toLocaleString("id-ID")} RSVP`} />
      </div>
      <TabelRekapTamu baris={[...rekap.values()]} />
    </div>
  );
}
