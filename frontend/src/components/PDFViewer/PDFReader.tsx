import { Worker, Viewer, Plugin, PluginFunctions } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { ChangeEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.js?url";
import { usePDF } from "../../hooks/usePDF";
import { useChatStore } from "../../store/chatStore";

export default function PDFReader() {
  const viewerRef = useRef<HTMLDivElement>(null);
  const currentObjectUrlRef = useRef<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const { uploadPdf, uploading, error } = usePDF();
  const pdfUrl = useChatStore((state) => state.pdfUrl);
  const setDocument = useChatStore((state) => state.setDocument);
  const setSelectedText = useChatStore((state) => state.setSelectedText);

  const [jumpPage, setJumpPage] = useState("");
  
  const pluginFunctionsRef = useRef<PluginFunctions | null>(null);
  const jumpPlugin: Plugin = useMemo(
    () => ({
      install: (pluginFunctions: PluginFunctions) => {
        pluginFunctionsRef.current = pluginFunctions;
      },
    }),
    []
  );

  useEffect(() => {
    return () => {
      if (currentObjectUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
      }
    };
  }, []);

  function captureSelectedText() {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim() || "";
    if (!selectedText) {
      return;
    }

    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const ancestor = range?.commonAncestorContainer;

    if (viewerRef.current && ancestor instanceof Node && viewerRef.current.contains(ancestor)) {
      setSelectedText(selectedText);
    }
  }

  function handleJump(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && jumpPage) {
      const pageIndex = parseInt(jumpPage, 10) - 1;
      if (!isNaN(pageIndex) && pageIndex >= 0) {
        if (pluginFunctionsRef.current) {
          pluginFunctionsRef.current.jumpToPage(pageIndex);
          setJumpPage("");
        }
      }
    }
  }

  async function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) {
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setLocalError("Please upload a valid PDF file.");
      return;
    }

    setLocalError(null);
    const objectUrl = URL.createObjectURL(selectedFile);

    try {
      const data = await uploadPdf(selectedFile);

      if (currentObjectUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
      }
      currentObjectUrlRef.current = objectUrl;

      setDocument({
        documentId: data.documentId,
        documentContext: data.documentContext.slice(0, 6000),
        pdfUrl: objectUrl,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not upload PDF";
      setLocalError(message);
      URL.revokeObjectURL(objectUrl);
    }
  }

  return (
    <div className="h-full p-3">
      <div className="mb-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-slate-600">
          Upload a PDF, highlight text text to ask AI.
        </p>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <input
            type="number"
            min="1"
            placeholder="Page + Enter"
            value={jumpPage}
            onChange={(e) => setJumpPage(e.target.value)}
            onKeyDown={handleJump}
            title="Type page number and press Enter"
            className="w-[110px] rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-cyan-500"
          />
          <label className="inline-flex shrink-0 cursor-pointer items-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100">
            <input type="file" accept="application/pdf" className="hidden" onChange={onUpload} />
            {uploading ? "Uploading..." : "Upload PDF"}
          </label>
        </div>
      </div>
      {(localError || error) && (
        <p className="mb-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {localError || error}
        </p>
      )}
      <div
        ref={viewerRef}
        onMouseUp={captureSelectedText}
        className="h-[calc(100%-4rem)] overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shadow-sm flex flex-col items-center justify-center p-4 text-center"
      >
        {pdfUrl ? (
          <div className="h-full w-full bg-white">
            <Worker workerUrl={workerUrl}>
              <Viewer
                fileUrl={pdfUrl}
                plugins={[jumpPlugin]}
                transformGetDocumentParams={(options) => ({
                  ...options,
                  // 0 = errors only. Suppresses noisy TT warnings for some PDFs.
                  verbosity: 0,
                })}
                renderError={(error) => (
                  <div className="m-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    Could not render this PDF: {error.message}
                  </div>
                )}
              />
            </Worker>
          </div>
        ) : (
          <div className="text-slate-400 flex flex-col items-center justify-center h-full">
            <p>No PDF loaded.</p>
            <p className="text-sm">Please upload a PDF to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
}
