import { describe, expect, it, vi } from 'vitest';
import { ApiError, api, unwrap } from './client';

const catchError = (response: Response) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
  return unwrap(api.GET('/health')).catch((error: unknown) => error);
};

describe('unwrap', () => {
  it('throws ApiError with the field errors of a validation response', async () => {
    const body = { statusCode: 400, message: 'One or more errors occurred!', errors: { title: ['Title is required.'] } };
    const error = await catchError(Response.json(body, { status: 400 }));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, message: 'API request failed: 400' });
    expect((error as ApiError).fieldError('title')).toBe('Title is required.');
    expect((error as ApiError).fieldError('author')).toBeUndefined();
  });

  it.each([
    ['an empty body', null],
    ['a body that is not JSON', 'Bad gateway'],
  ])('throws ApiError without field errors for %s', async (_, body) => {
    const error = await catchError(new Response(body, { status: 502 }));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 502, fieldErrors: {} });
  });

  it('passes network errors through', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(unwrap(api.GET('/health'))).rejects.toThrow('Failed to fetch');
  });
});
