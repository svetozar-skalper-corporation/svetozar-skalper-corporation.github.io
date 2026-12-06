#!/usr/bin/env bash
# Shim: executing this validates only; it cannot export GITHUB_MCP_TOKEN into your shell.
# To export GITHUB_MCP_TOKEN into your shell, run: source scripts/setup.sh
exec bash "$(dirname "$0")/scripts/setup.sh" "$@"
