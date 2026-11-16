export type PostKind = "logro" | "actividad" | "anuncio";

export type PostAuthor = {
  name: string;
  initial?: string;
  icon?: "megaphone";
  avatarBg: string;
  avatarFg: string;
};

export type Post = {
  id: string;
  kind: PostKind;
  author: PostAuthor;
  time: string;
  publishedBy: string;
  audience: string;
  body: string;
  photoLabel?: string;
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

export const posts: Post[] = [
  {
    id: "mateo-logro-1420",
    kind: "logro",
    author: {
      name: "Mateo",
      initial: "M",
      avatarBg: "#A9D9E8",
      avatarFg: "#1F7A93",
    },
    time: "14:20",
    publishedBy: "publicado por vos",
    audience: "Para: familia de Mateo",
    body: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
    likes: 3,
    comments: 1,
    editable: true,
  },
  {
    id: "mateo-actividad-0940",
    kind: "actividad",
    author: {
      name: "Mateo",
      initial: "M",
      avatarBg: "#A9D9E8",
      avatarFg: "#1F7A93",
    },
    time: "09:40",
    publishedBy: "publicado por vos",
    audience: "Para: familia de Mateo",
    body: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
    photoLabel: "Foto · pintando con témperas",
    likes: 5,
    comments: 2,
    editable: true,
  },
  {
    id: "anuncio-general-0750",
    kind: "anuncio",
    author: {
      name: "Anuncio general",
      icon: "megaphone",
      avatarBg: "#CCD8F4",
      avatarFg: "#4E72C8",
    },
    time: "07:50",
    publishedBy: "publicado por vos",
    audience: "Para: toda la sala",
    body: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
    likes: 8,
    comments: 0,
    editable: true,
  },
];
