import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { VincularPadre } from "@/components/vincular-padre";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { getAge, getInitial, formatDate, formatEnrolled, getAllergyLabel } from "@/lib/children-helpers";

export const metadata: Metadata = {
  title: "OpenDayCare — Perfil del niño",
  description: "Perfil de un niño de la guardería.",
};

type KidProfilePageProps = {
  params: Promise<{ id: string }>;
};

export default async function KidProfilePage({
  params,
}: KidProfilePageProps) {
  const supabase = createClient(await cookies());
  const { id } = await params;

  const { data: child } = await supabase
    .from("children")
    .select("*, rooms(name)")
    .eq("id", id)
    .single();

  if (!child) {
    notFound();
  }

  const age = getAge(child.birth_date);
  const initial = getInitial(child.full_name);

  return (
    <div className="flex min-h-screen min-w-[1024px] bg-cream">
      <AppSidebar active="kids" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-10 pb-20 pt-[34px]">
          <Link
            href="/kids"
            className="mb-5 flex items-center gap-[7px] text-[14px] font-bold text-muted"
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
              <path d="m15 18-6-6 6-6" />
            </svg>
            Volver a Niños
          </Link>

          <div className="flex flex-wrap items-start gap-[26px]">
            <div className="flex min-w-[300px] flex-1 flex-col gap-[18px]">
              <div className="flex items-center gap-[18px]">
                <div
                  className="flex h-[84px] w-[84px] flex-none items-center justify-center rounded-full font-display text-[34px] font-semibold"
                  style={{ backgroundColor: "#A9D9E8", color: "#1F7A93" }}
                >
                  {initial}
                </div>
                <div className="flex-1">
                  <h1 className="m-0 font-display text-[28px] font-semibold leading-[1.2] text-ink">
                    {child.full_name}
                  </h1>
                  <p className="m-0 mt-[3px] text-[15px] text-muted">
                    {age} años · Sala {child.rooms.name}
                  </p>
                </div>
                <Link
                  href={`/kids/${child.id}/editar`}
                  className="flex-none rounded-[12px] border-[1.5px] border-line bg-surface px-4 py-[9px] text-[14px] font-bold text-[#6E6359]"
                >
                  Editar
                </Link>
              </div>

              {child.allergy_tags && child.allergy_tags.length > 0 && (
                <div className="flex gap-[14px] rounded-[16px] bg-[#FBDAD6] p-4 px-[18px]">
                  <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[11px] bg-[#F4A8A0]">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                      <path d="M12 9v4M12 17h.01" />
                    </svg>
                  </div>
                  <div>
                    <div className="mb-[2px] text-[15px] font-extrabold text-[#C5413A]">
                      Alergias y notas
                    </div>
                    <div className="text-[14.5px] leading-[1.5] text-[#B25249]">
                      {child.allergy_tags.map(getAllergyLabel).join(", ")}
                      {child.medical_notes && `. ${child.medical_notes}`}
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
                <div className="flex justify-between border-b border-line-soft px-[18px] py-[15px]">
                  <span className="text-[14.5px] text-muted">
                    Fecha de nacimiento
                  </span>
                  <span className="text-[14.5px] font-extrabold text-ink">
                    {formatDate(child.birth_date)}
                  </span>
                </div>
                <div className="flex justify-between border-b border-line-soft px-[18px] py-[15px]">
                  <span className="text-[14.5px] text-muted">Sala</span>
                  <span className="text-[14.5px] font-extrabold text-ink">
                    {child.rooms.name}
                  </span>
                </div>
                <div className="flex justify-between px-[18px] py-[15px]">
                  <span className="text-[14.5px] text-muted">Ingreso</span>
                  <span className="text-[14.5px] font-extrabold text-ink">
                    {formatEnrolled(child.enrolled_at)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex w-[300px] flex-none flex-col gap-[14px]">
              <Link
                href={`/kids/${child.id}/resumen`}
                className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-ink px-[13px] py-[13px] text-[15px] font-extrabold text-white"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
                Resumen del día
              </Link>

              <div className="rounded-[16px] border border-line bg-surface p-4 px-[18px]">
                <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
                  PADRES VINCULADOS
                </div>
                <div className="text-[14.5px] text-muted">
                  Sin padres vinculados.
                </div>
                <VincularPadre kidName={child.full_name} kidId={child.id} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
