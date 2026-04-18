const contextCache = new Map<string, string>();

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function saveDocumentContext(context: string): string {
  const documentId = createId();
  contextCache.set(documentId, context);
  return documentId;
}

export function getDocumentContext(documentId?: string): string | undefined {
  if (!documentId) {
    return undefined;
  }

  return contextCache.get(documentId);
}
