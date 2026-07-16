---
title: Glossary
description: A-Z definitions of key terms used throughout the textbook.
---

## A

**Agentic Workflow**
: An iterative process where an AI agent plans, executes actions, analyzes results, and refines its approach in a loop, rather than executing a single static prompt.

**AI Agent**
: An autonomous entity that uses an LLM as its core controller to perceive its environment, make decisions, use tools, and execute actions to achieve a specific goal.

**API (Application Programming Interface)**
: A set of rules that allows one software application to communicate with another. REST APIs use HTTP methods (GET, POST, PUT, DELETE) to perform operations on resources.

**Architecture Decision Record (ADR)**
: A document that captures an important architectural decision, including the context, options considered, and the chosen approach.

**Authentication**
: The process of verifying the identity of a user or system. Common methods include passwords, JWT tokens, and OAuth.

**Authorization**
: The process of determining what an authenticated user is allowed to do. Often implemented as Role-Based Access Control (RBAC).

**AutoGen**
: A framework developed by Microsoft for building multi-agent systems where multiple agents converse with each other to solve tasks.

## B

**Backend**
: The server-side part of an application that handles business logic, data processing, and database interactions. It serves data to the frontend via APIs.

**Blueprint**
: A detailed plan or design document for a software project, covering architecture, data models, API contracts, and deployment strategy.

## C

**CI/CD (Continuous Integration / Continuous Deployment)**
: Automation pipelines that build, test, and deploy code changes automatically. CI ensures code quality; CD delivers changes to production.

**Client-Server Architecture**
: A model where clients (browsers, mobile apps) request resources from servers, which process the request and return responses.

**Container**
: A lightweight, portable unit that packages application code and its dependencies together. Docker is the most common container runtime.

**Contract-First Development**
: An approach where API contracts (OpenAPI specs) are designed before implementation, ensuring frontend and backend teams work from the same specification.

**CrewAI**
: A framework for orchestrating role-playing autonomous AI agents, enabling agents to work together as a cohesive crew to accomplish complex workflows.

## D

**Database Migration**
: A controlled, versioned change to a database schema. Tools like Prisma Migrate generate and apply migrations safely.

**Distributed Tracing**
: A technique that tracks a request as it flows through multiple services, providing visibility into latency and errors across the system.

**DSPy**
: A framework for programmatically optimizing LLM prompts and weights, replacing manual prompt engineering with compiler-like optimization.

## E

**Embeddings (Vector Embeddings)**
: Numerical representations of text, images, or other data in a high-dimensional space, capturing semantic meaning to enable similarity search and clustering.

**End-to-End (E2E) Testing**
: Testing that validates an entire application flow from the user's perspective, typically using tools like Playwright or Cypress.

**ESLint**
: A static analysis tool that identifies and fixes problematic patterns in JavaScript/TypeScript code.

## F

**Frontend**
: The client-side part of an application that users interact with directly. Built with frameworks like React, Next.js, or Vue.

**Function Calling**
: The ability of a Large Language Model (LLM) to parse user inputs and output a structured JSON object containing function arguments, enabling direct integration with external APIs and tools.

## G

**GitOps**
: A deployment strategy where the Git repository is the single source of truth for infrastructure and application state. ArgoCD syncs the cluster to match the repository.

**GraphQL**
: A query language for APIs that allows clients to request exactly the data they need, reducing over-fetching and under-fetching.

## H

**Helm**
: A package manager for Kubernetes that simplifies deploying and managing applications through reusable chart templates.

**Horizontal Scaling**
: Adding more instances of a service to handle increased load, as opposed to vertical scaling (making each instance more powerful).

**Hugging Face**
: A platform and ecosystem providing open-source models, datasets, and libraries (like Transformers) for machine learning, natural language processing, and AI applications.

## I

**Infrastructure as Code (IaC)**
: Managing and provisioning infrastructure through machine-readable configuration files, rather than manual processes. Terraform is a popular IaC tool.

**Integration Test**
: A test that verifies multiple components work together correctly, often involving real databases or external services.

## J

**JWT (JSON Web Token)**
: A compact, URL-safe token format used for authentication. Contains claims encoded as a JSON object and signed with a secret or private key.

## K

**Kubernetes (K8s)**
: An open-source container orchestration platform that automates deployment, scaling, and management of containerized applications.

