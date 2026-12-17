export function generateInvitationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export const RELATIONSHIP_LABELS: Record<string, string> = {
  father: "Papá",
  mother: "Mamá",
  guardian: "Tutor/a",
};

export const RELATIONSHIP_VALUES: Record<string, string> = {
  Mamá: "mother",
  Papá: "father",
  "Tutor/a": "guardian",
};
