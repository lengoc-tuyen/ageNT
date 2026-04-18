import fs from "node:fs/promises";
import { Request, Response } from "express";
import { saveDocumentContext } from "../services/context-cache.service";
import { parsePdfToText } from "../utils/pdf-parser";

export async function uploadPdfController(req: Request, res: Response): Promise<void> {
  const uploadedFile = req.file;

  if (!uploadedFile) {
    res.status(400).json({ error: "PDF file is required" });
    return;
  }

  try {
    const parsedText = await parsePdfToText(uploadedFile.path);

    if (!parsedText) {
      res.status(400).json({ error: "Could not extract text from this PDF" });
      return;
    }

    const documentContext = parsedText.slice(0, 50000);
    const documentId = saveDocumentContext(documentContext);

    res.status(200).json({
      documentId,
      documentContext,
      meta: {
        originalName: uploadedFile.originalname,
        size: uploadedFile.size,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  } finally {
    await fs.unlink(uploadedFile.path).catch(() => undefined);
  }
}
