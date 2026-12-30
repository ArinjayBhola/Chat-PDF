CREATE TABLE IF NOT EXISTS chat_context_summaries (
  chat_id uuid PRIMARY KEY REFERENCES chats(id) ON DELETE CASCADE,
  summary text NOT NULL,
  summarized_through timestamp NOT NULL,
  updated_at timestamp NOT NULL DEFAULT now()
);
