# Dev environment

## Prerequisites

| Tool | Use | Required |
|------|-----|----------|
| python3 | checks, tests, local server | yes |
| node | `node --check` on `*.js` | optional |
| tidy | HTML error scan | optional |
| docker | github MCP server | optional |
| gh | auth, org operations | optional |

## Setup

```
source scripts/setup.sh
```

Validates the tools above, reports whether `gh` is authenticated, and exports a `GITHUB_MCP_TOKEN` fallback (from `gh auth token`, current shell only) for other tools. Run it with `source scripts/setup.sh` so the export persists; executed plainly (`./setup.sh`), it validates and prints the hint. The token is never printed or written to disk.

## Serve and check

- `make serve` — http://localhost:8000 (bound to 127.0.0.1)
- `make check` — `scripts/verify_site.py` then the unittest suite
- `make test` — unittest only

## MCP servers

- **github** — read-only, runs through docker. It reads `gh auth token` itself; no `GITHUB_MCP_TOKEN` is needed.
- **playwright** — locked to localhost:8000.

Optional: `source scripts/setup.sh` only exports a `GITHUB_MCP_TOKEN` fallback for other tools. Requirements: `gh` on PATH, `gh auth status` green, docker running.

Secrets stay outside the repo and are never written to disk.
