"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

type LoginResult = { success: true } | { success: false; error: string };

export async function loginAction(formData: FormData): Promise<LoginResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "Completa todos los campos." };
  }

  const supabase = createClient(await cookies());
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    return { success: false, error: signInError.message };
  }

  // Read role and redirect accordingly
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "No se pudo obtener la sesión." };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return { success: false, error: "No se encontró tu perfil. Contacta a soporte." };
  }

  if (profile.role === "parent") {
    redirect("/family");
  }

  // staff or admin
  redirect("/staff");
}

export async function logoutAction(): Promise<void> {
  const supabase = createClient(await cookies());
  await supabase.auth.signOut();
  redirect("/login");
}
