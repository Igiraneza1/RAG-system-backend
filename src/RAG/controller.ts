import { Request, Response } from "express";
import { 
  processFile, 
  queryDocuments, 
  getAllDocuments, 
  updateDocument, 
  deleteDocument 
} from "../RAG/service";

// 📤 CREATE — Upload & process file
export const uploadDocument = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).send("No file uploaded");
    await processFile(req.file);
    res.send("File uploaded and processed successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing file");
  }
};

// 🔍 READ — Query documents with semantic search
export const queryDocument = async (req: Request, res: Response) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).send("Question is required");
    const answer = await queryDocuments(question);
    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error answering question");
  }
};

// 📋 READ — Get all documents
export const getDocuments = async (_req: Request, res: Response) => {
  try {
    const documents = await getAllDocuments();
    res.json(documents);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching documents");
  }
};

// ✏️ UPDATE — Update document by ID
export const updateDocumentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content) return res.status(400).send("New content is required");

    await updateDocument(Number(id), content);
    res.send("Document updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating document");
  }
};

// 🗑️ DELETE — Delete document by ID
export const deleteDocumentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteDocument(Number(id));
    res.send("Document deleted successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting document");
  }
};
