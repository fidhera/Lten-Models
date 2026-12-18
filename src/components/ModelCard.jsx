import { ArrowUpRight, Layers, Tag, Activity, Loader2, CheckSquare, Square } from 'lucide-react';

const STATUS_STYLES = {
  Healthy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  Limited: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  'Auth Error': 'border-orange-500/30 bg-orange-500/10 text-orange-400',
  'CORS Blocked': 'border-purple-500/30 bg-purple-500/10 text-purple-300',
  Down: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

const STATUS_DOTS = {
  Healthy: 'bg-emerald-400',
  Limited: 'bg-amber-400',
  'Auth Error': 'bg-orange-400',
  'CORS Blocked': 'bg-purple-400',
  Down: 'bg-rose-400',
};

export default function ModelCard({
  model,
  onSelect,
  pingResult,
  isPinging,
  onPing,
  isSelectedForRouting,
  onToggleRouting,
}) {
  const effectiveStatus = pingResult?.status || model.status;
  const statusLabel = pingResult?.label || model.status;
  const statusStyle = STATUS_STYLES[effectiveStatus] || STATUS_STYLES.Healthy;
  const dotStyle = STATUS_DOTS[effectiveStatus] || STATUS_DOTS.Healthy;
  const visibleTags = model.tags.slice(0, 3);

  return (
    <div
      onClick={() => onSelect(model)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(model);
        }
      }}
      className={`group flex h-full cursor-pointer flex-col justify-between rounded-xl border p-5 text-left transition ${
        isSelectedForRouting
          ? 'border-indigo-500/60 bg-[#151926]'
          : 'border-[#1F2430] bg-[#12151C] hover:border-indigo-500/50 hover:bg-[#151923]'
      }`}
    >
      <div className="w-full">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-medium text-indigo-400">
              {model.provider}
            </span>
            <h2 className="mt-0.5 truncate text-base font-semibold text-slate-100 group-hover:text-indigo-200">
              {model.name}
            </h2>
          </div>

          <span
            title={pingResult?.detail || ''}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
            {statusLabel}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
          {model.description}
        </p>

        {pingResult?.status === 'CORS Blocked' && (
          <p className="mt-2 text-[11px] text-purple-300/90">
            {pingResult.detail}
          </p>
        )}
      </div>

      <div className="mt-5 w-full space-y-3">
        <div className="flex items-center justify-between border-t border-[#1F2430] pt-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-slate-500" />
            {model.contextWindow} ctx
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
            <Tag className="h-3.5 w-3.5 text-slate-500" />
            {model.priceLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[#1F2430] bg-[#0B0D12] px-2 py-0.5 text-[11px] text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-400 opacity-80 transition group-hover:opacity-100">
            Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div
          className="flex items-center justify-between gap-2 border-t border-[#1F2430] pt-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onToggleRouting(model.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              isSelectedForRouting
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                : 'border-[#1F2430] bg-[#0B0D12] text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {isSelectedForRouting ? (
              <CheckSquare className="h-3.5 w-3.5 text-indigo-400" />
            ) : (
              <Square className="h-3.5 w-3.5" />
            )}
            <span>Select for Routing</span>
          </button>

          <button
            type="button"
            disabled={isPinging}
            onClick={() => onPing(model)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2430] bg-[#0B0D12] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-indigo-300 disabled:opacity-50"
          >
            {isPinging ? (
              <Loader2 className="h-3 w-3 animate-spin text-indigo-400" />
            ) : (
              <Activity className="h-3 w-3 text-indigo-400" />
            )}
            <span>{isPinging ? 'Testing...' : 'Test Endpoint'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
