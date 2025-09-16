import { Pool } from "pg";
import pgvector from "pgvector/pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD || undefined,
  port: Number(process.env.DB_PORT) || 5432,
});

pool.on("connect", async (client) => {
  try {
    await pgvector.registerTypes(client);
    console.log("✅ pgvector types registered");
  } catch (err) {
    console.error("⚠️ Failed to register pgvector types:", err);
  }
});

pool
  .connect()
  .then((client) => {
    console.log("✅ Database connected successfully");
    client.release();
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err.message);
    process.exit(1);
  });
