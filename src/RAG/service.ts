import fs from "fs";
import pdfParse from "pdf-parse";
import { pool } from "../db";
import { openai } from "../RAG/openaiService";
import { chunkText } from "../util/chunker";

// ✅ CREATE — Upload & process file into chunks + embeddings
export const processFile = async (file: Express.Multer.File): Promise<void> => {
  let text = "";

  if (file.mimetype === "application/pdf") {
    const data = await pdfParse(fs.readFileSync(file.path));
    text = data.text;
  } else {
    text = fs.readFileSync(file.path, "utf-8");
  }

  fs.unlinkSync(file.path);

  const chunks = chunkText(text);

  for (const chunk of chunks) {
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: chunk,
    });

    const embedding = embeddingResponse.data[0].embedding;

    await pool.query(
      "INSERT INTO documents (content, embedding) VALUES ($1, $2)",
      [chunk, embedding]
    );
  }
};

// ✅ READ — Query similar documents using vector similarity
export const queryDocuments = async (question: string): Promise<string> => {
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: question,
  });

  const questionEmbedding = embeddingResponse.data[0].embedding;

  const result = await pool.query(
    `SELECT id, content, embedding <=> $1 AS distance
     FROM documents
     ORDER BY distance ASC
     LIMIT 3`,
    [questionEmbedding]
  );

  const context = result.rows.map((r: any) => r.content).join("\n\n");

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a helpful assistant." },
      {
        role: "user",
        content: `Use this context to answer the question:\n\n${context}\n\nQuestion: ${question}`,
      },
    ],
  });

  return completion.choices[0].message?.content ?? "No answer found";
};

// ✅ READ — Get all documents
export const getAllDocuments = async (): Promise<any[]> => {
  const result = await pool.query("SELECT id, content FROM documents ORDER BY id ASC");
  return result.rows;
};

// ✅ UPDATE — Update content + embedding
export const updateDocument = async (id: number, newContent: string): Promise<void> => {
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: newContent,
  });

  const newEmbedding = embeddingResponse.data[0].embedding;

  await pool.query(
    "UPDATE documents SET content = $1, embedding = $2 WHERE id = $3",
    [newContent, newEmbedding, id]
  );
};

// ✅ DELETE — Delete document
export const deleteDocument = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM documents WHERE id = $1", [id]);
};
