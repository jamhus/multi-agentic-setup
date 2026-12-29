import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Serve the dev server over HTTPS with the trusted ASP.NET Core development certificate.
// The certificate is exported once to ~/.aspnet/https (outside the repo, never committed).
const certFolder = join(homedir(), '.aspnet', 'https');
const certFile = join(certFolder, 'multiagenticsetup-client.pem');
const keyFile = join(certFolder, 'multiagenticsetup-client.key');

const ensureDevCertificate = () => {
  if (existsSync(certFile) && existsSync(keyFile)) return;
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
};

export default defineConfig(({ command, mode }) => {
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
