import { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Terminal,
  Sparkles,
  Activity,
  Loader2,
  Eye,
  EyeOff,
  Send,
  Trash2,
  KeyRound,
} from 'lucide-react';
import { sendChatTest } from '../utils/gatewayClient';

const API_KEY_STORAGE = 'lten_playground_api_key';

export default function ModelModal({
  model,
  onClose,
  pingResult,
  isPinging,
  onPing,
}) {
  const [activeTab, setActiveTab] = useState('details');
  const [copiedKey, setCopiedKey] = useState(null);

  // Playground state
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(API_KEY_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [showKey, setShowKey] = useState(false);
  const [prompt, setPrompt] = useState('Say hello in one short sentence.');
  const [isSending, setIsSending] = useState(false);
  const [chatResult, setChatResult] = useState(null);
  const [chatError, setChatError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    try {
      if (apiKey) {
        localStorage.setItem(API_KEY_STORAGE, apiKey);
      } else {
        localStorage.removeItem(API_KEY_STORAGE);
      }
    } catch {
      // Ignore storage errors
    }
  }, [apiKey]);

  if (!model) return null;

  const formattedJson =
    typeof model.jsonConfig === 'string'
      ? model.jsonConfig
      : JSON.stringify(model.jsonConfig, null, 2);

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  const handleSendTest = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || isSending) return;
    setIsSending(true);
    setChatError('');
    setChatResult(null);

    try {
      const res = await sendChatTest(model, prompt.trim(), apiKey);
      setChatResult(res);
    } catch (err) {
      setChatError(err?.message || 'Request failed.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1F2430] bg-[#12151C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-indigo-400">
                {model.provider}
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">
                {model.contextWindow} context
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">{model.priceLabel}</span>
            </div>
            <h2 className="mt-1 text-xl font-semibold text-slate-100">
              {model.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg border border-[#1F2430] bg-[#0B0D12] p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs + Test Endpoint */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2430] pb-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#1F2430] bg-[#0B0D12] p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'details'
                  ? 'bg-indigo-500/20 text-indigo-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Details &amp; Config
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('playground')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'playground'
                  ? 'bg-indigo-500/20 text-indigo-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Quick Test Chat
            </button>
          </div>

          <div className="flex items-center gap-2">
            {pingResult && (
              <span className="text-xs text-slate-300">{pingResult.label}</span>
            )}
            <button
              type="button"
              disabled={isPinging}
              onClick={() => onPing(model)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-indigo-300 disabled:opacity-50"
            >
              {isPinging ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
              ) : (
                <Activity className="h-3.5 w-3.5 text-indigo-400" />
              )}
              <span>{isPinging ? 'Testing...' : 'Test Endpoint'}</span>
            </button>
          </div>
        </div>

        {activeTab === 'details' ? (
          <>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {model.description}
            </p>

            <div className="mt-4 rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Best for (Cline / 9Router)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {model.bestFor}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex flex-col gap-1.5 rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">
                    Model ID
                  </div>
                  <code className="block truncate text-xs text-slate-200">
                    {model.modelId}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('modelId', model.modelId)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#1F2430] bg-[#12151C] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-indigo-300"
                >
                  {copiedKey === 'modelId' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Model ID</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col gap-1.5 rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">
                    Base URL
                  </div>
                  <code className="block truncate text-xs text-slate-200">
                    {model.baseUrl}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('baseUrl', model.baseUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#1F2430] bg-[#12151C] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-indigo-300"
                >
                  {copiedKey === 'baseUrl' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Base URL</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Terminal className="h-3.5 w-3.5" />
                  JSON Config Preview
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('jsonConfig', formattedJson)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/25"
                >
                  {copiedKey === 'jsonConfig' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy JSON Config</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="overflow-x-auto rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3.5 text-xs leading-relaxed text-slate-300">
                <code>{formattedJson}</code>
              </pre>
            </div>
          </>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <KeyRound className="h-3.5 w-3.5 text-indigo-400" />
                  API Key (optional for local 9Router)
                </label>
                {apiKey && (
                  <button
                    type="button"
                    onClick={() => setApiKey('')}
                    className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear Key
                  </button>
                )}
              </div>

              <div className="mt-2 flex items-center gap-2">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="flex-1 rounded-lg border border-[#1F2430] bg-[#12151C] px-3 py-1.5 text-xs text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-500/60"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="rounded-lg border border-[#1F2430] bg-[#12151C] p-1.5 text-slate-400 hover:text-slate-200"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Stored only in your browser&apos;s localStorage. Never sent to any third-party server.
              </p>
            </div>

            <form onSubmit={handleSendTest} className="space-y-2.5">
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter a quick test prompt..."
                className="w-full rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setChatResult(null);
                    setChatError('');
                  }}
                  className="rounded-lg border border-[#1F2430] bg-[#0B0D12] px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:text-slate-200"
                >
                  Clear Chat
                </button>
                <button
                  type="submit"
                  disabled={isSending || !prompt.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/20 px-4 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{isSending ? 'Sending...' : 'Send Test'}</span>
                </button>
              </div>
            </form>

            {chatError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {chatError}
              </div>
            )}

            {chatResult && (
              <div className="rounded-xl border border-[#1F2430] bg-[#0B0D12] p-3.5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2430] pb-2 text-[11px] text-slate-400">
                  <span className="font-medium text-emerald-400">
                    Assistant Response
                  </span>
                  <div className="flex items-center gap-3">
                    <span>Latency: {chatResult.latencyMs} ms</span>
                    {chatResult.usage?.total_tokens != null && (
                      <span>Tokens: {chatResult.usage.total_tokens}</span>
                    )}
                  </div>
                </div>
                <div className="whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
                  {chatResult.reply}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
