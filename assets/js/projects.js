// Svetozar Skalper Corporation — the projects shelf (The vault, B3).
//
// One place to add what we ship: append an object to PROJECTS and the shelf
// re-renders itself. No build step, no network calls, nothing leaves the page.
//
// Fields:
//   title        the name on the card (required)
//   kind         short badge, e.g. "Config", "App", "Contribution" (drives the filter)
//   tagline      one punchy line (shown in cyan)
//   description  one or two sentences
//   media        image path under the site, e.g. "assets/img/foo.gif"
//   mediaAlt     alt text (use whenever media is set)
//   tags         array of strings, shown as chips
//   points       array of strings, shown as ticks (nice on a featured card)
//   install      a shell command, shown in a code block
//   installNote  a small note under the install command
//   featured     true = a wide hero card spanning the whole shelf
//   links        [{ label, href, primary }] — primary gets the holo button
"use strict";

// Currently empty: the one saved entry sits in the parked snippet file beside
// this script (see its header for the restore steps).
const PROJECTS = [];

(function shelf() {
  const root = document.getElementById("shelf");
  if (!root) return;

  if (PROJECTS.length === 0) {
    root.innerHTML = '<p class="note shelf__empty">The shelf is being restocked. Back soon.</p>';
    return;
  }

  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const external = (href) => (/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "");

  const chipList = (items) =>
    items && items.length
      ? `<ul class="project__tags">${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
      : "";

  const actionList = (items) =>
    items && items.length
      ? `<p class="actions">${items
          .map((l) => `<a class="btn${l.primary ? " btn--holo" : ""}" href="${esc(l.href)}"${external(l.href)}>${esc(l.label)}</a>`)
          .join("")}</p>`
      : "";

  const card = (p) => {
    const media = p.media
      ? `<figure class="project__media"><img src="${esc(p.media)}" alt="${esc(p.mediaAlt || p.title)}" loading="lazy" decoding="async" /></figure>`
      : "";
    const points =
      p.points && p.points.length ? `<ul class="ticks">${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    const install = p.install ? `<pre class="code"><code>${esc(p.install)}</code></pre>` : "";
    const note = p.installNote ? `<p class="note">${esc(p.installNote)}</p>` : "";
    return `<article class="project${p.featured ? " project--featured" : ""}" data-kind="${esc(p.kind || "")}">
      ${media}
      <div class="project__body">
        ${p.kind ? `<p class="project__kind">${esc(p.kind)}</p>` : ""}
        <h3 class="project__title">${esc(p.title)}</h3>
        ${p.tagline ? `<p class="project__tagline">${esc(p.tagline)}</p>` : ""}
        ${p.description ? `<p class="project__desc">${esc(p.description)}</p>` : ""}
        ${points}${install}${note}
        ${chipList(p.tags)}
        ${actionList(p.links)}
      </div>
    </article>`;
  };

  // The filter row appears only once the shelf holds more than one kind, so it
  // stays out of the way while there is a single project to show.
  const kinds = [...new Set(PROJECTS.map((p) => p.kind).filter(Boolean))];
  const filters =
    kinds.length > 1
      ? `<div class="shelf__filters" role="group" aria-label="Filter the shelf">
        <button type="button" class="chip" data-filter="*" aria-pressed="true">All</button>
        ${kinds.map((k) => `<button type="button" class="chip" data-filter="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join("")}
      </div>`
      : "";

  root.innerHTML = `${filters}<div class="shelf__grid">${PROJECTS.map(card).join("")}</div>`;

  root.addEventListener("click", (event) => {
    const button = event.target.closest(".chip");
    if (!button) return;
    const filter = button.dataset.filter;
    root.querySelectorAll(".chip").forEach((chip) => chip.setAttribute("aria-pressed", String(chip === button)));
    root.querySelectorAll(".project").forEach((item) => {
      item.hidden = filter !== "*" && item.dataset.kind !== filter;
    });
  });
})();

// The top-left menu: the same PROJECTS list, one tap to each hosted page.
(function projectsMenu() {
  const menu = document.getElementById("projects-menu");
  const toggle = document.getElementById("projects-toggle");
  const panel = document.getElementById("projects-panel");
  if (!menu || !toggle || !panel) return;

  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const external = (href) => (/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "");
  // A project's hosted page is its primary link (the live page); fall back to its first link.
  const hosted = (p) => (p.links || []).find((l) => l.primary) || (p.links || [])[0] || null;

  panel.innerHTML =
    `<p class="projects-panel__head">Open projects</p><ul class="projects-list">` +
    PROJECTS.map((p) => {
      const link = hosted(p);
      if (!link) return "";
      return `<li><a href="${esc(link.href)}"${external(link.href)}>${
        p.kind ? `<span class="pl__kind">${esc(p.kind)}</span>` : ""
      }<span class="pl__title">${esc(p.title)}</span>${p.tagline ? `<span class="pl__tag">${esc(p.tagline)}</span>` : ""}</a></li>`;
    }).join("") +
    `</ul>`;

  // Nothing hosted to open: hide the whole menu so no empty panel is reachable.
  if (!PROJECTS.some((p) => hosted(p))) {
    menu.hidden = true;
    return;
  }

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  document.addEventListener("click", (event) => { if (!menu.contains(event.target)) setOpen(false); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
})();
