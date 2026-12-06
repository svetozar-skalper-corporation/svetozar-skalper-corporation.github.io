# Review artifacts (append-only)

One JSON file per phase review: `review-<phase>-<6 hex>.json`, validating against the central
`schemas/review-artifact.schema.json`. Required fields: `id`, `phase`, `reviewer_model`, `verified_items`,
`consumed_prior`, `findings[]`, `severity`, `confidence`, `created_at`.

- Append only: never edit a past artifact; supersede it with a new id (`supersedes`).
- `index.json` maps phase -> artifact ids and is the gate's source of truth.
- Reviewers may write here and nowhere else in the project; project code is read-only to them.
- The next review ingests prior artifacts via `consumed_prior` (passed as references), never by re-scanning.

Validate with: `squadctl review artifact --base . --file <artifact>.json`
