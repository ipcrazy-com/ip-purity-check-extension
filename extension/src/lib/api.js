export const API_ORIGIN = 'https://ipcrazy.com';
export const PURITY_ENDPOINT = `${API_ORIGIN}/api/tools/purity`;
export const PROXY_EXT_CWS_URL =
  'https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh';

export async function fetchPurityReport(targetIp = '', options = {}) {
  const timeoutMs =
    typeof options === 'number' ? options : options.timeoutMs ?? 15_000;
  const externalSignal =
    typeof options === 'object' && options ? options.signal : undefined;

  const clean = String(targetIp || '').trim();
  const payload = clean ? { ip: clean } : {};

  const controller = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const startedAt = Date.now();

  try {
    // Use POST + JSON body so user-entered targets never appear in URL query strings
    const res = await fetch(PURITY_ENDPOINT, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const elapsedMs = Date.now() - startedAt;
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const msg =
        (data && typeof data.error === 'string' && data.error) ||
        `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }

    if (!data || typeof data.ip !== 'string') {
      throw new Error('Unexpected purity response payload');
    }

    return { report: data, latencyMs: elapsedMs };
  } catch (err) {
    if (timedOut) {
      const timeoutErr = new Error('Request timed out');
      timeoutErr.code = 'TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
