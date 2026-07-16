import React from 'react';
import Link from 'next/link';
import { CHAPTERS } from '@/lib/chapters';
import {
  Rocket,
  Layers,
  Shield,
  Zap,
  Smartphone,
  Code2,
  Database,
  Cloud,
  Eye,
  Bot,
  Cog,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Network,
  Server,
  Globe,
} from 'lucide-react';

const phases = [
  {
    range: 'Ch 1-4',
    title: 'Foundation & Planning',
    description: 'Project concept, tech stack, user stories, ADRs',
    color: 'from-sky-500 to-blue-600',
    bg: 'bg-sky-50 dark:bg-sky-950/20',
    border: 'border-sky-200 dark:border-sky-900',
    icon: BookOpen,
    chapters: [
      { num: 1, title: 'What Is Software Really?' },
      { num: 2, title: 'AI Development Team Setup' },
      { num: 3, title: 'Prompt Engineering Deep-Dive' },
      { num: 4, title: 'Planning Your First Real Project' },
    ],
  },
  {
    range: 'Ch 5-7',
    title: 'Backend & Frontend',
    description: 'REST API, database, Next.js UI, auth',
    color: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50 dark:bg-violet-950/20',
    border: 'border-violet-200 dark:border-violet-900',
    icon: Code2,
    chapters: [
      { num: 5, title: 'Architecture & Contracts First' },
      { num: 6, title: 'Backend Development with AI' },
      { num: 7, title: 'Frontend Development with AI' },
    ],
  },
  {
    range: 'Ch 8-10',
    title: 'Quality & Infrastructure',
    description: 'Tests, CI/CD, deployment, monitoring',
    color: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    border: 'border-emerald-200 dark:border-emerald-900',
    icon: Cloud,
    chapters: [
      { num: 8, title: 'Testing & Quality Gates' },
      { num: 9, title: 'Infrastructure as Code & Deployment' },
      { num: 10, title: 'Observability & Operations' },
    ],
  },
  {
    range: 'Ch 11-13',
    title: 'Security & Performance',
    description: 'Hardening, scaling, portfolio',
    color: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50 dark:bg-amber-950/20',
    border: 'border-amber-200 dark:border-amber-900',
    icon: Shield,
    chapters: [
      { num: 11, title: 'Security Hardening' },
      { num: 12, title: 'Scaling & Performance Optimization' },
      { num: 13, title: 'Portfolio & Career Launch' },
    ],
  },
  {
    range: 'Ch 14-16',
    title: 'AI Features',
    description: 'LLM integration, RAG, multi-agent patterns',
    color: 'from-pink-500 to-rose-600',
    bg: 'bg-pink-50 dark:bg-pink-950/20',
    border: 'border-pink-200 dark:border-pink-900',
    icon: Bot,
    chapters: [
      { num: 14, title: 'Adding AI Features to Your App' },
      { num: 15, title: 'LLM Evaluation & Guardrails' },
      { num: 16, title: 'Multi-Agent Patterns' },
    ],
  },
  {
    range: 'Ch 17-20',
    title: 'Advanced Topics',
    description: 'Debugging, tooling, database deep-dive, team collaboration',
    color: 'from-indigo-500 to-indigo-600',
    bg: 'bg-indigo-50 dark:bg-indigo-950/20',
    border: 'border-indigo-200 dark:border-indigo-900',
    icon: Cog,
    chapters: [
      { num: 17, title: 'Debugging & Troubleshooting' },
      { num: 18, title: 'Developer Tooling & DX' },
      { num: 19, title: 'Database & Data Deep Dive' },
      { num: 20, title: 'Team Collaboration & Git Workflows' },
    ],
  },
  {
    range: 'Ch 21-24',
    title: 'Mobile',
    description: 'Expo app, mobile UI, testing, app store deployment',
    color: 'from-cyan-500 to-teal-600',
    bg: 'bg-cyan-50 dark:bg-cyan-950/20',
    border: 'border-cyan-200 dark:border-cyan-900',
    icon: Smartphone,
    chapters: [
      { num: 21, title: 'Cross-Platform Mobile Setup' },
      { num: 22, title: 'Prompting Mobile Native Interfaces' },
      { num: 23, title: 'AI-Led Mobile Testing & AVD Emulators' },
      { num: 24, title: 'Mobile Play Store & OTA Deployment' },
    ],
  },
];

