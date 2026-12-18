import { useMemo, useState, useCallback } from 'react';
import modelsData from './data/models.json';
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import ModelCard from './components/ModelCard';
import ModelModal from './components/ModelModal';
import RoutingBuilderModal from './components/RoutingBuilderModal';
import TagGlossary from './components/TagGlossary';
import {
  pingModelEndpoint,
  pingModelsWithConcurrency,
} from './utils/gatewayClient';
import { useRoutingBuilder } from './hooks/useRoutingBuilder';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [selectedProvider, setSelectedProvider] = useState('All');
  const [activeModel, setActiveModel] = useState(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  // Runtime health check state (never mutates models.json)
  const [pingResults, setPingResults] = useState({});
  const [pingingIds, setPingingIds] = useState({});
  const [isPingingAll, setIsPingingAll] = useState(false);

  const routing = useRoutingBuilder(modelsData);

  const providers = useMemo(() => {
    return Array.from(new Set(modelsData.map((m) => m.provider))).sort();
  }, []);

  const filteredModels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return modelsData.filter((model) => {
      const matchesQuery =
        !query ||
        model.name.toLowerCase().includes(query) ||
        model.provider.toLowerCase().includes(query) ||
        model.modelId.toLowerCase().includes(query);

      const matchesTag =
        selectedTag === 'All' || model.tags.includes(selectedTag);

      const matchesProvider =
        selectedProvider === 'All' || model.provider === selectedProvider;

      return matchesQuery && matchesTag && matchesProvider;
    });
  }, [searchQuery, selectedTag, selectedProvider]);

  const handlePingModel = useCallback(async (model) => {
    setPingingIds((prev) => ({ ...prev, [model.id]: true }));
    const result = await pingModelEndpoint(model);
    setPingResults((prev) => ({ ...prev, [model.id]: result }));
    setPingingIds((prev) => ({ ...prev, [model.id]: false }));
  }, []);

  const handlePingAllVisible = useCallback(async () => {
    if (isPingingAll || filteredModels.length === 0) return;
    setIsPingingAll(true);
    const loadingMap = {};
    for (const m of filteredModels) loadingMap[m.id] = true;
    setPingingIds((prev) => ({ ...prev, ...loadingMap }));

    await pingModelsWithConcurrency(filteredModels, 3, (id, result) => {
      setPingResults((prev) => ({ ...prev, [id]: result }));
      setPingingIds((prev) => ({ ...prev, [id]: false }));
    });

    setIsPingingAll(false);
  }, [filteredModels, isPingingAll]);

  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-100">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalModels={modelsData.length}
        filteredCount={filteredModels.length}
        selectedCount={routing.selectedModels.length}
        onOpenBuilder={() => setIsBuilderOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <FilterBar
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          selectedProvider={selectedProvider}
          onSelectProvider={setSelectedProvider}
          providers={providers}
          onPingAllVisible={handlePingAllVisible}
          isPingingAll={isPingingAll}
          visibleCount={filteredModels.length}
        />

        {filteredModels.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredModels.map((model) => (
              <ModelCard
                key={model.id}
                model={model}
                onSelect={setActiveModel}
                pingResult={pingResults[model.id]}
                isPinging={Boolean(pingingIds[model.id])}
                onPing={handlePingModel}
                isSelectedForRouting={routing.selectedIds.includes(model.id)}
                onToggleRouting={routing.toggleModel}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-[#1F2430] bg-[#12151C] p-10 text-center">
            <p className="text-sm font-medium text-slate-300">
              No models match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTag('All');
                setSelectedProvider('All');
              }}
              className="mt-3 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/20"
            >
              Reset filters
            </button>
          </div>
        )}

        <TagGlossary />
      </main>

      <ModelModal
        model={activeModel}
        onClose={() => setActiveModel(null)}
        pingResult={activeModel ? pingResults[activeModel.id] : null}
        isPinging={activeModel ? Boolean(pingingIds[activeModel.id]) : false}
        onPing={handlePingModel}
      />

      <RoutingBuilderModal
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        selectedModels={routing.selectedModels}
        settings={routing.settings}
        onUpdateSettings={routing.updateSettings}
        onMoveModel={routing.moveModel}
        onRemoveModel={routing.removeModel}
        onClearSelection={routing.clearSelection}
        jsonConfig={routing.jsonConfig}
        yamlConfig={routing.yamlConfig}
      />
    </div>
  );
}
