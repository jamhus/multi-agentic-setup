# Architecture decisions

- API: ASP.NET Core with FastEndpoints and vertical slices under `api/Features/<Feature>/<Operation>/`. Namespaces stop at the feature.
- Request and response records live in their operation's folder, in their own files. Records and validation rules shared within a feature live directly in the feature folder. There is no central DTO folder.
- Domain models (entity classes, not records) and enums live in `api/Models/`. Endpoints map them to response records and never return them directly.
- Validators are separate classes in their operation's folder.
- Client: React, TypeScript, Bootstrap, TanStack React Query.
- API runs on `https://localhost:5001` (and `http://localhost:5000`, redirected to HTTPS) via the `https` launch profile. The Vite dev server runs on `https://localhost:5173` with the same ASP.NET Core development certificate (exported to `~/.aspnet/https/` by `vite.config.ts`); CORS allows the origins in `Cors:AllowedOrigins` (`api/appsettings.Development.json` locally, configuration in production, none by default). The client gets the base URL from `VITE_API_BASE_URL` (`client/.env.development`) through `src/api/config.ts`; production builds stop if it is not set.
- Client structure: `src/pages/<name>/` for pages and their components (queries authored there), `src/api/<name>.ts` for handwritten fetch functions, `src/api/client.ts` for the shared typed client and `ApiError`, `src/models/rawmodels/` for generated types.
- OpenAPI describes public HTTP operations and DTOs; `openapi-typescript` produces only types.
- API functions and queries are handwritten on top of `openapi-fetch`, which checks routes, methods, parameters and bodies against the generated `paths` type. Error statuses become `ApiError`, with FastEndpoints validation errors per field. Do not add Orval or generated hooks.
- Runtime: .NET 10 (`net10.0`), FastEndpoints 9 with FastEndpoints.OpenApi.
- OpenAPI uses short schema names (`ShortSchemaNames = true`), and short operation ids (`Endpoints.ShortNames = true`), so DTO and endpoint class names must be unique across the API. JWT auth is not added to the document.
- Enums are serialized as strings (`JsonStringEnumConverter`, numbers are rejected) and appear in TypeScript as string-literal unions.
- Every Debug build exports `api/obj/openapi/v1.json` via FastEndpoints' export mode (no running API needed) and runs `npm run generate:models`, producing `client/src/models/rawmodels/schema.d.ts` via `client/scripts/generate-models.mjs`: only DTO types (an interface per record, a string union per enum), with helper schemas for collections, dictionaries and primitives inlined. The same script writes `paths.d.ts` (routes, for `openapi-fetch` only), which imports the DTO types from `schema.d.ts`. `npm run typecheck` checks the code that uses them.
- Validation: FluentValidation via FastEndpoints `Validator<TRequest>` (FluentValidation 12 comes with FastEndpoints 9).
- Tests: `tests/<Name>.Api.Tests` (xUnit v3 + FastEndpoints.Testing + Shouldly, in-memory API via `AppFixture<Program>`, run on Microsoft.Testing.Platform via `global.json`); client tests with Vitest + Testing Library in jsdom, next to the code.
- CI: GitHub Actions (`.github/workflows/ci.yml`) builds and tests every push to `main` and every pull request, and fails if the generated types are not committed. Deployment is decided per project.
- Product direction lives in `docs/vision.md`; the overall plan with slices in build order lives in `docs/roadmap.md`; implementation plans live in `docs/plans/`.
- This starter intentionally has no persistence, auth, or business domain beyond Health and a removable in-memory example slice.
