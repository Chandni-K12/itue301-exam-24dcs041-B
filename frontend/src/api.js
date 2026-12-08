const apiBase = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');

export async function apiRequest(path, { method = 'GET', token, body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${apiBase}${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
    signal,
  });
  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success !== true) {
    const error = new Error(result?.message || 'The clinic service could not process this request.');
    error.status = response.status;
    throw error;
  }

  return result.data;
}
