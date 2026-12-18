import { FamilySidebar } from "@/components/family-sidebar";
import { FamilyPostCard } from "@/components/family-post-card";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { getFamilyPosts, getChildFilters } from "@/lib/family-feed";
import { redirect } from "next/navigation";

export default async function FamilyFeedPage() {
  const supabase = createClient(await cookies());

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("full_name")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  const firstName = profile.full_name.split(" ")[0];
  const posts = await getFamilyPosts(supabase, user.id, firstName);
  const childFilters = await getChildFilters(supabase, user.id);

  const now = new Date();
  const dateLabel = now.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <>
      <FamilySidebar active="feed" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[720px] px-10 pb-20 pt-[34px]">
          <div className="mb-5">
            <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral-strong">
              TU FAMILIA
            </div>
            <h1 className="m-0 font-display text-[30px] font-semibold text-ink">
              Hola, {firstName}
            </h1>
            <p className="mt-[5px] text-[14.5px] text-muted">
              Así va el día de hoy
            </p>
          </div>

          {childFilters.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-[10px]">
              <button className="flex items-center gap-[6px] rounded-full border-[1.5px] border-[#A89A8B] bg-surface px-[15px] py-[7px] text-[14px] font-bold text-muted">
                Todos
              </button>
              {childFilters.map((child) => (
                <button
                  key={child.childId}
                  className="flex items-center gap-2 rounded-full border-[1.5px] border-line bg-surface px-[15px] py-[7px] text-[14px] font-bold text-muted"
                >
                  <span
                    className="flex h-[26px] w-[26px] items-center justify-center rounded-full font-display text-[13px] font-semibold"
                    style={{ backgroundColor: child.avatarBg, color: child.avatarFg }}
                  >
                    {child.initial}
                  </span>
                  {child.fullName}
                </button>
              ))}
            </div>
          )}

          {posts.length === 0 ? (
            <div className="py-10 text-center text-[15px] text-muted-soft">
              Aún no hay publicaciones para tus hijos.
            </div>
          ) : (
            <>
              <div className="mb-[14px] flex items-center gap-[14px]">
                <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
                  HOY · {dateLabel.toUpperCase()}
                </span>
                <span className="h-px flex-1 bg-[#E7DAC8]" />
              </div>

              <div className="flex flex-col gap-4">
                {posts.map((post) => (
                  <FamilyPostCard key={post.id} post={post} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
