import type { Post, PostKind } from "@/lib/feed-data";

const badges: Record<
  PostKind,
  { wrapper: string; dot: string; text: string; label: string }
> = {
  logro: {
    wrapper: "bg-[#CFEBD8]",
    dot: "bg-[#3E9B6C]",
    text: "text-[#3E9B6C]",
    label: "LOGRO",
  },
  actividad: {
    wrapper: "bg-[#C7E7F1]",
    dot: "bg-[#2E89A6]",
    text: "text-[#2E89A6]",
    label: "ACTIVIDAD",
  },
  anuncio: {
    wrapper: "bg-[#CCD8F4]",
    dot: "bg-[#4E72C8]",
    text: "text-[#4E72C8]",
    label: "ANUNCIO",
  },
  comida: {
    wrapper: "bg-[#9A7B1E]",
    dot: "bg-[#9A7B1E]",
    text: "text-white",
    label: "COMIDA",
  },
  siesta: {
    wrapper: "bg-[#E7DCF6]",
    dot: "bg-[#7B5FC0]",
    text: "text-[#7B5FC0]",
    label: "SIESTA",
  },
  foto: {
    wrapper: "bg-[#FBD8CC]",
    dot: "bg-[#D9684A]",
    text: "text-[#D9684A]",
    label: "FOTO",
  },
};

export function PostCard({ post }: { post: Post }) {
  const badge = badges[post.kind];

  return (
    <article className="rounded-[20px] border border-line bg-surface px-[22px] py-5 shadow-[0_4px_16px_-12px_rgba(120,90,60,0.5)]">
      <div className="mb-[14px] flex items-center gap-3">
        <div
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full font-display text-[17px] font-semibold"
          style={{ backgroundColor: post.author.avatarBg, color: post.author.avatarFg }}
        >
          {post.author.icon === "megaphone" ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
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
          className={`flex items-center gap-[7px] rounded-full px-3 py-1.5 ${badge.wrapper}`}
        >
          <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
          <span
            className={`text-[12px] font-extrabold tracking-[0.5px] ${badge.text}`}
          >
            {badge.label}
          </span>
        </div>
      </div>

      <div className="mb-[10px] text-[12.5px] text-muted-soft">
        {post.audience}
      </div>

      <p className="m-0 text-[15.5px] leading-[1.55] text-ink-body">
        {post.body}
      </p>

      {post.photoUrl ? (
        <img
          src={post.photoUrl}
          alt={post.photoLabel || "Foto"}
          className="mt-[14px] h-[200px] w-full rounded-[16px] object-cover"
        />
      ) : post.photoLabel ? (
        <div className="mt-[14px] flex h-[200px] flex-col items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]">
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
          <span className="text-[13.5px]">{post.photoLabel}</span>
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-[18px] border-t border-line-soft pt-[14px]">
        <span className="flex items-center gap-[7px] text-[14px] font-bold text-coral">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="#E0654A"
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
        <span className="flex-1" />
        {post.editable ? (
          <span className="text-[14px] font-extrabold text-coral-deep">
            Editar
          </span>
        ) : null}
      </div>
    </article>
  );
}
