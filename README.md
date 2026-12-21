# SQLRuet

A static learning site for SQL and MySQL, made for the Department of Electronics
and Telecommunication Engineering at RUET. It pairs a single full-screen WebGL
hero with a quiet, editorial reading experience for lessons and field notes.

The site is student-maintained and is **not an official RUET or ETE
publication**.

- **Framework:** Astro 7, static output, no client framework
- **Authoring:** Markdown with typed front matter
- **Search:** Pagefind, indexed after every production build
- **Code:** Expressive Code, custom light/dark syntax palette, language tabs,
  copy buttons
- **Hosting target:** GitHub Pages under `/sqlruet/`

The repository currently ships with four sample lessons and three sample field
notes. Every one is marked `sample: true` and labelled in the UI. Replace them
with reviewed material before presenting the site as course notes.

## Screenshots

Full-page captures of the built static site (`npm run build`), desktop and mobile.

| Lesson pages | Home & field notes |
| --- | --- |
| ![Lesson: SELECT & WHERE](screenshots/lesson-select-where-desktop.jpg) | ![Home page](screenshots/home-desktop.jpg) |
| ![Lessons index](screenshots/lessons-desktop.jpg) | ![Field notes index](screenshots/blog-desktop.jpg) |

![Field-note article: "Why the SQL notes open with a shader"](screenshots/blog-shader-hero-desktop.jpg)

| About & 404 | Mobile |
| --- | --- |
| ![About](screenshots/about-desktop.jpg) | ![Home, mobile](screenshots/home-mobile.jpg) |

![404 page](screenshots/not-found-desktop.jpg) ![Lesson, mobile](screenshots/lesson-select-where-mobile.jpg)

---

## Quick start

Requires Node.js 22 or newer and npm.

```bash
npm install
npm run dev       # http://localhost:4321/sqlruet/
```

Build and preview the real output:

```bash
npm run build     # astro build + pagefind index
npm run preview   # serves dist/ at the configured base path
```

Search only works against a built index. In `npm run dev` the dialog explains
that Pagefind is unavailable rather than returning stale results.

### Configuration

Site URL and base path come from environment variables, with defaults matching
the GitHub Pages project site:

| Variable    | Default                     |
| ----------- | --------------------------- |
| `SITE_URL`  | `https://sqlruet.github.io` |
| `BASE_PATH` | `/sqlruet`                  |

For a root-domain deployment:

```bash
SITE_URL=https://example.com BASE_PATH=/ npm run build
```

All internal links go through helpers in `src/lib/content.ts` or the equivalent
`BASE_URL` handling in components, so changing the base path does not require
editing pages.

---

## Project layout

```text
src/
  assets/fonts/          Self-hosted WOFF2: Inter, Space Grotesk,
                         JetBrains Mono, Bornomala
  assets/hero/           15 local SQL/developer photographs
  components/            Nav, Footer, HeroMarquee
  content/lessons/       Lesson Markdown
  content/blog/          Field-note Markdown
  content.config.ts      Collection schemas
  layouts/               BaseLayout, ArticleLayout
  lib/content.ts         Collection queries, URL and date helpers
  pages/                 Routes: home, lessons, field notes, about,
                         404, RSS, robots.txt
  scripts/               Nav spotlight, search dialog, WebGL marquee
  styles/                Tokens, base, nav, home, editorial, code
public/                  Favicon and generated Open Graph image
scripts/og.mjs           Rebuilds public/og.png
```

### Pages

| Route                | What it is                                          |
| -------------------- | --------------------------------------------------- |
| `/`                  | Full-viewport hero only; no sections below it        |
| `/lessons/`          | Curriculum index with topic filters and starter query |
| `/lessons/[slug]/`   | Lesson article with TOC, progress, series pager      |
| `/blog/`             | Field notes index with featured note                 |
| `/blog/[slug]/`      | Field-note article                                   |
| `/about/`            | Scope, content policy, colophon                      |
| `/404/`              | SQL-flavoured not-found page with search             |
| `/rss.xml`           | Combined lessons and field-notes feed                |
| `/robots.txt`        | Crawl rules and sitemap reference                    |

---

## Writing a lesson

Create `src/content/lessons/your-lesson-slug.md`. The filename becomes the URL:
`/lessons/your-lesson-slug/`. Use lowercase kebab-case and keep it stable after
publishing. Start the body at `##`; the layout supplies the `<h1>`.

```yaml
---
title: "SELECT & WHERE"
description: "Read only the columns and rows you need."
publishedAt: 2026-11-04
updatedAt: 2026-12-09          # optional
tags:
  - select
  - filtering
difficulty: beginner           # beginner | intermediate | advanced
estimatedMinutes: 9
series: query-foundations      # optional
order: 1                       # used with series for previous/next
mysqlVersion: "8.0"            # optional
draft: false                   # true hides it everywhere
sample: false                  # true adds the example-content label
---
```

