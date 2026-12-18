import { useState, useEffect, useMemo, useCallback } from 'react';

const STORAGE_KEY = 'lten_routing_builder_v1';

const DEFAULT_SETTINGS = {
  routeName: 'lten-default',
  baseUrlOverride: 'http://127.0.0.1:4000/v1',
  retryOnStatus: '429, 500, 502, 503, 504',
  timeoutMs: 30000,
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { selectedIds: [], settings: DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      selectedIds: Array.isArray(parsed.selectedIds) ? parsed.selectedIds : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    };
  } catch {
    return { selectedIds: [], settings: DEFAULT_SETTINGS };
  }
}

export function useRoutingBuilder(allModels) {
  const initial = useMemo(() => loadSavedState(), []);
  const [selectedIds, setSelectedIds] = useState(initial.selectedIds);
  const [settings, setSettings] = useState(initial.settings);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ selectedIds, settings })
      );
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [selectedIds, settings]);

  const selectedModels = useMemo(() => {
    const map = new Map(allModels.map((m) => [m.id, m]));
    return selectedIds.map((id) => map.get(id)).filter(Boolean);
  }, [allModels, selectedIds]);

  const toggleModel = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const moveModel = useCallback((id, direction) => {
    setSelectedIds((prev) => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return next;
    });
  }, []);

  const removeModel = useCallback((id) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const parsedRetryCodes = useMemo(() => {
    return settings.retryOnStatus
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n));
  }, [settings.retryOnStatus]);

  const configObject = useMemo(() => {
    return {
      routeName: settings.routeName || 'lten-default',
      baseUrl: settings.baseUrlOverride || 'http://127.0.0.1:4000/v1',
      timeoutMs: Number(settings.timeoutMs) || 30000,
      retryOnStatus: parsedRetryCodes,
      targets: selectedModels.map((m, idx) => ({
        priority: idx === 0 ? 'primary' : `fallback-${idx}`,
        provider: m.provider,
        model: m.modelId,
        upstreamBaseUrl: m.baseUrl,
      })),
    };
  }, [settings, parsedRetryCodes, selectedModels]);

  const jsonConfig = useMemo(
    () => JSON.stringify(configObject, null, 2),
    [configObject]
  );

  const yamlConfig = useMemo(() => {
    const lines = [
      `routeName: ${configObject.routeName}`,
      `baseUrl: ${configObject.baseUrl}`,
      `timeoutMs: ${configObject.timeoutMs}`,
      `retryOnStatus: [${configObject.retryOnStatus.join(', ')}]`,
      `targets:`,
    ];
    if (configObject.targets.length === 0) {
      lines.push(`  []`);
    } else {
      for (const t of configObject.targets) {
        lines.push(`  - priority: ${t.priority}`);
        lines.push(`    provider: ${t.provider}`);
        lines.push(`    model: ${t.model}`);
        lines.push(`    upstreamBaseUrl: ${t.upstreamBaseUrl}`);
      }
    }
    return lines.join('\n');
  }, [configObject]);

  return {
    selectedIds,
    selectedModels,
    settings,
    toggleModel,
    moveModel,
    removeModel,
    clearSelection,
    updateSettings,
    jsonConfig,
    yamlConfig,
  };
}
