import Link from "next/link";
import type { Post } from "@/lib/feed-data";
import { POST_TYPE_LABELS } from "@/lib/feed-data";

type FamilyPostCardProps = {
  post: Post;
};

const TYPE_COLORS: Record<string, { bg: string; fg: string; dot: string }> = {
  comida: { bg: "#CFEBD8", fg: "#3E9B6C", dot: "#3E9B6C" },
  siesta: { bg: "#E8DCF5", fg: "#7A5AAE", dot: "#7A5AAE" },
  actividad: { bg: "#C7E7F1", fg: "#2E89A6", dot: "#2E89A6" },
  logro: { bg: "#CFEBD8", fg: "#3E9B6C", dot: "#3E9B6C" },
  foto: { bg: "#C7E7F1", fg: "#2E89A6", dot: "#2E89A6" },
  anuncio: { bg: "#CCD8F4", fg: "#4E72C8", dot: "#4E72C8" },
};

export function FamilyPostCard({ post }: FamilyPostCardProps) {
  const colors = TYPE_COLORS[post.kind] || TYPE_COLORS.actividad;

  return (
    <Link
      href={`/family/publicacion/${post.id}`}
      className="block rounded-[20px] border border-line bg-surface p-[20px_22px] shadow-[0_4px_16px_-12px_rgba(120,90,60,.5)]"
    >
      <div className="mb-[14px] flex items-center gap-[12px]">
        <div
          className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full font-display text-[17px] font-semibold"
          style={{ backgroundColor: post.author.avatarBg, color: post.author.avatarFg }}
        >
          {post.author.icon ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke={post.author.avatarFg}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6" />
            </svg>
          ) : (
            post.author.initial
          )}
        </div>
        <div className="flex-1">
          <div className="font-display text-[16.5px] font-semibold text-ink">
            {post.author.name}
          </div>
          <div className="text-[12.5px] text-muted-soft">
            {post.time} · {post.publishedBy}
          </div>
        </div>
        <div
          className="flex items-center gap-[7px] rounded-full px-[12px] py-[6px]"
          style={{ backgroundColor: colors.bg }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: colors.dot }}
          />
          <span
            className="text-[12px] font-extrabold tracking-[0.5px]"
            style={{ color: colors.fg }}
          >
            {POST_TYPE_LABELS[post.type]}
          </span>
        </div>
      </div>

      <div className="mb-[10px] text-[12.5px] text-muted-soft">
        {post.audience}
      </div>

      <p className="text-[15.5px] leading-[1.55] text-[#4A4038]">{post.body}</p>

      {post.photoUrl && (
        <div className="mt-[14px] flex flex-col items-center justify-center rounded-[16px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] py-[50px] text-[#B0A290]">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
          </svg>
          <span className="mt-2 text-[13.5px]">Foto</span>
        </div>
      )}

      <div className="mt-[16px] flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
        <span className="flex items-center gap-[7px] text-[14px] font-bold text-coral">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
          </svg>
          {post.likes}
        </span>
        <span className="flex items-center gap-[7px] text-[14px] font-bold text-muted">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
          </svg>
          {post.comments}
        </span>
      </div>
    </Link>
  );
}
