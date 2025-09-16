import express from "express";
import dotenv from "dotenv";
import ragRoutes from "./RAG/route";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger/swagger";
import "./db";

dotenv.config();
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount RAG API
app.use("/", ragRoutes);

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📄 Swagger at http://localhost:${PORT}/api-docs`);
});
