-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"accountId" text NOT NULL,
	"providerId" text NOT NULL,
	"userId" text NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"idToken" text,
	"accessTokenExpiresAt" timestamp with time zone,
	"refreshTokenExpiresAt" timestamp with time zone,
	"scope" text,
	"password" text,
	"createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_interrupts" (
	"interrupt_id" text PRIMARY KEY,
	"run_id" text NOT NULL,
	"thread_id" text NOT NULL,
	"status" text NOT NULL,
	"requested_at" bigint NOT NULL,
	"resolved_at" bigint,
	"payload_json" jsonb NOT NULL,
	"response_json" jsonb
);
--> statement-breakpoint
CREATE TABLE "chat_metadata" (
	"namespace" text,
	"key" text,
	"value_json" jsonb NOT NULL,
	CONSTRAINT "chat_metadata_pkey" PRIMARY KEY("namespace","key")
);
--> statement-breakpoint
CREATE TABLE "chat_runs" (
	"run_id" text PRIMARY KEY,
	"thread_id" text NOT NULL,
	"status" text NOT NULL,
	"started_at" bigint NOT NULL,
	"finished_at" bigint,
	"error" text,
	"error_code" text,
	"usage_json" jsonb,
	"sandbox_key" text,
	"detached_since" bigint,
	"cancel_requested" boolean,
	"driver_epoch" integer,
	"parent_run_id" text,
	"subagent_run_id" text,
	"name" text
);
--> statement-breakpoint
CREATE TABLE "chat_threads" (
	"thread_id" text PRIMARY KEY,
	"messages_json" jsonb NOT NULL,
	"updated_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"expiresAt" timestamp with time zone NOT NULL,
	"token" text NOT NULL CONSTRAINT "session_token_key" UNIQUE,
	"createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp with time zone NOT NULL,
	"ipAddress" text,
	"userAgent" text,
	"userId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL CONSTRAINT "user_email_key" UNIQUE,
	"emailVerified" boolean NOT NULL,
	"image" text,
	"createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL,
	"createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("userId");--> statement-breakpoint
CREATE INDEX "chat_runs_parent_started" ON "chat_runs" ("parent_run_id","started_at");--> statement-breakpoint
CREATE INDEX "chat_runs_status_detached" ON "chat_runs" ("status","detached_since");--> statement-breakpoint
CREATE INDEX "chat_runs_thread_started" ON "chat_runs" ("thread_id","started_at");--> statement-breakpoint
CREATE INDEX "chat_threads_thread_id" ON "chat_threads" ("thread_id");--> statement-breakpoint
CREATE INDEX "chat_threads_updated_at" ON "chat_threads" ("updated_at");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("userId");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;
*/