const techStackCategories = [
  {
    name: 'Frontend',
    icon: Globe,
    items: [
      ['Next.js 14', 'React framework with App Router & Server Components'],
      ['TypeScript', 'Strict type safety across the entire stack'],
      ['Tailwind CSS', 'Utility-first CSS with dark mode support'],
      ['shadcn/ui', 'Component library built on Radix UI primitives'],
      ['TanStack Query', 'Server state management & caching'],
      ['React Hook Form', 'Performant form management with Zod validation'],
    ],
  },
  {
    name: 'Backend',
    icon: Server,
    items: [
      ['Node.js / FastAPI', 'Type-safe API runtime (choose your stack)'],
      ['Prisma ORM', 'Type-safe database access & migrations'],
      ['PostgreSQL', 'Relational database with pgvector extension'],
      ['Redis', 'Caching, session store, and message queue'],
      ['Zod', 'Runtime validation & type inference'],
      ['OpenAPI 3.1', 'Contract-first API specification'],
    ],
  },
  {
    name: 'AI / ML',
    icon: Bot,
    items: [
      ['OpenAI / Anthropic APIs', 'LLM integration for generative features'],
      ['pgvector', 'Vector similarity search in PostgreSQL'],
      ['LangGraph', 'Multi-agent orchestration framework'],
      ['LangFuse', 'LLM observability & prompt management'],
      ['RAG Pipeline', 'Retrieval-augmented generation architecture'],
      ['Function Calling', 'Structured AI output & tool use'],
    ],
  },
  {
    name: 'Infrastructure',
    icon: Cloud,
    items: [
      ['Docker', 'Multi-stage builds for frontend & backend'],
      ['Kubernetes', 'Container orchestration (EKS / GKE)'],
      ['Terraform', 'Infrastructure as Code for cloud resources'],
      ['Helm', 'Kubernetes package management'],
      ['ArgoCD', 'GitOps deployment automation'],
      ['cert-manager', 'Automated TLS certificate management'],
    ],
  },
  {
    name: 'Observability',
    icon: Eye,
    items: [
      ['OpenTelemetry', 'Vendor-neutral instrumentation SDK'],
      ['Prometheus', 'Metrics collection & alerting'],
      ['Grafana', 'Unified dashboards & visualization'],
      ['Loki', 'Log aggregation system'],
      ['Tempo', 'Distributed tracing backend'],
      ['Alertmanager', 'Alert routing & notification'],
    ],
  },
  {
    name: 'Mobile',
    icon: Smartphone,
    items: [
      ['Expo', 'React Native framework for cross-platform apps'],
      ['React Native', 'Native mobile UI components'],
      ['Fastlane', 'Automated build & deployment pipeline'],
      ['EAS', 'Expo Application Services for OTA updates'],
      ['AVD Manager', 'Android Virtual Device management'],
      ['AsyncStorage', 'Persistent local key-value storage'],
    ],
  },
  {
    name: 'CI / CD',
    icon: Rocket,
    items: [
      ['GitHub Actions', 'CI/CD pipeline automation'],
      ['semantic-release', 'Automated versioning & changelogs'],
      ['Dependabot', 'Automated dependency updates'],
      ['CodeQL', 'Semantic code analysis & SAST'],
      ['Pact', 'Consumer-driven contract testing'],
      ['Playwright', 'Cross-browser E2E testing'],
    ],
  },
];

const featureCategories = [
  {
    name: 'Core',
    icon: Layers,
    features: [
      'User registration & authentication (JWT)',
      'Role-based access control (RBAC)',
      'Full CRUD for prompt library entries',
      'Full-text search & filtering',
      'Favorites/bookmarking system',
      'Tag-based organization',
      'Responsive web UI (desktop + mobile)',
    ],
  },
  {
    name: 'AI',
    icon: Bot,
    features: [
      'LLM-powered prompt generation & refinement',
      'RAG pipeline with vector search (pgvector)',
      'Function calling for structured outputs',
      'Streaming AI responses',
      'Multi-agent orchestration (LangGraph)',
      'LLM evaluation & hallucination detection',
      'Content guardrails & human-in-the-loop',
    ],
  },
  {
    name: 'Infrastructure',
    icon: Cloud,
    features: [
      'Dockerized application (multi-stage builds)',
      'Kubernetes deployment (EKS / GKE)',
      'Infrastructure as Code (Terraform)',
      'GitOps workflow (ArgoCD)',
      'Blue-green deployment strategy',
      'Automated CI/CD pipeline',
      'Monitoring & alerting (Grafana Stack)',
    ],
  },
  {
    name: 'Mobile',
    icon: Smartphone,
    features: [
      'Cross-platform Expo (iOS + Android)',
      'Touch-first native UI with haptics',
      'Offline support via AsyncStorage',
      'Safe area & notch adaptation',
      'AVD emulator testing',
      'App store deployment (Fastlane)',
      'Over-the-air (OTA) updates',
    ],
  },
];

