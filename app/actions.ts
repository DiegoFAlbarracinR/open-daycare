"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export async function createPostAction(formData: FormData) {
  const supabase = createClient(await cookies());

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: userProfile, error: profileError } = await supabase
    .from("users")
    .select("id, role, room_id, full_name")
    .eq("id", user.id)
    .single();

  if (profileError || !userProfile) {
    return { error: "No se encontró tu perfil." };
  }

  if (userProfile.role !== "staff" && userProfile.role !== "admin") {
    return { error: "Solo el staff y los administradores pueden publicar." };
  }

  const body = formData.get("body") as string;
  const type = formData.get("type") as string;
  const recipient = formData.get("recipient") as string;
  const photoFile = formData.get("photo") as File | null;

  if (!body || body.trim().length === 0) {
    return { error: "Escribí una descripción antes de publicar." };
  }

  const validTypes = ["meal", "nap", "activity", "achievement", "photo", "announcement"];
  if (!validTypes.includes(type)) {
    return { error: "Tipo de publicación inválido." };
  }

  let childIds: string[] = [];

  if (recipient === "Toda la sala") {
    const { data: children, error: childrenError } = await supabase
      .from("children")
      .select("id")
      .eq("room_id", userProfile.room_id)
      .eq("status", "active");

    if (childrenError) {
      return { error: "Error al obtener los niños de la sala." };
    }

    childIds = children?.map((c) => c.id) || [];
  } else {
    const { data: children, error: childrenError } = await supabase
      .from("children")
      .select("id")
      .eq("room_id", userProfile.room_id)
      .ilike("full_name", `%${recipient}%`)
      .eq("status", "active");

    if (childrenError) {
      return { error: "Error al buscar el niño." };
    }

    childIds = children?.map((c) => c.id) || [];
  }

  const title =
    type === "announcement"
      ? "Anuncio general"
      : childIds.length === 1
        ? undefined
        : undefined;

  const { data: post, error: postError } = await supabase
    .from("posts")
    .insert({
      author_id: user.id,
      room_id: userProfile.room_id,
      type,
      title,
      body: body.trim(),
    })
    .select("id")
    .single();

  if (postError) {
    return { error: "Error al crear la publicación." };
  }

  if (childIds.length > 0) {
    const childEntries = childIds.map((childId) => ({
      post_id: post.id,
      child_id: childId,
    }));

    const { error: childrenInsertError } = await supabase
      .from("post_children")
      .insert(childEntries);

    if (childrenInsertError) {
      return { error: "Error al vincular los niños." };
    }
  }

  let photoUrl: string | null = null;

  if (photoFile && photoFile.size > 0) {
    const fileName = `${post.id}-${Date.now()}-${photoFile.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("post-photos")
      .upload(fileName, photoFile, { upsert: true });

    if (uploadError) {
      return { error: "Error al subir la foto." };
    }

    const { data: urlData } = supabase.storage
      .from("post-photos")
      .getPublicUrl(uploadData.path);

    photoUrl = urlData.publicUrl;

    const { error: photoInsertError } = await supabase
      .from("post_photos")
      .insert({
        post_id: post.id,
        url: photoUrl,
        position: 1,
      });

    if (photoInsertError) {
      return { error: "Error al guardar la foto." };
    }
  }

  revalidatePath("/");

  return { success: true, postId: post.id };
}
