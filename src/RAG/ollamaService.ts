

export interface EmbeddingResponse {
  embedding?: number[];
  data?: { embedding: number[] }[];
  embeddings?: number[][];
  model?: string;
}


export async function getEmbedding(text: string): Promise<number[]> {
  if (!text || !text.trim()) {
    throw new Error("No text provided for embedding");
  }

  const endpoints = ["embeddings", "embed"];
  let embedding: number[] = [];
  let lastResponse: any = null;

  for (const endpoint of endpoints) {
    const response = await fetch(`http://localhost:11434/api/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "nomic-embed-text:latest",
        input: text
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Embedding request failed (${endpoint}): ${errorText}`);
    }

    const data = (await response.json()) as EmbeddingResponse;
    lastResponse = data;

    embedding =
      data.embeddings?.[0] ??
      data.data?.[0]?.embedding ??
      data.embedding ??
      [];

    if (embedding.length > 0) break;
  }

  if (!Array.isArray(embedding) || embedding.length === 0) {
    console.error("Invalid embedding response from Ollama:", lastResponse);
    throw new Error("Failed to generate embedding (empty array)");
  }

  return embedding;
}


export async function generateAnswer(
  context: string,
  question: string
): Promise<string> {
  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "mistral:7b-instruct-q4_K_M",
      prompt: `Use this context to answer the question:\n\n${context}\n\nQuestion: ${question}`
    })
  });

  if (!response.ok || !response.body) {
    const errorText = await response.text();
    throw new Error(`Answer request failed: ${errorText}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let answer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });

    for (const line of chunk.trim().split("\n")) {
      if (!line) continue;
      try {
        const json = JSON.parse(line) as { response?: string };
        if (json.response) answer += json.response;
      } catch {
      }
    }
  }

  return answer.trim();
}
