import { eq } from "drizzle-orm";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { Footer } from "@/frontend/components/layout/Footer";
import { StoryLibraryClient } from "@/frontend/components/stories/StoryLibraryClient";
import { getDb } from "@/backend/db";
import { stories, storyProgress } from "@/backend/db/schema";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import { ALL_STORIES } from "@/backend/stories";

export default async function StoriesPage() {
  const user = await getCurrentUser();
  let completedSlugs: string[] = [];
  let inProgressSlugs: string[] = [];

  if (user && isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select({
        slug: stories.slug,
        status: storyProgress.status,
      })
      .from(storyProgress)
      .innerJoin(stories, eq(storyProgress.storyId, stories.id))
      .where(eq(storyProgress.userId, user.id));

    completedSlugs = rows
      .filter((r) => r.status === "completed")
      .map((r) => r.slug);
    inProgressSlugs = rows
      .filter((r) => r.status === "in_progress")
      .map((r) => r.slug);
  }

  const content = (
    <>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
          Story Library
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#252D28]">
          Interactive Financial Stories
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#747A70]">
          Choose a real-life money scenario below. Each simulation uses
          transparent, clearly labelled educational rates and saves your
          progress automatically.
        </p>
      </div>

      <StoryLibraryClient
        stories={ALL_STORIES.map((s) => s.meta)}
        completedSlugs={completedSlugs}
        inProgressSlugs={inProgressSlugs}
        isAuthenticated={Boolean(user)}
      />
    </>
  );

  if (user) {
    return (
      <AppShell userName={user.name} userEmail={user.email}>
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3EC]">
      <Navbar isAuthenticated={false} />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        {content}
      </main>
      <Footer />
    </div>
  );
}