const chapterFeatureMap = [
  { ch: '1-4', features: ['Project concept', 'Tech stack selection', 'User stories', 'ADRs'] },
  { ch: '5', features: ['OpenAPI contracts', 'Database schema design', 'Infrastructure diagrams', 'Type-safe API clients'] },
  { ch: '6', features: ['REST API implementation', 'PostgreSQL + Prisma', 'JWT auth', 'RBAC', 'Integration tests'] },
  { ch: '7', features: ['Next.js App Router UI', 'TanStack Query', 'React Hook Form', 'Accessibility', 'E2E tests'] },
  { ch: '8', features: ['CI/CD pipeline', 'Unit/integration/E2E tests', 'Dependency scanning', 'SAST'] },
  { ch: '9', features: ['Terraform modules', 'Docker builds', 'Helm charts', 'ArgoCD', 'K8s deployment'] },
  { ch: '10', features: ['OpenTelemetry', 'Prometheus metrics', 'Grafana dashboards', 'Logging', 'Distributed tracing'] },
  { ch: '11', features: ['CSP headers', 'Rate limiting', 'Input sanitization', 'OWASP scanning', 'Secrets detection'] },
  { ch: '12', features: ['Caching (Redis/CDN)', 'Query optimization', 'HPA scaling', 'Message queues', 'Real-time WebSockets'] },
  { ch: '13', features: ['Portfolio case study', 'Demo video', 'Architecture diagrams', 'Interview prep'] },
  { ch: '14', features: ['LLM API integration', 'Embeddings + pgvector', 'RAG pipeline', 'Function calling', 'Streaming'] },
  { ch: '15', features: ['LLM evaluation datasets', 'Hallucination detection', 'Guardrails', 'Human-in-the-loop', 'Eval CI/CD'] },
  { ch: '16', features: ['Multi-agent architectures', 'Agentic RAG', 'Tool-use patterns', 'Supervisor agents', 'LangGraph'] },
  { ch: '17', features: ['Debugging methodology', 'DevTools', 'VS Code debugger', 'git bisect', 'AI-assisted debugging'] },
  { ch: '18', features: ['Turborepo monorepo', 'ESLint/Prettier', 'Husky hooks', 'Conventional Commits', 'semantic-release'] },
  { ch: '19', features: ['Data modeling', 'Indexing strategies', 'EXPLAIN ANALYZE', 'NoSQL patterns', 'Vector databases'] },
  { ch: '20', features: ['Git workflows', 'PR best practices', 'Code review', 'Agile ceremonies', 'Team communication'] },
  { ch: '21', features: ['Expo setup', 'Android SDK', 'AVD configuration'] },
  { ch: '22', features: ['Safe area adaptation', 'Touch gestures', 'AsyncStorage', 'Haptic feedback'] },
  { ch: '23', features: ['AVD emulator testing', 'APK deployment', 'Layout hierarchy analysis'] },
  { ch: '24', features: ['Fastlane pipeline', 'Store screenshots', 'OTA updates', 'Release tracks'] },
];

