import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import pdf from "pdf-parse";
import { pool } from "../db";
import { getEmbedding, generateAnswer } from "./ollamaService";


function formatEmbeddingForSQL(embedding: number[]): string {
  return `[${embedding.join(",")}]`; 
}


export async function uploadDocument(req: Request, res: Response) {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = path.join(__dirname, "../../", req.file.path);
    const pdfBuffer = fs.readFileSync(filePath);

    const pdfData = await pdf(pdfBuffer);
    const rawText = pdfData.text;
    const cleanText = rawText.replace(/\x00/g, "");

    const embedding = await getEmbedding(cleanText);
    const numericEmbedding = embedding.map(Number);
    const formatted = formatEmbeddingForSQL(numericEmbedding);

    const filename = req.file.originalname; 

    const result = await pool.query(
      "INSERT INTO documents (filename, content, embedding) VALUES ($1, $2, $3::vector) RETURNING *",
      [filename, cleanText, formatted]
    );

    res.json({ message: "Document uploaded", document: result.rows[0] });
  } catch (err: any) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message });
  }
}


export async function queryDocument(req: Request, res: Response) {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: "Question is required" });

    const qEmbedding = await getEmbedding(question);
    const numericQEmbedding = qEmbedding.map(Number);
    const formatted = formatEmbeddingForSQL(numericQEmbedding);

    const result = await pool.query(
      `SELECT id, content, embedding <#> $1::vector AS distance
       FROM documents
       ORDER BY distance
       LIMIT 3`,
      [formatted]
    );

    const context = result.rows.map((r) => r.content).join("\n---\n");
    const answer = await generateAnswer(context, question);

    res.json({ answer, documents: result.rows });
  } catch (err: any) {
    console.error("Query error:", err);
    res.status(500).json({ error: err.message });
  }
}


export async function getDocuments(req: Request, res: Response) {
  const result = await pool.query("SELECT * FROM documents ORDER BY created_at DESC");
  res.json(result.rows);
}


export async function updateDocumentById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const embedding = await getEmbedding(content);
    const numericEmbedding = embedding.map(Number);
    const formatted = formatEmbeddingForSQL(numericEmbedding);

    const result = await pool.query(
      "UPDATE documents SET content=$1, embedding=$2::vector WHERE id=$3 RETURNING *",
      [content, formatted, id]
    );

    res.json(result.rows[0]);
  } catch (err: any) {
    console.error("Update error:", err);
    res.status(500).json({ error: err.message });
  }
}


export async function deleteDocumentById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM documents WHERE id=$1", [id]);
    res.json({ message: "Deleted" });
  } catch (err: any) {
    console.error("Delete error:", err);
    res.status(500).json({ error: err.message });
  }
}
