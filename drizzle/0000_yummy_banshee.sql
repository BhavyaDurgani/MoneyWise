CREATE TABLE "decisions" (
	"id" serial PRIMARY KEY NOT NULL,
	"gameplay_session_id" integer NOT NULL,
	"step_number" integer NOT NULL,
	"node_id" text NOT NULL,
	"decision_key" text NOT NULL,
	"decision_label" text NOT NULL,
	"financial_impact" integer NOT NULL,
	"resulting_balance" integer NOT NULL,
	"explanation" text NOT NULL,
	"impact_breakdown" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gameplay_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"story_id" integer NOT NULL,
	"initial_balance" integer NOT NULL,
	"current_balance" integer NOT NULL,
	"total_savings" integer DEFAULT 0 NOT NULL,
	"total_interest" integer DEFAULT 0 NOT NULL,
	"total_debt" integer DEFAULT 0 NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	"current_node_id" text NOT NULL,
	"step_index" integer DEFAULT 0 NOT NULL,
	"state_snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learning_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"gameplay_session_id" integer NOT NULL,
	"final_score" integer NOT NULL,
	"lessons_learned" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"report_data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stories" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"difficulty" text NOT NULL,
	"estimated_duration" text NOT NULL,
	"learning_objectives" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "story_progress" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"story_id" integer NOT NULL,
	"current_step" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_gameplay_session_id_gameplay_sessions_id_fk" FOREIGN KEY ("gameplay_session_id") REFERENCES "public"."gameplay_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gameplay_sessions" ADD CONSTRAINT "gameplay_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gameplay_sessions" ADD CONSTRAINT "gameplay_sessions_story_id_stories_id_fk" FOREIGN KEY ("story_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_reports" ADD CONSTRAINT "learning_reports_gameplay_session_id_gameplay_sessions_id_fk" FOREIGN KEY ("gameplay_session_id") REFERENCES "public"."gameplay_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_progress" ADD CONSTRAINT "story_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_progress" ADD CONSTRAINT "story_progress_story_id_stories_id_fk" FOREIGN KEY ("story_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "decisions_session_id_idx" ON "decisions" USING btree ("gameplay_session_id");--> statement-breakpoint
CREATE INDEX "gameplay_sessions_user_id_idx" ON "gameplay_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "gameplay_sessions_story_id_idx" ON "gameplay_sessions" USING btree ("story_id");--> statement-breakpoint
CREATE INDEX "gameplay_sessions_status_idx" ON "gameplay_sessions" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "learning_reports_session_unique_idx" ON "learning_reports" USING btree ("gameplay_session_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "stories_slug_unique_idx" ON "stories" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "story_progress_user_story_idx" ON "story_progress" USING btree ("user_id","story_id");--> statement-breakpoint
CREATE INDEX "story_progress_user_id_idx" ON "story_progress" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique_idx" ON "users" USING btree ("email");