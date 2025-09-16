import { Router } from "express";
import multer from "multer";
import {
  uploadDocument,
  queryDocument,
  getDocuments,
  updateDocumentById,
  deleteDocumentById
} from "./controller";

const router = Router();
const upload = multer({ dest: "uploads/" });

router.post("/documents/upload", upload.single("file"), uploadDocument);
router.post("/documents/query", queryDocument);
router.get("/documents", getDocuments);
router.put("/documents/:id", updateDocumentById);
router.delete("/documents/:id", deleteDocumentById);

export default router;
