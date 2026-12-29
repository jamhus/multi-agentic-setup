import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HealthStatus } from './HealthStatus';

const renderWithQueryClient = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HealthStatus />
    </QueryClientProvider>,
  );
};

describe('HealthStatus', () => {
  it('shows a loading message while the request is pending', () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(() => {})));
    renderWithQueryClient();

    expect(screen.getByText('Checking API...')).toBeInTheDocument();
  });

  it('shows the API status when the request succeeds', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ status: 'ok', timestamp: '2026-12-29T00:00:00Z' })));
    renderWithQueryClient();

    expect(await screen.findByText('API status: ok')).toBeInTheDocument();
  });

  it('shows an error when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    renderWithQueryClient();

    expect(await screen.findByText('Health request failed: 500')).toHaveClass('alert-danger');
  });
});
