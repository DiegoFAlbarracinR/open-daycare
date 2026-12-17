"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { parseAllergyTags } from "@/lib/children-helpers";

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

  revalidatePath("/kids");
  redirect("/kids");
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

  revalidatePath("/kids");
  revalidatePath(`/kids/${id}`);
  redirect(`/kids/${id}`);
}
