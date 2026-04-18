import { GoogleGenAI } from "@google/genai";

interface ExplainInput {
  selectedText: string;
  query: string;
  documentContext?: string;
}

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (client) {
    return client;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in environment");
  }

  client = new GoogleGenAI({ apiKey });
  return client;
}

function buildPrompt(input: ExplainInput): string {
  const context = input.documentContext?.trim() || "No extra document context provided.";

  return [
    "You are an academic assistant helping users understand PDF content.",
    "Explain the highlighted part using the broader document context.",
    "If context is missing, say what additional context is needed.",
    "Keep the answer concise, accurate, and beginner-friendly.",
    "",
    "[Document Context]",
    context,
    "",
    "[Highlighted Text]",
    input.selectedText,
    "",
    "[User Question]",
    input.query,
  ].join("\n");
}

export async function explainHighlightedText(input: ExplainInput): Promise<string> {
  const ai = getClient();
  const prompt = buildPrompt(input);

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const answer = response.text?.trim();
  if (!answer) {
    throw new Error("Gemini returned an empty response");
  }

  return answer;
}
