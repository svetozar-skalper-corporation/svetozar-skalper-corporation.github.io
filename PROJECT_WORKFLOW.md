# Project workflow

The site is static: no build step, no tracker, no runtime dependencies. What is in the repo is what is served.

## Flow

1. Edit. Narrative, frontend and media changes stay inside the locked house style.
2. `make check` — anchors, asset references, image attributes, asset budget, tidy, node syntax, unit tests.
3. Independent review. Squad `svetozar-skalper-squad` (narrative, frontend, media, qa, review, org-ops). The author of a change does not certify it.
4. Push, by the operator only. No agent mutates the git repository without explicit allowance.

## Constraints

- No file under `assets/` over 1.5 MB; assets total under 8 MB.
- Every content image carries `alt`, `width` and `height`.
- No secrets in the repo. The GitHub MCP reads `gh auth token` itself; the optional `GITHUB_MCP_TOKEN` fallback lives in the shell session only.

Environment: `DEV_ENVIRONMENT.md`. Generated gate table: `docs/PROJECT_WORKFLOW.md`.
