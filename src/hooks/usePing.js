import { useCallback, useMemo, useState } from 'react';
import { pingEndpoint, runWithConcurrency, describePing } from '../utils/gatewayClient';

const PING_STATUS = {
  IDLE: 'idle',
  PINGING: 'pinging',
  DONE: 'done',
};

export function usePing(models) {
  const [status, setStatus] = useState(PING_STATUS.IDLE);
  const [pingResults, setPingResults] = useState({});

  const runSingle = useCallback(
    async (model) => {
      const result = await pingEndpoint(model, { timeoutMs: 8000 });
      setPingResults((prev) => ({ ...prev, [model.id]: result }));
      return result;
    },
    []
  );

  const runSelected = useCallback(
    (selection) => {
      setStatus(PING_STATUS.PINGING);
      const targets = models.filter((m) => selection.includes(m.id));
      if (targets.length === 0) {
        setStatus(PING_STATUS.IDLE);
        return;
      }
      runWithConcurrency(targets, 3, runSingle).then(() => {
        setStatus(PING_STATUS.DONE);
      });
    },
    [models, runSingle]
  );

  const pingAllVisible = useCallback(
    (visibleModels) => {
      setStatus(PING_STATUS.PINGING);
      runWithConcurrency(visibleModels, 3, runSingle).then(() => {
        setStatus(PING_STATUS.DONE);
      });
    },
    [runSingle]
  );

  const clearResults = useCallback(() => {
    setPingResults({});
    setStatus(PING_STATUS.IDLE);
  }, []);

  const latestForModel = useCallback((modelId) => pingResults[modelId], [pingResults]);

  return useMemo(
    () => ({
      status,
      pingResults,
      latestForModel,
      runSelected,
      pingAllVisible,
      clearResults,
      PING_STATUS,
    }),
    [status, pingResults, latestForModel, runSelected, pingAllVisible, clearResults]
  );
}
