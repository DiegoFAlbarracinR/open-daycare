"use client";

import { useState } from "react";

type VincularPadreProps = {
  kidName: string;
};

export function VincularPadre({ kidName }: VincularPadreProps) {
  const [open, setOpen] = useState(false);
  const [relationship, setRelationship] = useState("Mamá");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRelationship("Mamá");
          setOpen(true);
        }}
        className="flex items-center gap-3 pt-2"
      >
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-[#B0A290]">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span className="text-[14.5px] font-extrabold text-coral-deep">
          Vincular otro padre
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-cream">
          <div className="flex min-h-full items-start justify-center p-[40px_24px]">
            <div className="w-full max-w-[480px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
              <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
                <div>
                  <div className="font-display text-[18px] font-semibold text-ink">
                    Vincular padre
                  </div>
                  <div className="text-[13px] text-muted-soft">a {kidName}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar"
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-line-soft text-muted"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="px-[26px] py-[22px]">
                <div className="mb-5 flex gap-[11px] rounded-[14px] bg-[#E3ECFB] p-[13px_16px]">
                  <svg
                    className="mt-px flex-none"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#4E72C8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4M12 8h.01" />
                  </svg>
                  <span className="text-[13.5px] leading-[1.45] text-[#3F5694]">
                    Le enviaremos un correo con un código para que active su
                    cuenta. Solo verá el feed de Mateo.
                  </span>
                </div>

                <label
                  htmlFor="vincular-nombre"
                  className="mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-muted"
                >
                  NOMBRE DEL PADRE/MADRE
                </label>
                <input
                  id="vincular-nombre"
                  type="text"
                  placeholder="Ej. Diego Fernández"
                  className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
                />

                <label
                  htmlFor="vincular-email"
                  className="mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-muted"
                >
                  EMAIL
                </label>
                <input
                  id="vincular-email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
                />

                <span className="mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-muted">
                  PARENTESCO
                </span>
                <div className="mb-5 flex gap-[9px]">
                  {(["Mamá", "Papá", "Tutor/a"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRelationship(option)}
                      className={`flex-1 rounded-full border-[1.5px] px-2 py-[11px] text-[14px] font-extrabold ${
                        relationship === option
                          ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                          : "border-line bg-surface text-[#6E6359]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                <div className="mb-5 rounded-[16px] border-[1.5px] border-dashed border-[#E6D08A] bg-[#FBF1D6] p-[18px] text-center">
                  <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-[#A88526]">
                    CÓDIGO DE INVITACIÓN
                  </div>
                  <div className="font-display text-[34px] font-semibold tracking-[7px] text-[#8A7234]">
                    7K4P9
                  </div>
                  <div className="mt-[6px] text-[13px] text-[#A88526]">
                    Vence en 7 días
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] px-4 py-[14px] text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m22 2-7 20-4-9-9-4z" />
                    <path d="M22 2 11 13" />
                  </svg>
                  Enviar invitación
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
