CREATE TYPE api_key_type AS ENUM ('sandbox', 'harness', 'github', 'deployment-provider');
CREATE TYPE harness_provider AS ENUM ('codex');
CREATE TYPE sandbox_provider AS ENUM ('vercel', 'railway');
CREATE TYPE deployment_provider AS ENUM ('cloudflare');

CREATE TABLE api_keys (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  api_key_type api_key_type NOT NULL,
  harness_provider harness_provider NULL,
  sandbox_provider sandbox_provider NULL,
  deployment_provider deployment_provider NULL,
  value TEXT NOT NULL,

  CONSTRAINT api_keys_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE,
  CONSTRAINT api_keys_harness_provider_check
    CHECK ((api_key_type = 'harness') = (harness_provider IS NOT NULL)),
  CONSTRAINT api_keys_sandbox_provider_check
    CHECK ((api_key_type = 'sandbox') = (sandbox_provider IS NOT NULL)),
  CONSTRAINT api_keys_deployment_provider_check
    CHECK ((api_key_type = 'deployment-provider') = (deployment_provider IS NOT NULL))
);

CREATE INDEX api_keys_user_id_idx ON api_keys (user_id);
