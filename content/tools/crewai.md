---
title: CrewAI
category: Agent Frameworks
difficulty: Intermediate
---

## What It Is

CrewAI is a multi-agent orchestration framework that enables developers to define **role-based AI teams** that collaborate on complex tasks. Each agent has a specific role, goal, and backstory — much like characters in a screenplay. Agents are assigned tasks, organized into **crews**, and execute work through a defined **process** (sequential or hierarchical). CrewAI integrates directly with LangChain tools and LLM providers, making it straightforward to compose specialized agents that hand off results to one another.

The framework was built with the metaphor of a film crew: a **Crew** is the production unit, **Agents** are the cast members (each with a defined expertise), and **Tasks** are the scenes they need to execute. The **Process** defines how tasks flow — sequentially (one agent passes results to the next) or hierarchically (a manager agent delegates to worker agents).

## Key Concepts

**Agents** are the core building blocks. Each agent is defined with a `role` (e.g., "Senior Researcher"), `goal` (e.g., "Find the latest papers on RAG"), `backstory` (context about expertise), and optional `tools`, `llm` config, and `allow_delegation` flag. Agents can be verbose (logging their reasoning) or silent, and support memory (short-term and long-term).

**Tasks** are units of work assigned to an agent. Each task has a `description`, `expected_output`, `agent` assignment, and optional `tools` override. Tasks can be marked as `async_execution` for parallel execution or set with `output_file` to persist results to disk.

**Crews** are the top-level execution container. A crew contains a list of agents, a list of tasks, a `process` type (`sequential` or `hierarchical`), and optional configuration like `verbose`, `memory`, `cache`, and `max_rpm` (rate limiting). When `.kickoff()` is called, the crew orchestrates the entire workflow.

**Tools integration** allows agents to use LangChain tools (web search, code execution, file I/O, API wrappers) or custom tools created via the `@tool` decorator. Tools are attached at the agent level and made available during task execution.

**Hierarchical process** introduces a manager agent that coordinates worker agents. The manager plans, delegates, and reviews — mimicking a team lead structure. This is useful for complex projects where decomposition and oversight are needed.

## When to Use It

Use CrewAI when building **role-based multi-agent teams** — situations where different perspectives or expertise areas must collaborate. Common use cases: automated research reports (a researcher gathers sources, a writer synthesizes, an editor polishes), content generation pipelines (outliner → drafter → reviewer), and business analysis workflows (data collector → analyst → report writer). CrewAI excels when the workflow is well-defined and each step benefits from a specialized agent persona. Avoid it for single-agent tasks or workflows requiring dynamic graph-based control flow (use LangGraph instead).
