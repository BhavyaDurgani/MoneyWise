import { describe, it, expect } from "vitest";
import {
  ALL_STORIES,
  applyStoryChoice,
  computeOptimalPath,
  createInitialStoryState,
  getStoryBySlug,
  type StorySimulationState,
} from "@/backend/stories";

describe("MoneyWise Interactive Story Engine", () => {
  it("contains all 4 official stories with chapter codes and core concepts", () => {
    expect(ALL_STORIES).toHaveLength(4);
    const slugs = ALL_STORIES.map((s) => s.meta.slug);
    expect(slugs).toContain("the-monthly-salary");
    expect(slugs).toContain("the-unexpected-emergency");
    expect(slugs).toContain("the-seasonal-worker");
    expect(slugs).toContain("buy-now-or-save-later");

    for (const story of ALL_STORIES) {
      expect(story.meta.chapterCode).toMatch(/^CH\.0[1-4]$/);
      expect(story.meta.coreConcepts.length).toBeGreaterThanOrEqual(3);
      expect(story.meta.assumptions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("exhaustively plays every branch in every story cleanly with valid math", () => {
    for (const story of ALL_STORIES) {
      let branchesExplored = 0;

      function walk(nodeId: string, state: StorySimulationState, steps: number) {
        expect(steps).toBeLessThanOrEqual(6);
        const node = story.nodes[nodeId];
        expect(node).toBeDefined();
        expect(node.choices.length).toBeGreaterThanOrEqual(2);

        for (const choice of node.choices) {
          const { resolution, nextState } = applyStoryChoice(
            story,
            nodeId,
            choice.key,
            state
          );

          expect(Number.isFinite(nextState.balance)).toBe(true);
          expect(Number.isFinite(nextState.savings)).toBe(true);
          expect(Number.isFinite(nextState.debt)).toBe(true);
          expect(nextState.savings).toBeGreaterThanOrEqual(0);
          expect(nextState.debt).toBeGreaterThanOrEqual(0);
          expect(nextState.score).toBeGreaterThanOrEqual(0);
          expect(nextState.score).toBeLessThanOrEqual(100);
          expect(nextState.timeline.length).toBe(state.timeline.length + 1);
          expect(
            nextState.timeline[nextState.timeline.length - 1].netWorth
          ).toBe(nextState.balance + nextState.savings - nextState.debt);

          if (resolution.nextNodeId === null) {
            branchesExplored += 1;
            const report = story.buildEndingReport(nextState, steps + 1);
            expect(report.outcomeTitle.length).toBeGreaterThan(0);
            expect(report.lessonsLearned.length).toBeGreaterThan(0);
          } else {
            walk(resolution.nextNodeId, nextState, steps + 1);
          }
        }
      }

      walk(story.startNodeId, createInitialStoryState(story), 0);
      expect(branchesExplored).toBeGreaterThanOrEqual(4);

      const optimal = computeOptimalPath(story);
      expect(optimal.path.length).toBeGreaterThanOrEqual(3);
      expect(optimal.score).toBeGreaterThanOrEqual(75);
    }
  });

  it("never triggers phantom default debt on Story 2 debt-free path", () => {
    const story = getStoryBySlug("the-unexpected-emergency")!;
    let state = createInitialStoryState(story);
    state = applyStoryChoice(story, "em-shock", "use-emergency-savings", state).nextState;
    expect(state.debt).toBe(0);
    expect(state.savings).toBe(2000);
    const step2 = applyStoryChoice(story, "em-month1-recovery", "cut-non-essentials", state);
    expect(step2.resolution.nextNodeId).toBe("em-debt-free-slow");
    const step3 = applyStoryChoice(story, "em-debt-free-slow", "bridge-from-buffer", step2.nextState);
    expect(step3.nextState.debt).toBe(0);
    expect(step3.nextState.totalPenaltiesPaid).toBe(0);
  });

  it("produces real cash movement and accurate debt penalties in Story 3 & Story 4", () => {
    const seasonal = getStoryBySlug("the-seasonal-worker")!;
    const s1 = applyStoryChoice(
      seasonal,
      "sw-month1",
      "reserve-10000-cash-2000",
      createInitialStoryState(seasonal)
    ).nextState;
    expect(s1.balance).toBe(2000);
    expect(s1.savings).toBeGreaterThan(10000);

    const laptop = getStoryBySlug("buy-now-or-save-later")!;
    const l1 = applyStoryChoice(
      laptop,
      "bn-goal",
      "buy-now-loan",
      createInitialStoryState(laptop)
    ).nextState;
    expect(l1.savings).toBe(0);
    const l2 = applyStoryChoice(laptop, "bn-loan-stress", "miss-two-laptop-emis", l1);
    expect(l2.nextState.totalPenaltiesPaid).toBeGreaterThan(1000);
    expect(l2.resolution.nextNodeId).toBe("bn-loan-wrap");
  });
});
