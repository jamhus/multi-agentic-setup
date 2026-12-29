import type { CreateBookRequest } from '../models/rawmodels/schema';
import { api, unwrap } from './client';

export const getBookList = (signal?: AbortSignal) => unwrap(api.GET('/books', { signal }));

export const getBookById = (id: string, signal?: AbortSignal) =>
  unwrap(api.GET('/books/{id}', { params: { path: { id } }, signal }));

export const createBook = (body: CreateBookRequest) => unwrap(api.POST('/books', { body }));
