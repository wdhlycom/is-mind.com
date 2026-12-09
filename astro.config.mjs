// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// is-mind.com Astro rebuild
// Content is reused verbatim from the Hugo site's content/ directory.
// URL slugs are reproduced 1:1 via a custom slugify (see src/utils/slugify.ts).
export default defineConfig({
  site: 'https://is-mind.com/',
  // We keep trailing slash to match Hugo's directory-style URLs exactly.
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  i18n: {
    locales: ['en', 'zh', 'es'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    tailwind(),
    sitemap({
      // Keep noindex pages out of the sitemap (FIX-S04): /search/ plus
      // bookmark tags that are marked noindex in /tags/[tag].astro.
      filter(page) {
        if (page.startsWith('https://is-mind.com/search')) return false;
        if (page.startsWith('https://is-mind.com/tags/')) {
          const slug = page.replace('https://is-mind.com/tags/', '').replace(/\/$/, '');
          const noindexTags = [
            'adler', 'anxious', 'archetypes', 'attachment-styles', 'boundaries',
            'decision-making', 'fear', 'gaslighting', 'kasamba', 'platform-review',
            'self-determination', 'shadow', 'tarot-deck-reviews', 'tarot-spreads',
            'venus-retrograde',
          ];
          return !noindexTags.includes(slug);
        }
        return true;
      },
    }),
  ],
  vite: {
    // Allow reading the original Hugo content dir (sibling of this repo).
  },
});
