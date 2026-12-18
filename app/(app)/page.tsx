import { AppSidebar } from "@/components/app-sidebar";
import { PostCard } from "@/components/post-card";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { getPosts } from "@/lib/posts";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = createClient(await cookies());

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: userProfile } = await supabase
    .from("users")
    .select("id, role, room_id, full_name")
    .eq("id", user.id)
    .single();

  if (!userProfile) {
    redirect("/login");
  }

  const { data: roomData } = await supabase
    .from("rooms")
    .select("id, name")
    .eq("id", userProfile.room_id)
    .single();

  const { count: childCount } = await supabase
    .from("children")
    .select("*", { count: "exact", head: true })
    .eq("room_id", userProfile.room_id)
    .eq("status", "active");

  const posts = await getPosts(supabase, userProfile.room_id, userProfile.full_name);

  const firstName = userProfile.full_name.split(" ")[0];
  const now = new Date();
  const dateLabel = now.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const roomName = roomData?.name || "Sala";

  return (
    <div className="flex min-h-screen min-w-[1024px] bg-cream">
      <AppSidebar />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[760px] px-10 pb-20 pt-[34px]">
          <div className="mb-6">
            <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
              GUARDERÍA · {roomName.toUpperCase()}
            </div>
            <h1 className="m-0 font-display text-[30px] font-semibold text-ink">
              Buenas, {firstName}
            </h1>
            <p className="mt-[5px] text-[14.5px] text-muted">
              {childCount ?? 0} niños · {dateLabel}
            </p>
          </div>

          <div className="mb-6 flex items-center gap-[14px] rounded-[18px] border border-line bg-surface px-[18px] py-[14px] shadow-[0_4px_14px_-10px_rgba(120,90,60,0.4)]">
            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-peach font-display text-[16px] font-semibold text-white">
              {firstName[0]}
            </div>
            <span className="flex-1 text-[15px] text-muted-soft">
              Compartí un momento…
            </span>
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-[12px] bg-coral-soft text-coral">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
          </div>

          <div className="mb-[14px] flex items-center gap-[14px]">
            <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
              PUBLICADO HOY
            </span>
            <span className="h-px flex-1 bg-[#E7DAC8]" />
          </div>

          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
