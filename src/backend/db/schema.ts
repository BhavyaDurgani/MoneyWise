import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("users_email_unique_idx").on(table.email)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("sessions_user_id_idx").on(table.userId),
    index("sessions_expires_at_idx").on(table.expiresAt),
  ]
);

export const stories = pgTable(
  "stories",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    difficulty: text("difficulty").notNull(),
    estimatedDuration: text("estimated_duration").notNull(),
    learningObjectives: jsonb("learning_objectives").$type<string[]>().notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("stories_slug_unique_idx").on(table.slug)]
);

export const storyProgress = pgTable(
  "story_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    storyId: integer("story_id")
      .notNull()
      .references(() => stories.id, { onDelete: "cascade" }),
    currentStep: integer("current_step").notNull().default(0),
    status: text("status").notNull().default("in_progress"), // 'in_progress' | 'completed'
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("story_progress_user_story_idx").on(table.userId, table.storyId),
    index("story_progress_user_id_idx").on(table.userId),
  ]
);

export const gameplaySessions = pgTable(
  "gameplay_sessions",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    storyId: integer("story_id")
      .notNull()
      .references(() => stories.id, { onDelete: "cascade" }),
    initialBalance: integer("initial_balance").notNull(),
    currentBalance: integer("current_balance").notNull(),
    totalSavings: integer("total_savings").notNull().default(0),
    totalInterest: integer("total_interest").notNull().default(0),
    totalDebt: integer("total_debt").notNull().default(0),
    score: integer("score").notNull().default(0),
    currentNodeId: text("current_node_id").notNull(),
    stepIndex: integer("step_index").notNull().default(0),
    stateSnapshot: jsonb("state_snapshot").$type<Record<string, unknown>>().notNull().default({}),
    status: text("status").notNull().default("in_progress"), // 'in_progress' | 'completed' | 'abandoned'
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("gameplay_sessions_user_id_idx").on(table.userId),
    index("gameplay_sessions_story_id_idx").on(table.storyId),
    index("gameplay_sessions_status_idx").on(table.status),
  ]
);

export const decisions = pgTable(
  "decisions",
  {
    id: serial("id").primaryKey(),
    gameplaySessionId: integer("gameplay_session_id")
      .notNull()
      .references(() => gameplaySessions.id, { onDelete: "cascade" }),
    stepNumber: integer("step_number").notNull(),
    nodeId: text("node_id").notNull(),
    decisionKey: text("decision_key").notNull(),
    decisionLabel: text("decision_label").notNull(),
    financialImpact: integer("financial_impact").notNull(),
    resultingBalance: integer("resulting_balance").notNull(),
    explanation: text("explanation").notNull(),
    impactBreakdown: jsonb("impact_breakdown").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("decisions_session_id_idx").on(table.gameplaySessionId)]
);

export const learningReports = pgTable(
  "learning_reports",
  {
    id: serial("id").primaryKey(),
    gameplaySessionId: integer("gameplay_session_id")
      .notNull()
      .references(() => gameplaySessions.id, { onDelete: "cascade" }),
    finalScore: integer("final_score").notNull(),
    lessonsLearned: jsonb("lessons_learned").$type<string[]>().notNull().default([]),
    reportData: jsonb("report_data").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("learning_reports_session_unique_idx").on(table.gameplaySessionId)]
);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  storyProgress: many(storyProgress),
  gameplaySessions: many(gameplaySessions),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const storiesRelations = relations(stories, ({ many }) => ({
  progress: many(storyProgress),
  gameplaySessions: many(gameplaySessions),
}));

export const gameplaySessionsRelations = relations(gameplaySessions, ({ one, many }) => ({
  user: one(users, {
    fields: [gameplaySessions.userId],
    references: [users.id],
  }),
  story: one(stories, {
    fields: [gameplaySessions.storyId],
    references: [stories.id],
  }),
  decisions: many(decisions),
  learningReport: one(learningReports, {
    fields: [gameplaySessions.id],
    references: [learningReports.gameplaySessionId],
  }),
}));

export const decisionsRelations = relations(decisions, ({ one }) => ({
  gameplaySession: one(gameplaySessions, {
    fields: [decisions.gameplaySessionId],
    references: [gameplaySessions.id],
  }),
}));

export const learningReportsRelations = relations(learningReports, ({ one }) => ({
  gameplaySession: one(gameplaySessions, {
    fields: [learningReports.gameplaySessionId],
    references: [gameplaySessions.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type StoryProgress = typeof storyProgress.$inferSelect;
export type GameplaySession = typeof gameplaySessions.$inferSelect;
export type Decision = typeof decisions.$inferSelect;
export type LearningReport = typeof learningReports.$inferSelect;
