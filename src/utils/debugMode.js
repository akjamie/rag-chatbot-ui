const STORAGE_KEY = 'rag_debug_mode';
const DEBUG_EVENT = 'rag-debug-mode-change';

export function getInitialDebugMode() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      return stored === 'true';
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
  return Boolean(import.meta.env?.DEV);
}

export function setStoredDebugMode(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(DEBUG_EVENT, { detail: { enabled: next } }));
  return next;
}

export function subscribeDebugMode(listener) {
  const handler = (event) => {
    listener(Boolean(event?.detail?.enabled));
  };
  window.addEventListener(DEBUG_EVENT, handler);
  return () => window.removeEventListener(DEBUG_EVENT, handler);
}
