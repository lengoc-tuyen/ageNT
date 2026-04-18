import { FormEvent, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { useGemini } from "../../hooks/useGemini";
import { useChatStore } from "../../store/chatStore";

function id() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function ChatPanel() {
  const {
    selectedText,
    documentId,
    documentContext,
    setDocumentContext,
    messages,
    pushMessage,
    clearMessages,
  } = useChatStore();
  const { explain, loading, error } = useGemini();
  const [query, setQuery] = useState("Explain this part");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();

    if (!selectedText.trim() || !query.trim()) {
      return;
    }

    pushMessage({
      id: id(),
      role: "user",
      content: `Q: ${query}\n\nSelected: ${selectedText}`,
    });

    try {
      const answer = await explain({
        selectedText,
        query,
        documentId,
        documentContext,
      });

      pushMessage({
        id: id(),
        role: "assistant",
        content: answer,
      });
    } catch {
      // Error is surfaced via useGemini().error.
    }
  }

  return (
    <div className="flex h-full flex-col p-4">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Context Chat</h2>
        <button
          type="button"
          onClick={clearMessages}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"
        >
          Clear
        </button>
      </header>

      <p className="mb-3 rounded-md bg-white p-3 text-sm text-slate-700 shadow-sm">
        <span className="font-semibold">Selected text:</span>{" "}
        {selectedText || "Highlight text in PDF to start"}
      </p>

      <div className="mb-3 flex-1 space-y-2 overflow-y-auto rounded-md border border-slate-200 bg-white p-3">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500">No messages yet.</p>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-lg p-4 text-sm max-w-full overflow-hidden prose prose-sm ${
              message.role === "assistant"
                ? "bg-cyan-50 text-cyan-950"
                : "bg-slate-100 text-slate-900"
            }`}
          >
            <ReactMarkdown
              remarkPlugins={[remarkMath]}
              rehypePlugins={[rehypeKatex]}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-2">
        <textarea
          value={documentContext}
          onChange={(e) => setDocumentContext(e.target.value)}
          placeholder="Optional: edit auto-extracted document context"
          className="h-20 w-full resize-none rounded-md border border-slate-300 p-2 text-sm focus:border-cyan-500 focus:outline-none"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-cyan-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !selectedText.trim()}
          className="w-full rounded-md bg-cyan-600 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? "Explaining..." : "Send to Gemini"}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}