## L

**LangChain**
: A popular software framework designed to simplify the creation of applications using large language models (LLMs) by providing modular chain abstractions, memory, and pre-built agents.

**LangGraph**
: A library built on top of LangChain for orchestrating stateful, multi-actor applications with LLMs, specifically optimized for creating complex agentic workflows with cycles and loops.

**LlamaIndex**
: A data framework for LLM applications that connects private data sources (APIs, databases, PDFs) to LLMs, facilitating retrieval-augmented generation (RAG) and search.

**LLM (Large Language Model)**
: A type of artificial intelligence model trained on massive datasets to understand, generate, and process human-like text, serving as the core reasoning engine for AI agents.

**Load Balancer**
: A component that distributes incoming traffic across multiple servers to ensure no single server becomes overwhelmed.

## M

**Monorepo**
: A single repository that contains multiple projects or packages. Tools like Turborepo and Nx manage monorepos efficiently.

**MVP (Minimum Viable Product)**
: The smallest version of a product that delivers value to users and can be tested in the market.

## N

**N+1 Query Problem**
: A performance issue where an application executes one query to fetch parent records, then N additional queries to fetch related child records.

## O

**Observability**
: The ability to understand a system's internal state through metrics, logs, and traces. The three pillars are metrics, logs, and distributed traces.

**Ollama**
: An open-source tool that allows developers to run large language models (such as Llama 3, Mistral, and Gemma) locally on their own hardware.

**OpenAPI**
: A specification for building REST APIs. It defines endpoints, request/response schemas, authentication, and more in a machine-readable format.

**Orchestration**
: Coordinating multiple services, containers, or AI agents to work together in a defined workflow.

## P

**pgvector**
: An open-source extension for PostgreSQL that enables storing, indexing, and querying vector embeddings directly within the database.

**Prisma ORM**
: A modern Object-Relational Mapper for Node.js and TypeScript that provides type-safe database access and automated migrations.

**Prompt Engineering**
: The practice of designing and refining inputs to AI language models to produce desired outputs reliably.

## Q

**Quality Gate**
: A set of criteria (test coverage, lint errors, security scans) that code must pass before it can be merged or deployed.

## R

**RAG (Retrieval-Augmented Generation)**
: A pattern where an LLM retrieves relevant information from a knowledge base before generating a response, improving accuracy and reducing hallucination.

**Rate Limiting**
: Controlling the number of requests a client can make to an API within a time window, preventing abuse and ensuring fair usage.

## S

**Semantic Kernel**
: An open-source SDK developed by Microsoft that enables developers to integrate Large Language Models (LLMs) with conventional programming languages like C#, Python, and Java.

**shadcn/ui**
: A collection of reusable React components built with Radix UI and Tailwind CSS, designed to be copied directly into your project.

**SLO (Service Level Objective)**
: A target metric for service reliability, such as "99.9% uptime" or "API responds in < 200ms for 95% of requests."

## T

**Terraform**
: An Infrastructure as Code tool by HashiCorp that allows provisioning cloud resources across AWS, GCP, Azure, and others.

**Testcontainers**
: A library that spins up disposable database instances and other services in Docker containers for integration testing.

## U

**Unit Test**
: A test that verifies a single function, method, or component in isolation, mocking external dependencies.

## V

**Vector Database**
: A database optimized for storing and querying vector embeddings, used in AI applications for semantic search and RAG. pgvector extends PostgreSQL with vector support.

**Vector Embedding**
: A numerical representation of text, image, or other data in a high-dimensional space, capturing semantic meaning for similarity search.

**vLLM**
: A fast and easy-to-use library for LLM serving and inference, optimized for high throughput using PagedAttention.

## W

**WebSocket**
: A protocol that provides full-duplex communication channels over a single TCP connection, enabling real-time features like chat and live updates.

## X

**XSS (Cross-Site Scripting)**
: A security vulnerability where an attacker injects malicious scripts into web pages viewed by other users. Prevented by input sanitization and CSP headers.

## Y

**YAML**
: A human-readable data serialization format commonly used for configuration files in Kubernetes, CI/CD pipelines, and Docker Compose.

## Z

**Zod**
: A TypeScript-first schema validation library that allows defining and validating data shapes with full type inference.
