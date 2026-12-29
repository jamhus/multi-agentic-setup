import { execFileSync } from 'node:child_process';
import { X509Certificate } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Serve the dev server over HTTPS with the trusted ASP.NET Core development certificate.
// The certificate is exported to ~/.aspnet/https (outside the repo, never committed) and again when it has expired.
const certFolder = join(homedir(), '.aspnet', 'https');
const certFile = join(certFolder, 'multiagenticsetup-client.pem');
const keyFile = join(certFolder, 'multiagenticsetup-client.key');

const hasValidCertificate = () =>
  existsSync(certFile) &&
  existsSync(keyFile) &&
  new Date(new X509Certificate(readFileSync(certFile)).validTo) > new Date();

const ensureDevCertificate = () => {
  if (hasValidCertificate()) return;
  mkdirSync(certFolder, { recursive: true });
  execFileSync('dotnet', ['dev-certs', 'https', '--export-path', certFile, '--format', 'Pem', '--no-password'], {
    stdio: 'inherit',
  });
};

// Vitest: component tests in jsdom; test files live next to the code (*.test.ts / *.test.tsx).
const test = {
  environment: 'jsdom',
  setupFiles: ['./src/test/setup.ts'],
  include: ['src/**/*.test.{ts,tsx}'],
  env: { VITE_API_BASE_URL: 'https://api.test' },
};

export default defineConfig(({ command, mode }) => {
  // An empty value is allowed: the API is then on the same origin as the client.
  if (command === 'build' && loadEnv(mode, import.meta.dirname).VITE_API_BASE_URL === undefined) {
    throw new Error('VITE_API_BASE_URL is not set. Set it as an environment variable or in client/.env.production.');
  }

  // HTTPS only for `npm run dev`, not for builds or tests.
  if (command !== 'serve' || mode === 'test') return { plugins: [react()], test };

  ensureDevCertificate();
  return {
    plugins: [react()],
    test,
    server: {
      port: 5173,
      strictPort: true,
      https: { cert: readFileSync(certFile), key: readFileSync(keyFile) },
    },
  };
});
