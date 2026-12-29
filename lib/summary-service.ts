import { downloadFromS3 } from "./s3-server";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { generateObject } from "ai";
import { z } from "zod";
import { extractText } from "./text-extractor";
import { getFileCategory } from "./file-utils";
import { getModelProviderOrder } from "./model-routing";
import { PROVIDER_MODELS } from "./model-routing";
import { recordProviderRequest, recordProviderRequestTokens } from "./analytics";

// Schema for the structured output we want from Gemini
const SummarySchema = z.object({
  summary: z.string().describe("A concise 3-5 line summary of the document."),
  suggestedQuestions: z
    .array(z.string())
    .length(5)
    .describe("5 high-quality, context-aware questions based on the document content."),
});

export async function generateSummaryAndQuestions(file_key: string) {
  try {
    console.log("Generating summary and questions for", file_key);
    // 1. Download file
    const file_name = await downloadFromS3(file_key);
    if (!file_name) {
      throw new Error("Failed to download file from S3");
    }

    // 2. Extract text using unified extractor
    const pages = await extractText(file_name);
    const fileCategory = getFileCategory(file_key);

    // Concatenate text from all pages
    let fullText = pages.map((p) => p.pageContent).join("\n");
    if (fullText.length > 50000) {
        fullText = fullText.substring(0, 50000) + "...(truncated)";
    }

    // 3. Generate summary and questions using the admin-configured provider order.
    const prompt = `
        You are an intelligent document assistant.
        Analyze the following text extracted from a ${fileCategory} file.

        1. Generate a concise summary (3-5 lines) that captures the main idea.
        2. Generate exactly 5 relevant, high-quality questions that a user might ask about this document.

        DOCUMENT TEXT:
        ${fullText}
      `;
    let object: z.infer<typeof SummarySchema> | undefined;
    let lastError: unknown;
    for (const provider of await getModelProviderOrder()) {
      try {
        const modelName = PROVIDER_MODELS[provider].modelId;
        const requestId = await recordProviderRequest(provider, modelName, "summary");
        const result = await generateObject({
          model: provider === "gemini" ? google(modelName) : groq(modelName),
          schema: SummarySchema,
          prompt,
          maxRetries: 0,
        });
        await recordProviderRequestTokens(requestId, result.usage.inputTokens, result.usage.outputTokens);
        object = result.object;
        break;
      } catch (error) {
        lastError = error;
        console.warn(`${provider} failed to generate document summary; trying configured fallback`, error);
      }
    }
    if (!object) throw lastError || new Error("No configured model provider returned a summary");

    return object;

  } catch (error) {
    console.error("Error generating summary:", error);
    // Return nulls so we don't block the whole flow if this fails
    return { summary: null, suggestedQuestions: [] };
  }
}