function PhaseCard({ phase }: { phase: typeof phases[number] }) {
  const Icon = phase.icon;
  return (
    <div className={`card p-5 ${phase.bg} ${phase.border} border-2`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br ${phase.color} text-white`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${phase.color} text-white`}>
              {phase.range}
            </span>
            <h3 className="font-semibold text-textbook-text">{phase.title}</h3>
          </div>
          <p className="text-sm text-textbook-muted">{phase.description}</p>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2">
            {phase.chapters.map((ch) => (
              <Link
                key={ch.num}
                href={`/chapters/${CHAPTERS.find((c) => c.number === ch.num)?.slug ?? ''}`}
                className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
              >
                {ch.num}. {ch.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineConnector() {
  return (
    <div className="hidden lg:flex justify-center py-2">
      <div className="flex items-center gap-1">
        {phases.map((_, i) => (
          <React.Fragment key={i}>
            <div className={`w-3 h-3 rounded-full ${i < phases.length - 1 ? 'bg-primary-400' : 'bg-textbook-border'}`} />
            {i < phases.length - 1 && <div className="w-12 h-0.5 bg-textbook-border" />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function SectionHeading({ id, title, subtitle }: { id?: string; title: string; subtitle?: string }) {
  return (
    <div id={id} className="text-center mb-10 scroll-mt-24">
      <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-3">{title}</h2>
      {subtitle && <p className="text-lg text-textbook-muted max-w-2xl mx-auto">{subtitle}</p>}
    </div>
  );
}

export default function OverviewPage() {
  return (
    <div className="min-h-screen bg-textbook-bg text-textbook-text">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-textbook-border bg-gradient-to-b from-primary-50/50 to-transparent dark:from-primary-950/10">
        <div className="absolute top-10 left-1/3 w-72 h-72 bg-primary-400/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center relative">
          <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-900/50 text-primary-700 dark:text-primary-300 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Rocket className="w-4 h-4" />
            <span>One Project • 24 Chapters • Zero to Production</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-textbook-text mb-4">
            What You&apos;re Building
          </h1>
          <p className="text-xl sm:text-2xl text-textbook-muted max-w-2xl mx-auto mb-4">
            A production-grade AI-powered Prompt Library — from idea to deployment
          </p>
          <p className="text-base text-textbook-muted max-w-xl mx-auto">
            Over 24 chapters, you&apos;ll build a complete web application with AI features, infrastructure, and mobile support.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link href="/chapters/what-is-software" className="btn-primary shadow-lg shadow-primary-500/20">
              <TerminalIcon className="w-5 h-5 mr-2" />
              Start with Chapter 1
            </Link>
            <Link href="#tech-stack" className="btn-secondary">
              Explore the Tech Stack
            </Link>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mt-12">
            {[
              { label: 'Chapters', value: '24' },
              { label: 'Technologies', value: '30+' },
              { label: 'Hours of Content', value: '60+' },
              { label: 'Final Product', value: '1 App' },
            ].map((stat) => (
              <div key={stat.label} className="p-3 bg-textbook-card/60 backdrop-blur-sm rounded-xl border border-textbook-border">
                <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">{stat.value}</div>
                <div className="text-xs text-textbook-muted">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Evolution Timeline */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <SectionHeading
            title="Project Evolution Timeline"
            subtitle="Your Prompt Library grows from concept to production-ready app across seven phases"
          />

          <TimelineConnector />

          <div className="space-y-4 mt-8">
            {phases.map((phase) => (
              <PhaseCard key={phase.range} phase={phase} />
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Diagram */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border">
        <div className="max-w-4xl mx-auto">
          <SectionHeading
            title="System Architecture"
            subtitle="The final architecture you'll build — connecting web, mobile, AI, and infrastructure"
          />

          <div className="card overflow-hidden">
            <div className="bg-slate-900 text-slate-100 p-6 overflow-x-auto">
              <pre className="text-xs sm:text-sm leading-relaxed font-mono whitespace-pre">
{`┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Mobile App  │    │  Next.js UI  │    │  External     │
│  (Expo/RN)   │    │  (Web App)   │    │  APIs         │
└──────┬───────┘    └──────┬───────┘    └──────┬───────┘
       │                   │                   │
       └────────┬──────────┴──────────┬────────┘
                │                     │
         ┌──────▼───────┐    ┌───────▼──────┐
         │  Node.js API  │    │  AI Agents   │
         │  (REST/WS)    │◄──►│  (LLM/RAG)   │
         └──────┬───────┘    └──────┬───────┘
                │                   │
         ┌──────▼───────┐    ┌───────▼──────┐
         │  PostgreSQL  │    │   Redis      │
         │  (+pgvector) │    │  (Cache/Q)   │
         └──────────────┘    └──────────────┘

         ┌──────────────────────────────────────┐
         │      Kubernetes Cluster              │
         │  ┌─────────┐ ┌─────────┐ ┌────────┐ │
         │  │ Frontend│ │ Backend │ │  AI    │ │
         │  │ Pods    │ │ Pods    │ │ Agents │ │
         │  └─────────┘ └─────────┘ └────────┘ │
         │  ┌─────────┐ ┌─────────────────────┐ │
         │  │Ingress  │ │  GitOps (ArgoCD)    │ │
         │  └─────────┘ └─────────────────────┘ │
         └──────────────────────────────────────┘

         ┌──────────────────────────────────────┐
         │         Observability Stack           │
         │  Prometheus │ Loki │ Tempo │ Grafana │
         └──────────────────────────────────────┘`}
              </pre>
            </div>
            <div className="p-4 bg-textbook-card border-t border-textbook-border">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { icon: Globe, label: 'Web App', desc: 'Next.js 14, Tailwind, TanStack Query' },
                  { icon: Smartphone, label: 'Mobile App', desc: 'Expo, React Native' },
                  { icon: Network, label: 'API Layer', desc: 'Node.js/FastAPI, WebSocket, REST' },
                  { icon: Database, label: 'Data Layer', desc: 'PostgreSQL, pgvector, Redis' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-2 p-2 rounded-lg bg-textbook-bg/50">
                      <Icon className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-textbook-text">{item.label}</div>
                        <div className="text-textbook-muted">{item.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack Overview */}
      <section id="tech-stack" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <SectionHeading
            title="Tech Stack Overview"
            subtitle="Every tool and framework you'll master across the 24 chapters"
          />

          <div className="space-y-8">
            {techStackCategories.map((category) => {
              const Icon = category.icon;
              return (
                <div key={category.name} className="card">
                  <div className="flex items-center gap-3 p-4 border-b border-textbook-border bg-textbook-card/50">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-950/80 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    </div>
                    <h3 className="font-semibold text-textbook-text">{category.name}</h3>
                  </div>
                  <div className="p-4">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {category.items.map(([name, desc]) => (
                        <div key={name} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-textbook-bg/50 transition-colors">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="font-medium text-sm text-textbook-text">{name}</div>
                            <div className="text-xs text-textbook-muted">{desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Checklist */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border">
        <div className="max-w-4xl mx-auto">
          <SectionHeading
            title="Feature Checklist"
            subtitle="Everything the final app will do — organized by capability area"
          />

          <div className="grid sm:grid-cols-2 gap-6">
            {featureCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.name} className="card p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-950/80 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <h3 className="font-semibold text-textbook-text">{cat.name}</h3>
                    <span className="ml-auto text-xs text-textbook-muted">{cat.features.length} features</span>
                  </div>
                  <ul className="space-y-2">
                    {cat.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-textbook-muted">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chapter-to-Feature Mapping */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <SectionHeading
            title="Chapter-to-Feature Mapping"
            subtitle="Which chapters deliver which capabilities"
          />

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-textbook-card border-b border-textbook-border">
                    <th className="text-left px-4 py-3 font-semibold text-textbook-text">Chapter</th>
                    <th className="text-left px-4 py-3 font-semibold text-textbook-text">Features Delivered</th>
                    <th className="text-right px-4 py-3 font-semibold text-textbook-text hidden sm:table-cell">Link</th>
                  </tr>
                </thead>
                <tbody>
                  {chapterFeatureMap.map((row) => {
                    const slug = row.ch.includes('-')
                      ? CHAPTERS.find((c) => c.number === parseInt(row.ch.split('-')[0]))?.slug
                      : CHAPTERS.find((c) => c.number === parseInt(row.ch))?.slug;
                    return (
                      <tr key={row.ch} className="border-b border-textbook-border hover:bg-textbook-bg/50 transition-colors">
                        <td className="px-4 py-3 align-top">
                          <span className="font-mono text-xs font-bold bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded">
                            {row.ch}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {row.features.map((f) => (
                              <span key={f} className="text-xs px-2 py-0.5 bg-textbook-bg dark:bg-textbook-card border border-textbook-border rounded text-textbook-muted">
                                {f}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right hidden sm:table-cell">
                          {slug && (
                            <Link href={`/chapters/${slug}`} className="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 hover:underline text-xs">
                              Open <ExternalLink className="w-3 h-3" />
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* CTA — Links to Chapters */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent to-primary-50/30 dark:to-primary-950/10 border-t border-textbook-border">
        <div className="max-w-3xl mx-auto text-center">
          <SectionHeading
            title="Ready to Start Building?"
            subtitle="Your Prompt Library project starts here"
          />

          <div className="card p-8">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
              <Link href="/chapters/what-is-software" className="btn-primary shadow-lg shadow-primary-500/20 w-full sm:w-auto">
                <TerminalIcon className="w-5 h-5 mr-2" />
                Start Chapter 1
              </Link>
              <span className="text-textbook-muted text-sm">or</span>
              <Link href="/" className="btn-secondary w-full sm:w-auto">
                <BookOpen className="w-5 h-5 mr-2" />
                Browse All Chapters
              </Link>
            </div>

            <p className="text-sm text-textbook-muted">
              Chapter 1 requires no prior experience — just curiosity. You&apos;ll learn the mental models that make software make sense.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-textbook-border bg-textbook-card">
        <div className="max-w-4xl mx-auto text-center text-textbook-muted text-sm">
          <p>AI Developer's Reference Guide — Build Production-Grade Software with AI Agents</p>
          <div className="mt-3 flex items-center justify-center gap-3 text-xs">
            <span>24 Chapters</span>
            <span>•</span>
            <span>One Complete Project</span>
            <span>•</span>
            <span>Zero Prerequisites</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function TerminalIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}