Field notes use `src/content/blog/` with a different schema:

```yaml
---
title: "Why the SQL notes open with a shader"
description: "One-sentence summary for cards, metadata and RSS."
publishedAt: 2026-12-12
tags:
  - design
author: SQLRuet
cover: ../../assets/hero/code-screen.jpg   # optional
coverAlt: "A dark code editor filled with SQL"
draft: false
sample: false
---
```

Drafts are excluded from indexes, feeds, the sitemap and the Pagefind index.
Sorting uses `updatedAt` when present, otherwise `publishedAt`.

### Body template

````markdown
## What you will learn

By the end of this lesson, you can…

## The idea

Explain the concept before showing syntax.

## Worked example

Describe the sample tables and the task.

```sql
SELECT department, COUNT(*) AS student_count
FROM students
GROUP BY department;
```

## Common mistakes

- What goes wrong, why, and how to correct it.

## Practice

1. A short task.
2. A slightly harder task.

<details>
<summary>Show solution</summary>

```sql
-- Answer
```

Explain why it is correct.

</details>

## Quick recap

- Key point one.
- Key point two.
````

### Code blocks

Use ordinary fenced blocks. Expressive Code supplies the language label, syntax
colours, frame and copy button automatically. `sql`, `bash`, `json`, `python`,
`javascript`, `html`, `css` and `text` are all available.

The theme pair is configured in `ec.config.mjs`: `min-light` for the light
theme, `tokyo-night` for dark, both renamed to their type so the site's
`data-theme` attribute switches colours without a media-query mismatch.
Markdown is cached during development; after changing the code theme, clear
`.astro` and `node_modules/.astro` (or run a clean build).

### Images

Put content images under `src/` and reference them relatively. Astro optimises
them at build time into responsive WebP derivatives. Prefer useful alt text;
use empty alt text only for purely decorative images. Keep screenshots out of
`public/` so they are optimised too.

### Links

```markdown
[the next lesson](/lessons/inner-left-join/)
```

Astro's base path is applied through site helpers. External links are untouched.

---

## Design notes

- **Home:** one section, one message. Three endlessly drifting image rows are
  packed into a texture atlas and rendered by a single WebGL fragment shader:
  curved rows, colour-split smear and rainbow fringing near the edges. Pointer
  drag, arrow keys, reduced motion and a masked CSS marquee fallback are built
  in. The fallback also covers browsers without WebGL.
- **Navigation:** a liquid-glass spotlight rail with a committed-destination
  marker, pointer light, keyboard arrow movement and glass fallbacks for
  reduced transparency, increased contrast and forced colours.
- **Inner pages:** refined Hashnode-style editorial layout — mastheads, filters,
  featured panels, article rails, scroll-spy tables of contents, reading
  progress and related reading. The tokens, not a template, carry the look.
- **Theme:** light and dark, persisted under `sqlruet-theme`, applied before
  first paint by an inline script.
- **Typography:** Space Grotesk for display, Inter for body, JetBrains Mono for
  code. Bengali uses a separate `unicode-range` face, so Bangla glyphs switch to
  Bornomala automatically while Latin text keeps its normal font. No Bangla copy
  has been added yet.
- **Code:** custom frame treatment, copy confirmation, keyboard-visible copy
  buttons and paired syntax themes.
- **Search:** `Ctrl/Cmd + K` or `/` opens the dialog; arrow keys move through
  results, `Enter` opens the focused result. Result URLs are normalised with the
  configured base path because Pagefind's index is base-agnostic.

---

## Accessibility

The target is WCAG 2.2 AA:

- semantic landmarks and one `<h1>` per page;
- skip link, visible focus rings, keyboard search and theme toggle;
- tables wrapped in labelled, focusable scroll regions;
- reduced-motion support, plus glass fallbacks for reduced transparency,
  increased contrast and forced colours;
- layouts usable at 200% zoom and at narrow widths;
- the marquee's images are described in a screen-reader list, and the canvas is
  decorative.

The site has no analytics, tracking, cookies or third-party scripts. Fonts and
images are served locally. Pagefind loads only the index chunks a query needs.

---

## Content status

All current material is sample content and is labelled as such in three places:
an “Example content” chip on cards, a banner on articles, and the front-matter
`sample` flag. The four sample lessons cover:

1. `SELECT` and `WHERE`
2. `INNER JOIN` vs `LEFT JOIN`
3. `GROUP BY` and aggregates
4. `NULL` and three-valued logic

The three field notes cover the shader hero, a 20-minute MySQL revision routine
and reading an `EXPLAIN` plan. Bangla translations are intentionally absent; the
font plumbing is ready.

Hero photographs were sourced from Unsplash and stored locally. Review image and
font licences before a public launch. `scripts/og.mjs` regenerates
`public/og.png` (1200×630); re-run it with `node scripts/og.mjs` if the hero
copy changes.

See [`status.md`](./status.md) for the current build state and known
limitations.
