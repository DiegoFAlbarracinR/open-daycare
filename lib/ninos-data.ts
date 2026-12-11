export type KidBadge = "MANÍ" | "LACTOSA" | "VINCULAR" | null;

export type Parent = {
  id: string;
  name: string;
  relationship: "Mamá" | "Papá";
  status: "ACTIVA" | "PENDIENTE";
  initial: string;
  avatarBg: string;
};

export type Kid = {
  id: string;
  name: string;
  age: number;
  initial: string;
  avatarBg: string;
  avatarFg: string;
  badge: KidBadge;
  parentsLinked: number;
  birthDate?: string;
  admission?: string;
  allergyNote?: string;
  parents?: Parent[];
};

export const kids: Kid[] = [
  {
    id: "mateo",
    name: "Mateo Fernández",
    age: 3,
    initial: "M",
    avatarBg: "#A9D9E8",
    avatarFg: "#1F7A93",
    badge: "MANÍ",
    parentsLinked: 2,
    birthDate: "12 mar 2022",
    admission: "feb 2025",
    allergyNote:
      "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.",
    parents: [
      {
        id: "lucia",
        name: "Lucía Fernández",
        relationship: "Mamá",
        status: "ACTIVA",
        initial: "L",
        avatarBg: "#C9B6E8",
      },
      {
        id: "diego",
        name: "Diego Fernández",
        relationship: "Papá",
        status: "PENDIENTE",
        initial: "D",
        avatarBg: "#A9C7E8",
      },
    ],
  },
  {
    id: "sofia",
    name: "Sofía Méndez",
    age: 2,
    initial: "S",
    avatarBg: "#F4B8CC",
    avatarFg: "#C44A7A",
    badge: null,
    parentsLinked: 1,
  },
  {
    id: "benjamin",
    name: "Benjamín Ruiz",
    age: 3,
    initial: "B",
    avatarBg: "#B9DEC4",
    avatarFg: "#3E8B62",
    badge: null,
    parentsLinked: 2,
  },
  {
    id: "valentina",
    name: "Valentina Soto",
    age: 2,
    initial: "V",
    avatarBg: "#F4DC8E",
    avatarFg: "#9A7B1E",
    badge: "VINCULAR",
    parentsLinked: 0,
  },
  {
    id: "tomas",
    name: "Tomás Díaz",
    age: 3,
    initial: "T",
    avatarBg: "#C9B6E8",
    avatarFg: "#7B5FC0",
    badge: "LACTOSA",
    parentsLinked: 1,
  },
  {
    id: "emma",
    name: "Emma Castro",
    age: 2,
    initial: "E",
    avatarBg: "#F4B8CC",
    avatarFg: "#C44A7A",
    badge: null,
    parentsLinked: 1,
  },
  {
    id: "lucas",
    name: "Lucas Romero",
    age: 3,
    initial: "L",
    avatarBg: "#A9D9E8",
    avatarFg: "#1F7A93",
    badge: null,
    parentsLinked: 1,
  },
  {
    id: "olivia",
    name: "Olivia Vega",
    age: 2,
    initial: "O",
    avatarBg: "#B9DEC4",
    avatarFg: "#3E8B62",
    badge: null,
    parentsLinked: 1,
  },
];

export function getKidById(id: string): Kid | undefined {
  return kids.find((kid) => kid.id === id);
}
