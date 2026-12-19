import { notFound } from "next/navigation";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { Footer } from "@/frontend/components/layout/Footer";
import { StoryGameplayClient } from "@/frontend/components/stories/StoryGameplayClient";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import { getStoryBySlug } from "@/backend/stories";

export default async function StoryGameplayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) {
    notFound();
  }

  const user = isDatabaseConfigured() ? await getCurrentUser() : null;

  if (user) {
    return (
      <AppShell userName={user.name} userEmail={user.email}>
        <StoryGameplayClient slug={slug} mode="auth" />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar isAuthenticated={false} />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 mw-edge-frame">
        <StoryGameplayClient slug={slug} mode="guest" />
      </main>
      <Footer />
    </div>
  );
}
