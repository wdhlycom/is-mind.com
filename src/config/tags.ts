/**
 * Controlled tag vocabulary for is-mind.com — the "double-track" tag strategy.
 *
 * Why this exists:
 *   Writing tags ad-hoc on every article made the total tag count balloon and
 *   get messy. The fix is two tracks:
 *
 *   TRACK 1 — "Shelf" tags (受控词表 / 货架标签):
 *     Stable, topic-level labels. Bounded (keep this list ~15-20). Every
 *     article SHOULD pick 1-3 from here. These are the SEO workhorses — they
 *     always get a dedicated landing page (/tags/<slug>/).
 *
 *   TRACK 2 — "Bookmark" tags (自由标签 / 书签标签):
 *     Specific per-article keywords (an author name, a niche term). Articles
 *     MAY add 1-2 of these. They do NOT constrain what you write about — they
 *     are assigned AFTER the article is written, picked from whatever fits.
 *     To stop the count ballooning: a bookmark tag only graduates to a real
 *     landing page once it reaches MIN_ARTICLES_FOR_LANDING_PAGE (default 2)
 *     articles. Below that it still shows on the article page, just not as its
 *     own index page.
 *
 * Rules of thumb for the user:
 *   - Choose the TOPIC first, never let tags dictate the topic.
 *   - After writing, pick 1-3 shelf tags that fit + 0-2 bookmarks.
 *   - Add a new shelf tag only when a genuinely new recurring theme appears.
 */

/** Topic-level tags that should stay stable and bounded. */
export const SHELF_TAGS = [
  'tarot',
  'tarot card meanings',
  'tarot for beginners',
  'tarot practice',
  'major arcana',
  'astrology',
  'astrology basics',
  'planetary transits',
  'zodiac compatibility',
  'dream interpretation',
  'angel numbers',
  'energy healing',
  'shadow work',
  'attachment',
  'relationship patterns',
  'intuition',
  'book insights',
  'ai',
  'psychic site reviews',
] as const;

/** Minimum number of articles before a bookmark tag gets its own landing page. */
export const MIN_ARTICLES_FOR_LANDING_PAGE = 2;

/** Helpers for checking tag class. */
export function isShelfTag(tag: string): boolean {
  return (SHELF_TAGS as readonly string[]).includes(tag.toLowerCase().trim());
}
