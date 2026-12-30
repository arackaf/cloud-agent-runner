CREATE TABLE chat_activities (
  thread_id text PRIMARY KEY,
  activities_json jsonb NOT NULL,
  updated_at bigint NOT NULL
);