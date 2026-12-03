// Unduh CSV di browser. Nilai dibungkus kutip, dan sel yang diawali karakter rumus diberi tanda kutip tunggal
// agar tidak dijalankan sebagai rumus saat dibuka di spreadsheet. BOM membuat Excel membaca UTF-8 dengan benar.
export function unduhCsv(namaBerkas: string, baris: (string | number)[][]) {
  const sel = (nilai: string | number) => `"${String(nilai).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
  const isi = "\uFEFF" + baris.map((b) => b.map(sel).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = namaBerkas;
  a.click();
  URL.revokeObjectURL(url);
}
