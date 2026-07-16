import { Terminal, GraduationCap, Rocket, Brain, CheckCircle, ArrowRight } from 'lucide-react';

export const features = [
  {
    title: 'Project-Based Learning',
    description: 'One cohesive project across all chapters. Every concept applies immediately to your portfolio piece.',
    icon: Rocket,
  },
  {
    title: 'AI-Native Workflow',
    description: 'Learn to orchestrate specialized AI agents (Architect, Frontend, Backend, Reviewer) like a tech lead.',
    icon: Brain,
  },
  {
    title: 'Production Standards',
    description: 'Not toy apps. Contract-first APIs, observability, CI/CD, security hardening, blue-green deployments.',
    icon: CheckCircle,
  },
  {
    title: 'Zero Prerequisites',
    description: 'Start from absolute zero. Every technical term explained with analogies before code appears.',
    icon: GraduationCap,
  },
  {
    title: 'Prompt Library Included',
    description: 'Every prompt in the book is copy-pasteable. Build your personal prompt library as you learn.',
    icon: Terminal,
  },
  {
    title: 'Verification Gates',
    description: 'Each chapter ends with automated verification commands. Know you\'re ready before moving on.',
    icon: ArrowRight,
  },
];

export interface Tool {
  name: string;
  slug: string;
  category: string;
  description: string;
  icon: string;
}

