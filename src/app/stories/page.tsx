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
  const dbReady = isDatabaseConfigured();
  const user = dbReady ? await getCurrentUser() : null;
  let completedSlugs: string[] = [];
  let inProgressSlugs: string[] = [];

  if (user && dbReady) {
    const db = getDb();
    const rows = await db
      .select({
        slug: stories.slug,
        status: storyProgress.status,
      })
      .from(storyProgress)
      .innerJoin(stories, eq(storyProgress.storyId, stories.id))
      .where(eq(storyProgress.userId, user.id));

    completedSlugs = rows.filter((r) => r.status === "completed").map((r) => r.slug);
    inProgressSlugs = rows.filter((r) => r.status === "in_progress").map((r) => r.slug);
  }

  const content = (
    <>
      <div className="pb-6 border-b border-[var(--mw-border-strong)]">
        <div className="max-w-2xl">
          <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-pulse-text)]">
            Chapter Library · Folio Deck
          </p>
          <h1 className="mt-1.5 font-display text-4xl sm:text-6xl leading-[0.98] text-[var(--mw-text)]">
            Interactive Money-Choice Stories
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--mw-muted)]">
            Pull any treasury folio forward to play right away. Every simulation
            keeps wallet cash, safety pots, and debt strictly separated — with
            clearly labelled example rates and a counterfactual debrief at the end.
          </p>
        </div>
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
      <AppShell
        userName={user.name}
        userEmail={user.email}
        completedChapters={completedSlugs.length}
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar isAuthenticated={false} />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 mw-edge-frame">
        {content}
      </main>
      <Footer />
    </div>
  );
}
