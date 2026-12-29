CREATE TABLE IF NOT EXISTS provider_request_usage (
  id uuid PRIMARY KEY,
  provider text NOT NULL,
  model text NOT NULL,
  feature text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS provider_request_usage_created_model_idx ON provider_request_usage(created_at, model);
