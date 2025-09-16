import swaggerJSDoc from "swagger-jsdoc";
import path from "path";

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "RAG API",
      version: "1.0.0",
      description: "API documentation for the RAG system",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
  },
  apis: [
    path.join(__dirname, "RAG/path.yaml"),
    path.join(__dirname, "RAG/schema.yaml"),
  ],
});

export default swaggerSpec;
