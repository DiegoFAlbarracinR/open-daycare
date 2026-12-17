import type { Metadata } from "next";
import Link from "next/link";
import { AppSidebar } from "@/components/app-sidebar";
import { KidCard } from "@/components/kid-card";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import type { ChildFromDB } from "@/lib/children-types";
import { getAge, getInitial } from "@/lib/children-helpers";

export const metadata: Metadata = {
  title: "OpenDayCare — Niños",
  description: "Lista de niños de la guardería.",
};

type SearchParams = {
  search?: string;
};

export default async function KidsPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const supabase = createClient(await cookies());
  const { search } = await props.searchParams;

  let query = supabase
    .from("children")
    .select("*, rooms(name)")
    .eq("status", "active")
    .order("full_name");

  if (search) {
    query = query.ilike("full_name", `%${search}%`);
  }

  const { data: children } = await query;

  const grouped: Record<string, ChildFromDB[]> = {};
  for (const child of children || []) {
    const roomName = child.rooms.name;
    if (!grouped[roomName]) grouped[roomName] = [];
    grouped[roomName].push(child);
  }

  return (
    <div className="flex min-h-screen min-w-[1024px] bg-cream">
      <AppSidebar active="kids" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[880px] px-10 pb-20 pt-[34px]">
          <div className="mb-[22px] flex items-end justify-between gap-4">
            <div>
              <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
                GESTIÓN
              </div>
              <h1 className="m-0 font-display text-[30px] font-semibold leading-[1.2] text-ink">
                Niños
              </h1>
            </div>
            <Link
              href="/kids/nuevo"
              className="flex items-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.7)]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Agregar niño
            </Link>
          </div>

          <form>
            <div className="mb-[22px] flex items-center gap-[11px] rounded-[14px] border border-line bg-surface px-4 py-3">
              <svg
                className="flex-none"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#B0A290"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                name="search"
                defaultValue={search}
                placeholder="Buscar niño…"
                className="min-w-0 flex-1 border-none bg-transparent text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
              />
            </div>
          </form>

          {Object.keys(grouped).length === 0 ? (
            <div className="py-10 text-center text-[15px] text-muted-soft">
              No hay niños registrados.
            </div>
          ) : (
            Object.entries(grouped).map(([roomName, kids]) => (
              <div key={roomName} className="mb-6 last:mb-0">
                <div className="mb-[14px] flex items-center gap-3">
                  <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-ink">
                    SALA {roomName.toUpperCase()}
                  </span>
                  <span className="text-[13px] text-muted-soft">
                    {kids.length} {kids.length === 1 ? "niño" : "niños"}
                  </span>
                  <span className="h-px flex-1 bg-[#E7DAC8]" />
                </div>
                <div className="grid grid-cols-2 gap-[14px]">
                  {kids.map((kid) => {
                    const badge =
                      kid.allergy_tags && kid.allergy_tags.length > 0
                        ? kid.allergy_tags[0]
                        : null;
                    return (
                      <KidCard
                        key={kid.id}
                        child={{
                          id: kid.id,
                          name: kid.full_name,
                          age: getAge(kid.birth_date),
                          initial: getInitial(kid.full_name),
                          badge,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
