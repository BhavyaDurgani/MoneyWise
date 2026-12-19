import "dotenv/config";
import { getDb } from "./index";
import { stories } from "./schema";
import { ALL_STORIES } from "../stories";

export async function seedStories() {
  const db = getDb();

  for (const story of ALL_STORIES) {
    await db
      .insert(stories)
      .values({
        slug: story.meta.slug,
        title: story.meta.title,
        description: story.meta.description,
        category: story.meta.category,
        difficulty: story.meta.difficulty,
        estimatedDuration: story.meta.estimatedDuration,
        learningObjectives: story.meta.learningObjectives,
        isActive: true,
      })
      .onConflictDoUpdate({
        target: stories.slug,
        set: {
          title: story.meta.title,
          description: story.meta.description,
          category: story.meta.category,
          difficulty: story.meta.difficulty,
          estimatedDuration: story.meta.estimatedDuration,
          learningObjectives: story.meta.learningObjectives,
          isActive: true,
        },
      });
  }
}

async function main() {
  console.log("Seeding MoneyWise stories into Neon PostgreSQL...");
  await seedStories();
  console.log(`Seeded ${ALL_STORIES.length} stories successfully.`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  });
}
