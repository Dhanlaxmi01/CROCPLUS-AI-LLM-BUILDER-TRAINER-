export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'parse';

export class ApiError extends Error {
  public kind: ApiErrorKind;
  public status?: number;
  public details?: unknown;

  constructor(message: string, kind: ApiErrorKind, status?: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.details = details;
  }
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.kind) {
      case 'timeout':
        return 'Request timed out after 15 seconds. Please check server status and retry.';
      case 'network':
        return 'Network connection error. Server might be restarting or unavailable.';
      case 'http':
        return `Server returned status ${error.status || 500}: ${error.message}`;
      case 'parse':
        return 'Invalid response format received from server.';
      default:
        return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error || 'An unexpected error occurred');
}

export async function postJson<T>(
  endpoint: string,
  payload: Record<string, unknown>,
  timeoutMs: number = 15000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);

    let data: unknown;
    try {
      data = await response.json();
    } catch (parseErr) {
      throw new ApiError(
        'Failed to parse JSON response',
        'parse',
        response.status,
        parseErr
      );
    }

    if (!response.ok) {
      const errMsg =
        data && typeof data === 'object' && 'error' in data
          ? String((data as { error: unknown }).error)
          : `HTTP error ${response.status}`;
      throw new ApiError(errMsg, 'http', response.status, data);
    }

    return data as T;
  } catch (err: unknown) {
    clearTimeout(timer);
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError('Request timed out after 15s', 'timeout');
    }
    const message = err instanceof Error ? err.message : 'Network request failed';
    throw new ApiError(message, 'network', undefined, err);
  }
}
