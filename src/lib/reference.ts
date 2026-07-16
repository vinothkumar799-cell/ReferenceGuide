export interface Appendix {
  number: string;
  title: string;
  description: string;
  associatedChapters: number[];
  slug: string;
}

export interface CheatSheet {
  title: string;
  description: string;
  topics: string[];
  slug: string;
}

export interface ReferenceCard {
  title: string;
  subtitle: string;
  icon: string;
  items: { label: string; value: string }[];
  slug: string;
}

export const APPENDICES: Appendix[] = [
  {
    number: 'A',
    title: 'Docker CLI Reference',
    description: 'Essential Docker commands for building, running, and managing containers.',
    associatedChapters: [9],
    slug: 'docker-cli',
  },
  {
    number: 'B',
    title: 'HTTP Status Codes & Methods',
    description: 'Every HTTP status code and method you need for REST API development.',
    associatedChapters: [5, 6],
    slug: 'http-status-codes',
  },
  {
    number: 'C',
    title: 'Git Command Reference',
    description: 'Common Git commands for daily development workflows.',
    associatedChapters: [2, 3],
    slug: 'git-commands',
  },
  {
    number: 'D',
    title: 'SQL Cheat Sheet',
    description: 'Common SQL queries, joins, aggregations, and window functions.',
    associatedChapters: [5, 19],
    slug: 'sql-cheat-sheet',
  },
];

export const CHEAT_SHEETS: CheatSheet[] = [
  {
    title: 'Git Basics',
    description: 'Every Git command you need day-to-day, from init to rebase.',
    topics: ['Setup', 'Daily Workflow', 'Branching', 'Undoing Changes', 'Remote', 'Inspection'],
    slug: 'git-basics',
  },
  {
    title: 'React Hooks',
    description: 'Common React Hooks API signatures, dependencies, and patterns.',
    topics: ['State', 'Effects', 'Refs', 'Context', 'Performance', 'Custom Hooks'],
    slug: 'react-hooks',
  },
  {
    title: 'TypeScript Types',
    description: 'TypeScript type system essentials: unions, generics, utility types.',
    topics: ['Primitives', 'Unions & Intersections', 'Generics', 'Utility Types', 'Type Guards'],
    slug: 'typescript-types',
  },
  {
    title: 'Docker Compose',
    description: 'Common Docker Compose patterns for multi-service applications.',
    topics: ['Services', 'Networks', 'Volumes', 'Environment', 'Health Checks', 'Profiles'],
    slug: 'docker-compose',
  },
];

export const REFERENCE_CARDS: ReferenceCard[] = [
  {
    title: 'Dockerfile',
    subtitle: 'Quick reference',
    icon: '🐳',
    items: [
      { label: 'FROM', value: 'Base image' },
      { label: 'WORKDIR', value: 'Set working dir' },
      { label: 'COPY', value: 'Copy files' },
      { label: 'RUN', value: 'Execute command' },
      { label: 'EXPOSE', value: 'Document port' },
      { label: 'CMD', value: 'Default command' },
    ],
    slug: 'dockerfile',
  },
  {
    title: 'Kubernetes Pods',
    subtitle: 'Quick reference',
    icon: '☸️',
    items: [
      { label: 'apiVersion', value: 'v1' },
      { label: 'kind', value: 'Pod' },
      { label: 'containers', value: 'Container[]' },
      { label: 'ports', value: 'ContainerPort[]' },
      { label: 'env', value: 'EnvVar[]' },
      { label: 'resources', value: 'ResourceRequirements' },
    ],
    slug: 'kubernetes-pods',
  },
  {
    title: 'PostgreSQL Queries',
    subtitle: 'Quick reference',
    icon: '🐘',
    items: [
      { label: 'SELECT', value: 'Query rows' },
      { label: 'INSERT', value: 'Add rows' },
      { label: 'UPDATE', value: 'Modify rows' },
      { label: 'DELETE', value: 'Remove rows' },
      { label: 'JOIN', value: 'Combine tables' },
      { label: 'EXPLAIN', value: 'Analyze query' },
    ],
    slug: 'postgresql-queries',
  },
  {
    title: 'HTTP Methods',
    subtitle: 'Quick reference',
    icon: '🌐',
    items: [
      { label: 'GET', value: 'Read resource' },
      { label: 'POST', value: 'Create resource' },
      { label: 'PUT', value: 'Replace resource' },
      { label: 'PATCH', value: 'Partial update' },
      { label: 'DELETE', value: 'Remove resource' },
      { label: 'HEAD', value: 'Headers only' },
    ],
    slug: 'http-methods',
  },
];

export function getAppendix(slug: string): Appendix | undefined {
  return APPENDICES.find((a) => a.slug === slug);
}

export function getCheatSheet(slug: string): CheatSheet | undefined {
  return CHEAT_SHEETS.find((c) => c.slug === slug);
}

export function getReferenceCard(slug: string): ReferenceCard | undefined {
  return REFERENCE_CARDS.find((c) => c.slug === slug);
}
