// Wraps rendered Markdown tables in a keyboard-focusable, labelled scroll
// region so wide tables reflow on small screens (WCAG 1.4.10) without losing
// native table semantics, and can be scrolled with the keyboard (WCAG 2.1.1).
// Header cells in <thead> get scope="col". Works on the HTML string produced
// by Astro's Markdown renderer, so no extra Markdown plugin is needed.

const stripTags = (html) =>
  html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const escapeAttr = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function wrapTables(html) {
  let count = 0;
  const used = new Map();
  return html.replace(/<table\b[\s\S]*?<\/table>/g, (table, offset) => {
    count += 1;
    const before = html.slice(0, offset);
    const headings = [...before.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)];
    const caption = table.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/);
    const name = caption ? stripTags(caption[1]) : headings.length ? stripTags(headings.at(-1)[1]) : "";
    const base = name ? `${name} (table)` : `Table ${count}`;
    // Region names must be unique on the page (several tables can share a heading).
    const seen = (used.get(base) ?? 0) + 1;
    used.set(base, seen);
    const label = seen > 1 ? base.replace(/\)$/, ` ${seen})`) : base;
    const scoped = table.replace(/<thead\b[\s\S]*?<\/thead>/, (head) =>
      head.replace(/<th\b(?![^>]*\bscope=)/g, '<th scope="col"'));
    return `<div class="table-scroll" role="region" tabindex="0" aria-label="${escapeAttr(label)}">${scoped}</div>`;
  });
}