export const toolCategories = [
  {
    name: 'Frontend',
    tools: [
      { name: 'Next.js 14', slug: 'nextjs', category: 'Frontend', description: 'React framework with Server Components, App Router, and SSR', icon: 'N' },
      { name: 'TypeScript', slug: 'typescript', category: 'Frontend', description: 'Type-safe JavaScript with strict mode and advanced generics', icon: 'TS' },
      { name: 'Tailwind CSS', slug: 'tailwind-css', category: 'Frontend', description: 'Utility-first CSS framework for rapid, consistent UIs', icon: 'TW' },
      { name: 'shadcn/ui', slug: 'shadcn-ui', category: 'Frontend', description: 'Copy-paste component library built on Radix UI primitives', icon: 'SU' },
      { name: 'TanStack Query', slug: 'tanstack-query', category: 'Frontend', description: 'Server state management with caching and auto-refetch', icon: 'RQ' },
      { name: 'React Hook Form', slug: 'react-hook-form', category: 'Frontend', description: 'Performant form library with Zod schema integration', icon: 'RF' },
    ],
  },
  {
    name: 'Backend & API',
    tools: [
      { name: 'FastAPI / Node.js', slug: 'fastapi-nodejs', category: 'Backend', description: 'High-performance API framework with auto-generated docs', icon: 'FA' },
      { name: 'Prisma ORM', slug: 'prisma-orm', category: 'Backend', description: 'Type-safe database client with auto-generated queries', icon: 'PR' },
      { name: 'Zod', slug: 'zod', category: 'Backend', description: 'Runtime schema validation with TypeScript type inference', icon: 'ZD' },
      { name: 'OpenAPI 3.1', slug: 'openapi', category: 'Backend', description: 'Contract-first API specification standard', icon: 'OA' },
      { name: 'Orval', slug: 'orval', category: 'Backend', description: 'Auto-generates TypeScript clients and Zod schemas from OpenAPI', icon: 'OR' },
      { name: 'NextAuth.js', slug: 'nextauth', category: 'Backend', description: 'Authentication with JWT, OAuth, and session management', icon: 'NA' },
    ],
  },
  {
    name: 'Database & Infrastructure',
    tools: [
      { name: 'PostgreSQL', slug: 'postgresql', category: 'Infrastructure', description: 'Relational database with migrations and indexing', icon: 'PG' },
      { name: 'Redis', slug: 'redis', category: 'Infrastructure', description: 'In-memory cache, message broker, and session store', icon: 'RD' },
      { name: 'Docker', slug: 'docker', category: 'Infrastructure', description: 'Multi-stage container builds for dev/prod parity', icon: 'DK' },
      { name: 'Kubernetes', slug: 'kubernetes', category: 'Infrastructure', description: 'Container orchestration with auto-scaling and self-healing', icon: 'K8' },
      { name: 'Terraform', slug: 'terraform', category: 'Infrastructure', description: 'Declarative infrastructure as Code for cloud provisioning', icon: 'TF' },
      { name: 'Helm', slug: 'helm', category: 'Infrastructure', description: 'Kubernetes package manager with reusable chart templates', icon: 'HL' },
      { name: 'ArgoCD', slug: 'argocd', category: 'Infrastructure', description: 'GitOps deployment with automated sync and rollback', icon: 'AC' },
      { name: 'pgvector', slug: 'pgvector', category: 'Infrastructure', description: 'PostgreSQL extension for vector similarity search', icon: 'PV' },
    ],
  },
  {
    name: 'Testing',
    tools: [
      { name: 'Vitest', slug: 'vitest', category: 'Testing', description: 'Blazing-fast unit testing with Jest-compatible API', icon: 'VT' },
      { name: 'Playwright', slug: 'playwright', category: 'Testing', description: 'Cross-browser E2E testing with auto-wait and trace viewer', icon: 'PW' },
      { name: 'Testcontainers', slug: 'testcontainers', category: 'Testing', description: 'Integration testing with disposable Docker containers', icon: 'TC' },
      { name: 'Pact', slug: 'pact', category: 'Testing', description: 'Consumer-driven contract testing for microservices', icon: 'PT' },
      { name: 'k6 / Locust', slug: 'k6-locust', category: 'Testing', description: 'Load testing with scenarios, thresholds, and metrics', icon: 'K6' },
    ],
  },
  {
    name: 'Observability & Monitoring',
    tools: [
      { name: 'Prometheus', slug: 'prometheus', category: 'Observability', description: 'Metrics collection with custom alerting rules', icon: 'PM' },
      { name: 'Grafana', slug: 'grafana', category: 'Observability', description: 'Unified dashboards for metrics, logs, and traces', icon: 'GF' },
      { name: 'OpenTelemetry', slug: 'opentelemetry', category: 'Observability', description: 'Distributed tracing and instrumentation standard', icon: 'OT' },
      { name: 'Loki', slug: 'loki', category: 'Observability', description: 'Log aggregation with Prometheus-style label queries', icon: 'LK' },
      { name: 'Tempo', slug: 'tempo', category: 'Observability', description: 'High-volume trace storage and query engine', icon: 'TP' },
      { name: 'LangFuse', slug: 'langfuse', category: 'AI Tools', description: 'Open-source LLM observability and evaluation platform', icon: 'LF' },
    ],
  },
  {
    name: 'CI/CD & Security',
    tools: [
      { name: 'GitHub Actions', slug: 'github-actions', category: 'CI/CD', description: 'Custom CI/CD pipelines with matrix builds and caching', icon: 'GA' },
      { name: 'CodeQL', slug: 'codeql', category: 'Security', description: 'Automated SAST scanning for vulnerability detection', icon: 'CQ' },
      { name: 'Dependabot', slug: 'dependabot', category: 'Security', description: 'Automated dependency updates with security patches', icon: 'DB' },
      { name: 'Snyk / Trivy', slug: 'snyk-trivy', category: 'Security', description: 'Container and dependency vulnerability scanning', icon: 'SK' },
      { name: 'TruffleHog', slug: 'trufflehog', category: 'Security', description: 'Secrets detection to prevent credential leaks', icon: 'TH' },
    ],
  },
  {
    name: 'AI & Development Tools',
    tools: [
      { name: 'Kilo Code', slug: 'kilo-code', category: 'AI Tools', description: 'AI agent interface for autonomous code generation', icon: 'KC' },
      { name: 'Claude / GPT-4', slug: 'claude-gpt4', category: 'AI Tools', description: 'LLM providers powering your AI development team', icon: 'AI' },
      { name: 'VS Code', slug: 'vs-code', category: 'AI Tools', description: 'Development environment with AI extension ecosystem', icon: 'VS' },
      { name: 'Git', slug: 'git', category: 'AI Tools', description: 'Version control with feature branch workflows and code review', icon: 'GT' },
      { name: 'Mermaid', slug: 'mermaid', category: 'AI Tools', description: 'Diagram-as-code for architecture, ERD, and sequence diagrams', icon: 'MD' },
      { name: 'Guardrails AI', slug: 'guardrails-ai', category: 'AI Tools', description: 'Open-source LLM output guardrails and structured extraction', icon: 'GR' },
    ],
  },
  {
    name: 'Agent Frameworks',
    tools: [
      { name: 'LangGraph', slug: 'langgraph', category: 'Agent Frameworks', description: 'Graph-based state machine for complex LLM agent workflows', icon: 'LG' },
      { name: 'CrewAI', slug: 'crewai', category: 'Agent Frameworks', description: 'Role-based multi-agent orchestration framework', icon: 'CR' },
      { name: 'AutoGen (Microsoft)', slug: 'autogen', category: 'Agent Frameworks', description: 'Microsoft\'s conversational multi-agent framework with code execution', icon: 'AG' },
    ],
  },
];

export const tools: Tool[] = toolCategories.flatMap(c => c.tools);

export const totalHours = 75;