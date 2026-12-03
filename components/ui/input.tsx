import type { ComponentProps, ReactNode } from "react";

const KELAS_KONTROL =
  "w-full rounded-md border bg-permukaan px-3.5 text-[15px] text-teks placeholder:text-teks-2/70 transition-colors duration-150 " +
  "hover:border-primer-300 focus:border-aksen focus:outline-none focus-visible:ring-2 focus-visible:ring-aksen " +
  "disabled:cursor-not-allowed disabled:bg-kontras disabled:text-teks-2 disabled:hover:border-garis";

function kelasKontrol(error?: string | null) {
  return `${KELAS_KONTROL} ${error ? "border-error" : "border-garis"}`;
}

type PropsBidang = {
  id: string;
  label: string;
  error?: string | null;
  petunjuk?: ReactNode;
  children: (aria: { "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
};

export function Bidang({ id, label, error, petunjuk, children }: PropsBidang) {
  const idPetunjuk = petunjuk ? `${id}-petunjuk` : undefined;
  const idError = error ? `${id}-error` : undefined;
  const describedBy = [idError, idPetunjuk].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-teks">
        {label}
      </label>
      {children({ "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {petunjuk ? (
        <p id={idPetunjuk} className="text-[13px] text-teks-2">
          {petunjuk}
        </p>
      ) : null}
      {error ? (
        <p id={idError} className="text-[13px] text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type PropsInput = ComponentProps<"input"> & { id: string; label: string; error?: string | null; petunjuk?: ReactNode };

export function Input({ id, label, error, petunjuk, className = "", ...props }: PropsInput) {
  return (
    <Bidang id={id} label={label} error={error} petunjuk={petunjuk}>
      {(aria) => <input id={id} className={`${kelasKontrol(error)} h-11 ${className}`} {...aria} {...props} />}
    </Bidang>
  );
}

type PropsTextarea = ComponentProps<"textarea"> & { id: string; label: string; error?: string | null; petunjuk?: ReactNode };

export function Textarea({ id, label, error, petunjuk, className = "", ...props }: PropsTextarea) {
  return (
    <Bidang id={id} label={label} error={error} petunjuk={petunjuk}>
      {(aria) => <textarea id={id} className={`${kelasKontrol(error)} py-2.5 leading-relaxed ${className}`} {...aria} {...props} />}
    </Bidang>
  );
}

type PropsPilihan = ComponentProps<"select"> & { id: string; label: string; error?: string | null; petunjuk?: ReactNode };

export function Pilihan({ id, label, error, petunjuk, className = "", children, ...props }: PropsPilihan) {
  return (
    <Bidang id={id} label={label} error={error} petunjuk={petunjuk}>
      {(aria) => (
        <select id={id} className={`${kelasKontrol(error)} h-11 ${className}`} {...aria} {...props}>
          {children}
        </select>
      )}
    </Bidang>
  );
}
