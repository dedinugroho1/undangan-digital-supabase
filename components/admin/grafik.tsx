// Grafik ringan tanpa pustaka. Satu seri satu warna (aksen), keterangan nilai muncul saat disorot (title),
// dan tabel tersembunyi untuk pembaca layar.

export type Titik = { label: string; nilai: number };

function ringkasRupiah(n: number) {
  if (n >= 1_000_000) return `Rp${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  if (n >= 1_000) return `Rp${Math.round(n / 1_000).toLocaleString("id-ID")} rb`;
  return `Rp${n}`;
}

// Batas atas sumbu dibulatkan ke langkah "rapi" (1, 2, 2,5, 5 kali pangkat sepuluh) dengan empat garis bantu.
function batasAtas(maks: number) {
  if (maks <= 0) return 4;
  const kasar = maks / 4;
  const pangkat = 10 ** Math.floor(Math.log10(kasar));
  const langkah = [1, 2, 2.5, 5, 10].map((x) => x * pangkat).find((x) => x >= kasar) ?? pangkat * 10;
  return langkah * 4;
}

function TabelSr({ judul, data, format }: { judul: string; data: Titik[]; format: (n: number) => string }) {
  return (
    <table className="sr-only">
      <caption>{judul}</caption>
      <tbody>
        {data.map((d) => (
          <tr key={d.label}>
            <th scope="row">{d.label}</th>
            <td>{format(d.nilai)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Garis digambar di SVG yang meregang mengikuti lebar kotak, sedangkan label dan titik memakai HTML
// supaya ukuran teks tetap terbaca di HP maupun desktop.
export function GrafikGaris({ judul, data, rupiah = false }: { judul: string; data: Titik[]; rupiah?: boolean }) {
  const format = (n: number) => (rupiah ? `Rp${n.toLocaleString("id-ID")}` : n.toLocaleString("id-ID"));
  const formatSumbu = (n: number) => (rupiah ? ringkasRupiah(n) : n.toLocaleString("id-ID"));
  const maks = batasAtas(Math.max(...data.map((d) => d.nilai), 0));
  const x = (i: number) => (i * 100) / Math.max(data.length - 1, 1);
  const y = (v: number) => (1 - v / maks) * 100;
  const garis = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(2)},${y(d.nilai).toFixed(2)}`).join(" ");
  const area = `${garis} L100,100 L0,100 Z`;
  const jarakLabel = Math.ceil(data.length / 5);

  return (
    <figure>
      <div className="grid grid-cols-[auto_1fr] gap-x-2" aria-hidden>
        <div className="relative w-14 text-right text-[11px] text-teks-2 tabular-nums">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${100 - i * 25}%` }}>
              {formatSumbu((maks / 4) * i)}
            </span>
          ))}
        </div>
        <div className="relative h-48 lg:h-56">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            {[0, 25, 50, 75, 100].map((g) => (
              <line key={g} x1={0} x2={100} y1={g} y2={g} className="stroke-garis" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
            <path d={area} className="fill-aksen/10" />
            <path d={garis} fill="none" className="stroke-aksen" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {data.map((d, i) => (
            <span
              key={d.label}
              title={`${d.label}: ${format(d.nilai)}`}
              className="group absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${x(i)}%`, top: `${y(d.nilai)}%` }}
            >
              <span className="h-2.5 w-2.5 rounded-full border-2 border-aksen bg-permukaan opacity-0 group-hover:opacity-100" />
            </span>
          ))}
        </div>
        <div />
        <div className="relative mt-2 h-4 text-[11px] text-teks-2">
          {data.map((d, i) =>
            (i % jarakLabel === 0 && data.length - 1 - i >= jarakLabel) || i === data.length - 1 ? (
              <span key={d.label} className={`absolute whitespace-nowrap ${i === 0 ? "" : i === data.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${x(i)}%` }}>
                {d.label}
              </span>
            ) : null,
          )}
        </div>
      </div>
      <TabelSr judul={judul} data={data} format={format} />
    </figure>
  );
}

// Batang horizontal: label kategori terbaca utuh di layar sempit.
export function GrafikBatang({ judul, data, satuan }: { judul: string; data: Titik[]; satuan: string }) {
  const maks = Math.max(...data.map((d) => d.nilai), 1);
  const format = (n: number) => `${n.toLocaleString("id-ID")} ${satuan}`;
  if (data.length === 0) return <p className="py-8 text-center text-sm text-teks-2">Belum ada data.</p>;
  return (
    <figure>
      <ul className="flex flex-col gap-3" aria-hidden>
        {data.map((d) => (
          <li key={d.label} title={`${d.label}: ${format(d.nilai)}`} className="grid grid-cols-[minmax(0,8.5rem)_1fr_auto] items-center gap-3 text-sm">
            <span className="truncate text-teks">{d.label}</span>
            <span className="h-3 rounded-r-[4px] bg-aksen" style={{ width: `${Math.max((d.nilai / maks) * 100, 2)}%` }} />
            <span className="font-mono text-[13px] text-teks-2 tabular-nums">{d.nilai.toLocaleString("id-ID")}</span>
          </li>
        ))}
      </ul>
      <TabelSr judul={judul} data={data} format={format} />
    </figure>
  );
}
