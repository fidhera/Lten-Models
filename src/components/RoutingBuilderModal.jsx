import { useState, useEffect } from 'react';
import {
  X,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Check,
  Download,
  Route,
} from 'lucide-react';

export default function RoutingBuilderModal({
  isOpen,
  onClose,
  selectedModels,
  settings,
  onUpdateSettings,
  onMoveModel,
  onRemoveModel,
  onClearSelection,
  jsonConfig,
  yamlConfig,
}) {
  const [formatTab, setFormatTab] = useState('json');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeConfig = formatTab === 'json' ? jsonConfig : yamlConfig;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeConfig);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonConfig], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '9router-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#1F2430] bg-[#12151C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
              <Route className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-100">
                9Router Config Builder
              </h2>
              <p className="text-xs text-slate-400">
                Order your Primary and Fallback models, then export JSON or YAML.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close builder"
            className="rounded-lg border border-[#1F2430] bg-[#0B0D12] p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Route Name
            </label>
            <input
              type="text"
              value={settings.routeName}
              onChange={(e) => onUpdateSettings({ routeName: e.target.value })}
              className="w-full rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500/60"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Base URL Override
            </label>
            <input
              type="text"
              value={settings.baseUrlOverride}
              onChange={(e) =>
                onUpdateSettings({ baseUrlOverride: e.target.value })
              }
              className="w-full rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500/60"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Retry On Status (comma-separated)
            </label>
            <input
              type="text"
              value={settings.retryOnStatus}
              onChange={(e) =>
                onUpdateSettings({ retryOnStatus: e.target.value })
              }
              className="w-full rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500/60"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Timeout (ms)
            </label>
            <input
              type="number"
              min={1000}
              step={1000}
              value={settings.timeoutMs}
              onChange={(e) =>
                onUpdateSettings({ timeoutMs: e.target.value })
              }
              className="w-full rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500/60"
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Priority Queue ({selectedModels.length})
            </h3>
            {selectedModels.length > 0 && (
              <button
                type="button"
                onClick={onClearSelection}
                className="text-xs text-rose-400 hover:text-rose-300"
              >
                Clear all
              </button>
            )}
          </div>

          {selectedModels.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#1F2430] bg-[#0B0D12] p-6 text-center text-xs text-slate-500">
              No models selected. Use &ldquo;Select for Routing&rdquo; on any model card to add it here.
            </div>
          ) : (
            <div className="space-y-2">
              {selectedModels.map((model, idx) => (
                <div
                  key={model.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1F2430] bg-[#0B0D12] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                          idx === 0
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {idx === 0 ? 'Primary' : `Fallback ${idx}`}
                      </span>
                      <span className="truncate text-xs font-medium text-slate-200">
                        {model.name}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-500">
                      {model.provider} • {model.modelId}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveModel(model.id, 'up')}
                      title="Move up"
                      className="rounded-md border border-[#1F2430] bg-[#12151C] p-1 text-slate-400 transition hover:text-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === selectedModels.length - 1}
                      onClick={() => onMoveModel(model.id, 'down')}
                      title="Move down"
                      className="rounded-md border border-[#1F2430] bg-[#12151C] p-1 text-slate-400 transition hover:text-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveModel(model.id)}
                      title="Remove"
                      className="rounded-md border border-[#1F2430] bg-[#12151C] p-1 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[#1F2430] bg-[#0B0D12] p-0.5">
              <button
                type="button"
                onClick={() => setFormatTab('json')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  formatTab === 'json'
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                JSON
              </button>
              <button
                type="button"
                onClick={() => setFormatTab('yaml')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  formatTab === 'yaml'
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                YAML
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-indigo-300"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Config</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download 9router-config.json</span>
              </button>
            </div>
          </div>

          <pre className="max-h-60 overflow-auto rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3.5 text-xs leading-relaxed text-slate-300">
            <code>{activeConfig}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
