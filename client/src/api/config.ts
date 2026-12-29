// Base URL of the API. Set VITE_API_BASE_URL in client/.env.development (or another .env.* file).
export const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:5001';
