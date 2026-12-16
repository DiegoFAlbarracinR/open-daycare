import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "OpenDayCare — Agregar niño",
  description: "Formulario para agregar un niño a la sala Soles.",
};

export default function NuevoNinoPage() {
  return (
    <div className="flex min-h-screen items-start justify-center bg-cream p-[40px_24px]">
      <div className="w-full max-w-[520px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
        <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
          <Link href="/kids" className="text-[15px] font-bold text-muted">
            Cancelar
          </Link>
          <span className="font-display text-[18px] font-semibold text-ink">
            Agregar niño
          </span>
          <Link href="/kids" className="text-[15px] font-extrabold text-coral-strong">
            Guardar
          </Link>
        </div>
        <div className="px-[26px] py-6">
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            NOMBRE COMPLETO
          </div>
          <input
            placeholder="Ej. Martina López"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
          <div className="mb-[18px] flex gap-[14px]">
            <div className="flex-1">
              <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
                FECHA DE NACIMIENTO
              </div>
              <input
                placeholder="dd/mm/aaaa"
                className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
                SALA
              </div>
              <div className="flex items-center gap-2 rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] font-bold text-ink">
                Soles
                <span className="flex-1" />
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#B0A290"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            ALERGIAS (ETIQUETAS)
          </div>
          <input
            placeholder="Ej. Maní, Lactosa"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            NOTAS MÉDICAS
          </div>
          <textarea
            placeholder="Indicaciones, medicación, contactos…"
            className="min-h-[90px] w-full resize-y rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] leading-[1.5] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
