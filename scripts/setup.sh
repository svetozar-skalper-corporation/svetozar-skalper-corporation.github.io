#!/usr/bin/env bash
# Usage: source scripts/setup.sh [phase0]   (or: bash scripts/setup.sh [phase0])
# The GitHub MCP fetches its own credential via `gh auth token`; the
# GITHUB_MCP_TOKEN export is an optional fallback for other tools and only persists in the parent shell when this file
# is sourced via scripts/setup.sh. When executed (including through ./setup.sh)
# it still validates and prints that hint.
# The token is never printed and never written to a file.

_club_setup() {
  local mode="${1:-}" tool
  case "$mode" in
    ""|phase0) ;;
    *) echo "unknown argument: $mode (expected: phase0)" >&2; return 2 ;;
  esac

  if ! command -v python3 >/dev/null 2>&1; then
    echo "python3: MISSING (required)"
    return 1
  fi
  echo "python3: OK"

  for tool in node tidy docker gh; do
    if command -v "$tool" >/dev/null 2>&1; then
      echo "$tool: OK"
    else
      echo "$tool: MISSING (optional)"
    fi
  done

  if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
    echo "gh: authenticated"
    export GITHUB_MCP_TOKEN="$(gh auth token)"
    echo "GITHUB_MCP_TOKEN: set (hidden, optional fallback)"
  else
    echo "gh: NOT authenticated — run gh auth login (the GitHub MCP needs it)"
    echo "GITHUB_MCP_TOKEN: not set — run gh auth login"
  fi

  if [ "$_club_sourced" = 0 ]; then
    echo "hint: run 'source scripts/setup.sh' so GITHUB_MCP_TOKEN persists in your shell"
  fi

  if [ "$mode" = "phase0" ]; then
    echo "phase0: tool checks complete"
  fi
  return 0
}

if (return 0 2>/dev/null); then _club_sourced=1; else _club_sourced=0; fi
_club_setup "$@"
_club_rc=$?
unset -f _club_setup
if [ "$_club_sourced" = 1 ]; then
  unset _club_sourced
  return "$_club_rc"
else
  exit "$_club_rc"
fi
