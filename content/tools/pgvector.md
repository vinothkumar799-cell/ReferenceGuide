---
title: pgvector
category: Infrastructure
difficulty: Intermediate
---

## What It Is

pgvector is an **open-source PostgreSQL extension** that adds vector similarity search capabilities directly to your existing Postgres database. It introduces a `vector` data type, specialized index types (IVFFlat and HNSW), and distance operators for cosine, L2 (Euclidean), and inner product similarity. Instead of running a separate vector database (Pinecone, Weaviate, Qdrant) alongside Postgres, pgvector lets you store embeddings in the same database as your application data — enabling hybrid queries that combine vector search with SQL filters, joins, and transactions.

The extension implements exact nearest-neighbor search (via sequential scan) and approximate nearest-neighbor (ANN) search via indexes. It supports up to 2,000 dimensions per vector, configurable list sizes for IVFFlat, and HNSW for higher recall at the cost of build time.

## Key Concepts

**Vector columns** are created by adding a column of type `vector(n)` where `n` is the number of dimensions. For example, `CREATE TABLE documents (id SERIAL, content TEXT, embedding vector(1536));` stores a 1536-dimensional embedding (the default for OpenAI `text-embedding-3-small`) alongside the source text.

**Indexes** accelerate similarity search. **IVFFlat** (Inverted File with Flat Compression) partitions vectors into lists; at query time, only the nearest lists are searched. It requires a training step (`CREATE INDEX ... WITH (lists = 100)`) and is fast to build but has lower recall for high-dimensional data. **HNSW** (Hierarchical Navigable Small World) builds a multi-layer graph structure — it is slower to build and uses more memory but offers better recall and faster query times. Choose IVFFlat for speed of build on large datasets; choose HNSW for query performance and recall.

**Similarity search** is performed with distance operators: `<->` for L2 distance, `<=>` for cosine distance, `<#>` for inner product. A typical query: `SELECT * FROM documents ORDER BY embedding <=> '[0.1, 0.2, ...]' LIMIT 10`. An index must match the operator used in queries (e.g., a cosine-distance index only accelerates `<=>` queries).

**Hybrid search** combines vector similarity with traditional SQL filters: `SELECT * FROM documents WHERE category = 'research' ORDER BY embedding <=> '[0.1, ...]' LIMIT 10`. The vector index is filtered first, then SQL conditions are applied. For more sophisticated hybrid search (e.g., BM25 + vector), use pgvector with pg_search or implement reciprocal rank fusion (RRF) in application code.

**Embeddings storage** is straightforward: insert rows with the embedding column alongside metadata. pgvector handles storage efficiently using 4-byte float per dimension, or 2-byte half-float with `vector(1536, halfvec)` for memory-constrained scenarios.

## When to Use It

Use pgvector when building **RAG (Retrieval-Augmented Generation) applications** on top of an existing PostgreSQL database — you avoid the operational complexity of a separate vector store. It is ideal for semantic search over your own documents (support docs, knowledge bases, product catalogs), recommendation systems (find similar items by embedding distance), and any scenario requiring **combined SQL + vector queries** (e.g., "find similar articles published in the last 30 days in the 'engineering' category"). Avoid it if you need specialized vector database features (distributed indexing, real-time streaming ingestion, multi-tenancy at extreme scale) — in those cases, consider Pinecone, Weaviate, or Qdrant.
