import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function FamilyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: userProfile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!userProfile) {
    redirect("/login");
  }

  if (userProfile.role !== "parent") {
    redirect("/staff");
  }

  return (
    <div className="flex min-h-screen min-w-[1024px] bg-cream">
      {children}
    </div>
  );
}
