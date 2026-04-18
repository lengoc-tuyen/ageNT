import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { explainSelectionController } from "./controllers/ai.controller";
import { uploadPdfController } from "./controllers/file.controller";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const uploadDir = path.resolve(__dirname, "../uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

app.use(express.json());
app.use(cors());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "ageNT-backend" });
});

app.post("/api/ai/explain", explainSelectionController);
app.post("/api/files/upload", upload.single("pdf"), uploadPdfController);

app.listen(port, () => {
  console.log(`Backend is running on port ${port}`);
});
