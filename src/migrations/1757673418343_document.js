/**
 * @param {import('node-pg-migrate').MigrationBuilder} pgm
 */
exports.up = (pgm) => {
  // Enable pgvector extension
  pgm.createExtension("vector", { ifNotExists: true });

  // Create documents table
  pgm.createTable("documents", {
    id: "id",
    content: { type: "text", notNull: true },
    embedding: { type: "vector(1536)", notNull: true },
    created_at: { type: "timestamp", default: pgm.func("now()") },
  });
};

exports.down = (pgm) => {
  pgm.dropTable("documents");
  pgm.dropExtension("vector");
};
