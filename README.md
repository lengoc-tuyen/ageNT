# ageNT - Context-Aware AI PDF Reader

ageNT la ung dung doc PDF theo mo hinh split-screen:
- Ben trai: PDF Viewer
- Ben phai: Chat AI

Khi nguoi dung highlight doan text trong PDF, frontend gui selectedText + query + documentContext sang backend. Backend goi Gemini de tra ve giai thich theo ngu canh toan tai lieu.

## 1) Kien truc co ban

```text
ageNT/
|-- backend/
|   |-- src/
|   |   |-- controllers/
|   |   |   `-- ai.controller.ts
|   |   |-- services/
|   |   |   `-- gemini.service.ts
|   |   |-- types/
|   |   |   `-- chat.ts
|   |   `-- index.ts
|   |-- uploads/
|   |-- .env
|   `-- .env.example
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |   |-- PDFViewer/PDFReader.tsx
|   |   |   |-- Chat/ChatPanel.tsx
|   |   |   `-- Layout/SplitLayout.tsx
|   |   |-- hooks/useGemini.ts
|   |   |-- store/chatStore.ts
|   |   |-- types/chat.ts
|   |   |-- App.tsx
|   |   |-- main.tsx
|   |   `-- index.css
|   |-- .env.example
|   `-- tailwind.config.js
`-- README.md
```

## 2) Tech stack

- Frontend: React + TypeScript + Vite + Tailwind CSS
- PDF: react-pdf-viewer + highlight plugin (selection-compatible behavior)
- Backend: Node.js + Express + TypeScript
- AI SDK: @google/genai

## 3) Step-by-step implementation guide

1. Tao split layout 50/50 trong frontend voi Grid.
2. Render PDF bang Viewer tu react-pdf-viewer.
3. Bat su kien text selection va cap nhat selectedText vao state (Zustand).
4. Upload PDF len backend, parse text de tao documentContext tu dong.
5. Tao chat sidebar, cho phep nhap query va chinh sua context neu can.
6. Gui payload selectedText/query/documentId/documentContext den POST /api/ai/explain.
7. Backend validate input, lay context tu cache (neu co), build prompt, goi Gemini model.
8. Tra ve answer cho frontend va render trong khung chat.

## 4) API contract (backend)

Endpoint:
- POST /api/ai/explain
- POST /api/files/upload

Request body:
```json
{
	"selectedText": "The highlighted text from the PDF",
	"query": "Explain this part",
	"documentId": "optional-id-from-upload",
	"documentContext": "Optional context from full document"
}
```

Response:
```json
{
	"answer": "Gemini explanation result"
}
```

Upload response:
```json
{
	"documentId": "generated-id",
	"documentContext": "parsed-text-from-pdf",
	"meta": {
		"originalName": "sample.pdf",
		"size": 12345
	}
}
```

## 5) Run project locally

Backend:
1. cd backend
2. cp .env.example .env
3. Dien GEMINI_API_KEY vao .env
4. npm install
5. npm run dev

Frontend:
1. cd frontend
2. cp .env.example .env
3. npm install
4. npm run dev

## 6) Luu y bao mat

- Khong commit file .env len git.
- Neu API key tung lo, hay rotate key ngay lap tuc.
