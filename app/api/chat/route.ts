import { accountStream } from "@/lib/account-stream";
import { recordGroqRateLimitSnapshot, recordModelUsage, recordProviderError, recordProviderRequest, recordProviderRequestTokens } from "@/lib/analytics";
import { getContext } from "@/lib/context";
import { db } from "@/lib/db";
import { chats, messages as _messages } from "@/lib/db/schema";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText, generateText, convertToModelMessages, smoothStream, UIMessage } from "ai";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import Exa from "exa-js";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { getModelProviderOrder, PROVIDER_MODELS } from "@/lib/model-routing";

export const runtime = "nodejs";

const FORMATTING_INSTRUCTIONS = `
FORMATTING:
- Use standard Markdown for headings, lists, emphasis, and links.
- Do not use LaTeX or math delimiters ($...$, $$...$$, \\(...\\), or \\[...\\]) for ordinary prose, route descriptions, distances, units, or symbols.
- Write ordinary symbols directly as Unicode characters instead of LaTeX commands.
- Use LaTeX only when the user asks for an actual mathematical formula or derivation.
`;

const exa = new Exa(process.env.EXA_API_KEY as string);
function getOpenRouterModel(modelName: string) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not configured");
  return createOpenRouter({ apiKey })(modelName);
}

function providerAnalyticsName(provider: "gemini" | "groq" | "openrouter") {
  return provider === "gemini" ? "google" : provider;
}

// Cache Gemini availability across requests so we don't pay for a full "ping"
// round-trip before every message. We only re-probe once the cache goes stale.
const GEMINI_HEALTH_TTL_MS = 60_000;
let geminiHealthyUntil = 0;

async function isGeminiHealthy(): Promise<boolean> {
  if (Date.now() < geminiHealthyUntil) return true;
  try {
    const requestId = await recordProviderRequest("gemini", PROVIDER_MODELS.gemini.modelId, "health_probe");
    const result = await generateText({
      model: google(PROVIDER_MODELS.gemini.modelId),
      prompt: "ping",
      // AI SDK v5+ renamed maxTokens -> maxOutputTokens. The old key was
      // silently ignored, so the probe was generating a full-length reply and
      // burning quota. Cap it to 1 token.
      maxOutputTokens: 1,
      maxRetries: 0,
    } as any);
    await recordProviderRequestTokens(requestId, result.usage.inputTokens, result.usage.outputTokens);
    geminiHealthyUntil = Date.now() + GEMINI_HEALTH_TTL_MS;
    return true;
  } catch (e) {
    await recordProviderError("google", PROVIDER_MODELS.gemini.modelId, "health_probe", e);
    console.warn("[MODEL_STATS] Gemini health probe failed:", e instanceof Error ? e.message : e);
    geminiHealthyUntil = 0;
    return false;
  }
}

