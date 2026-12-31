CREATE TYPE api_key_type AS ENUM ('sandbox', 'harness', 'github', 'deployment-provider');
CREATE TYPE harness_provider AS ENUM ('codex', 'anthropic');
CREATE TYPE deployment_provider AS ENUM ('cloudflare');
CREATE TYPE sandbox_type AS ENUM ('railway', 'vercel');

CREATE TABLE api_keys (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  api_key_type api_key_type NOT NULL,
  name TEXT NULL,
  harness_provider harness_provider NULL,
  deployment_provider deployment_provider NULL,
  value TEXT NOT NULL,

  CONSTRAINT api_keys_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE,
  CONSTRAINT api_keys_harness_provider_check
    CHECK ((api_key_type = 'harness') = (harness_provider IS NOT NULL)),
  CONSTRAINT api_keys_deployment_provider_check
    CHECK ((api_key_type = 'deployment-provider') = (deployment_provider IS NOT NULL))
);

CREATE INDEX api_keys_user_id_idx ON api_keys (user_id);

CREATE TABLE vercel_setup (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NULL,
  vercel_token TEXT NOT NULL,
  vercel_team_id TEXT NOT NULL,
  vercel_project_id TEXT NOT NULL,

  CONSTRAINT vercel_setup_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE
);

CREATE TABLE railway_setup (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NULL,
  railway_token TEXT NOT NULL,
  railway_environment_id TEXT NOT NULL,

  CONSTRAINT railway_setup_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE
);

CREATE TABLE github_repositories (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  owner TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,

  CONSTRAINT github_repositories_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE,
  CONSTRAINT github_repositories_user_id_owner_name_key
    UNIQUE (user_id, owner, name)
);

CREATE TABLE cloudflare_bindings (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  github_repo INT NOT NULL,
  worker_id TEXT NOT NULL,

  CONSTRAINT cloudflare_bindings_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE,
  CONSTRAINT cloudflare_bindings_github_repo_fkey
    FOREIGN KEY (github_repo) REFERENCES github_repositories (id) ON DELETE CASCADE
);

CREATE TABLE user_thread_info (
  thread_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NULL,
  sandbox_type sandbox_type NOT NULL,
  sandbox_credentials JSON NOT NULL,
  harness_provider harness_provider NOT NULL,
  harness_api_key TEXT NOT NULL,
  github_token TEXT NOT NULL,
  github_repositories TEXT[] NOT NULL,

  CONSTRAINT user_thread_info_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE
);

CREATE TABLE chat_activities (
  thread_id text PRIMARY KEY,
  activities_json jsonb NOT NULL,
  updated_at bigint NOT NULL
);