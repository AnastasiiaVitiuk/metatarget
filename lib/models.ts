import { openai } from "@ai-sdk/openai"

/**
 * Central model configuration.
 *
 * Both models run through the official OpenAI provider, which reads the
 * OPENAI_API_KEY environment variable automatically. If the key is missing or
 * a request fails, the chat and pipeline code fall back to grounded,
 * deterministic answers so the platform keeps working.
 *
 * - CHAT_MODEL:      the basic, low-cost model used for the interactive
 *                    assistant (NOT the expensive 5.x reasoning tier).
 * - REASONING_MODEL: used once per analysis to synthesize the ranking
 *                    narrative. Kept on a small, cheap model by default;
 *                    bump to "gpt-4o" here if you want richer synthesis.
 */
export const CHAT_MODEL_ID = "gpt-4o-mini"
export const REASONING_MODEL_ID = "gpt-4o-mini"

export const chatModel = () => openai(CHAT_MODEL_ID)
export const reasoningModel = () => openai(REASONING_MODEL_ID)
