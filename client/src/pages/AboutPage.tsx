import { Code2, Container, Database, Server } from 'lucide-react';

const STACK_SECTIONS = [
  {
    title: 'Frontend',
    icon: Code2,
    description: 'Accessible, fast interfaces with strong static typing.',
    items: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router'],
  },
  {
    title: 'Backend',
    icon: Server,
    description: 'Clean REST APIs with validation, rate limiting, and JWT auth.',
    items: ['Node.js', 'Express', 'TypeScript', 'Zod', 'JWT & bcryptjs'],
  },
  {
    title: 'Database',
    icon: Database,
    description: 'Schema modeling, indexing, and managed cloud persistence.',
    items: ['MongoDB', 'Mongoose', 'MongoDB Atlas', 'Text & Index Queries'],
  },
  {
    title: 'DevOps & Cloud',
    icon: Container,
    description: 'Repeatable containers, automated CI, and cloud deployments.',
    items: [
      'Docker',
      'Docker Compose',
      'GitHub Actions CI',
      'Render',
      'Vercel',
    ],
  },
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          About &amp; Tech Stack
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">
          Hi, I&apos;m Akshat
        </h1>
        <p className="mt-3 leading-relaxed text-slate-300">
          I build full-stack web applications using the MERN stack and
          TypeScript. This blog documents practical engineering patterns across
          React, Node.js, MongoDB, JavaScript fundamentals, and DevOps
          automation.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">My Tech Stack</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {STACK_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-6"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-5 w-5 text-sky-400" />
                  <h3 className="text-lg font-semibold text-white">
                    {section.title}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {section.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {section.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
