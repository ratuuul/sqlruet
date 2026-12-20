# SQLRuet — project status

**Last updated:** 15 December 2026
**State:** complete static build, sample content in place, ready for real material.

## What this is

SQLRuet is a static learning site for SQL and MySQL, aimed at the Department of
Electronics and Telecommunication Engineering at RUET. It has a single-section
WebGL hero on the home page and a quieter editorial reading experience for
lessons and field notes.

There is no backend, no account system and no tracking. Every page is generated
at build time.

## What is built

### Home

- One full-viewport hero only. No feature sections, cards or marketing blocks
  below it.
- Three-row edge-blur marquee rendered by a single WebGL fragment shader:
  packed texture atlas, curved rows, colour-split blur toward the edges,
  pointer dragging, keyboard arrows, reduced-motion support and a masked CSS
  fallback when WebGL is unavailable.
- Fifteen local, build-optimised SQL and developer photographs.
- Headline “SQL, without the fog.”, subheadline, and one CTA to `/lessons/`.
- The only sections on this page are the marquee and the hero copy.

### Navigation and chrome

- Liquid-glass spotlight navigation: a committed-destination marker, pointer
  light, keyboard arrow movement and glass fallbacks for reduced transparency,
  increased contrast and forced colours.
- Brand link, four destinations (Home, Lessons, Field notes, About), search
  trigger and theme toggle.
- Light and dark modes, persisted under `sqlruet-theme`, with a pre-paint
  script so the correct theme is applied before first paint.
- Inner pages receive a soft top scrim so article text does not ghost through
  the gaps between the floating glass islands while scrolling.

### Lessons

- Index with masthead, live counts, topic filters, a “start here” feature panel
  with a copyable starter query, and lesson cards.
- Article pages with numbered section headings, table of contents with scroll
  spy, copy-link control, reading progress bar, series pager and related
  lessons.
- Four complete sample lessons:
  1. `SELECT` and `WHERE`
  2. `INNER JOIN` vs `LEFT JOIN`
  3. `GROUP BY` and aggregates
  4. `NULL` and three-valued logic

### Field notes

- Index with a featured note, card list, topic filters and a sidebar.
- Article pages with editorial header, cover image, table of contents, reading
  progress and previous/next navigation.
- Three complete sample notes:
  1. Why the SQL notes open with a shader
  2. The 20-minute MySQL revision routine
  3. Reading an `EXPLAIN` plan without panic

### Supporting pages

- About: scope, content policy, colophon and contribution section.
- 404: a SQL-flavoured not-found page with search and suggested lessons.
- RSS feed (lessons + field notes), sitemap, `robots.txt`, favicon and a
  generated 1200×630 Open Graph image.

### Typography and code

- Self-hosted fonts: Space Grotesk (display), Inter (body), JetBrains Mono
  (code), Bornomala (Bengali).
- Bengali uses a `unicode-range` font face, so Bangla glyphs automatically
  switch to Bornomala while Latin text keeps its normal font. No Bangla copy
  has been added yet, by design.
- Code blocks use Expressive Code with a custom light/dark palette tuned to the
  site (blue keywords, mint strings, amber numbers, violet functions), a
  JetBrains Mono language tab, framed surfaces, copy buttons and a copy
  confirmation state.

### Search

- Pagefind generates a static index after `astro build`.
- Article pages are the only indexed pages; index pages, navigation, footer and
  the search dialog are excluded.
- Search dialog supports `Ctrl/Cmd + K`, `/`, arrow-key result movement,
  `Enter` and Escape.
- Result links are normalised with the site base path.

## Sample content is labelled

All current lessons and notes have `sample: true` in front matter. They show an
“Example content” chip, a banner in the article and an `EXAMPLE` marker on the
lesson cards. Replace them with real material before presenting the site as
course notes.

## Verified

- `npm run build` succeeds: 12 static pages plus the Pagefind index.
- Pagefind indexes 7 article pages.
- Light and dark home, lessons index, article, field notes and about pages were
  checked visually at 1440 px and 390 px wide.
- Search returns the expected article links with the `/sqlruet/` base path.
- Theme toggle persists across navigation.
- Home renders correctly with WebGL disabled via the CSS flat fallback.
- Reduced motion, reduced transparency and forced-colour CSS paths are present.

## Known limitations

- Bangla content is intentionally absent; the font plumbing is ready.
- Search is only available after a production build; development shows a
  helpful message instead of a stale index.
- Changing the Expressive Code theme requires clearing the Astro content cache
  (`.astro`, `node_modules/.astro`) because rendered Markdown is cached. A clean
  CI build is unaffected.
- The Open Graph image is generated once by `scripts/og.mjs`; re-run it if the
  hero copy changes.
- The site assumes deployment under `/sqlruet/`. Override `BASE_PATH` for a
  root-domain deploy and rebuild.
- No CI workflow, comments, analytics or admin UI is included.

## Commands

```bash
npm install
npm run dev       # local development
npm run build     # astro build + pagefind index
npm run preview   # serve the production build
```

Optional environment variables:

```bash
SITE_URL=https://example.com
BASE_PATH=/sqlruet
```

## Next steps

1. Replace sample lessons and notes with reviewed course material.
2. Add Bangla translations; no component changes should be needed.
3. Add a GitHub Actions workflow that builds and deploys `dist/`.
4. Review image and font licensing before a public launch.
5. Add a short correction workflow (issue template or mail link) to the About
   page when the project has a public home.
