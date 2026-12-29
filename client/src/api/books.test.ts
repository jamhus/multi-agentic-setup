import { describe, expect, it, vi } from 'vitest';
import type { BookDetailsResponse, CreateBookRequest } from '../models/rawmodels/schema';
import { createBook, getBookById, getBookList } from './books';
import { apiBaseUrl } from './config';

const book: BookDetailsResponse = { id: '1', title: 'Dune', author: 'Frank Herbert', genre: 'Fiction', description: null };

const stubFetch = (response: Response) => {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return () => fetchMock.mock.calls[0][0];
};

describe('books api', () => {
  it('gets the list', async () => {
    const list = [{ id: '1', title: 'Dune', author: 'Frank Herbert' }];
    const sentRequest = stubFetch(Response.json(list));

    await expect(getBookList()).resolves.toEqual(list);
    expect(sentRequest().url).toBe(`${apiBaseUrl}/books`);
  });

  it('gets one book by id', async () => {
    const sentRequest = stubFetch(Response.json(book));

    await expect(getBookById('1')).resolves.toEqual(book);
    expect(sentRequest().url).toBe(`${apiBaseUrl}/books/1`);
  });

  it('throws ApiError when the book does not exist', async () => {
    stubFetch(new Response(null, { status: 404 }));

    await expect(getBookById('1')).rejects.toMatchObject({ name: 'ApiError', status: 404 });
  });

  it('posts a new book', async () => {
    const body: CreateBookRequest = { title: 'Dune', author: 'Frank Herbert', genre: 'Fiction', description: null };
    const sentRequest = stubFetch(Response.json(book, { status: 201 }));

    await expect(createBook(body)).resolves.toEqual(book);
    expect(sentRequest().method).toBe('POST');
    expect(sentRequest().url).toBe(`${apiBaseUrl}/books`);
    await expect(sentRequest().json()).resolves.toEqual(body);
  });
});
