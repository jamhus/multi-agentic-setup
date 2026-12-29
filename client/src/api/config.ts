// Base URL of the API, from VITE_API_BASE_URL: client/.env.development for `npm run dev`, vite.config.ts for tests.
// Production builds must set it (vite.config.ts stops the build otherwise).
export const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL;
