import type { SupabaseClient } from "@supabase/supabase-js";
import { Post, PostAuthor, POST_TYPE_TO_KIND, PostType } from "./feed-data";

export type DbPost = {
  id: string;
  author_id: string;
  room_id: string;
  type: string;
  title: string | null;
  body: string;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type DbPostChild = {
  child_id: string;
  full_name: string;
};

export type DbPostPhoto = {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
  position: number;
};

export type PostWithDetails = {
  post: DbPost;
  children: DbPostChild[];
  photo: DbPostPhoto | null;
};

const CHILD_COLORS: Record<string, { bg: string; fg: string; initial: string }> = {
  Mateo: { bg: "#A9D9E8", fg: "#1F7A93", initial: "M" },
  Sofía: { bg: "#F4B8CC", fg: "#C44A7A", initial: "S" },
  Benjamín: { bg: "#B9DEC4", fg: "#3E8B62", initial: "B" },
};

function getAuthorForChildren(children: DbPostChild[]): PostAuthor {
  if (children.length === 0) {
    return {
      name: "Anuncio general",
      icon: "megaphone",
      avatarBg: "#CCD8F4",
      avatarFg: "#4E72C8",
    };
  }
  const first = children[0];
  const colors = CHILD_COLORS[first.full_name] || { bg: "#A9D9E8", fg: "#1F7A93", initial: first.full_name[0] };
  return {
    name: first.full_name,
    initial: colors.initial,
    avatarBg: colors.bg,
    avatarFg: colors.fg,
  };
}

function getAudience(children: DbPostChild[]): string {
  if (children.length === 0) return "Para: toda la sala";
  if (children.length === 1) return `Para: familia de ${children[0].full_name}`;
  return `Para: familias de ${children.map((c) => c.full_name).join(" y ")}`;
}

export function transformPost(item: PostWithDetails, authorName: string): Post {
  const kind = POST_TYPE_TO_KIND[item.post.type as keyof typeof POST_TYPE_TO_KIND] || "actividad";
  const author = getAuthorForChildren(item.children);
  const publishedAt = new Date(item.post.published_at);
  const time = publishedAt.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const photoLabel = item.photo ? `Foto` : undefined;
  const photoUrl = item.photo?.url;

  return {
    id: item.post.id,
    type: item.post.type as PostType,
    kind,
    author,
    time,
    publishedBy: `publicado por ${authorName}`,
    audience: getAudience(item.children),
    body: item.post.body,
    photoLabel,
    photoUrl,
    likes: 0,
    comments: 0,
    editable: false,
  };
}

type PostsQueryRow = {
  id: string;
  author_id: string;
  room_id: string;
  type: string;
  title: string | null;
  body: string;
  published_at: string;
  created_at: string;
  updated_at: string;
  post_children: { child_id: string; children: { full_name: string }[] | null }[];
  post_photos: { id: string; url: string; width: number | null; height: number | null; position: number }[];
};

export async function getPosts(
  supabase: SupabaseClient,
  roomId: string,
  authorName: string
): Promise<Post[]> {
  const { data: postsData, error: postsError } = await supabase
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
      created_at,
      updated_at,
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
    .eq("room_id", roomId)
    .order("published_at", { ascending: false });

  if (postsError || !postsData) return [];

  const transformed = postsData.map((row: PostsQueryRow) => {
    const children: DbPostChild[] = (row.post_children || []).map(
      (pc) => ({
        child_id: pc.child_id,
        full_name: pc.children?.[0]?.full_name || "",
      })
    );

    const photos: DbPostPhoto[] = (row.post_photos || []).sort(
      (a: DbPostPhoto, b: DbPostPhoto) => a.position - b.position
    );

    const item: PostWithDetails = {
      post: {
        id: row.id,
        author_id: row.author_id,
        room_id: row.room_id,
        type: row.type,
        title: row.title,
        body: row.body,
        published_at: row.published_at,
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
      children,
      photo: photos.length > 0 ? photos[0] : null,
    };

    return transformPost(item, authorName);
  });

  return transformed;
}
