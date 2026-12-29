import { describe, expect, it, vi } from 'vitest';
import type { HealthResponse } from '../models/rawmodels/schema';
import { apiBaseUrl } from './config';
import { getHealth } from './health';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('getHealth', () => {
  it('calls /health on the API and returns the response', async () => {
    const body: HealthResponse = { status: 'ok', timestamp: '2026-12-29T00:00:00Z' };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(body));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getHealth()).resolves.toEqual(body);
    const request = fetchMock.mock.calls[0][0] as Request;
    expect(request.method).toBe('GET');
    expect(request.url).toBe(`${apiBaseUrl}/health`);
  });

  it('throws when the API returns an error status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 503)));

    await expect(getHealth()).rejects.toThrow('API request failed: 503');
  });
});
