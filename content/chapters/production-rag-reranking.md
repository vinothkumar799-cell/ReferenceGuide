---
title: Production RAG & Re-ranking
subtitle: Hybrid search, GraphRAG, and layout-aware PDF ingestion
description: Implement professional retrieval architectures featuring hybrid keyword-vector search, reciprocal rank fusion, graph-database mappings, and hierarchical document parsers.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapters 1-16 completed
learningObjectives:
  - Configure a hybrid retrieval pipeline using BM25 and Dense Embeddings
  - Calculate Reciprocal Rank Fusion (RRF) scores to merge search ranks
  - Integrate a Cross-Encoder Re-ranker model for precise top-K filtering
  - Model entity-relationship structures for GraphRAG using a graph database
  - Build layout-aware PDF ingestion flows with parent-child chunk relations
keyConcepts:
  - Vector vs Keyword Retrieval
  - Reciprocal Rank Fusion (RRF)
  - Cross-Encoder Re-rankers
  - Graph Database (Neo4j)
  - Layout-Aware Parsers
  - Parent-Child Hierarchies
---

# Chapter 32: Production RAG & Re-ranking

A simple cosine-similarity lookup over a vector database is rarely sufficient for production-grade applications. Real-world documents are complex, containing structural hierarchies, tables, headers, and specific terminology. To build reliable context-retrieval systems, we must construct a multi-stage **Retrieval-Augmented Generation (RAG)** pipeline.

---

## 1. Hybrid Search and Re-ranking

Keyword search (like **BM25**) and vector search (dense embeddings) have complementary strengths:
- **Vector Search** excels at capturing semantic intent, synonyms, and conceptual relationships (e.g., matching "billing problem" with "invoice payment failed").
- **Keyword Search** excels at exact matches, acronyms, product IDs, and specific numbers (e.g., matching "CVE-2026-1049" or "react-dom").

A production-grade pipeline retrieves candidates from both methods, merges them, and then re-ranks them.

```
                      ┌────────────────┐
                      │   USER QUERY   │
                      └───────┬────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
     ┌─────────────────┐             ┌─────────────────┐
     │  Vector Search  │             │ Keyword Search  │
     │ (Semantic/Dense)│             │  (BM25/Sparse)  │
     └────────┬────────┘             └────────┬────────┘
              │                               │
              └───────────────┬───────────────┘
                              ▼
                     ┌─────────────────┐
                     │ Reciprocal Rank │
                     │  Fusion (RRF)   │
                     └────────┬────────┘
                              ▼ (Top 50)
                     ┌─────────────────┐
                     │  Cross-Encoder  │
                     │    Re-ranker    │
                     └────────┬────────┘
                              ▼ (Top 5)
                     ┌─────────────────┐
                     │ Context to LLM  │
                     └─────────────────┘
```

### Reciprocal Rank Fusion (RRF)

RRF merges rankings from multiple retrieval systems. The RRF score for a document $d$ is:

$$RRF(d) = \sum_{m \in M} \frac{1}{k + r_m(d)}$$

Where $M$ is the set of retrieval systems, $r_m(d)$ is the rank of document $d$ in system $m$, and $k$ is a constant (typically 60) that smoothing-penalizes top ranks.

```typescript
function calculateRRF(vectorRankings: string[], keywordRankings: string[], k = 60): { id: string; score: number }[] {
  const scores: Record<string, number> = {};

  const addRanks = (rankings: string[]) => {
    rankings.forEach((id, index) => {
      const rank = index + 1;
      scores[id] = (scores[id] || 0) + (1 / (k + rank));
    });
  };

  addRanks(vectorRankings);
  addRanks(keywordRankings);

  return Object.entries(scores)
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}
```

### Cross-Encoder Re-ranking

While embeddings calculate similarity between query and document *independently* (Bi-Encoder), a **Cross-Encoder** feeds both the query and document *together* into a transformer, computing a deep attention score. This is highly accurate but computationally expensive, which is why it is run only on the top candidate list (e.g., top 50 documents merged by RRF).

```typescript
import { CohereClient } from 'cohere-ai';

const cohere = new CohereClient({ token: process.env.COHERE_API_KEY });

async function rerankDocuments(query: string, documents: { text: string }[]) {
  const response = await cohere.rerank({
    query,
    documents: documents.map(d => d.text),
    model: 'rerank-english-v3.0',
    topN: 5,
  });

  return response.results.map(result => ({
    document: documents[result.index],
    relevanceScore: result.relevanceScore,
  }));
}
```

---

## 2. GraphRAG & Knowledge Graphs

Standard RAG struggles with global reasoning queries (e.g., "What are the common failure modes of system X across all departments?"). **GraphRAG** builds a structured knowledge graph by identifying entities (nodes) and relations (edges) using LLMs, and storing them in a graph database like **Neo4j**.

```
                  ┌──────────────┐
                  │    User X    │
                  └──────┬───────┘
                         │ REPORTED (Edge)
                         ▼
                  ┌──────────────┐
                  │   Bug #104   │
                  └──────┬───────┘
                         │ AFFECTS (Edge)
                         ▼
                  ┌──────────────┐
                  │ Component Y  │
                  └──────────────┘
```

### Querying Neo4j for Agent Reasoning

Using Cypher queries, an agent can traverse the relationships to obtain highly relevant structured context:

```cypher
MATCH (u:User {name: "John Doe"})-[r:REPORTED]->(b:Bug)-[:AFFECTS]->(c:Component)
RETURN b.title as bugTitle, c.name as componentName
```

---

## 3. Layout-Aware Ingestion & Chunking

If you ingest a PDF by stripping its text and splitting it every 500 characters, tables will become scrambled, lists will lose their context, and headings will become disconnected from their paragraphs.

### The Ingestion Pipeline

1. **Layout-Aware Parsing**: Use toolkits (like *Unstructured* or *LlamaParse*) to recognize sections, tables, and images.
2. **Table Serialization**: Convert PDF tables into clean Markdown tables or HTML tables before embedding, preserving cell relationships.
3. **Parent-Child Chunking**:
   - Save small chunks (e.g., sentences/paragraphs) to vector indices for highly precise retrieval.
   - Map each child chunk to its parent (e.g., the parent section or document summary).
   - When a child matches a query, pass the **parent text** to the LLM context so the model has the full perspective.
