const allergyLabels: Record<string, string> = {
  peanut: "MANÍ",
  lactose: "LACTOSA",
  gluten: "GLUTEN",
  egg: "HUEVO",
  soy: "SOYA",
  fish: "PESCADO",
  shellfish: "MARISCOS",
  tree_nuts: "FRUTOS SECOS",
  wheat: "TRIGO",
};

export function getAllergyLabel(tag: string): string {
  return allergyLabels[tag] || tag.toUpperCase();
}

export function getAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function getInitial(fullName: string): string {
  return fullName.charAt(0).toUpperCase();
}

const monthNames = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDate();
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatEnrolled(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}

const reverseAllergyLabels: Record<string, string> = {
  maní: "peanut",
  lactosa: "lactose",
  gluten: "gluten",
  huevo: "egg",
  soya: "soy",
  pescado: "fish",
  mariscos: "shellfish",
  "frutos secos": "tree_nuts",
  trigo: "wheat",
};

export function parseAllergyTags(input: string): string[] {
  return input
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .map((s) => reverseAllergyLabels[s] || s);
}
