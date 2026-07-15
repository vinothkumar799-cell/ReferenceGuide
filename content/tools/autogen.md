---
title: AutoGen (Microsoft)
category: Agent Frameworks
difficulty: Intermediate
---

## What It Is

AutoGen is Microsoft's open-source framework for building **conversational multi-agent systems**. It enables multiple LLM agents to converse with each other to solve tasks, with support for human agents (users) and code execution agents mixed into the conversation loop. The core abstraction is an agent that sends and receives messages, with built-in agent types covering common patterns: assistant, user proxy, and group chat manager.

AutoGen's design philosophy centers on **conversation as computation** — agents solve problems by talking to each other, iterating on solutions through multi-turn dialogue. Each agent has its own capabilities (LLM-backed reasoning, tool access, code execution), and the conversation flow is controlled by a manager or by direct agent-to-agent messaging.

## Key Concepts

**AssistantAgent** is the primary LLM-powered agent. It receives messages and generates responses using a configured LLM (OpenAI, Azure OpenAI, or any API-compatible model). It can be equipped with function signatures for tool calling and supports system messages to define its persona and constraints.

**UserProxyAgent** represents a human user in the conversation. It can execute code locally (Python, shell), ask for human input, and send the results back to other agents. This is the mechanism for human-in-the-loop workflows and code execution sandboxes. It can be configured to auto-reply based on certain conditions.

**GroupChat** enables multi-agent conversations with more than two participants. A **GroupChatManager** orchestrates the dialogue, deciding which agent speaks next based on a selection function (round-robin, random, or custom). All agents see the full conversation history and can interject when relevant.

**Conversation patterns** include: two-agent chat (assistant + user proxy for code generation/debugging), group chat (multiple agents brainstorming or reviewing), and nested chats (sub-conversations spawned for specific sub-tasks). AutoGen also supports **sequential** and **parallel** task execution via its `Chat` API.

**Code execution** is a first-class feature. The UserProxyAgent can execute generated code in a local or Docker environment, capture stdout/stderr, and feed results back into the conversation — enabling automated debugging loops where the assistant writes code, the proxy runs it, and errors are reported for the next iteration.

## When to Use It

Use AutoGen for **conversational multi-agent systems** where agents need to iterate and refine solutions through dialogue. It excels at code generation and debugging loops (write code → run → fix → rerun), multi-agent brainstorming (researchers debating approaches), and tasks requiring tool/API integration with conversational context. It is particularly well-suited for prototyping and research scenarios where the interaction pattern is emergent rather than pre-defined. For more structured pipelines with deterministic control flow, consider LangGraph or CrewAI instead.
