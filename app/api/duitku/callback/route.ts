import { revalidateTag } from "next/cache";
import { cekStatus, merchantCodeCocok, tandaTanganCallbackValid, type StatusDuitku } from "@/lib/duitku";
import { tagUndangan } from "@/lib/data";
import { buatClientAdmin } from "@/lib/supabase/admin";

const HEADER = { "X-Robots-Tag": "noindex" };

function balas(status: number, pesan: string) {
  return new Response(pesan, { status, headers: HEADER });
}

// Notifikasi Duitku hanya dipercaya setelah tiga pemeriksaan (Bab 2 E): tanda tangan, nominal,
// dan status ulang langsung dari Duitku. Balasan selain 200 membuat Duitku mengirim ulang (maksimal 5 kali).
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch (error) {
    console.warn("Callback Duitku: badan permintaan tidak bisa dibaca", error);
    return balas(400, "Bad Request");
  }
  const ambil = (nama: string) => String(form.get(nama) ?? "").trim();
  const merchantCode = ambil("merchantCode");
  const amount = ambil("amount");
  const orderId = ambil("merchantOrderId");
  const signature = ambil("signature");
  const reference = ambil("reference");
  const paymentCode = ambil("paymentCode");

  if (!merchantCode || !amount || !orderId || !signature) {
    console.warn("Callback Duitku: parameter tidak lengkap", { orderId });
    return balas(400, "Bad Parameter");
  }
  if (!merchantCodeCocok(merchantCode) || !tandaTanganCallbackValid(merchantCode, amount, orderId, signature)) {
    console.warn("Callback Duitku: tanda tangan tidak valid", { orderId });
    return balas(401, "Bad Signature");
  }
  const admin = buatClientAdmin();
  const { data: transaksi, error } = await admin.from("transactions").select("order_id, status, jumlah").eq("order_id", orderId).maybeSingle();
  if (error) {
    console.error("Callback Duitku: gagal membaca transaksi", orderId, error.message);
    return balas(500, "Error");
  }
  if (!transaksi) {
    console.warn("Callback Duitku: transaksi tidak dikenal", { orderId });
    return balas(404, "Not Found");
  }
  // Nominal dari Duitku harus sama persis dengan tagihan yang dibuat server (harga paket dikurangi diskon).
  if (Number(amount) !== transaksi.jumlah) {
    console.warn("Callback Duitku: nominal tidak cocok", { orderId, amount });
    return balas(400, "Bad Amount");
  }
  if (transaksi.status !== "menunggu") {
    console.info("Callback Duitku: notifikasi ulang, tidak ada perubahan", { orderId, status: transaksi.status });
    return balas(200, "OK");
  }

  let status: StatusDuitku;
  try {
    status = await cekStatus(orderId);
  } catch (errorCek) {
    console.error("Callback Duitku: pengecekan ulang status gagal", orderId, errorCek);
    return balas(500, "Error");
  }

  if (status.statusCode === "02") {
    const { error: errorGagal } = await admin.from("transactions").update({ status: "gagal" }).eq("order_id", orderId).eq("status", "menunggu");
    if (errorGagal) {
      console.error("Callback Duitku: gagal menandai transaksi gagal", orderId, errorGagal.message);
      return balas(500, "Error");
    }
    console.info("Callback Duitku: pembayaran gagal atau kedaluwarsa", { orderId });
    return balas(200, "OK");
  }
  if (status.statusCode !== "00" || status.amount !== transaksi.jumlah) {
    console.warn("Callback Duitku: status ulang belum sukses, tidak ada perubahan", { orderId, statusCode: status.statusCode, amount: status.amount });
    return balas(200, "OK");
  }

  const { data: slug, error: errorLunas } = await admin.rpc("tandai_lunas", {
    p_order_id: orderId,
    p_reference: status.reference || reference,
    p_metode: paymentCode || null,
  });
  if (errorLunas) {
    console.error("Callback Duitku: gagal menandai lunas", orderId, errorLunas.code, errorLunas.message);
    return balas(500, "Error");
  }
  if (typeof slug === "string") {
    // Data undangan publik di-cache; status Aktif harus langsung terlihat tamu.
    revalidateTag(tagUndangan(slug), { expire: 0 });
    console.info("Callback Duitku: pembayaran lunas, undangan aktif", { orderId, slug });
  } else {
    console.info("Callback Duitku: notifikasi ulang, tidak ada perubahan", { orderId });
  }
  return balas(200, "OK");
}
