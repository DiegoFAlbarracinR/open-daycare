import Link from "next/link";
import { CrearPublicacion } from "@/components/crear-publicacion";
import { logoutAction } from "@/app/login/actions";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

const navItems = [
  {
    key: "feed",
    label: "Feed",
    href: "/staff",
    icon: (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    key: "kids",
    label: "Niños",
    href: "/staff/kids",
    icon: (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="9" cy="7" r="3" />
        <circle cx="17" cy="9" r="2.4" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 20a5 5 0 0 1 5.5-4.9" />
      </svg>
    ),
  },
  {
    key: "avisos",
    label: "Avisos",
    href: "/staff/avisos",
    icon: (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
      </svg>
    ),
  },
  {
    key: "mi-cuenta",
    label: "Mi cuenta",
    href: "/staff/mi-cuenta",
    icon: (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

type StaffSidebarProps = {
  active?: "feed" | "kids" | "avisos" | "mi-cuenta";
};

export async function StaffSidebar({ active = "feed" }: StaffSidebarProps) {
  const supabase = createClient(await cookies());

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let displayName = "Usuario";
  let displayRole = "";
  let roomName = "Sala";
  let userRole = "";

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("full_name, role, room_id")
      .eq("id", user.id)
      .single();

    if (profile) {
      displayName = profile.full_name;
      const roleLabels: Record<string, string> = {
        staff: "Maestro/a",
        admin: "Administrador/a",
        parent: "Padre/Madre",
      };
      displayRole = roleLabels[profile.role] || profile.role;
      userRole = profile.role;

      const { data: room } = await supabase
        .from("rooms")
        .select("name")
        .eq("id", profile.room_id)
        .single();

      if (room) {
        roomName = room.name;
      }
    }
  }

  const roleLabel = displayRole ? `${displayRole} · ${roomName}` : roomName;
  const initial = displayName[0]?.toUpperCase() || "?";

  return (
    <aside className="sticky top-0 flex h-screen w-[248px] flex-none flex-col border-r border-line bg-surface px-4 py-6">
      <div className="flex items-center gap-[11px] px-2 pb-[22px] pt-1">
        <div className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[12px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)]">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </div>
        <div>
          <div className="font-display text-[17px] font-semibold leading-none text-ink">
            OpenDayCare
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted-soft">
            {roomName}
          </div>
        </div>
      </div>

      {userRole === "staff" || userRole === "admin" ? <CrearPublicacion /> : null}

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const isActive = item.key === active;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "flex items-center gap-3 rounded-[12px] bg-coral-soft px-3 py-[11px] text-[14.5px] font-extrabold text-coral-strong"
                  : "flex items-center gap-3 rounded-[12px] px-3 py-[11px] text-[14.5px] font-semibold text-[#6E6359]"
              }
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-[10px] border-t border-line pt-[14px]">
        <div className="flex items-center gap-[11px] px-2 py-1.5">
          <div className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-peach font-display text-[16px] font-semibold text-white">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-extrabold text-ink">
              {displayName}
            </div>
            <div className="text-[12px] text-muted-soft">
              {roleLabel}
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              title="Cerrar sesión"
              className="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-[10px] bg-cream text-muted hover:bg-peach/60"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
