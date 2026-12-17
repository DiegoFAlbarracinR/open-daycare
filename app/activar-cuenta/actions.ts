"use server";

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function activateAction(formData: FormData) {
  const code = formData.get("code") as string;

  const supabase = createClient(await cookies());

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!code || !email || !password) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=missing_fields`);
  }

  const { data: invitation, error: inviteError } = await supabase
    .from("invitations")
    .select("*, children(full_name, daycare_id), invited_by(full_name), users(full_name)")
    .eq("code", code)
    .single();

  if (inviteError || !invitation) {
    redirect(`/activar-cuenta?error=invalid_code`);
  }

  if (invitation.status !== "pending") {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=already_used`);
  }

  if (new Date(invitation.expires_at) < new Date()) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=expired`);
  }

  const { data: staffUser } = await supabase
    .from("users")
    .select("daycare_id")
    .eq("id", invitation.invited_by)
    .single();

  const daycareId = staffUser?.daycare_id ?? invitation.children?.daycare_id;

  const { data: authResult, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: invitation.full_name,
        daycare_id: daycareId,
      },
    },
  });

  if (signUpError) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=${encodeURIComponent(signUpError.message)}`);
  }

  if (!authResult?.user) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=no_user`);
  }

  const { error: userInsertError } = await supabase.from("users").insert({
    id: authResult.user.id,
    daycare_id: daycareId,
    role: "parent",
    status: "active",
    full_name: invitation.full_name,
  });

  if (userInsertError) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=${encodeURIComponent(userInsertError.message)}`);
  }

  const { error: relationError } = await supabase.from("parent_children").insert({
    parent_id: authResult.user.id,
    child_id: invitation.child_id,
    relationship: invitation.relationship,
  });

  if (relationError) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=${encodeURIComponent(relationError.message)}`);
  }

  const { error: updateError } = await supabase
    .from("invitations")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  if (updateError) {
    redirect(`/activar-cuenta?code=${encodeURIComponent(code)}&error=${encodeURIComponent(updateError.message)}`);
  }

  redirect("/");
}
