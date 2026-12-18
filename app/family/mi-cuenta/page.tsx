import { FamilySidebar } from "@/components/family-sidebar";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getChildFilters } from "@/lib/family-feed";

const AVATAR_COLORS = [
  { bg: "#A9D9E8", fg: "#1F7A93" },
  { bg: "#F4B8CC", fg: "#C44A7A" },
  { bg: "#B9DEC4", fg: "#3E8B62" },
  { bg: "#CCD8F4", fg: "#4E72C8" },
];

function getAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default async function MiCuentaPage() {
  const supabase = createClient(await cookies());

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  const childFilters = await getChildFilters(supabase, user.id);

  // Fetch children details for "Mis hijos" section
  const { data: parentChildren } = await supabase
    .from("parent_children")
    .select("child_id, children(full_name, birth_date, rooms(name))")
    .eq("parent_id", user.id);

  const children = (parentChildren || []).map((pc, i) => {
    const pcData = pc as unknown as {
      child_id: string;
      children: {
        full_name: string;
        birth_date: string;
        rooms: { name: string }[] | null;
      } | null;
    };
    const child = pcData.children;
    const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
    const initial = (child?.full_name || "?")[0].toUpperCase();
    return {
      id: pcData.child_id,
      name: child?.full_name || "Hijo",
      age: child?.birth_date ? getAge(child.birth_date) : null,
      room: child?.rooms?.[0]?.name || "",
      initial,
      bg: color.bg,
      fg: color.fg,
    };
  });

  const initial = profile.full_name[0]?.toUpperCase() || "?";
  const childrenLabel =
    childFilters.length === 1
      ? `Mamá/Papá de ${childFilters[0].fullName}`
      : childFilters.length > 1
        ? `Mamá/Papá de ${childFilters.map((c) => c.fullName).join(" y ")}`
        : "Mamá/Papá";

  return (
    <>
      <FamilySidebar active="mi-cuenta" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[680px] px-10 pb-20 pt-[34px]">
          <div className="mb-[22px]">
            <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
              AJUSTES
            </div>
            <h1 className="m-0 font-display text-[30px] font-semibold text-ink">
              Mi cuenta
            </h1>
          </div>

          {/* Perfil */}
          <div className="mb-[18px] flex items-center gap-[18px] rounded-[18px] border border-line bg-surface px-[22px] py-5">
            <div
              className="flex h-[64px] w-[64px] flex-none items-center justify-center rounded-full font-display text-[26px] font-semibold text-white"
              style={{ backgroundColor: "#C9B6E8" }}
            >
              {initial}
            </div>
            <div className="flex-1">
              <div className="font-display text-[20px] font-semibold text-ink">
                {profile.full_name}
              </div>
              <div className="text-[14px] text-muted">
                {profile.email}
              </div>
              <div className="mt-[2px] text-[13px] text-muted-soft">
                {childrenLabel}
              </div>
            </div>
            <button className="rounded-[12px] border-[1.5px] border-line bg-white px-4 py-[9px] text-[14px] font-bold text-[#6E6359]">
              Editar
            </button>
          </div>

          {/* Mis hijos */}
          <div className="mb-[18px] rounded-[18px] border border-line bg-surface px-[22px] py-[18px]">
            <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
              MIS HIJOS
            </div>
            <div className="flex flex-col gap-4">
              {children.map((child) => (
                <div key={child.id} className="flex items-center gap-[13px]">
                  <div
                    className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-full font-display text-[16px] font-semibold"
                    style={{ backgroundColor: child.bg, color: child.fg }}
                  >
                    {child.initial}
                  </div>
                  <div className="flex-1">
                    <div className="text-[15px] font-extrabold text-ink">
                      {child.name}
                    </div>
                    <div className="text-[13px] text-muted-soft">
                      {child.age !== null ? `${child.age} años` : ""}
                      {child.room && ` · Sala ${child.room}`}
                    </div>
                  </div>
                  <span className="text-[13px] text-muted">Fotos</span>
                  <span className="relative flex h-6 w-[42px] flex-none rounded-full bg-[#5FB97E]">
                    <span className="absolute top-[3px] right-[3px] h-[18px] w-[18px] rounded-full bg-white" />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Notificaciones */}
          <div className="mb-[18px] rounded-[18px] border border-line bg-surface px-[22px] py-[18px]">
            <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
              NOTIFICACIONES
            </div>
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b border-[#F0E6D8] py-2">
                <span className="text-[15px] text-[#4A4038]">
                  Avisos cuando se publica algo
                </span>
                <span className="relative flex h-6 w-[42px] flex-none rounded-full bg-[#5FB97E]">
                  <span className="absolute top-[3px] right-[3px] h-[18px] w-[18px] rounded-full bg-white" />
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[15px] text-[#4A4038]">
                  Resumen diario (19:00)
                </span>
                <span className="relative flex h-6 w-[42px] flex-none rounded-full bg-[#5FB97E]">
                  <span className="absolute top-[3px] right-[3px] h-[18px] w-[18px] rounded-full bg-white" />
                </span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="mb-[18px] overflow-hidden rounded-[18px] border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-[#F0E6D8] px-[22px] py-4">
              <span className="text-[15px] font-semibold text-[#4A4038]">
                Cambiar contraseña
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#CBB89F"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </div>
            <div className="flex items-center justify-between px-[22px] py-4">
              <span className="text-[15px] font-semibold text-[#4A4038]">
                Ayuda y soporte
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#CBB89F"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </div>
          </div>

          {/* Cerrar sesión */}
          <a
            href="/login"
            className="block w-full rounded-[14px] border-[1.5px] border-[#F2C4B6] bg-[#FBEAE3] py-[14px] text-center text-[15px] font-extrabold text-[#D9583C]"
          >
            Cerrar sesión
          </a>
        </div>
      </main>
    </>
  );
}
