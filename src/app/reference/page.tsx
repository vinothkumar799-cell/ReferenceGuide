import Link from 'next/link';
import { APPENDICES, CHEAT_SHEETS, REFERENCE_CARDS } from '@/lib/reference';
import { BookOpen, FileText, Layers, Grid3x3, ArrowRight } from 'lucide-react';

const sections = [
  {
    title: 'Glossary',
    description: 'A–Z definitions of every key term used in the textbook.',
    icon: BookOpen,
    href: '/reference/glossary',
    count: 'A–Z',
    color: 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300',
    hoverBorder: 'hover:border-blue-400 dark:hover:border-blue-600',
  },
  {
    title: 'Appendices',
    description: 'In-depth reference material on Docker, Git, HTTP, SQL, and more.',
    icon: FileText,
    href: '/reference/appendix/docker-cli',
    count: `${APPENDICES.length} appendices`,
    color: 'bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300',
    hoverBorder: 'hover:border-violet-400 dark:hover:border-violet-600',
  },
  {
    title: 'Cheat Sheets',
    description: 'Compact quick-reference guides for everyday tools and patterns.',
    icon: Layers,
    href: '/reference/cheat-sheet/git-basics',
    count: `${CHEAT_SHEETS.length} sheets`,
    color: 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300',
    hoverBorder: 'hover:border-amber-400 dark:hover:border-amber-600',
  },
  {
    title: 'Quick-Reference Cards',
    description: 'Ultra-compact cards with essential syntax at a glance.',
    icon: Grid3x3,
    href: '/reference/cards',
    count: `${REFERENCE_CARDS.length} cards`,
    color: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300',
    hoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-600',
  },
];

export default function ReferencePage() {
  return (
    <div className="min-h-screen pb-16">
      <div className="textbook-container">
        <div className="mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-textbook-text mb-4">Reference</h1>
          <p className="text-xl text-textbook-muted max-w-2xl">
            Quick-access reference materials — glossary, appendices, cheat sheets, and cards — to support your learning.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {sections.map((section) => (
            <Link
              key={section.title}
              href={section.href}
              className={`card p-6 group transition-all duration-200 border-2 ${section.hoverBorder}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${section.color}`}>
                  <section.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-bold text-textbook-text group-hover:text-primary-600 transition-colors">
                      {section.title}
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-textbook-bg dark:bg-textbook-card/80 border border-textbook-border text-textbook-muted flex-shrink-0">
                      {section.count}
                    </span>
                  </div>
                  <p className="text-textbook-muted">{section.description}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-textbook-border group-hover:text-primary-600 transition-colors flex-shrink-0 mt-3" />
              </div>
            </Link>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <section>
            <h2 className="text-2xl font-bold text-textbook-text mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-violet-600" />
              Appendices
            </h2>
            <div className="space-y-3">
              {APPENDICES.map((app) => (
                <Link
                  key={app.slug}
                  href={`/reference/appendix/${app.slug}`}
                  className="card p-4 block group hover:border-violet-400 dark:hover:border-violet-600 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950/80 flex items-center justify-center text-sm font-bold text-violet-700 dark:text-violet-300 flex-shrink-0">
                      {app.number}
                    </span>
                    <div>
                      <h3 className="font-semibold text-textbook-text group-hover:text-violet-600 transition-colors">
                        Appendix {app.number}: {app.title}
                      </h3>
                      <p className="text-sm text-textbook-muted">{app.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-textbook-text mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-600" />
              Cheat Sheets
            </h2>
            <div className="space-y-3">
              {CHEAT_SHEETS.map((sheet) => (
                <Link
                  key={sheet.slug}
                  href={`/reference/cheat-sheet/${sheet.slug}`}
                  className="card p-4 block group hover:border-amber-400 dark:hover:border-amber-600 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-textbook-text group-hover:text-amber-600 transition-colors">
                        {sheet.title}
                      </h3>
                      <p className="text-sm text-textbook-muted mb-1">{sheet.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {sheet.topics.map((t) => (
                          <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-medium">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-textbook-text mb-4 flex items-center gap-2">
            <Grid3x3 className="w-5 h-5 text-emerald-600" />
            Quick-Reference Cards
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REFERENCE_CARDS.map((card) => (
              <div key={card.slug} className="card p-4 border-2 border-transparent hover:border-emerald-400 dark:hover:border-emerald-600 transition-all">
                <div className="text-2xl mb-2">{card.icon}</div>
                <h3 className="font-semibold text-textbook-text mb-1">{card.title}</h3>
                <p className="text-xs text-textbook-muted mb-3">{card.subtitle}</p>
                <div className="space-y-1">
                  {card.items.map((item) => (
                    <div key={item.label} className="flex justify-between text-xs">
                      <span className="font-mono font-semibold text-textbook-text">{item.label}</span>
                      <span className="text-textbook-muted">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
