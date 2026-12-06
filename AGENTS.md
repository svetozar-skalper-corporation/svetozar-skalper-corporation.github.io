# svetozar-skalper-corporation.github.io — project pointer

The Svetozar Skalper Corporation club: a static, no-build, no-tracker GitHub Pages site with a locked house style (dark void, holo gradient cyan/violet/magenta/amber, Orbitron, elevator-and-floors narrative, anonymous sci-fi VIP club voice) plus organization-wide GitHub operations through gh CLI and a read-only GitHub MCP: fork, verify, privatize as <name>-fork, delete the original after verification, repo hygiene, issues and PR triage, Actions health.

## Agents

The `svetozar-skalper-squad` squad owns this repository. Agents live under `.opencode/`:

- entry: `.opencode/agents/proxy.md` — routes every prompt to the squad root `svetozar-skalper-squad/root`;
- domain agents: `.opencode/agents/svetozar-skalper-squad/` — one file per domain lead;
- shared context: `.opencode/squad/context/prefix.md`.

## Rules

- Never commit secrets, keys or credentials; keep them outside the repo.
- The author of a change never certifies it — run the checks and prefer independent review.
- Every domain agent's reference `## Contract` lists `Receives from` with exact repo-relative paths that
  exist; the root injects them into every brief. A listed path that does not exist is a defect.
- Verification = `python3 ~/.config/opencode/scripts/verify_rules.py <repo>` — do not hand-write checks; reviewers
  run it and report its FAIL lines.
- languages: javascript
- artifact types: none detected

The authoritative contract lives in `.opencode/`; this file is only the project-level pointer.
