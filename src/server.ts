import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import documentRoutes from "./RAG/route"; // your routes file
import "./db"; // initialize DB connection

dotenv.config();

const app = express();

// 🔧 Middlewares
app.use(cors());               // allow cross-origin requests
app.use(morgan("dev"));        // log requests to console
app.use(express.json());       // parse JSON request bodies

// 📦 Routes
app.use("/rag", documentRoutes);

// ⚠️ 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ⚡ Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("❌ Server error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

// 🚀 Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
