import fs from "node:fs/promises";
import pdfParse from "pdf-parse";

export async function parsePdfToText(filePath: string): Promise<string> {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text.replace(/\s+/g, " ").trim();
}
