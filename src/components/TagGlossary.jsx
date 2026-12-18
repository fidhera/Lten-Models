import { BookOpen } from 'lucide-react';

const TAG_GLOSSARY = [
  {
    tag: 'Free API',
    description: 'Available via free-tier endpoints without upfront billing (subject to provider rate limits).',
  },
  {
    tag: 'Coding',
    description: 'Tuned for code generation, refactoring, debugging, and repository-level tasks.',
  },
  {
    tag: 'Vision',
    description: 'Supports image inputs such as UI screenshots, diagrams, and error captures.',
  },
  {
    tag: 'Fast',
    description: 'Low-latency inference suited for quick edits, autocomplete, and rapid iteration.',
  },
  {
    tag: 'Uncensored',
    description: 'Minimal refusal guardrails; useful for security research and unfiltered creative tasks.',
  },
];

export default function TagGlossary() {
  return (
    <section className="mt-14 border-t border-[#1F2430] pt-10">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
        <BookOpen className="h-4 w-4 text-indigo-400" />
        <h2>What the tags mean</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TAG_GLOSSARY.map((item) => (
          <div
            key={item.tag}
            className="rounded-xl border border-[#1F2430] bg-[#12151C] p-4"
          >
            <span className="inline-block rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-300">
              {item.tag}
            </span>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
