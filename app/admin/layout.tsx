import type { Metadata } from "next";
import { Suspense } from "react";
import { InfoPengguna, InfoPenggunaMemuat } from "@/components/tata-letak/info-pengguna";
import { Panel } from "@/components/tata-letak/panel";

export const metadata: Metadata = {
  title: "Admin | Undangan Digital",
  robots: { index: false, follow: false },
};

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <Panel
      menu={{ href: "/admin", label: "Ringkasan dan Transaksi" }}
      infoPengguna={
        <Suspense fallback={<InfoPenggunaMemuat />}>
          <InfoPengguna />
        </Suspense>
      }
    >
      {children}
    </Panel>
  );
}
