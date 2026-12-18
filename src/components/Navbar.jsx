import { Search, Cpu, Github, Route } from 'lucide-react';

export default function Navbar({
  searchQuery,
  onSearchChange,
  totalModels,
  filteredCount,
  selectedCount = 0,
  onOpenBuilder,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1F2430] bg-[#0B0D12]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-slate-100">
                  LTen Models
                </h1>
                <span className="rounded-full border border-[#1F2430] bg-[#12151C] px-2 py-0.5 text-xs font-medium text-slate-400">
                  {filteredCount === totalModels
                    ? `${totalModels} models`
                    : `${filteredCount} / ${totalModels}`}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Curated AI endpoints for Cline &amp; 9Router
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-center gap-2.5 sm:max-w-md md:max-w-xl">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search model, provider, or modelId..."
              className="w-full rounded-lg border border-[#1F2430] bg-[#12151C] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30"
            />
          </div>

          <button
            type="button"
            onClick={onOpenBuilder}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/25"
          >
            <Route className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">9Router Builder</span>
            {selectedCount > 0 && (
              <span className="rounded-full bg-indigo-500 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                {selectedCount}
              </span>
            )}
          </button>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            title="GitHub"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1F2430] bg-[#12151C] text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
