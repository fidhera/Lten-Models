import { Filter, Activity, Loader2 } from 'lucide-react';

const TAG_FILTERS = ['All', 'Free API', 'Coding', 'Vision', 'Fast', 'Uncensored'];

export default function FilterBar({
  selectedTag,
  onSelectTag,
  selectedProvider,
  onSelectProvider,
  providers,
  onPingAllVisible,
  isPingingAll,
  visibleCount,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {TAG_FILTERS.map((tag) => {
          const active = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300'
                  : 'border-[#1F2430] bg-[#12151C] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
        <button
          type="button"
          disabled={isPingingAll || visibleCount === 0}
          onClick={onPingAllVisible}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2430] bg-[#12151C] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-indigo-300 disabled:opacity-50"
        >
          {isPingingAll ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
          ) : (
            <Activity className="h-3.5 w-3.5 text-indigo-400" />
          )}
          <span>{isPingingAll ? 'Pinging...' : 'Ping All Visible'}</span>
        </button>

        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-500" />
          <select
            value={selectedProvider}
            onChange={(e) => onSelectProvider(e.target.value)}
            aria-label="Filter by provider"
            className="rounded-lg border border-[#1F2430] bg-[#12151C] px-3 py-1.5 text-xs font-medium text-slate-200 outline-none transition focus:border-indigo-500/60"
          >
            <option value="All">All Providers</option>
            {providers.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
