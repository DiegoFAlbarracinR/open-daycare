"use client";

import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Post } from "@/lib/feed-data";
import { POST_TYPE_LABELS } from "@/lib/feed-data";

const TYPE_COLORS: Record<string, { bg: string; fg: string; dot: string }> = {
  comida: { bg: "#CFEBD8", fg: "#3E9B6C", dot: "#3E9B6C" },
  siesta: { bg: "#E8DCF5", fg: "#7A5AAE", dot: "#7A5AAE" },
  actividad: { bg: "#C7E7F1", fg: "#2E89A6", dot: "#2E89A6" },
  logro: { bg: "#CFEBD8", fg: "#3E9B6C", dot: "#3E9B6C" },
  foto: { bg: "#C7E7F1", fg: "#2E89A6", dot: "#2E89A6" },
  anuncio: { bg: "#CCD8F4", fg: "#4E72C8", dot: "#4E72C8" },
};

const MOCK_COMMENTS = [
  {
    id: "1",
    authorName: "Lucía Fernández",
    authorInitial: "L",
    authorBg: "#C9B6E8",
    authorFg: "#fff",
    role: "mamá",
    time: "10:02",
    body: "¡Qué hermoso! En casa también le encanta el azul.",
  },
  {
    id: "2",
    authorName: "Maestra Caro",
    authorInitial: "C",
    authorBg: "#F2937A",
    authorFg: "#fff",
    role: "maestra",
    time: "10:15",
    body: "¡Se nota mucho! Le guardamos la obra 🎨",
  },
];

