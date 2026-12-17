import Link from "next/link";
import { getAllergyLabel } from "@/lib/children-helpers";

const badgeStyles: Record<string, string> = {
  MANÍ: "bg-[#FBD8CC] text-[#D9684A]",
  LACTOSA: "bg-[#FBD8CC] text-[#D9684A]",
  GLUTEN: "bg-[#FBD8CC] text-[#D9684A]",
  HUEVO: "bg-[#FBD8CC] text-[#D9684A]",
  SOYA: "bg-[#FBD8CC] text-[#D9684A]",
  PESCADO: "bg-[#FBD8CC] text-[#D9684A]",
  MARISCOS: "bg-[#FBD8CC] text-[#D9684A]",
  "FRUTOS SECOS": "bg-[#FBD8CC] text-[#D9684A]",
  TRIGO: "bg-[#FBD8CC] text-[#D9684A]",
};

const avatarColors = [
  { bg: "#A9D9E8", fg: "#1F7A93" },
  { bg: "#F4B8CC", fg: "#C44A7A" },
  { bg: "#B9DEC4", fg: "#3E8B62" },
  { bg: "#F4DC8E", fg: "#9A7B1E" },
  { bg: "#C9B6E8", fg: "#7B5FC0" },
];

type KidCardProps = {
  child: {
    id: string;
    name: string;
    age: number;
    initial: string;
    badge: string | null;
  };
};

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export function KidCard({ child }: KidCardProps) {
  const colors = getAvatarColor(child.name);
  const badgeLabel = child.badge ? getAllergyLabel(child.badge) : null;
  const badgeStyle = badgeLabel ? badgeStyles[badgeLabel] : null;

  return (
    <Link
      href={`/kids/${child.id}`}
      className="flex min-w-0 items-center gap-[14px] rounded-[18px] border border-line bg-surface p-4 shadow-[0_4px_14px_-12px_rgba(120,90,60,0.5)] transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#F2A78E]"
    >
      <div
        className="flex h-12 w-12 flex-none items-center justify-center rounded-full font-display text-[19px] font-semibold"
        style={{ backgroundColor: colors.bg, color: colors.fg }}
      >
        {child.initial}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[16px] font-semibold text-ink">
          {child.name}
        </div>
        <div className="text-[13px] text-muted-soft">
          {child.age} años
        </div>
      </div>
      {badgeLabel && badgeStyle ? (
        <span
          className={`flex-none rounded-full px-[9px] py-[5px] text-[11px] font-extrabold ${badgeStyle}`}
        >
          {badgeLabel}
        </span>
      ) : (
        <svg
          className="flex-none"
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
      )}
    </Link>
  );
}
