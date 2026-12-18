const DEFAULT_TIMEOUT_MS = 8000;

function normalizeBaseUrl(baseUrl) {
  return (baseUrl || '').replace(/\/+$/, '');
}

function isCorsOrNetworkError(err) {
  if (!err) return false;
  return err.name === 'TypeError' && /fetch|network|cors/i.test(err.message || '');
}

function classifyHttpStatus(status) {
  if (status >= 200 && status < 300) return 'Healthy';
  if (status === 401 || status === 403) return 'Auth Error';
  if (status === 429) return 'Limited';
  return 'Down';
}

function formatPingResult(status, latencyMs, detail = '') {
  if (status === 'Healthy') {
    return { status: 'Healthy', label: `Healthy (${latencyMs} ms)`, latencyMs, detail };
  }
  if (status === 'Limited') {
    return { status: 'Limited', label: 'Rate Limited (429)', latencyMs, detail };
  }
  if (status === 'Auth Error') {
    return { status: 'Auth Error', label: 'Auth Error', latencyMs, detail };
  }
  if (status === 'CORS Blocked') {
    return {
      status: 'CORS Blocked',
      label: 'CORS Blocked',
      latencyMs,
      detail:
        detail ||
        'Blocked by browser CORS policy. Test via local 9Router/proxy (e.g. http://127.0.0.1:4000/v1).',
    };
  }
  return { status: 'Down', label: 'Down', latencyMs, detail };
}

/**
 * Ping a model endpoint using /chat/completions (max_tokens: 5) with fallback to /models.
 */
export async function pingModelEndpoint(model, apiKey = '') {
  const base = normalizeBaseUrl(model.baseUrl);
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  const start = performance.now();

  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: model.modelId,
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 5,
      }),
    });

    const latencyMs = Math.round(performance.now() - start);
    const status = classifyHttpStatus(res.status);
    return formatPingResult(status, latencyMs, `HTTP ${res.status}`);
  } catch (err) {
    if (err?.name === 'AbortError') {
      const latencyMs = Math.round(performance.now() - start);
      return formatPingResult('Down', latencyMs, 'Request timed out (8s)');
    }

    try {
      const fallbackRes = await fetch(`${base}/models`, {
        method: 'GET',
        headers: apiKey.trim() ? { Authorization: `Bearer ${apiKey.trim()}` } : {},
        signal: controller.signal,
      });
      const latencyMs = Math.round(performance.now() - start);
      const status = classifyHttpStatus(fallbackRes.status);
      return formatPingResult(status, latencyMs, `Fallback /models HTTP ${fallbackRes.status}`);
    } catch (fallbackErr) {
      const latencyMs = Math.round(performance.now() - start);
      if (isCorsOrNetworkError(fallbackErr) || isCorsOrNetworkError(err)) {
        return formatPingResult('CORS Blocked', latencyMs);
      }
      return formatPingResult('Down', latencyMs, fallbackErr?.message || 'Network error');
    }
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ping multiple models with a max concurrency limit.
 */
export async function pingModelsWithConcurrency(models, concurrency = 3, onResult) {
  const queue = [...models];
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length > 0) {
      const model = queue.shift();
      if (!model) break;
      const result = await pingModelEndpoint(model);
      onResult(model.id, result);
    }
  });
  await Promise.all(workers);
}

/**
 * Send a quick test chat completion request to the model endpoint.
 */
export async function sendChatTest(model, prompt, apiKey = '') {
  const base = normalizeBaseUrl(model.baseUrl);
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  const start = performance.now();

  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: model.modelId,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const latencyMs = Math.round(performance.now() - start);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      throw new Error(msg);
    }

    const reply =
      data?.choices?.[0]?.message?.content ??
      data?.choices?.[0]?.text ??
      JSON.stringify(data, null, 2);

    return {
      reply,
      latencyMs,
      usage: data?.usage || null,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Request timed out after 30s.');
    }
    if (isCorsOrNetworkError(err)) {
      throw new Error(
        'Blocked by browser CORS policy. Route this request through your local 9Router/proxy.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