export default function PublicacionDetallePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const supabase = createClient();

  useEffect(() => {
    async function fetchPost() {
      if (!params.id) return;
      const { data, error } = await supabase
        .from("posts")
        .select(
          `
          id,
          author_id,
          room_id,
          type,
          title,
          body,
          published_at,
          room:rooms(name),
          author:users!posts_author_id_fkey(full_name),
          post_children (
            child_id,
            children (
              full_name
            )
          ),
          post_photos (
            id,
            url,
            width,
            height,
            position
          )
          `
        )
        .eq("id", params.id)
        .single();

      if (error || !data) {
        notFound();
      }

      const children = (data.post_children || []).map((pc) => ({
        child_id: pc.child_id,
        full_name: (pc.children as unknown as { full_name: string }[] | null)?.[0]?.full_name || "",
      }));

      const authorName =
        (data.author as unknown as { full_name: string } | null)?.full_name || (data.author_id ? "" : "");
      const roomName = (data.room as unknown as { name: string } | null)?.name || "";
      const publishedAt = new Date(data.published_at);
      const time = publishedAt.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const childName =
        children.length > 0 ? children[0].full_name : "Anuncio general";
      const childInitial =
        children.length > 0 ? children[0].full_name[0] : "?";
      const childColors: Record<string, { bg: string; fg: string }> = {
        Mateo: { bg: "#A9D9E8", fg: "#1F7A93" },
        Sofía: { bg: "#F4B8CC", fg: "#C44A7A" },
        Benjamín: { bg: "#B9DEC4", fg: "#3E8B62" },
      };
      const colors = childColors[childName] || { bg: "#A9D9E8", fg: "#1F7A93" };

      const audience =
        children.length === 0
          ? "Para: toda la sala"
          : children.length === 1
            ? `Para: familia de ${children[0].full_name}`
            : `Para: familias de ${children.map((c) => c.full_name).join(" y ")}`;

      const type = data.type as Post["type"];
      const kindMap: Record<string, string> = {
        meal: "comida",
        nap: "siesta",
        activity: "actividad",
        achievement: "logro",
        photo: "foto",
        announcement: "anuncio",
      };

      setPost({
        id: data.id,
        type,
        kind: (kindMap[data.type] || "actividad") as Post["kind"],
        author: {
          name: childName,
          initial: childInitial,
          icon: children.length === 0 ? "megaphone" : undefined,
          avatarBg: colors.bg,
          avatarFg: colors.fg,
        },
        time,
        publishedBy: `${authorName} · Sala ${roomName}`,
        audience,
        body: data.body,
        photoUrl:
          data.post_photos && data.post_photos.length > 0
            ? data.post_photos[0].url
            : undefined,
        photoLabel:
          data.post_photos && data.post_photos.length > 0 ? "Foto" : undefined,
        likes: 5,
        comments: 2,
        editable: false,
      });

      setLoading(false);
    }

    fetchPost();
  }, [params.id, supabase, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-start justify-center bg-cream p-[40px_24px]">
        <div className="text-[15px] text-muted-soft">Cargando...</div>
      </div>
    );
  }

  if (!post) return null;

  const colors = TYPE_COLORS[post.kind] || TYPE_COLORS.actividad;

  return (
    <div className="mx-auto w-full max-w-[680px] px-10 pb-20 pt-[34px]">
      <Link
        href="/family"
        className="mb-[18px] flex items-center gap-[7px] text-[14px] font-bold text-muted"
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
        Volver al feed
      </Link>

      <div className="rounded-[22px] border border-line bg-surface p-[24px_26px] shadow-[0_6px_22px_-14px_rgba(120,90,60,.5)]">
        <div className="mb-[16px] flex items-center gap-[13px]">
          <div
            className="flex h-[48px] w-[48px] flex-none items-center justify-center rounded-full font-display text-[18px] font-semibold"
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
            <div className="font-display text-[17px] font-semibold text-ink">
              {post.author.name}
            </div>
            <div className="text-[13px] text-muted-soft">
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

        <p className="mb-1 text-[16px] leading-[1.6] text-[#4A4038]">
          {post.body}
        </p>

        {post.photoUrl && (
          <div className="mt-[16px] flex flex-col items-center justify-center rounded-[16px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] py-[50px] text-[#B0A290]">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
            </svg>
            <span className="mt-2 text-[14px]">Foto</span>
          </div>
        )}

        <div className="mt-[18px] flex items-center gap-[10px] text-[14px] text-muted">
          <span className="flex">
            <span className="h-6 w-6 rounded-full border-2 border-surface bg-[#F8D2DE]" />
            <span className="-ml-[9px] h-6 w-6 rounded-full border-2 border-surface bg-[#F7E7A6]" />
            <span className="-ml-[9px] h-6 w-6 rounded-full border-2 border-surface bg-[#CFEBD8]" />
          </span>
          A {post.likes} personas les gusta
        </div>

        <div className="mt-[16px] flex gap-[12px]">
          <button className="flex flex-1 items-center justify-center gap-[9px] rounded-[14px] border-[1.5px] border-[#F2A78E] bg-[#FBD8CC] px-[13px] py-[13px] text-[15px] font-extrabold text-[#D9583C]">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="#D9583C"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
            Me encanta
          </button>
          <div className="flex flex-1 items-center justify-center gap-[9px] rounded-[14px] border-[1.5px] border-line bg-surface px-[13px] py-[13px] text-[15px] font-extrabold text-[#6E6359]">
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
            Comentar
          </div>
        </div>
      </div>

      <div className="mt-6 mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
        COMENTARIOS · {MOCK_COMMENTS.length}
      </div>

      <div className="mb-[18px] flex flex-col gap-[14px]">
        {MOCK_COMMENTS.map((c) => (
          <div key={c.id} className="flex gap-[12px] items-start">
            <div
              className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full font-display text-[15px] font-semibold"
              style={{ backgroundColor: c.authorBg, color: c.authorFg }}
            >
              {c.authorInitial}
            </div>
            <div className="flex-1 rounded-[14px] border border-line bg-surface px-[15px] py-[12px]">
              <div className="mb-[3px] flex items-baseline gap-[8px]">
                <span className="text-[14px] font-extrabold text-ink">
                  {c.authorName}
                </span>
                <span className="text-[12px] text-muted-soft">· {c.role}</span>
                <span className="flex-1" />
                <span className="text-[12px] text-muted-soft">{c.time}</span>
              </div>
              <div className="text-[14.5px] leading-[1.45] text-[#4A4038]">
                {c.body}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 flex items-center gap-[12px] bg-cream py-2">
        <div
          className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-[#C9B6E8] font-display text-[15px] font-semibold text-white"
        >
          L
        </div>
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Escribí un comentario…"
          className="flex-1 rounded-[14px] border-[1.5px] border-line bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
        />
        <button className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white">
          <svg
            width="20"
            height="20"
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
        </button>
      </div>
    </div>
  );
}
