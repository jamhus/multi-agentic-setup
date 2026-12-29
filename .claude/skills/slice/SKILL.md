---
name: slice
description: Runs one feature slice through the full agent workflow — architect plan, user approval, developer, tester, reviewer — stopping for the user's approval of the plan and of the result. Use only when the user types /slice.
argument-hint: <short description of the feature, e.g. "book a laundry slot">
disable-model-invocation: true
---

# /slice — one vertical slice, plan to review

Feature requested by the user: **$ARGUMENTS**

You are the main session and orchestrate the project agents in `.claude/agents/` (`architect`, `developer`, `tester`, `reviewer`) with the Agent tool. Follow the steps in order. Never skip a step, never commit, and never change architecture or scope without the user's explicit approval. Speak to the user in the language they use.

## 0. Preconditions
1. Read `CLAUDE.md`, `docs/vision.md`, `docs/roadmap.md`, `docs/architecture.md` and `docs/plans/README.md`.
2. If `docs/vision.md` is not *Active* or `docs/roadmap.md` is not *Approved*, stop and tell the user to run `/kickoff` first.
3. Find the slice in the roadmap. If `$ARGUMENTS` is empty, suggest the first *Planned* slice whose dependencies are *Done*, and wait for the user's yes. If the requested slice is not in the roadmap, or depends on one that is not *Done*, say so and ask how to proceed. Add a slice to the roadmap only when the user agrees.
4. If a plan in `docs/plans/` already has status **Approved**, ask whether to continue that plan (go to step 3) or set it aside before planning a new one. Only one plan may be *Approved* at a time.

## 1. Plan (architect)
1. Start the `architect` agent. Give it: the feature description, its row in the roadmap, the instruction to read `CLAUDE.md`, `docs/vision.md`, `docs/roadmap.md`, `docs/architecture.md` and `docs/plans/_template.md`, and to return a complete plan in the template's format (it cannot write files). Ask it to list open questions, technical decisions in the roadmap that this slice needs but are still undecided, and any conflict with the vision or its non-goals.
2. Pick the next plan number: the highest `NNN` in `docs/plans/NNN-*.md` plus one (start at `001`). Use a short kebab-case name.
3. Save the plan as `docs/plans/NNN-name.md` with `Status: Draft`.

## 2. Approval — STOP
1. Show the user a short summary: goal, scope, endpoints and DTOs, client pages, tradeoffs, open questions, and the plan's file path.
2. End your turn and wait. Revise the plan (with the architect if the change is substantial) as often as the user asks, saving each revision as *Draft*.
3. Continue only when the user explicitly approves the plan ("approved", "godkänd", "kör" or equivalent). Then set `Status: Approved` and `Approved: <today's date>, by the user` in the plan file, and in the roadmap link the plan and set the slice to *In progress*.

## 3. Build (developer)
Start the `developer` agent with the plan's path. Instruct it to implement exactly the approved scope, follow `CLAUDE.md`, build the solution (which regenerates the types in `client/src/models/rawmodels/`), run `npm run typecheck` in `client`, and report the files it changed and any deviation it needed. If it reports that the plan cannot be implemented as written, stop and ask the user.

## 4. Test (tester)
Start the `tester` agent with the plan's path and the developer's list of changed files. Instruct it to add tests per the Testing section of `CLAUDE.md` (endpoints, validators, fetch functions, pages) and run `dotnet test --solution <Name>.sln`, `npm test` and `npm run typecheck`, reporting failures with test names and output.

## 5. Review (reviewer)
Run `git status --short` and `git diff` yourself (the reviewer has no shell). Start the `reviewer` agent with the plan's path, the changed files (including new, untracked ones), the diff and the tester's results. Instruct it to report correctness, security, architecture and convention findings with file paths, and whether the change stays within the plan and the vision.

## 6. Fix loop
If the tester or reviewer reports problems that are within the approved scope, send them to the `developer` agent to fix, then repeat steps 4 and 5. Stop after three rounds, or immediately if a fix would change the approved scope, the architecture or the vision; then ask the user. Never weaken or delete a test to make it pass.

## 7. Result — STOP
Give the user a concise summary: what was built, files changed, test results (backend and client), typecheck, review findings and how they were resolved, and anything left open. Do not commit. Ask whether to mark the plan **Done**; only when the user says so, set `Status: Done` in the plan and *Done* in the roadmap, and name the next *Planned* slice.
