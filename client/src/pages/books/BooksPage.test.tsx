import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { BookListItemResponse } from '../../models/rawmodels/schema';
import { BooksPage } from './BooksPage';

// A small fake API: GET returns the books, POST returns the given response.
const renderPage = (postResponse: () => Response | Promise<Response>) => {
  const books: BookListItemResponse[] = [];
  const postedBodies: unknown[] = [];
  vi.stubGlobal('fetch', async (request: Request) => {
    if (request.method === 'GET') return Response.json(books);
    postedBodies.push(await request.json());
    return postResponse();
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={queryClient}><BooksPage /></QueryClientProvider>);
  return { books, postedBodies };
};

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Add book' }));

describe('BooksPage', () => {
  it('creates a book, clears the form and refreshes the list', async () => {
    const { books, postedBodies } = renderPage(() => {
      books.push({ id: '1', title: 'Dune', author: 'Frank Herbert' });
      return Response.json({ id: '1' }, { status: 201 });
    });
    expect(await screen.findByText('No books yet.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Title'), 'Dune');
    await userEvent.type(screen.getByLabelText('Author'), 'Frank Herbert');
    await userEvent.selectOptions(screen.getByLabelText('Genre'), 'Non-fiction');
    await submit();

    expect(await screen.findByText('Dune')).toBeInTheDocument();
    expect(postedBodies).toEqual([{ title: 'Dune', author: 'Frank Herbert', genre: 'NonFiction', description: null }]);
    expect(screen.getByLabelText('Title')).toHaveValue('');
    expect(screen.getByLabelText('Genre')).toHaveValue('');
  });

  it('shows validation messages from the API next to the field and keeps the input', async () => {
    renderPage(() => Response.json({ statusCode: 400, message: '', errors: { title: ['Title is too long.'] } }, { status: 400 }));

    await userEvent.type(screen.getByLabelText('Title'), 'Dune');
    await submit();

    expect(await screen.findByText('Title is too long.')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveAccessibleDescription('Title is too long.');
    expect(screen.getByLabelText('Title')).toHaveValue('Dune');
    expect(screen.getByLabelText('Author')).toBeValid();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows other errors in an alert', async () => {
    renderPage(() => new Response(null, { status: 500 }));

    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('API request failed: 500');
  });

  it('disables the button while saving', async () => {
    renderPage(() => new Promise(() => {}));

    await submit();

    expect(await screen.findByRole('button', { name: 'Saving...' })).toBeDisabled();
  });
});
