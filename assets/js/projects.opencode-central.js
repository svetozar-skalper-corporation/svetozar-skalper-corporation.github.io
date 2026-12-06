// Saved shelf entry: OpenCode Venice Central.
//
// What this is: the exact PROJECTS object (and its <noscript> list item) that
// used to power the vault shelf card and the top-left Projects menu entry.
// It is parked here and is not loaded by index.html.
//
// Why it was pulled: the repository was privatized in Dec 2026, and a card
// needs a public source, so it had to vanish from the public site.
//
// How to restore:
//   1. Paste the object below back into PROJECTS in assets/js/projects.js.
//   2. Replace the <noscript> "restocked" <li> in index.html with the <li> in
//      the comment block at the bottom of this file.
//   3. Run `make check`.
//   4. Keep assets/img/opencode-central.gif on disk; the card's media uses it.
"use strict";

const SAVED_PROJECT_OPENCODE_CENTRAL = {
    title: "OpenCode Venice Central",
    kind: "Config",
    tagline: "One setup turns every prompt into verified agent work under your control.",
    description:
      "A shared configuration layer for OpenCode V2, running on Venice.ai models. It sits on top of both, and it isn't a fork of either.",
    media: "assets/img/opencode-central.gif",
    mediaAlt: "OpenCode Central: one prompt is routed, approved, verified and saved as a reusable squad",
    tags: ["OpenCode V2", "Venice.ai", "Agents", "MCP"],
    points: [
      "Routing first, no LLM in the loop. A deterministic resolver fingerprints the repo and picks an owner before any specialist starts.",
      "Nothing is created until you approve. New squads and every workflow gate wait for your decision.",
      "Only complete work moves. Handoffs are schema and hash checked, and a failing check comes back as a named rejection.",
      "Budgets are enforced by code. Attempt caps and dollar ceilings live in a ledger, not in a prompt.",
      "Keys stay in your vault. The launcher loads them from 1Password or Bitwarden.",
      "Squads you approve stay reusable, in the repo they were built for or shared across every project.",
    ],
    install: "git clone https://github.com/svetozar-skalper-corporation/opencode-venice-central.git ~/.config/opencode",
    installNote: "Back up an existing ~/.config/opencode first. MIT licence.",
    featured: true,
    links: [
      { label: "Open the live page", href: "https://svetozar-skalper-corporation.io/opencode-venice-central/", primary: true },
      { label: "Source on GitHub", href: "https://github.com/svetozar-skalper-corporation/opencode-venice-central" },
    ],
};

/* index.html <noscript> list item (inside <ul class="ticks">):

          <li><a href="https://svetozar-skalper-corporation.io/opencode-venice-central/">OpenCode Venice Central</a> — one setup that turns every prompt into verified agent work under your control. <a href="https://github.com/svetozar-skalper-corporation/opencode-venice-central">Source on GitHub</a>.</li>

*/
