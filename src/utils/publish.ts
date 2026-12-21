/**
 * Scheduled publishing: an entry whose frontmatter `date` is after the
 * build date (Asia/Taipei calendar day) is not published yet. It gets no page and
 * appears in no list, search index, or tag page — and therefore not in the
 * sitemap either, since @astrojs/sitemap only lists generated pages.
 *
 * A daily scheduled rebuild (see .github/workflows/scheduled-rebuild.yml)
 * re-runs the build so each article appears on its date, giving search
 * engines a steadily growing site instead of one bulk upload.
 *
 * Entries without a date (sections, basic pages, tools) are always
 * published. An unparseable date is treated as published so a typo in old
 * content can never silently hide a live page.
 */
export function isPublished(
  entry: { data?: { date?: unknown } },
  now: Date = new Date(),
): boolean {
  const raw = entry?.data?.date;
  if (raw == null || raw === '') return true;

  const day = utcDay(raw);
  if (!day) return true;

  return day <= taipeiDay(now);
}

/** UTC calendar day as `YYYY-MM-DD`, or null when the value has no date. */
function utcDay(value: unknown): string | null {
  if (typeof value === 'string') {
    // Frontmatter dates are usually plain `YYYY-MM-DD`; take the day as
    // written rather than letting Date parsing shift it across timezones.
    const m = value.trim().match(/^(\d{4}-\d{2}-\d{2})/);
    if (m) return m[1];
  }
  const d = value instanceof Date ? value : new Date(value as string);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

/** Asia/Taipei calendar day as `YYYY-MM-DD` — the site's editorial timezone,
 * so an article dated D appears at the Taipei-midnight rebuild starting D. */
function taipeiDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
