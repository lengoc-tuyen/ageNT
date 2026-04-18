import { Request, Response } from "express";
import { getDocumentContext } from "../services/context-cache.service";
import { explainHighlightedText } from "../services/gemini.service";
import { ExplainRequestBody } from "../types/chat";

export async function explainSelectionController(
  req: Request<{}, {}, ExplainRequestBody>,
  res: Response,
): Promise<void> {
  try {
    const { selectedText, query, documentId, documentContext } = req.body;

    if (!selectedText?.trim()) {
      res.status(400).json({ error: "selectedText is required" });
      return;
    }

    if (!query?.trim()) {
      res.status(400).json({ error: "query is required" });
      return;
    }

    const mergedContext = documentContext || getDocumentContext(documentId);

    const answer = await explainHighlightedText({
      selectedText: selectedText.trim(),
      query: query.trim(),
      documentContext: mergedContext,
    });

    res.status(200).json({ answer });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
}
