# Suggested first exercise

1. Start API and client using README instructions.
2. Run `/kickoff <idea>` in Claude Code, e.g. `/kickoff a small shop for my products`. Discuss the idea, then approve the vision and the roadmap.
3. In a new session, run `/slice <feature>` with the first slice in `docs/roadmap.md`, e.g. `/slice list products`. Without a feature it suggests the next one.
4. Read the draft plan in `docs/plans/`, ask for changes, then approve it.
5. Let `/slice` build, test and review the slice.
6. Inspect the diff, approve any commit manually, and tell Claude to mark the plan Done.

Each step can also be run by hand: ask the architect to plan, approve, then delegate to developer, tester and reviewer in that order.
