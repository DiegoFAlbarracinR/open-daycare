import { FamilySidebar } from "@/components/family-sidebar";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getChildFilters } from "@/lib/family-feed";

export default async function ResumenDiaPage() {
  const supabase = createClient(await cookies());

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const childFilters = await getChildFilters(supabase, user.id);

  const selectedChild = childFilters[0];
  const childName = selectedChild?.fullName || "Mateo";
  const childInitial = selectedChild?.initial || "M";
  const childBg = selectedChild?.avatarBg || "#A9D9E8";
  const childFg = selectedChild?.avatarFg || "#1F7A93";

  const now = new Date();
  const dateLabel = now.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  // Mock data — calculados desde posts del día en spec futuro
  const stats = {
    meals: 3,
    nap: "1h 30",
    moments: 4,
  };

  const highlights = [
    {
      id: "1",
      title: "¡Usó el orinal solito!",
      time: "14:20",
      summary: "Un gran paso, estaba feliz de contarlo.",
      color: "#3E9B6C",
      bg: "#CFEBD8",
    },
    {
      id: "2",
      title: "Pintó con témperas",
      time: "09:40",
      summary: "Eligió el azul para todo.",
      color: "#2E89A6",
      bg: "#C7E7F1",
    },
  ];

  return (
    <>
      <FamilySidebar active="resumen" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[700px] px-10 pb-20 pt-[34px]">
          {childFilters.length > 0 && (
            <div className="mb-[22px] flex flex-wrap gap-[10px]">
              {childFilters.map((child, i) => {
                const isActive = i === 0;
                return (
                  <button
                    key={child.childId}
                    className={`flex items-center gap-2 rounded-full px-[15px] py-[7px] text-[14px] font-bold ${
                      isActive
                        ? "border-[1.5px] border-ink bg-ink text-white"
                        : "border-[1.5px] border-line bg-surface text-muted"
                    }`}
                  >
                    <span
                      className="flex h-[26px] w-[26px] items-center justify-center rounded-full font-display text-[13px] font-semibold"
                      style={{
                        backgroundColor: isActive ? "rgba(255,255,255,0.3)" : child.avatarBg,
                        color: isActive ? "#fff" : child.avatarFg,
                      }}
                    >
                      {child.initial}
                    </span>
                    {child.fullName}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mb-[22px] rounded-[22px] bg-[linear-gradient(160deg,#FBE0D2,#F9D2DE)] p-[28px_30px]">
            <div className="mb-[6px] text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
              RESUMEN DEL DÍA
            </div>
            <h1 className="m-0 font-display text-[32px] font-semibold text-ink">
              El día de {childName}
            </h1>
            <p className="mt-[6px] text-[15px] text-[#9A6A6A]">
              {dateLabel}
            </p>
          </div>

          <div className="mb-[18px] grid grid-cols-3 gap-[14px]">
            <div className="rounded-[18px] bg-[#F7E7A6] p-[20px] text-center">
              <svg
                className="mx-auto mb-2"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9A7B1E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 11h18a8 8 0 0 1-16 0M12 3v3" />
              </svg>
              <div className="font-display text-[26px] font-semibold text-[#9A7B1E]">
                {stats.meals}
              </div>
              <div className="text-[13px] font-semibold text-[#9A7B1E]">
                comidas
              </div>
            </div>

            <div className="rounded-[18px] bg-[#E7DCF6] p-[20px] text-center">
              <svg
                className="mx-auto mb-2"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#7B5FC0"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
              </svg>
              <div className="font-display text-[26px] font-semibold text-[#7B5FC0]">
                {stats.nap}
              </div>
              <div className="text-[13px] font-semibold text-[#7B5FC0]">
                de siesta
              </div>
            </div>

            <div className="rounded-[18px] bg-[#C7E7F1] p-[20px] text-center">
              <svg
                className="mx-auto mb-2"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2E89A6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.1 1-5.8-4.3-4.1 5.9-.9z" />
              </svg>
              <div className="font-display text-[26px] font-semibold text-[#2E89A6]">
                {stats.moments}
              </div>
              <div className="text-[13px] font-semibold text-[#2E89A6]">
                momentos
              </div>
            </div>
          </div>

          <div className="mb-[24px] flex items-center gap-[14px] rounded-[16px] border border-line bg-surface px-[18px] py-4">
            <div className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full bg-[#F9D2DE]">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#C56486"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
              </svg>
            </div>
            <div>
              <div className="text-[13px] text-muted-soft">Ánimo del día</div>
              <div className="font-display text-[18px] font-semibold text-ink">
                Contento y participativo
              </div>
            </div>
          </div>

          <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
            LO MÁS LINDO DE HOY
          </div>

          <div className="flex flex-col gap-[18px]">
            {highlights.map((h) => (
              <a
                key={h.id}
                href="#"
                className="flex items-start gap-[14px]"
              >
                <div
                  className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full"
                  style={{ backgroundColor: h.bg }}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: h.color }}
                  />
                </div>
                <div>
                  <div
                    className="font-display text-[16px] font-semibold"
                    style={{ color: h.color }}
                  >
                    {h.title}
                  </div>
                  <div className="mt-[2px] text-[14px] text-muted">
                    {h.time} · {h.summary}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
