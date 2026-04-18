export interface ExplainRequest {
  selectedText: string;
  query: string;
  documentId?: string;
  documentContext?: string;
}

export interface ExplainResponse {
  answer: string;
}

export interface UploadPdfResponse {
  documentId: string;
  documentContext: string;
  meta: {
    originalName: string;
    size: number;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}
