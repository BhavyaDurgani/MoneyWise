import { notFound } from "next/navigation";
import { AppShell } from "@/frontend/components/layout/AppShell";
import {
  StoryGameplayClient,
  type SerializableStory,
} from "@/frontend/components/stories/StoryGameplayClient";
import { requireAuth } from "@/backend/auth/session";
import { getStoryBySlug } from "@/backend/stories";

export default async function StoryGameplayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await requireAuth();
  const { slug } = await params;

  const story = getStoryBySlug(slug);
  if (!story) {
    notFound();
  }

  const serializableStory: SerializableStory = {
    meta: story.meta,
    startNodeId: story.startNodeId,
    totalSteps: story.totalSteps,
    nodes: Object.fromEntries(
      Object.entries(story.nodes).map(([id, node]) => [
        id,
        {
          id: node.id,
          stepNumber: node.stepNumber,
          title: node.title,
          timeframe: node.timeframe,
          situation: node.situation,
          prompt: node.prompt,
          assumptionsHighlight: node.assumptionsHighlight,
          choices: node.choices.map((c) => ({
            key: c.key,
            label: c.label,
            summary: c.summary,
            tag: c.tag,
          })),
        },
      ])
    ),
  };

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      <StoryGameplayClient story={serializableStory} />
    </AppShell>
  );
}
