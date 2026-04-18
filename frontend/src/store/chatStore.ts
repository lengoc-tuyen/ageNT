import { create } from "zustand";
import { ChatMessage } from "../types/chat";

interface ChatState {
  selectedText: string;
  documentId?: string;
  documentContext: string;
  pdfUrl: string;
  messages: ChatMessage[];
  setSelectedText: (text: string) => void;
  setDocument: (payload: { documentId: string; documentContext: string; pdfUrl: string }) => void;
  setDocumentContext: (text: string) => void;
  pushMessage: (message: ChatMessage) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  selectedText: "",
  documentContext: "",
  pdfUrl: "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
  messages: [],
  setSelectedText: (text) => set({ selectedText: text }),
  setDocument: ({ documentId, documentContext, pdfUrl }) =>
    set({ documentId, documentContext, pdfUrl, selectedText: "", messages: [] }),
  setDocumentContext: (text) => set({ documentContext: text }),
  pushMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  clearMessages: () => set({ messages: [] }),
}));
