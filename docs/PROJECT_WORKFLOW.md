# Project Workflow — svetozar-skalper-squad

## Hierarchy

```
Operator (you)
    │
    ▼
Root Orchestrator (L0) — routes, enforces caps, detects dependencies
    │
    ├── W1: frontend ╫ media ╫ qa (parallel)
    ├── W2: narrative (chained)
    ├── W3: review (chained)
    ├── W4: org-ops (chained)
```

## Phase Gates

| Gate | Trigger | Requires |
|------|---------|----------|
| Gate 0: Operator Launch | Session start | `./scripts/setup.sh phase0` passes; API keys configured |
| Gate 1: Checkpoint | Operator approval | All artifacts verified |

## Phases

| Phase ID | Phase Name | Objective | Owning Domains | Inputs | Outputs | Gate |
|----------|------------|-----------|----------------|--------|---------|------|
| Phase ID | Phase Name | Objective | Owning Domains | Inputs | Outputs | Gate |
|----------|------------|-----------|----------------|--------|---------|------|
| P0 | Phase 0 | Define project scope, requirements, and high-level goals | — | — | Requirements document, project charter, scope definition | Requirements signed off and scope approved by operator |
| P1 | Phase 1 | Design system architecture, detailed specifications, and interface contracts | frontend, media | root→frontend: task:frontend, root→media: task:media | source code implementing the spec's interfaces | Architecture review completed and interface contracts agreed |
| P2 | Phase 2 | Implement features, integrate components, and produce working artifacts | qa | root→qa: task:qa | tests encoding the spec's acceptance checks + verdict payload | Implementation complete and unit test coverage met |
| P3 | Phase 3 | Test, validate, and verify all artifacts against requirements and acceptance criteria | narrative, org-ops, qa, review, media, frontend | frontend→review: file:frontend, media→review: file:media, qa→review: mixed:qa, review→org-ops: payload:review, frontend→org-ops: file:frontend, media→org-ops: file:media, root→frontend: task:frontend, root→media: task:media, root→qa: task:qa, root→review: task:review, root→org-ops: task:org-ops, root→narrative: task:narrative | source code implementing the spec's interfaces; tests encoding the spec's acceptance checks + verdict payload; security findings payload, each finding citing file:line; signed release manifest (target, artifact digests, simulation result, signature); user/developer docs for the spec's interfaces | All acceptance criteria verified and critical bugs resolved |
| P4 | Phase 4 | Deploy, release, and handoff completed system to production or stakeholder | org-ops | review→org-ops: payload:review, frontend→org-ops: file:frontend, media→org-ops: file:media, root→org-ops: task:org-ops | signed release manifest (target, artifact digests, simulation result, signature) | Deployment checklist completed and stakeholder sign-off obtained |

### P0 — Acceptance Criteria
Scope document reviewed and approved by operator

### P1 — Acceptance Criteria
4 build waves executed with passing verifiers<br>All impl domain unit tests pass

### P2 — Acceptance Criteria
Integration tests pass across all wave domains<br>Smoke test suite passes on deployed build

### P3 — Acceptance Criteria
Depth-4 reviewer cycle completed for all domains<br>No unresolved findings at blocker severity

### P4 — Acceptance Criteria
Deployed system health-checked and stakeholder sign-off obtained<br>Handoff documentation delivered to proxy


## Wave Execution Protocol

### Per-Domain Loop
1. **Admit** — `squadctl ledger admit`
2. **Hardware gate** — check GPU requirements
3. **Cross-domain check** — serialize if B depends on A
4. **Produce** — spawn domain lead with self-contained brief
5. **Validate envelope** — `squadctl handoff validate`
6. **Domain review** — critical domains only; cost discipline: one cycle, severity-gated re-review
7. **Seam review** — handoff contract validation
8. **Wave merge** — parallel waves only

**One-writer rule (hard).** At most one writer per file at a time. Before spawning a writer, enumerate the
exact paths its brief will write; if any overlap an in-flight writer, SERIALIZE — queue behind it, never run
parallel on the same file. Parallel waves are allowed only with disjoint write-targets, and the parent states
the file set in every writer brief.

### Fix-Tier Model Routing
- `blocker`/`major` → fix with **primary** model
- `minor` → fix with **fallback** (cheaper) model
- `false_positive` → override, no re-spawn

## Domain Contracts

| Domain | Consumes From | Produces For |
|--------|--------------|--------------|
| `frontend` | `file:frontend` | `review` |
| `media` | `file:media` | `review` |
| `qa` | `mixed:qa` | `review` |
| `review` | `payload:review` | `org-ops` |
| `frontend` | `file:frontend` | `org-ops` |
| `media` | `file:media` | `org-ops` |
| `frontend` | `file:frontend` | `root` |
| `media` | `file:media` | `root` |
| `qa` | `mixed:qa` | `root` |
| `review` | `payload:review` | `root` |
| `org-ops` | `payload:org-ops` | `root` |
| `narrative` | `file:narrative` | `root` |
| `root` | `task:frontend` | `frontend` |
| `root` | `task:media` | `media` |
| `root` | `task:qa` | `qa` |
| `root` | `task:review` | `review` |
| `root` | `task:org-ops` | `org-ops` |
| `root` | `task:narrative` | `narrative` |

## Reviewer Schedule

| Domain | Reviewer Model | Triggers On |
|--------|---------------|-------------|
| -- | -- | No critical reviewers defined |

## Proxy Pin Invariant

The generated proxy model **MUST** be `venice/deepseek-v4-1-flash-uncensored`. The following constant assertion is documented so it cannot drift:

```python
assert common.qualified(SCAFFOLD_PIN) == "venice/deepseek-v4-1-flash-uncensored"
```
SCAFFOLD_PIN = "deepseek-v4-1-flash-uncensored" is defined in generator.py (line 47) and represents the cheap uncensored model used by the proxy and the generated root. Any drift from this pin requires an operator decision and a reload-gated config change signalled via reload_required in the handoff envelope.

## Daily Operator Commands

```bash
# Check squad health
python3 ~/.config/opencode/scripts/squad/squadctl.py selftest

# Audit all domains
python3 ~/.config/opencode/scripts/squad/squadctl.py audit

# Check standards compliance
make standards-check
```

## Efficiency Rules

1. **Parallelize independent domains.** Waves run all members simultaneously.
2. **One domain, one artifact per wave.**
3. **Bounce, don't fix.** Reviewer never fixes — bounce to producer.
4. **Brief must stand alone.** Every domain spawn gets a self-contained brief.
5. **Escalate early.** Two failures → fallback. Fallback fails → operator.


---
#### Scaffold Handoff
> scaffold complete → open `opencode` in the repo → the repo proxy continues; the scaffold squad never builds feature code


> Generated by `squadctl generate`. Customize for project-specific phases, gates, and operator checkpoints.
