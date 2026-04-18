export interface ExplainRequestBody {
  selectedText: string;
  query: string;
  documentId?: string;
  documentContext?: string;
}

export interface ExplainResponseBody {
  answer: string;
}
