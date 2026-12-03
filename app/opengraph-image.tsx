import { ImageResponse } from "next/og";

export const alt = "Undangan Digital: undangan pernikahan online yang elegan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #fbf7f1 0%, #f4e3e5 60%, #efe6d4 100%)",
          color: "#2b2422",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 44, height: 44, borderRadius: 999, border: "6px solid #c9a45c" }} />
          <div style={{ width: 44, height: 44, borderRadius: 999, border: "6px solid #8e3b46", marginLeft: -30 }} />
          <div style={{ fontSize: 36, fontWeight: 700 }}>Undangan Digital</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 72, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>Kabarkan hari bahagia dengan undangan yang berkesan</div>
        <div style={{ marginTop: 32, fontSize: 32, color: "#6e625c" }}>Link per tamu, RSVP, amplop digital, musik, dan auto scroll. Mulai Rp99.000.</div>
      </div>
    ),
    size,
  );
}
