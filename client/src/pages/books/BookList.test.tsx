import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BookList } from './BookList';

const renderList = (response: Promise<Response>) => {
  vi.stubGlobal('fetch', vi.fn().mockReturnValue(response));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}><BookList /></QueryClientProvider>);
};

describe('BookList', () => {
  it('shows a loading message while the request is pending', () => {
    renderList(new Promise(() => {}));

    expect(screen.getByText('Loading books...')).toBeInTheDocument();
  });

  it('shows the books', async () => {
    renderList(Promise.resolve(Response.json([{ id: '1', title: 'Dune', author: 'Frank Herbert' }])));

    expect(await screen.findByText('Dune')).toBeInTheDocument();
    expect(screen.getByText('Frank Herbert')).toBeInTheDocument();
  });

  it('shows a message when there are no books', async () => {
    renderList(Promise.resolve(Response.json([])));

    expect(await screen.findByText('No books yet.')).toBeInTheDocument();
  });

  it('shows an error when the request fails', async () => {
    renderList(Promise.resolve(new Response(null, { status: 500 })));

    expect(await screen.findByRole('alert')).toHaveTextContent('API request failed: 500');
  });
});
