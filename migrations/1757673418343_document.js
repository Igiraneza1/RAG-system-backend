/**
 * @param {import('node-pg-migrate').MigrationBuilder} pgm
 */
exports.up = (pgm) => {
  // Enable pgvector extension
  pgm.createExtension("vector", { ifNotExists: true });

  // Create documents table
  pgm.createTable("documents", {
    id: { type: "serial", primaryKey: true },
    filename: { type: "text", notNull: true },
    content: { type: "text", notNull: true },
    embedding: { type: "vector(768)", notNull: true }, // ✅ 768 dimensions
    created_at: { type: "timestamp", default: pgm.func("now()") },
  });
};

exports.down = (pgm) => {
  pgm.dropTable("documents");
  pgm.dropExtension("vector");
};
