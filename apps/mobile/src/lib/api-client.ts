import { API_URL } from "./config";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export class NetworkError extends Error {
  constructor(message = "Sem conexão com a internet.") {
    super(message);
  }
}

export class TimeoutError extends NetworkError {
  constructor() {
    super("Demorou demais para responder. Tente de novo.");
  }
}

type TokenSource = {
  getToken: () => string | null;
  onUnauthorized: () => void;
};

let tokenSource: TokenSource = { getToken: () => null, onUnauthorized: () => {} };

export function connectSession(source: TokenSource) {
  tokenSource = source;
}

type ErrorBody = { error?: { code?: string; message?: string } };

export async function apiRequest<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  timeoutMs?: number,
): Promise<T> {
  const token = tokenSource.getToken();
  const controller = new AbortController();
  const timer = timeoutMs && setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw controller.signal.aborted ? new TimeoutError() : new NetworkError();
  } finally {
    if (timer) clearTimeout(timer);
  }

  const payload: unknown = await response.json().catch(() => null);
  if (response.ok) return payload as T;

  const error = (payload as ErrorBody | null)?.error;
  if (response.status === 401 && token) tokenSource.onUnauthorized();
  throw new ApiError(
    response.status,
    error?.code ?? "UNKNOWN",
    error?.message ?? "Algo deu errado. Tente de novo.",
  );
}

export const api = {
  get: <T>(path: string) => apiRequest<T>("GET", path),
  post: <T>(path: string, body?: unknown, timeoutMs?: number) =>
    apiRequest<T>("POST", path, body ?? {}, timeoutMs),
  put: <T>(path: string, body: unknown) => apiRequest<T>("PUT", path, body),
  patch: <T>(path: string, body: unknown) => apiRequest<T>("PATCH", path, body),
  delete: <T>(path: string, body?: unknown) => apiRequest<T>("DELETE", path, body),
};
