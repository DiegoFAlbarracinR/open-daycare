export type PostType = "meal" | "nap" | "activity" | "achievement" | "photo" | "announcement";

export type PostKind = "logro" | "actividad" | "anuncio" | "comida" | "siesta" | "foto";

export const POST_TYPE_LABELS: Record<PostType, string> = {
  meal: "Comida",
  nap: "Siesta",
  activity: "Actividad",
  achievement: "Logro",
  photo: "Foto",
  announcement: "Anuncio",
};

export const POST_TYPE_TO_KIND: Record<PostType, PostKind> = {
  meal: "comida",
  nap: "siesta",
  activity: "actividad",
  achievement: "logro",
  photo: "foto",
  announcement: "anuncio",
};

export type PostAuthor = {
  name: string;
  initial?: string;
  icon?: "megaphone";
  avatarBg: string;
  avatarFg: string;
};

export type Post = {
  id: string;
  type: PostType;
  kind: PostKind;
  author: PostAuthor;
  time: string;
  publishedBy: string;
  audience: string;
  body: string;
  photoLabel?: string;
  photoUrl?: string;
  likes: number;
  comments: number;
  editable: boolean;
};

export const currentUser = {
  name: "Caro Giménez",
  initial: "C",
  role: "Maestra · Soles",
  avatarBg: "#F2937A",
};

export const room = {
  name: "Sala Soles",
  childCount: 12,
  dateLabel: "martes 17 jun",
};


