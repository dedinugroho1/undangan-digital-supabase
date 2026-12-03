import { LABEL_STATUS, LABEL_STATUS_TRANSAKSI } from "@/lib/format";
import type { StatusTransaksi, StatusUndangan } from "@/lib/types";

const GAYA_UNDANGAN: Record<StatusUndangan, string> = {
  draft: "border-garis bg-kontras text-teks-2",
  menunggu_pembayaran: "border-peringatan/30 bg-peringatan/5 text-peringatan",
  aktif: "border-sukses/30 bg-sukses/5 text-sukses",
};

const GAYA_TRANSAKSI: Record<StatusTransaksi, string> = {
  menunggu: "border-peringatan/30 bg-peringatan/5 text-peringatan",
  lunas: "border-sukses/30 bg-sukses/5 text-sukses",
  gagal: "border-error/30 bg-error/5 text-error",
  kedaluwarsa: "border-garis bg-kontras text-teks-2",
  refund: "border-primer-300 bg-primer-50 text-primer-800",
};

const DASAR = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

export function LencanaStatus({ status }: { status: StatusUndangan }) {
  return <span className={`${DASAR} ${GAYA_UNDANGAN[status]}`}>{LABEL_STATUS[status]}</span>;
}

export function LencanaTransaksi({ status }: { status: StatusTransaksi }) {
  return <span className={`${DASAR} ${GAYA_TRANSAKSI[status]}`}>{LABEL_STATUS_TRANSAKSI[status]}</span>;
}
