// PreToolUse guard for the project agents (see `hooks` in .claude/agents/*.md).
// Usage: node agent-guard.mjs <developer|tester>. Exit code 2 blocks the tool call; stderr is shown to the agent.
// Guards against mistakes, not a sandbox: files written by shell commands are not checked.
import { readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const block = (reason) => {
  console.error(`Blocked by agent-guard: ${reason}`);
  process.exit(2);
};

// Git commands that change history, publish, or can discard the user's uncommitted work.
const forbiddenGit =
  /\bgit(?:\.exe)?(?:\s+(?:-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|-\S+))*\s+(commit|push|merge|rebase|reset|revert|cherry-pick|am|tag|checkout|switch|restore|stash|clean)(?![\w-])/;

const pathRules = {
  developer: {
    allowed: (path) =>
      !/^(\.claude|docs\/plans|client\/src\/models\/rawmodels)\//.test(path) &&
      !['claude.md', 'docs/vision.md', 'docs/roadmap.md'].includes(path),
    reason: 'the developer may not edit plans, the roadmap, the vision, agent rules or generated types.',
  },
  tester: {
    allowed: (path) =>
      /^tests\//.test(path) || /^client\/src\/test\//.test(path) || /^client\/src\/.+\.test\.tsx?$/.test(path),
    reason: 'the tester may only edit tests/**, client/src/test/** and client/src/**/*.test.ts(x). Report production bugs instead.',
  },
};

try {
  const rules = pathRules[process.argv[2]];
  if (!rules) block(`unknown role '${process.argv[2]}'.`);

  const { tool_name: tool, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
  if (tool === 'Bash') {
    const match = input.command.match(forbiddenGit);
    if (match) block(`'git ${match[1]}' is reserved for the user and the main session.`);
  } else {
    // Lower-cased with forward slashes, because Windows paths are case-insensitive.
    const path = relative(root, resolve(root, input.file_path)).replaceAll('\\', '/').toLowerCase();
    if (!rules.allowed(path)) block(`${path}: ${rules.reason}`);
  }
} catch (err) {
  block(`could not check the tool call (${err.message}).`);
}
