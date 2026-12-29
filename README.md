# Claude FastEndpoints + React starter

A small repository scaffold implementing the agreed conventions. No database, authentication, or domain logic is assumed.

## Requirements
- .NET 10 SDK (the API targets `net10.0`; FastEndpoints 9.x requires .NET 10 or later)
- Node.js 22.13 or later, and npm

## Starting a new project from this template

1. On GitHub: **Use this template → Create a new repository** (the template repo has *Settings → Template repository* enabled). Clone the new repo.
2. Rename the project (close Visual Studio first), optionally with `-DryRun` to preview:
   ```powershell
   .\scripts\rename.ps1 -Name MyProject
   ```
   It renames the solution, the API project, namespaces, client package name, page title and certificate file names, and removes `api/bin` and `api/obj`. The current name is read from `api/*.Api.csproj`, so it can be run again.
3. Continue with the first-time setup below, then run `/kickoff <idea>` in Claude Code to discuss your idea and create the vision and the roadmap.

## First-time setup

1. `cd client && npm install` (FastEndpoints packages are already referenced in the API project; `scripts/setup-api.sh` is only needed to upgrade them, including `FastEndpoints.Testing` in the test project)
2. Open `MultiAgenticSetup.sln` in Visual Studio and build, or run `dotnet build MultiAgenticSetup.sln`. The build generates the client types.
3. Terminal A (or F5 in Visual Studio, which uses the `https` profile by default): `dotnet run --project api/MultiAgenticSetup.Api.csproj --launch-profile https`
4. Terminal B: `cd client && npm run typecheck && npm run dev`
5. Open `https://localhost:5173`.

The API serves `https://localhost:5001/health` and `https://localhost:5001/openapi/v1.json`; `http://localhost:5000` redirects to HTTPS. The `http` profile (HTTP only) is still available.

HTTPS uses the ASP.NET Core development certificate for both the API and the Vite dev server. On first `npm run dev`, `vite.config.ts` exports it as PEM files to `~/.aspnet/https/` (outside the repo, never committed), and exports it again when it has expired. If the browser does not trust it, run `dotnet dev-certs https --trust` yourself.

The client reads the API address from `VITE_API_BASE_URL` in `client/.env.development` via `client/src/api/config.ts`. The API reads the allowed client origins (CORS) from `Cors:AllowedOrigins` in `api/appsettings.Development.json`.

### Production settings
Nothing falls back to localhost in production:
- **Client:** set `VITE_API_BASE_URL` (environment variable or `client/.env.production`) before `npm run build`; the build stops without it. Set it to an empty value if the API is on the same origin as the client. The value ends up in the public JavaScript, so never put secrets in `VITE_` variables.
- **API:** set the client's address in `Cors:AllowedOrigins`, e.g. the environment variable `Cors__AllowedOrigins__0=https://app.example.com`. Without it, no other origin is allowed.

## Tests
- Backend: `tests/MultiAgenticSetup.Api.Tests` (xUnit v3, FastEndpoints.Testing, Shouldly). Run `dotnet test --solution MultiAgenticSetup.sln` from the repo root, or use Test Explorer in Visual Studio. `global.json` opts in to Microsoft.Testing.Platform, which the .NET 10 SDK requires for xUnit v3.
- Client: Vitest + Testing Library (jsdom). Run `npm test` (once) or `npm run test:watch` in `client`. Test files live next to the code (`*.test.ts(x)`).
- Validation uses FluentValidation through FastEndpoints `Validator<TRequest>`; no extra package is needed.
- Node.js 22.13 or later is required. jsdom is kept at version 29 because jsdom 30+ requires Node 22.22+.

### CI
`.github/workflows/ci.yml` runs on every push to `main` and every pull request: build, a check that the generated types are committed, API tests, typecheck, client tests and a production build. It does not deploy anything.

## Client type generation
- Every Debug build of the API starts the app in export mode (`--export-openapi-docs true`), writes `api/obj/openapi/v1.json` and exits, then runs `npm run generate:models` (`client/scripts/generate-models.mjs`).
- The results are `schema.d.ts` and `paths.d.ts` in `client/src/models/rawmodels/`. `schema.d.ts` contains only DTO types: one `export interface` per record and one `export type` string union per enum that an endpoint exposes, named like the C# type (e.g. `import type { HealthResponse } from '../models/rawmodels/schema'`). DTOs no endpoint uses are not generated.
- Collections, dictionaries and dates are written inline (`ProductResponse[]`, `{ [key: string]: string }`, `string`). A record without properties is not exported.
- `paths.d.ts` describes routes, methods, parameters and responses. `client/src/api/client.ts` gives it to `openapi-fetch`, so a wrong route, method, parameter or body is a compile error. You never need to open or import it elsewhere.
- The script uses `openapi-typescript` as a library for the type mapping.
- The API does not need to be running. Hot Reload does not regenerate types; rebuild after DTO changes.
- If `client/node_modules` is missing, the build skips generation with a warning.
- `npm run generate:models` can be run by hand; it reads the last exported `v1.json`.
- Schema names are short class names, so DTO names must be unique across the API. Enums are serialized as strings and become string-literal unions.
- React Query hooks and API fetch functions are handwritten, not generated. Fetch functions use `api` and `unwrap` from `client/src/api/client.ts`; `unwrap` throws `ApiError` with the status and any validation errors per field.

## Workflow
- After API contract changes: build, then `npm run typecheck` in `client`.
- `api/Features/Books` and `client/src/pages/books` are an example slice to copy patterns from (plan: `docs/plans/001-books-example.md`). Remove it with `.\scripts\remove-example.ps1` once your first own slice is done. <!-- example:books -->
- Product vision lives in `docs/vision.md`, the overall plan in `docs/roadmap.md` and the plan for each slice in `docs/plans/`.
- `/kickoff <idea>` (`.claude/skills/kickoff/SKILL.md`) is the starting point: idea discussion → vision → your approval → roadmap → your approval. It writes no code. Run it again later to change the vision or the roadmap.
- Agent definitions live in `.claude/agents/`. The architect and reviewer have read-only tools. The developer and tester are limited by `.claude/hooks/agent-guard.mjs`: no git commands that commit, push or discard work, and edits only within their role. The hook requires that you have trusted the repo folder in Claude Code, and it does not check files written by shell commands. Start with a design discussion, then delegate one approved slice at a time.
- `/slice <feature>` (`.claude/skills/slice/SKILL.md`) runs one slice through the whole chain: architect plan → your approval → developer → tester → reviewer → fix loop → summary. It stops for your approval of the plan and of the result, and never commits. See `docs/first-task.md`.
