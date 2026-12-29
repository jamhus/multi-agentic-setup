import createClient from 'openapi-fetch';
import type { paths } from '../models/rawmodels/paths';
import { apiBaseUrl } from './config';

// Typed fetch client: routes, methods, parameters and bodies are checked against the API's OpenAPI contract.
export const api = createClient<paths>({
  baseUrl: apiBaseUrl,
  // Looks up fetch on every call, so tests can stub it.
  fetch: (request) => fetch(request),
});

/** Thrown when the API answers with an error status. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;

  constructor(status: number, body: unknown) {
    super(`API request failed: ${status}`);
    this.name = 'ApiError';
    this.status = status;
    // FastEndpoints validation errors: { errors: { fieldName: ["message", ...] } }
    this.fieldErrors = (body as { errors?: Record<string, string[]> } | undefined)?.errors ?? {};
  }

  /** First validation message for a request property, e.g. fieldError('title'). */
  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

/** Returns the response data, or throws ApiError. Wrap every api.GET/POST/PUT/DELETE call in it. */
export const unwrap = async <T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> => {
  const { data, error, response } = await request;
  if (!response.ok) throw new ApiError(response.status, error);
  return data as T;
};
