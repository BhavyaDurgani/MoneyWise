import { describe, it, expect } from "vitest";
import {
  ALL_STORIES,
  applyStoryChoice,
  createInitialStoryState,
} from "@/backend/stories";

describe("MoneyWise Interactive Story Engine", () => {
  it("contains all 4 official stories", () => {
    expect(ALL_STORIES).toHaveLength(4);
    const slugs = ALL_STORIES.map((s) => s.meta.slug);
    expect(slugs).toContain("the-monthly-salary");
    expect(slugs).toContain("the-unexpected-emergency");
    expect(slugs).toContain("the-seasonal-worker");
    expect(slugs).toContain("buy-now-or-save-later");
  });

  it("can play every story from startNodeId to a valid ending", () => {
    for (const story of ALL_STORIES) {
      let state = createInitialStoryState(story);
      let currentNodeId: string | null = story.startNodeId;
      let steps = 0;

      while (currentNodeId) {
        const node = story.nodes[currentNodeId];
        expect(node).toBeDefined();
        expect(node.choices.length).toBeGreaterThan(0);

        const firstChoice = node.choices[0];
        const { resolution, nextState } = applyStoryChoice(
          story,
          currentNodeId,
          firstChoice.key,
          state
        );
        state = nextState;
        currentNodeId = resolution.nextNodeId;
        steps += 1;
        expect(steps).toBeLessThanOrEqual(10);
      }

      const report = story.buildEndingReport(state, steps);
      expect(report.outcomeTitle.length).toBeGreaterThan(0);
      expect(report.lessonsLearned.length).toBeGreaterThan(0);
      expect(state.score).toBeGreaterThanOrEqual(0);
      expect(state.score).toBeLessThanOrEqual(100);
    }
  });
});
