import { secureTokenStorage } from './secureStorage';

const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  offline?: boolean;
  errorMessage?: string;
}

async function apiRequest<T>(
  method: 'GET' | 'POST',
  path: string,
  body?: unknown,
  timeoutMs = 8000,
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const token = await secureTokenStorage.getAccessToken();
    const response = await fetch(`${DEFAULT_API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        errorMessage: `Request failed with status ${response.status}`,
      };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      offline: true,
      errorMessage: 'Unable to reach server. Please check your connection.',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Network-resilient REST helpers designed for variable mobile network speeds
 * and intermittent connectivity.
 */
export function apiGet<T>(path: string, timeoutMs = 8000): Promise<ApiResult<T>> {
  return apiRequest<T>('GET', path, undefined, timeoutMs);
}

export function apiPost<T>(
  path: string,
  body: unknown,
  timeoutMs = 8000,
): Promise<ApiResult<T>> {
  return apiRequest<T>('POST', path, body, timeoutMs);
}
