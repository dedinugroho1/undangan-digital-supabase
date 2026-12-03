import type { Metadata } from "next";
import { Suspense } from "react";
import { InfoPengguna, InfoPenggunaMemuat } from "@/components/tata-letak/info-pengguna";
import { Panel } from "@/components/tata-letak/panel";

export const metadata: Metadata = {
  title: "Undangan Saya | Undangan Digital",
  robots: { index: false, follow: false },
};

export default function LayoutDashboard({ children }: LayoutProps<"/dashboard">) {
  return (
    <Panel
      menu={{ href: "/dashboard", label: "Undangan Saya" }}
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
