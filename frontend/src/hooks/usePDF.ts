import { useState } from "react";
import { UploadPdfResponse } from "../types/chat";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export function usePDF() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadPdf(file: File): Promise<UploadPdfResponse> {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch(`${API_BASE_URL}/api/files/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || "Failed to upload PDF");
      }

      return (await response.json()) as UploadPdfResponse;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown upload error";
      setError(message);
      throw err;
    } finally {
      setUploading(false);
    }
  }

  return {
    uploadPdf,
    uploading,
    error,
  };
}
