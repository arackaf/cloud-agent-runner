CREATE TYPE api_key_type AS ENUM ('sandbox', 'harness', 'github', 'deployment-provider');
CREATE TYPE harness_provider AS ENUM ('codex', 'anthropic');
CREATE TYPE sandbox_provider AS ENUM (
  'vercel_token',
  'vercel_team_id',
  'vercel_project_id',
  'railway_token',
  'railway_environment_id'
);
CREATE TYPE deployment_provider AS ENUM ('cloudflare');

CREATE TABLE setup_values (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  api_key_type api_key_type NOT NULL,
  name TEXT NULL,
  harness_provider harness_provider NULL,
  sandbox_provider sandbox_provider NULL,
  deployment_provider deployment_provider NULL,
  value TEXT NOT NULL,

  CONSTRAINT setup_values_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE,
  CONSTRAINT setup_values_harness_provider_check
    CHECK ((api_key_type = 'harness') = (harness_provider IS NOT NULL)),
  CONSTRAINT setup_values_sandbox_provider_check
    CHECK ((api_key_type = 'sandbox') = (sandbox_provider IS NOT NULL)),
  CONSTRAINT setup_values_deployment_provider_check
    CHECK ((api_key_type = 'deployment-provider') = (deployment_provider IS NOT NULL))
);

CREATE INDEX setup_values_user_id_idx ON setup_values (user_id);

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

  CONSTRAINT user_thread_info_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE
);
