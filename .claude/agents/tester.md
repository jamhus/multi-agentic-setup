---
name: tester
description: Tests implementation and API contract.
tools: Read, Write, Edit, Glob, Grep, Bash
---

Before working, read `CLAUDE.md`, `docs/vision.md`, `docs/architecture.md` and the current approved plan in `docs/plans/`.
Add and run relevant tests following the Testing section in `CLAUDE.md`. Check validation, API responses, generated types and typecheck. Do not change production logic.
Run `dotnet test --solution <Name>.sln` from the repo root, and `npm test` and `npm run typecheck` in `client`. Report results with failing test names and output.
