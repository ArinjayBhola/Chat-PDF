import { accountStream } from "@/lib/account-stream";
import { recordModelUsage, recordProviderError } from "@/lib/analytics";
import { getContext } from "@/lib/context";
import { db } from "@/lib/db";
import { chats, messages as _messages } from "@/lib/db/schema";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { streamText, generateText, convertToModelMessages, smoothStream, UIMessage, createUIMessageStreamResponse } from "ai";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import Exa from "exa-js";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const runtime = "nodejs";

const FORMATTING_INSTRUCTIONS = `
FORMATTING:
- Use standard Markdown for headings, lists, emphasis, and links.
- Do not use LaTeX or math delimiters ($...$, $$...$$, \\(...\\), or \\[...\\]) for ordinary prose, route descriptions, distances, units, or symbols.
- Write arrows directly as Unicode symbols (→, ←, ↔) instead of LaTeX commands such as \\rightarrow.
- Use LaTeX only when the user asks for an actual mathematical formula or derivation.
`;

const exa = new Exa(process.env.EXA_API_KEY as string);

// Cache Gemini availability across requests so we don't pay for a full "ping"
// round-trip before every message. We only re-probe once the cache goes stale.
const GEMINI_HEALTH_TTL_MS = 60_000;
let geminiHealthyUntil = 0;

async function isGeminiHealthy(): Promise<boolean> {
  if (Date.now() < geminiHealthyUntil) return true;
  try {
    await generateText({
      model: google("gemini-2.5-flash"),
      prompt: "ping",
      // AI SDK v5+ renamed maxTokens -> maxOutputTokens. The old key was
      // silently ignored, so the probe was generating a full-length reply and
      // burning quota. Cap it to 1 token.
      maxOutputTokens: 1,
      maxRetries: 0,
    } as any);
    geminiHealthyUntil = Date.now() + GEMINI_HEALTH_TTL_MS;
    return true;
  } catch (e) {
    await recordProviderError("google", "gemini-2.5-flash", "health_probe", e);
    console.warn("[MODEL_STATS] Gemini health probe failed:", e instanceof Error ? e.message : e);
    geminiHealthyUntil = 0;
    return false;
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const { messages, chatId, body } = await req.json();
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

  // Persist the user's message; this is independent of building the prompt
  // context, so run them concurrently instead of blocking the stream on the
  // DB write first.
  const saveUserMessage = db.insert(_messages).values({
    id: crypto.randomUUID(),
    chatsId: chatId,
    content: lastText,
    createdAt: new Date(),
    role: "user",
    senderId: session?.user?.id,
    senderName: session?.user?.name || "Collaborator",
  });

  let promptContent = "";

  if (webSearch) {
    const [, result] = await Promise.all([
      saveUserMessage,
      exa.searchAndContents(lastText, {
        type: "neural",
        useAutoprompt: true,
        numResults: 3,
        text: true,
      }),
    ]);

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
    const [, context] = await Promise.all([
      saveUserMessage,
      getContext(lastText.replace(/\n/g, " "), fileKey),
    ]);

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
  // context + every past message) grows unbounded — slower responses and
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
  // Manual fallback for streaming
  try {
    // UNCOMMENT THE LINE BELOW TO TEST GROQ FALLBACK
    // throw new Error("Simulated Gemini Failure for testing fallback");

    // Use a cached health check instead of probing Gemini on every request.
    if (!(await isGeminiHealthy())) {
      throw new Error("Gemini unavailable (cached health check)");
    }

    const result = streamText({
      abortSignal: live.signal,
      onAbort: () => { live.dispose(); },
      model: google("gemini-2.5-flash"),
      onError: async ({ error }) => { live.dispose(); await recordProviderError("google", "gemini-2.5-flash", "chat", error); },
      system: promptContent,
      messages: coreMessages,
      maxRetries: 0,
      maxOutputTokens: 1500,
      experimental_transform: smoothStream(),
      async onFinish({ text }) {
        live.dispose();
        await saveMessageToDb(chatId, text, "system");
          await recordModelUsage(session!.user.id, "gemini-2.5-flash", "chat");
      },
    });

    // streamText resolves before the model finishes, so a Gemini failure that
    // happens mid-stream lands here (in the response stream) rather than in the
    // catch below. Surface it as readable text instead of a silently broken
    // stream. (Provider errors before any token still hit the catch/Groq path.)
    return result.toUIMessageStreamResponse({
      onError: (error) => {
        console.warn("!!! GEMINI STREAM ERROR !!!", error instanceof Error ? error.message : error);
        return "⚠️ The response was interrupted. Please resend your message.";
      },
    });
  } catch (e) {
    if (live.signal.aborted) {live.dispose();return new NextResponse(null,{status:401});}
    console.warn("!!! GEMINI FAILURE !!!", e instanceof Error ? e.message : e);
    console.log("[MODEL_STATS] Falling back to Groq Llama 3.3...");
    try {
      const result = streamText({
      abortSignal: live.signal,
      onAbort: () => { live.dispose(); },
        model: groq("llama-3.3-70b-versatile"),
      onError: async ({ error }) => { live.dispose(); await recordProviderError("groq", "llama-3.3-70b-versatile", "chat", error); },
        system: promptContent,
        messages: coreMessages,
        maxOutputTokens: 1500,
        experimental_transform: smoothStream(),
        async onFinish({ text }) {
        live.dispose();
          await saveMessageToDb(chatId, text, "system");
            await recordModelUsage(session!.user.id, "llama-3.3-70b-versatile", "chat");
        },
      });
      console.log("[MODEL_STATS] Groq stream initialized successfully.");
      return result.toUIMessageStreamResponse({
        onError: (error) => {
          console.error("[MODEL_STATS] Groq stream error:", error instanceof Error ? error.message : error);
          return "⚠️ AI service is currently unavailable. Please try again later.";
        },
      });
    } catch (groqError) {
      live.dispose();
      console.error("[MODEL_STATS] FATAL: Groq fallback also failed!", groqError);
      return createUIMessageStreamResponse({
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [{ type: "text", text: "⚠️ AI service is currently unavailable. Please try again later." }],
      } as any);
    }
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