async function handleChatRequest(req: Request) {
  const session = await getServerSession(authOptions);
  const { messages, chatId, body, trigger } = await req.json();
  const { webSearch } = body;
  const _chats = await db.select().from(chats).where(eq(chats.id, chatId));
  if (_chats.length != 1) {
    return NextResponse.json({ error: "chat not found" }, { status: 404 });
  }

  const chat = _chats[0];

  // Permission Check
  const isOwner = session?.user?.id === chat.userId;
  const isCollaborator = chat.isShared === "true" && chat.sharePermission === "edit" && !!session?.user?.id;

  if (!isOwner && !isCollaborator) {
    return NextResponse.json({ error: "Unauthorized to chat" }, { status: 403 });
  }

  const fileKey = chat.fileKey;
  const lastMessage = messages[messages.length - 1];
  const lastText = lastMessage.parts[0].text;
  const providerOrderPromise = getModelProviderOrder();
  // Start the Gemini readiness probe alongside retrieval when Gemini is first,
  // so its round-trip does not add to the document lookup time.
  const geminiHealthPromise = providerOrderPromise.then((order) =>
    order[0] === "gemini" ? isGeminiHealthy() : Promise.resolve(null),
  );

  // Persist the user's prompt and retrieve context concurrently. Wait for both
  // results before proceeding so failed requests still retain the prompt.
  const saveUserMessage = trigger === "regenerate-message"
    ? Promise.resolve()
    : db.insert(_messages).values({
      id: crypto.randomUUID(),
      chatsId: chatId,
      content: lastText,
      createdAt: new Date(),
      role: "user",
      senderId: session?.user?.id,
      senderName: session?.user?.name || "Collaborator",
    });
  const retrieval = webSearch
    ? exa.searchAndContents(lastText, {
        type: "neural",
        useAutoprompt: true,
        numResults: 3,
        text: true,
      })
    : getContext(lastText.replace(/\n/g, " "), fileKey);
  const [saveResult, retrievalResult] = await Promise.allSettled([saveUserMessage, retrieval]);
  if (saveResult.status === "rejected") throw saveResult.reason;
  if (retrievalResult.status === "rejected") throw retrievalResult.reason;

  let promptContent = "";
  if (webSearch) {
    const result = retrievalResult.value as Awaited<ReturnType<typeof exa.searchAndContents>>;

    const searchContext = result.results
      .map((r: any) => `Title: ${r.title}\nURL: ${r.url}\nContent: ${r.text}`)
      .join("\n\n");

    promptContent = `You are a direct and concise AI assistant.${FORMATTING_INSTRUCTIONS}
      Answer the user's question immediately without any conversational filler, greetings, or praise.
      Only provide the requested information using the search results.
      Always cite your sources if possible based on the provided URL links.

      START WEB SEARCH RESULTS
      ${searchContext}
      END WEB SEARCH RESULTS
      `;
  } else {
    const context = retrievalResult.value as string;

    promptContent = `You are a helpful and expert AI assistant.${FORMATTING_INSTRUCTIONS}
      
      Your primary goal is to answer the user's questions using the provided CONTEXT BLOCK below.
      
      INSTRUCTIONS:
      1. Always check the CONTEXT BLOCK first for relevant information.
      2. If the answer is found in the context, prioritize that information.
      3. If the answer is NOT in the context, use your own extensive knowledge to provide a helpful and accurate response. 
      4. When starting a response based on your own knowledge (because it's not in the context), you can briefly mention that you're providing general information.
      5. Be direct and concise. Avoid conversational filler, greetings, or praise unless necessary for clarity.
      6. If asked to "build" or provide code for something mentioned in the file, use the internal details if available; otherwise, provide a high-quality general solution.

      START CONTEXT BLOCK
      ${context}
      END OF CONTEXT BLOCK
      `;
  }

  const prompt = {
    role: "system",
    content: promptContent,
  };

  // Only send the tail of the conversation to the model. The client's useChat
  // posts the entire history every turn, so without a cap the prompt (system
  // context plus every past message grows unbounded, making responses slower
  // hitting provider rate limits far sooner. The retrieval CONTEXT BLOCK
  // carries the document knowledge, so a short recent window is enough.
  const MAX_HISTORY_MESSAGES = 10;
  const recentMessages = messages.slice(-MAX_HISTORY_MESSAGES);

  const conversationMessages: UIMessage[] = recentMessages.map((m: any) => {
    if (m.parts) return m;

    return {
      role: m.role,
      id: m.id,
      parts: [{ type: "text", text: m.content }],
    };
  });

  // Pre-convert messages once
  const coreMessages = await convertToModelMessages(conversationMessages);

  const live=accountStream(session!.user.id,req.signal);
  // Provider priority is read from the admin-managed setting for each request.
  // A failure after streaming has begun remains a stream error because switching
  // providers mid-response would duplicate or corrupt the assistant message.
  const providerOrder = await providerOrderPromise;
  let lastError: unknown;
  for (const provider of providerOrder) {
    const modelName = PROVIDER_MODELS[provider].modelId;
    try {
      if (provider === "gemini") {
        const healthy = provider === providerOrder[0]
          ? await geminiHealthPromise
          : await isGeminiHealthy();
        if (!healthy) throw new Error("Gemini unavailable (cached health check)");
      }
      const requestIdPromise = recordProviderRequest(provider, modelName, "chat");
      const result = streamText({
        abortSignal: live.signal,
        onAbort: () => { live.dispose(); },
        model: provider === "gemini" ? google(modelName) : provider === "groq" ? groq(modelName) : getOpenRouterModel(modelName),
        onError: async ({ error }) => {
          live.dispose();
          await recordProviderError(providerAnalyticsName(provider), modelName, "chat", error);
        },
        system: promptContent,
        messages: coreMessages,
        maxRetries: 0,
        maxOutputTokens: 4096,
        experimental_transform: smoothStream(),
        async onFinish({ text, usage, finishReason, response }) {
          live.dispose();
          if (provider === "groq") {
            const headerMap = response.headers ? Object.fromEntries(Object.entries(response.headers).map(([key, value]) => [key.toLowerCase(), value])) : undefined;
            await recordGroqRateLimitSnapshot(headerMap);
          }
          await recordProviderRequestTokens(await requestIdPromise, usage.inputTokens, usage.outputTokens);
          const savedText = finishReason === "length"
            ? `${text}\n\n> This response reached the model’s output limit and may be incomplete. Ask me to continue.`
            : text;
          await saveMessageToDb(chatId, savedText, "system");
          await recordModelUsage(session!.user.id, provider === "openrouter" ? `openrouter/${modelName}` : modelName, "chat");
        },
      });
      return result.toUIMessageStreamResponse({
        onError: (error) => {
          console.error(`${provider} stream error:`, error instanceof Error ? error.message : error);
          return "The response was interrupted. Please resend your message.";
        },
      });
    } catch (error) {
      if (live.signal.aborted) { live.dispose(); return new NextResponse(null, { status: 401 }); }
      lastError = error;
      await recordProviderError(providerAnalyticsName(provider), modelName, "chat", error);
      console.warn(`${provider} failed before the chat stream started; trying next configured provider`, error);
    }
  }
  live.dispose();
  console.error("All configured providers failed for chat", lastError);
  return NextResponse.json({ error: "AI service is currently unavailable. Please try again." }, { status: 503 });
}

export async function POST(req: Request) {
  try {
    return await handleChatRequest(req);
  } catch (error) {
    console.error("Chat request failed before a response stream was returned", error);
    return NextResponse.json({ error: "Your message could not be completed. Please try again." }, { status: 500 });
  }
}

async function saveMessageToDb(chatId: string, content: string, role: "user" | "system") {
  await db.insert(_messages).values({
    id: crypto.randomUUID(),
    chatsId: chatId,
    content: content,
    createdAt: new Date(),
    role: role,
  });
}
