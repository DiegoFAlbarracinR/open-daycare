import type { SupabaseClient } from "@supabase/supabase-js";
import { Post } from "./feed-data";
import { transformPost, DbPostChild, DbPostPhoto, PostWithDetails } from "./posts";

export type ChildFilter = {
  childId: string;
  fullName: string;
  initial: string;
  avatarBg: string;
  avatarFg: string;
};

const AVATAR_COLORS = [
  { bg: "#A9D9E8", fg: "#1F7A93" },
  { bg: "#F4B8CC", fg: "#C44A7A" },
  { bg: "#B9DEC4", fg: "#3E8B62" },
  { bg: "#CCD8F4", fg: "#4E72C8" },
  { bg: "#F8D8A8", fg: "#A87838" },
  { bg: "#E8C8F0", fg: "#7A3E9B" },
];

type ParentChildRow = {
  child_id: string;
  children: { full_name: string }[] | null;
};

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

export async function getChildFilters(
  supabase: SupabaseClient,
  userId: string,
): Promise<ChildFilter[]> {
  const { data: parentChildren } = await supabase
    .from("parent_children")
    .select("child_id, children(full_name)")
    .eq("parent_id", userId);

  if (!parentChildren || parentChildren.length === 0) return [];

  return parentChildren.map((pc: ParentChildRow, i) => {
    const fullName = pc.children?.[0]?.full_name || "";
    const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
    return {
      childId: pc.child_id,
      fullName,
      initial: fullName[0]?.toUpperCase() || "?",
      avatarBg: color.bg,
      avatarFg: color.fg,
    };
  });
}

export async function getFamilyPosts(
  supabase: SupabaseClient,
  userId: string,
  authorName: string = "",
): Promise<Post[]> {
  const { data: parentChildren } = await supabase
    .from("parent_children")
    .select("child_id")
    .eq("parent_id", userId);

  const childIds = parentChildren?.map((pc) => pc.child_id) || [];

  const { data: postsData } = await supabase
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
    .order("published_at", { ascending: false });

  if (!postsData) return [];

  const filtered = postsData.filter((row: PostsQueryRow) => {
    const postChildIds = (row.post_children || []).map(
      (pc) => pc.child_id,
    );
    // Include announcements (no children) or posts matching the parent's children
    if (postChildIds.length === 0) return true;
    return postChildIds.some((id: string) => childIds.includes(id));
  });

  const transformed = filtered.map((row: PostsQueryRow) => {
    const children: DbPostChild[] = (row.post_children || []).map(
      (pc) => ({
        child_id: pc.child_id,
        full_name: pc.children?.[0]?.full_name || "",
      }),
    );

    const photos: DbPostPhoto[] = (row.post_photos || []).sort(
      (a: DbPostPhoto, b: DbPostPhoto) => a.position - b.position,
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
