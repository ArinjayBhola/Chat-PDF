export type ConversationTurn = {
  role: "user" | "assistant" | "system";
  content: string;
};

const MAX_RETRIEVAL_HISTORY_TURNS = 8;
const MAX_RETRIEVAL_QUERY_CHARS = 5000;

/** Build a bounded retrieval query that resolves short follow ups using recent chat turns. */
export function buildContextualRetrievalQuery(turns: ConversationTurn[], currentQuestion: string, earlierSummary = "") {
  const previousTurns = turns
    .filter((turn) => turn.content.trim())
    .slice(0, -1)
    .slice(-MAX_RETRIEVAL_HISTORY_TURNS)
    .map((turn) => `${turn.role === "user" ? "User" : "Assistant"}: ${turn.content.trim()}`);

  const query = [
    earlierSummary.trim() ? `Earlier conversation memory:\n${earlierSummary.trim()}` : "",
    previousTurns.length ? `Recent conversation:\n${previousTurns.join("\n")}` : "",
    `Current question:\n${currentQuestion.trim()}`,
  ].filter(Boolean).join("\n\n");

  return query.length > MAX_RETRIEVAL_QUERY_CHARS
    ? query.slice(-MAX_RETRIEVAL_QUERY_CHARS)
    : query;
}
