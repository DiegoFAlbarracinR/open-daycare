"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { parseAllergyTags } from "@/lib/children-helpers";
import { RELATIONSHIP_VALUES } from "@/lib/invitation";

export async function createChild(formData: FormData) {
  const supabase = createClient(await cookies());

  const fullName = formData.get("full_name") as string;
  const birthDate = formData.get("birth_date") as string;
  const roomId = formData.get("room_id") as string;
  const allergies = formData.get("allergies") as string;
  const medicalNotes = formData.get("medical_notes") as string;

  if (!fullName || !birthDate || !roomId) {
    return { error: "Nombre, fecha de nacimiento y sala son obligatorios." };
  }

  const allergyTags = allergies ? parseAllergyTags(allergies) : [];

  const { error } = await supabase.from("children").insert({
    full_name: fullName,
    birth_date: birthDate,
    room_id: roomId,
    allergy_tags: allergyTags.length > 0 ? allergyTags : null,
    medical_notes: medicalNotes || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/staff/kids");
  redirect("/staff/kids");
}

export async function updateChild(id: string, formData: FormData) {
  const supabase = createClient(await cookies());

  const fullName = formData.get("full_name") as string;
  const birthDate = formData.get("birth_date") as string;
  const roomId = formData.get("room_id") as string;
  const allergies = formData.get("allergies") as string;
  const medicalNotes = formData.get("medical_notes") as string;

  if (!fullName || !birthDate || !roomId) {
    return { error: "Nombre, fecha de nacimiento y sala son obligatorios." };
  }

  const allergyTags = allergies ? parseAllergyTags(allergies) : [];

  const { error } = await supabase
    .from("children")
    .update({
      full_name: fullName,
      birth_date: birthDate,
      room_id: roomId,
      allergy_tags: allergyTags.length > 0 ? allergyTags : null,
      medical_notes: medicalNotes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/staff/kids");
  revalidatePath(`/staff/kids/${id}`);
  redirect(`/staff/kids/${id}`);
}

export async function createInvitationAction(formData: FormData) {
  const supabase = createClient(await cookies());

  const childId = formData.get("child_id") as string;
  const fullName = formData.get("full_name") as string;
  const email = formData.get("email") as string;
  const relationshipLabel = formData.get("relationship") as string;

  if (!childId || !fullName || !email || !relationshipLabel) {
    return { success: false, error: "Todos los campos son obligatorios." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "No autenticado." };
  }

  const { data: staffUser } = await supabase
    .from("users")
    .select("id, daycare_id")
    .eq("id", user.id)
    .eq("role", "staff")
    .single();

  if (!staffUser) {
    return { success: false, error: "Solo el staff puede enviar invitaciones." };
  }

  const relationship = RELATIONSHIP_VALUES[relationshipLabel];
  if (!relationship) {
    return { success: false, error: "Relación no válida." };
  }

  const { data: daycare } = await supabase
    .from("daycares")
    .select("name")
    .eq("id", staffUser.daycare_id)
    .single();

  const { data: child } = await supabase
    .from("children")
    .select("full_name")
    .eq("id", childId)
    .single();

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const { generateInvitationCode } = await import("@/lib/invitation");
  const code = generateInvitationCode();

  const { error: insertError } = await supabase.from("invitations").insert({
    child_id: childId,
    invited_by: staffUser.id,
    full_name: fullName,
    email,
    relationship,
    code,
    expires_at: expiresAt.toISOString(),
  });

  if (insertError) {
    return { success: false, error: `Error al crear invitación: ${insertError.message}` };
  }

  const { sendInvitationEmail } = await import("@/lib/resend");
  const emailResult = await sendInvitationEmail({
    email,
    fullName,
    code,
    childName: child?.full_name ?? childId,
    daycareName: daycare?.name ?? "OpenDayCare",
  });

  if (emailResult?.error) {
    return { success: false, error: emailResult.error };
  }

  revalidatePath(`/staff/kids/${childId}`);
  return { success: true, code };
}
