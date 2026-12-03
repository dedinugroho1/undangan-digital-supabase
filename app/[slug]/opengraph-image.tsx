import { ImageResponse } from "next/og";
import { ambilUndanganPublik } from "@/lib/data";
import { formatTanggal } from "@/lib/format";
import { ambilTema } from "@/lib/tema/registry";

export const alt = "Undangan pernikahan digital";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Gambar pratinjau saat link undangan dibagikan di WhatsApp: warna mengikuti tema, nama hanya untuk undangan Aktif.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await ambilUndanganPublik(slug);
  const aktif = data?.undangan.status === "aktif";
  const u = data?.undangan;
  const tema = ambilTema(u?.tema ?? "editorial-cream");
  const w = tema.warna;
  const satu = aktif ? (u?.mempelai1_panggilan || u?.mempelai1_nama) : null;
  const dua = aktif ? (u?.mempelai2_panggilan || u?.mempelai2_nama) : null;
  const tanggal = aktif && u?.akad_waktu ? formatTanggal(u.akad_waktu, u.zona_waktu) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: tema.altGelap ? `linear-gradient(160deg, ${w.utama}, ${w.utamaGelap})` : `linear-gradient(160deg, ${w.latar}, ${w.latarAlt})`,
          color: tema.altGelap ? w.teksAlt : w.teks,
        }}
      >
        <div style={{ position: "absolute", inset: 28, border: `3px solid ${w.emas}`, borderRadius: 24, display: "flex" }} />
        <div style={{ fontSize: 28, letterSpacing: 10, textTransform: "uppercase", color: w.emas }}>The Wedding of</div>
        <div style={{ marginTop: 28, fontSize: 96, fontWeight: 700, textAlign: "center", maxWidth: 1000 }}>
          {satu && dua ? `${satu} & ${dua}` : "Undangan Pernikahan"}
        </div>
        {tanggal ? <div style={{ marginTop: 24, fontSize: 34 }}>{tanggal}</div> : null}
        <div style={{ marginTop: 40, fontSize: 24, opacity: 0.8 }}>Buka undangan untuk detail acara</div>
      </div>
    ),
    size,
  );
}
