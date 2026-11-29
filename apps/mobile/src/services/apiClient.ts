import { secureTokenStorage } from './secureStorage';

const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  offline?: boolean;
  errorMessage?: string;
}

/**
 * Network-resilient REST client designed for variable mobile network speeds
 * and intermittent connectivity.
 */
export async function apiGet<T>(
  path: string,
  timeoutMs = 8000,
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const token = await secureTokenStorage.getAccessToken();
    const response = await fetch(`${DEFAULT_API_BASE_URL}${path}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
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
