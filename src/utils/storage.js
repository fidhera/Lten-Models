const PREFIX = 'lten.';

export function readLocal(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readApiKeys() {
  const keys = readLocal('apiKeys', {});
  return keys && typeof keys === 'object' && !Array.isArray(keys) ? keys : {};
}

export function getApiKey(host) {
  if (!host) return '';
  const key = readApiKeys()[host];
  return typeof key === 'string' ? key : '';
}

export function setApiKey(host, apiKey) {
  if (!host) return;
  const keys = readApiKeys();
  keys[host] = apiKey;
  writeLocal('apiKeys', keys);
}

export function clearApiKey(host) {
  if (!host) return;
  const keys = readApiKeys();
  delete keys[host];
  writeLocal('apiKeys', keys);
}
