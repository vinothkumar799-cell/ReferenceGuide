---
title: LangGraph
category: Agent Frameworks
difficulty: Intermediate
---

## What It Is

LangGraph is a framework from LangChain for building stateful, multi-actor LLM applications as a **graph-based state machine**. Unlike standard LCEL chains (linear DAGs), LangGraph represents agent workflows as a directed graph where nodes execute computation, edges define control flow, and a shared state object persists across steps. It supports cycles, conditional branching, and human-in-the-loop intervention — capabilities required for production-grade agent systems.

At its core, LangGraph treats every agent run as a state machine: a `StateGraph` defines nodes (Python functions or LangChain runnables), edges connect them, and a `State` object (a TypedDict or Pydantic model) flows through the graph, accumulating results. The graph is compiled into a `CompiledGraph` that can be invoked synchronously, asynchronously, or streamed step-by-step.

## Key Concepts

**Nodes** are the computational units — each node is a function that receives the current state and returns an update (a dict of keys to modify). Common nodes include LLM calls, tool execution steps, human review steps, and data transformation functions.

**Edges** define the graph topology. A **normal edge** always transitions from one node to the next. A **conditional edge** inspects the current state and routes to one of several target nodes — enabling decision loops, retry logic, and branching agent behaviors.

**State** is the shared data structure that every node reads from and writes to. It is defined as a TypedDict with `__reduce__` semantics or using `add_messages` to append messages to a conversation log. LangGraph supports **state reducers**: functions that control how updates are applied (e.g., append vs. overwrite).

**Checkpointing** saves the graph state at each superstep to a persistence backend (in-memory, SQLite, Postgres). This enables fault tolerance — if the process crashes, it can resume from the last checkpoint. It also enables time-travel debugging (rewinding to a previous step).

**Human-in-the-loop** allows a graph to pause execution at a designated node, surface state to a human, and wait for approval or input before continuing. This is implemented via the `interrupt_after` / `interrupt_before` directives on compiled graphs.

## When to Use It

Use LangGraph when a task requires **multi-step reasoning with state persistence** — for example, a research agent that searches, reads, summarizes, and reflects across multiple iterations. It is ideal for agent workflows with conditional branching (choose different tools based on prior results), loops (retry until quality threshold is met), or human approval gates (review before executing destructive operations). Avoid it for simple linear chains (use LCEL) or stateless single-turn agents (use standard LangChain).
