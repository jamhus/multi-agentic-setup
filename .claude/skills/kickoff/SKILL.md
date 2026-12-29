---
name: kickoff
description: Starting point for a new project — discusses the user's idea, fills in docs/vision.md and creates the overall plan in docs/roadmap.md, stopping for the user's approval of each. Run before /slice. Use only when the user types /kickoff.
argument-hint: <your idea in a sentence or two, e.g. "an app for booking the laundry room">
disable-model-invocation: true
---

# /kickoff — from idea to vision and roadmap

The user's idea: **$ARGUMENTS**

You are the main session and lead this conversation. The result is an approved `docs/vision.md` and an approved `docs/roadmap.md`: an ordered list of slices that `/slice` then plans in detail and builds one at a time. Write no code, create no slice plans in `docs/plans/`, and never commit. Speak to the user in the language they use; write the documents in English, like the rest of the documentation, unless the user wants another language.

## 0. Preconditions
1. Read `CLAUDE.md`, `docs/vision.md`, `docs/roadmap.md`, `docs/architecture.md` and `docs/plans/README.md`.
2. Continue where the project is:
   - Vision not *Active*: start at step 1, keeping anything already written in it.
   - Vision *Active*, roadmap not *Approved*: say so and go to step 3.
   - Both approved: ask what the user wants to change, and revise only that. Never discard approved content or the status of slices that are started or done.
3. If the project name in `api/*.Api.csproj` does not fit the product, mention `scripts/rename.ps1` once. Do not run it yourself.

## 1. Discuss the idea
1. If `$ARGUMENTS` is empty, ask the user to describe the idea in their own words, and end your turn.
2. Say back how you understand the idea in two or three sentences, so misunderstandings surface early.
3. Ask about what is unclear, at most three questions per turn, the most important first. Cover the sections of `docs/vision.md`: purpose, users, core capabilities, non-goals, principles, constraints and domain terms.
4. Be a sounding board, not a form: skip what the user already answered, suggest concrete alternatives when they are unsure, and point out contradictions, risks and scope that is too large for a first version.
5. Never invent answers. What the user does not know yet is written as an open question.
6. Move on when purpose, users, prioritized core capabilities and non-goals are clear, or when the user asks you to.

## 2. Vision — STOP
1. Fill in `docs/vision.md`, keeping its headings. Keep it short and concrete. Leave the status as *Draft*.
2. Show a short summary, your own assumptions and the open questions. End your turn and wait.
3. Revise as often as the user asks. Set the status to *Active* only when the user explicitly approves.

## 3. Roadmap (architect)
1. Start the `architect` agent. Ask it to read `CLAUDE.md`, `docs/vision.md`, `docs/architecture.md` and `docs/roadmap.md`, and to return a roadmap in the format of `docs/roadmap.md` (it cannot write files), not a slice plan. Pass on anything relevant from the discussion that is not in the vision. Requirements:
   - Each slice gives a user something usable from API to client, is small enough for one `/slice` run, and links to a core capability. No slices for only a layer, such as "all DTOs" or "the database".
   - Slices are ordered by value and dependencies. The first is the smallest one that proves the core idea.
   - The first version is separated from later ideas.
   - Technical decisions the vision requires but the starter lacks (e.g. persistence, authentication, hosting) are listed with options, a recommendation, and the slice that first needs them.
2. Check the proposal against the vision and its non-goals, then save it in `docs/roadmap.md` with status *Draft*.

## 4. Approval — STOP
1. Show the slices in order, the technical decisions with your recommendation, and the open questions. End your turn and wait.
2. Revise as often as the user asks, with the architect if the change is substantial.
3. Only when the user explicitly approves: set `Status: Approved` and `Approved: <today's date>, by the user`. Record the technical decisions the user made in `docs/architecture.md`, and correct statements there that they make untrue. Undecided ones stay open in the roadmap.

Approving the roadmap approves the direction and order, not the implementation. Each slice still needs its own approved plan in `docs/plans/`, created by `/slice`.

## 5. Hand over
Summarize in a few lines what was decided and what is still open, and give the command for the first slice: `/slice <first slice>`. Recommend running it in a new session, so it starts from the documents and not from this discussion. Do not start it yourself.

If `scripts/remove-example.ps1` exists, the project still contains the Books example slice. Tell the user that it is there to copy patterns from, and that the script removes it once the first own slice is done. Never treat the example as part of the product.
