# ETE SQL Learning Hub — Product, Design & Architecture Specification

> **Working title:** ETE SQL Learning Hub  
> **Audience:** RUET ETE students, classmates, and future juniors  
> **Platform:** Astro, static output, GitHub Pages  
> **Publishing model:** Write Markdown locally → run one Bash command → build locally → push source and deploy output to GitHub  
> **SQL dialect:** MySQL (record a specific server/version only when it matters to a lesson)
> **Content policy:** The maintainer writes and publishes all lessons; the initial repository must not contain invented or pre-filled course content.
> **Status:** Product/design blueprint; the site structure is ready to accept content whenever the maintainer adds it.

---

## 1. Product vision

Build the most useful, calm, polished, and trustworthy place for ETE students to learn SQL: a course companion that makes it easy to understand concepts, find the right lesson, practise queries, revise before exams, and report mistakes.

This should not feel like a generic blog, a university LMS, or a crowded documentation template. It should feel like a carefully designed technical learning product: part excellent textbook, part interactive workshop, and part personal study companion.

### The promise

A student should be able to:

1. Open the site, understand what it offers at a glance, and reach the lessons with one clear action.
2. Find a specific concept in seconds using search or tags.
3. Understand a concept through plain explanations, diagrams, SQL examples, expected outputs, and common mistakes.
4. Practise and check understanding without needing an account.
5. Continue learning on a phone, a laptop, or a low-bandwidth connection.
6. Tell the maintainer when something is confusing, incorrect, outdated, or missing.

### Product principles

- **Learning before decoration.** Every visual element must improve navigation, comprehension, orientation, or motivation.
- **Content is the product.** Typography, examples, sequencing, and correctness matter more than animation.
- **Fast by default.** Pages are statically generated; JavaScript is added only where it creates clear value.
- **Mobile is a first-class experience.** Lessons must be genuinely comfortable to read and use on a phone.
- **No account required.** Reading, search, quizzes, bookmarks, and local progress should work without login.
- **Trust through clarity.** Identify the MySQL, assumptions, prerequisites, and last-reviewed date for lessons.
- **Easy to maintain.** A new lesson should require creating one Markdown file—not editing page components.
- **Community-minded, not falsely official.** Clearly describe the site as a student-maintained learning resource, not an official RUET or ETE department website unless formal approval is obtained.

---

## 2. Audience and jobs to be done

### Primary users

- **Current classmates:** need clear explanations that match the topics being taught, quick revision, examples, and practice.
- **Juniors:** need a sensible path from SQL fundamentals to more advanced topics without relying on scattered notes.
- **Last-minute revisers:** need concise summaries, syntax references, common mistakes, and topic-based access.
- **The maintainer / lesson author:** needs to write locally in Markdown and publish with one command.

### User needs to optimize for

| User need | Product response |
|---|---|
| “Where do I start?” | The homepage immediately shows published lessons and search, with an optional author-selected starting lesson. |
| “I need the JOIN lesson now.” | Fast full-text search, topic filters, and stable lesson URLs. |
| “I understand the definition, but not the query.” | Worked examples with sample tables, query, result, and explanation. |
| “I want to know if I understood it.” | Short knowledge checks, exercises, and answer explanations. |
| “I am on my phone.” | Readable line lengths, large touch targets, compact navigation, copyable code. |
| “This explanation is wrong.” | A visible, low-friction report/correction link attached to each lesson. |
| “I want to continue later.” | Optional local progress and bookmarks stored on the reader’s device. |

---

## 3. Information architecture

The site should be organized around **direct access to lessons**. Use chronology as a sensible default, with optional author-defined series/order when the content warrants it.

### Primary navigation

Keep the navigation deliberately small:

- **Lessons** — scrolls to the lesson catalogue on the homepage (`/#lessons`).
- **Search** — prominent and keyboard-accessible.
- **About** — a short explanation of who maintains the resource and its unofficial student-led status.

Put feedback, the source repository, and RSS in the footer and on lesson pages. Add a Reference or Practice navigation item only when there is real content there. Do not create empty sections just to make the site look bigger.

### Suggested page map

Keep the initial route structure small and direct:

```text
/
├── /lessons/[slug]/       Individual lesson
├── /tags/[tag]/           Optional tag archive, generated from real tags
├── /search/               Optional dedicated search page; a search overlay may be enough
├── /about/
├── /404.html
├── /rss.xml
├── /sitemap-index.xml
└── /robots.txt
```

Do not create separate Learn, Modules, Practice, Glossary, or Reference sections before there is actual maintainer-authored content for them. Those can be added later without changing the core publishing model. A lesson may optionally belong to a series or module, but that structure must come from the content—not from an assumed syllabus.

### Content is maintainer-authored — do not prefill the course

The website is a publishing platform, not a curriculum-generation project. The maintainer will decide what to teach and will add the actual lessons, modules, exercises, and reference material over time. Do not invent an ETE syllabus, create placeholder lessons, or seed the production site with generic SQL tutorials.

Build the content system so the site works well with zero published lessons and grows naturally as Markdown files are added. Empty states should be intentional and polished: explain that material will appear as it is published, link to available sections, and never display fake lesson counts, fake progress, or fabricated “featured” content. Design and documentation examples may show frontmatter or Markdown syntax, but they are implementation examples—not publishable course content.

When the maintainer adds modules, each module can state its learning outcomes, prerequisites, ordered lessons, and recommended next step. The site must derive its navigation and counts from the real content files rather than hard-coded assumptions.

---

## 4. Core experience and page design

### Core homepage decision

Use a **single-hero landing homepage that flows directly into the lesson catalogue**. This is not a separate marketing site and it must not become a long sales page. The hero gives students a quick sense of place and one obvious next action; the material begins immediately after it on the same page.

### 4.1 Home page — one hero, then the lessons

The homepage is one continuous page with two primary zones:

1. **Compact header:** site name/wordmark, Lessons anchor, Search, About, and theme toggle. Keep it quiet and light.
2. **One focused hero section:** a confident headline, one or two short sentences describing the resource, and one prominent **Start learning** button. Suggested copy direction: “Learn SQL with clarity.” / “Practical MySQL lessons for RUET ETE students.” Use a small student-maintained / MySQL context line if helpful. Do not imply official RUET endorsement.
3. **One subtle visual signature:** optionally include a custom, lightweight relational-data illustration (connected table shapes, schema lines, or a tidy query motif). It must support the identity, not compete with the headline. Prefer inline SVG or CSS over a large raster hero image, stock photo, or video.
4. **Lesson catalogue directly below:** the button targets `#lessons` on the same page. The catalogue begins with a clear “Lessons” heading, search, optional real tag filters, and the published lesson list. Newest first unless an author-defined series/order applies.
5. **Small footer:** About, feedback, repository, RSS, and the unofficial-resource disclaimer.

**Hero sizing and behavior**

- On desktop, make the hero the main first-screen experience (approximately 70–82svh, with a sensible max-height so it does not become theatrical on large monitors). The headline and CTA must be visible without scrolling on common laptop sizes.
- On mobile, make the hero compact (approximately 55–70svh depending on content) and keep the CTA prominent. Do not force a huge empty viewport or a tall decorative illustration.
- Use one primary CTA only: **Start learning**. It scrolls to the lesson catalogue on the same page. Add a small scroll cue only if it helps; do not add a second competing button.
- Use smooth scrolling only when motion preferences allow it. Respect `prefers-reduced-motion`.
- Keep search in the catalogue section rather than squeezing it into the hero. It should be immediately visible after the CTA destination.
- The hero may use a restrained accent field, fine grid, or subtle schema motif, but avoid loud gradients, glassmorphism, giant animated code, fake terminal output, floating badges, and decorative statistics.

Do not add extra feature sections, testimonials, pricing, course-module cards, or a second call-to-action band. The page's actual content is the lesson catalogue. The hero should create a strong first impression without becoming an obstacle between the student and the lesson.

When there are no published lessons, keep the hero and CTA functional; the CTA lands on a polished empty state such as “Lessons will appear here as they are published.” Do not show demo cards, fake counts, fake featured content, or placeholder course material.

### 4.2 Lesson list and discovery

The homepage is the catalogue; do not maintain a duplicate `/lessons/` page unless the site later needs a more advanced catalogue view.

Provide:

- Full-text search via Pagefind.
- Simple tag filters derived from tags that actually exist.
- A clear “newest” sort and, where authors add explicit ordering, a “series order” view.
- A compact list layout as the default. Use cards only where they make scanning easier; avoid large image-led cards for text lessons.
- Lesson rows showing title, one-line description, tags, and updated date.
- Helpful empty and no-results states with a one-click way to clear filters.

Do not make users select filters before seeing lessons. Do not show filters for metadata that has not been used.

### 4.3 Series or module pages — optional, content-led

A series or module page is useful only when the maintainer has published several lessons that belong together. Do not require every lesson to have a module, order, prerequisite, or learning-path position.

When a series exists, its page can show a short description and the ordered lessons. When it does not exist, readers should still be able to discover every lesson through search, tags, and the homepage.

### 4.4 Lesson page — the most important page

The lesson page is the product. Prioritize reading comfort, orientation, findability, and good SQL presentation over dashboard features.

**Desktop**

- A narrow, quiet header with the site name and a way back to all lessons.
- A central reading column around 700–780px wide.
- An optional right-side table of contents on wide screens; hide it when the lesson is short.
- No permanent left course sidebar at launch. Add one only if the published content grows into a real sequence that benefits from it.

**Mobile**

- One comfortable reading column.
- Table of contents inside a collapsible disclosure near the title for longer lessons.
- Previous / next links at the bottom where a series or explicit order exists.
- No sticky bottom bar that covers content or controls.

**Lesson header**

Show the title, short description, tags, last-updated date, and a simple **MySQL** label. Show a specific MySQL version only when the lesson depends on version-specific syntax or behaviour. Do not invent a course version before the actual teaching environment is known.

**Recommended lesson structure**

1. A short orientation: what the reader will understand or be able to do.
2. Explanation in plain language.
3. Syntax pattern, when relevant.
4. Worked example with a small dataset.
5. Query and expected result.
6. Step-by-step explanation.
7. Common mistakes or edge cases.
8. Practice prompt and optional answer reveal, when useful.
9. Brief recap and links to genuinely related lessons.
10. A visible correction / feedback link.

Do not force every lesson into a long template. A short concept can be short. Consistent presentation matters; unnecessary sections do not.

### 4.5 Practice and self-checks

Start with static, self-contained practice:

- Multiple-choice knowledge checks.
- Predict-the-output questions.
- Find-the-error questions.
- Write-the-query exercises with answer reveals.
- Small scenario-based exercises using the same sample schema across a module.
- End-of-module revision sets.

Each question should include an explanation after submission. Do not reward guessing with unexplained green ticks.

A browser-based SQL playground is a later feature, not a launch dependency. The course teaches MySQL, so any future playground must either run a MySQL-compatible engine or clearly disclose its compatibility limits. Do not quietly substitute SQLite and present it as MySQL; differences in SQL syntax, functions, types, and behaviour can mislead learners. Validate the technical approach before committing to a playground implementation.

### 4.6 Reference section

Reference pages should be optimized for quick lookup rather than long-form reading.

Include:

- SQL command index.
- Operator reference.
- Aggregate function reference.
- Join comparison guide.
- Data types and constraints reference.
- Common error / troubleshooting index.
- Glossary with plain-language definitions and links to relevant lessons.
- Printable revision sheet / PDF export as a future enhancement.

Every reference entry should link back to a full explanation and at least one worked example.

---

## 5. Visual design direction

### Design concept: “Quiet precision”

A confident academic tool with the clarity of excellent technical documentation and the warmth of a well-edited textbook. It should look distinctive without looking trendy, noisy, or over-designed.

The visual identity should communicate:

- Precision through alignment, typography, tables, and code presentation.
- Warmth through subtle surfaces, calm spacing, and helpful explanations.
- Confidence through a restrained accent colour and consistent hierarchy.
- Academic credibility through clear sources, dates, and careful content structure.

### 5.1 Colour system

Use a restrained palette. The following values are a starting point and must be contrast-tested before release.

| Token | Light theme | Dark theme | Usage |
|---|---:|---:|---|
| Page background | `#F7F8FA` | `#0B1220` | Main canvas |
| Surface | `#FFFFFF` | `#111C2E` | Cards, panels, code-adjacent surfaces |
| Raised surface | `#F0F3F6` | `#17243A` | Hover states, subtle panels |
| Main text | `#17212B` | `#E8EEF5` | Body text and headings |
| Muted text | `#566575` | `#A7B5C5` | Metadata and secondary labels |
| Border | `#DCE3E9` | `#2A3A50` | Dividers and boundaries |
| Accent | `#087E78` | `#58C8BC` | Primary actions, links, active states |
| Accent strong | `#06645F` | `#8BE0D6` | High-contrast accent text where appropriate |
| Success | `#237A4B` | `#75D39C` | Correctness and completion |
| Warning | `#8A5A12` | `#F1C36D` | Cautions and MySQL/version notes |
| Error | `#B33A3A` | `#FF8B8B` | Errors and invalid states |

Rules:

- Do not use colour as the only signal. Pair colour with text, an icon, or a shape.
- Use the accent for a few meaningful actions, not every border and icon.
- Avoid large gradients, glowing effects, glassmorphism, excessive shadows, and rainbow category colours.
- Test text/background and control/background contrast against WCAG 2.2 AA.
- Syntax highlighting must remain readable in both themes and must not rely on hue alone.

### 5.2 Typography — define it once, apply it everywhere

Typography is a site-wide design-system decision, never a per-post setting. Define font tokens once in `src/styles/tokens.css` and apply them through the global layout and Markdown content styles.

**Recommended font system**

- **Headings / display:** Manrope, for a confident, contemporary editorial identity.
- **Body / reading:** Inter, for long-form readability and neutral technical prose.
- **All code:** JetBrains Mono, for SQL blocks, other fenced code, inline code, keyboard-like technical tokens, and code in tables.
- **Fallbacks:** robust system sans-serif and monospace stacks so text remains usable if a font fails to load.

Expose central CSS variables such as `--font-display`, `--font-body`, and `--font-mono`. Use those variables for every page and component. Configure the code-block renderer to use `var(--font-mono)` for code and the UI font token for its toolbar. Do not require the author to set a font, class, component, or style in Markdown.

For Expressive Code, set the shared font tokens centrally, for example:

```js
styleOverrides: {
  codeFontFamily: 'var(--font-mono)',
  uiFontFamily: 'var(--font-body)',
}
```

Do this once in `ec.config.mjs`; never repeat it in lesson files.

Self-host the required WOFF2 font files in `src/assets/fonts/` (or use Astro's supported font pipeline if selected during implementation). Include only the weights actually used, prefer variable fonts when practical, use `font-display: swap`, and preload only the small number of fonts needed for above-the-fold rendering. Do not depend on a third-party font request at runtime. Keep the fallback metrics close to the chosen fonts to reduce layout shift.

Typography rules:

- Body text: approximately 17–18px on desktop and at least 16px on mobile.
- Main lesson reading width: approximately 65–75 characters per line.
- Comfortable prose line-height: approximately 1.65–1.8.
- Code: approximately 0.88–0.95rem, with a 1.6–1.75 line-height and enough contrast at all sizes.
- Clear hierarchy between page title, section headings, subheadings, body, captions, and metadata.
- Avoid thin font weights for important text.
- Style every Markdown element globally: paragraphs, all heading levels, links, emphasis, lists, nested lists, blockquotes, tables, horizontal rules, inline code, fenced code, images, captions, and footnotes. A new post must inherit these styles automatically.

### 5.3 Layout and spacing

- Use a consistent spacing scale based on 4px or 8px increments.
- Main page container: roughly 1200–1360px maximum width.
- Lesson reading column: roughly 680–760px.
- Desktop lesson layout: navigation rail + reading column + optional TOC rail.
- Use generous vertical spacing between conceptual sections, but keep related labels and content close together.
- Use borders and background shifts more often than heavy shadows.
- Keep radii consistent: small for controls, medium for cards, and larger only for major panels.

### 5.4 Components and interaction styling

Create reusable components with consistent states:

- Header, footer, breadcrumbs, primary navigation.
- Search field and search result item.
- Module card, lesson card, lesson list row.
- Lesson metadata row and status label.
- Table of contents and active section marker.
- Code block with language label, copy button, and optional line numbers.
- SQL result table with horizontal scrolling that works on mobile.
- Note, tip, warning, and MySQL callout.
- Quiz question, answer reveal, and score summary.
- Previous / next lesson navigation.
- Feedback panel.
- Empty state, not-found state, and error state.

All interactive elements need visible hover, focus-visible, active, disabled, and (where relevant) loading states. Buttons must look and behave like buttons; links must look and behave like links.

### 5.5 Motion

Motion should be subtle and functional:

- Short transitions for hover, focus, and disclosure states.
- No animated background, parallax, auto-advancing carousel, or decorative scroll-jacking.
- Respect `prefers-reduced-motion`.
- Content must remain usable if animation is disabled.

---

## 6. Learning-specific design details

### SQL and general code blocks — automatic by default

The author should only need to use a normal Markdown fenced code block and identify its language. The site owns every visual detail.

Example authoring syntax:

````markdown
```sql
SELECT department, COUNT(*) AS student_count
FROM students
GROUP BY department;
```

```bash
npm run build
```

```text
Expected query output appears here.
```
````

The implementation must apply these defaults to every fenced code block automatically:

- Syntax highlighting through Shiki, preferably via the Astro-compatible **Expressive Code** integration for its polished code-block rendering and built-in accessible copy control.
- A site-wide code theme with coordinated light and dark variants. Switching the site theme must switch code colours too.
- **JetBrains Mono** for every code block and inline code. This is enforced centrally through the code renderer's font settings and the global CSS token; no post-level configuration is needed.
- A clear language label inferred from the fence (`sql`, `bash`, `json`, `python`, `text`, etc.). The author only supplies the standard language identifier after the opening backticks.
- A one-click copy button on every code block, with keyboard support and screen-reader announcement.
- Consistent padding, line-height, background, border, radius, selection colour, and mobile overflow behavior.
- Optional line numbers, highlighted lines, titles, or annotations may be supported as advanced Markdown fence metadata, but none are required for ordinary snippets. Keep line numbers off by default unless testing proves they improve learning.
- Preserve exact code text when copied. Visual wrapping must never insert characters into the copied query.
- Use SQL as the primary highlighted language and include common supporting languages such as Bash, JSON, Python, JavaScript, HTML, CSS, and plain text.

Do not require MDX imports, custom components, HTML wrappers, CSS classes, or per-block font choices for normal lessons. A normal `.md` file with fenced code must look production-ready immediately. Inline code (for example, `SELECT`, `WHERE`, or `VARCHAR`) must use the same mono font family, at a visually balanced size.

The code-block frame should be elegant and restrained, not a fake operating-system window. Avoid huge shadows, excessive chrome, distracting animated syntax colours, and unnecessary line numbers. Ensure code remains readable in both themes and on narrow mobile screens.

For important examples, use a consistent visual sequence where it genuinely helps:

```text
Sample data → Task → SQL query → Expected result → Explanation → Common mistake
```

### Images and diagrams — optimized automatically

Images are a first-class part of lessons. A post may contain many screenshots, query-result captures, diagrams, schema illustrations, and instructional figures without requiring custom components or manual image markup.

The authoring experience must remain ordinary Markdown:

```markdown
![Entity relationship diagram showing students, courses, and enrollments](./_assets/my-lesson/relationship-diagram.png)
```

Set up the project so that:

- Lesson images live under `src/` beside or inside the content collection, not in `public/`. Astro can process and optimize local Markdown images stored in `src/`; files in `public/` are copied as-is and are not optimized.
- Use standard `![descriptive alt text](relative/path.png)` Markdown syntax. The build should automatically process the local image, preserve its aspect ratio, generate responsive image sizes/`srcset`, and output optimized assets. Configure Astro's global responsive image layout (for example, `image.layout: 'constrained'` with responsive styles enabled) once for the whole site.
- Do not require the author to choose output formats, dimensions, widths, quality, or responsive breakpoints for ordinary images. Set sensible project-wide defaults and validate them with representative screenshots and diagrams.
- Reserve `public/` for files that genuinely need a stable, unprocessed URL, such as the favicon or a small static asset. Do not put lesson screenshots there.
- Prefer local repository assets for lessons. Remote images may depend on external availability and are not necessarily optimized unless explicitly configured as trusted sources.
- Apply one global visual treatment to all article images: responsive width, natural aspect ratio, centred layout, comfortable vertical spacing, subtle border/radius, and no cropping by default. SQL screenshots and diagrams must remain legible; never apply `object-fit: cover` to lesson figures.
- Use lazy loading and asynchronous decoding for below-the-fold images. Ensure generated markup includes intrinsic dimensions to reduce layout shift. Avoid lazy-loading any genuine above-the-fold LCP image.
- Optionally add a lightweight click-to-zoom/lightbox for article images, with keyboard dismissal, focus management, and reduced-motion support. It must not be required for viewing the image.
- Keep captions optional. If captions are implemented, use a consistent Markdown convention and render semantic `<figure>` / `<figcaption>` markup; do not force captions for every image.
- Make missing or empty alt text visible in the local validation step so accessibility is not silently sacrificed. Decorative images should use empty alt text only when they convey no lesson information.

Astro generates optimized derivatives during the local build; the original source image remains in the Git repository. Therefore the published site should be lightweight, although an unusually large original can still increase repository size and build time. The publish script may warn about oversized source files, but normal image publishing must not require a separate manual optimization step.

### Tables and query results

- Give every table a caption or nearby explanation.
- Use semantic table headers.
- Keep cells concise and align numeric values consistently.
- On narrow screens, contain wide tables in a labelled horizontal scroll region rather than shrinking text to unreadable sizes.
- Include the sample rows needed to understand the query; do not use unexplained data.

### Diagrams

Use diagrams only when they help explain relationships or query behaviour:

- Entity relationship diagrams for sample schemas.
- Join diagrams with explicit row examples, not vague overlapping circles alone.
- Query execution / grouping illustrations when pedagogically useful.
- Normalization examples showing how tables change.

Diagrams must have meaningful text alternatives or an equivalent explanation. Prefer SVG or HTML/CSS diagrams that remain crisp and light. Avoid embedding critical lesson information only inside an image.

### Example dataset consistency

Use one or two small sample databases throughout the learning path, such as a university course-registration schema. Keep the data fictional and clearly labelled as sample data. Reusing the same schema helps students connect concepts across lessons.

Possible entities (adapt to course content):

- `Students`
- `Courses`
- `Instructors`
- `Enrollments`
- `Departments`

Do not include real student information, roll numbers, grades, contact details, or other personal records.

---

## 7. Content authoring system

### 7.1 Authoring format — write content, not presentation

Ordinary lessons must be plain `.md` files using CommonMark plus GitHub Flavored Markdown (GFM). Support CommonMark plus Astro’s built-in GitHub Flavored Markdown (GFM): headings, paragraphs, bold/italic/strikethrough, links, ordered and unordered/nested lists, task lists, blockquotes, tables, horizontal rules, inline code, fenced code blocks, autolinks, footnotes, and standard Markdown images. Add math notation only if it is genuinely needed, through a build-time Markdown plugin.

The website owns the presentation layer. The author should not need to:

- import Astro components or write MDX/JSX;
- add CSS classes or inline styles;
- select body, heading, or code fonts;
- choose code-block theme colours or add copy buttons;
- resize, compress, or export multiple versions of ordinary local images;
- manually create a table of contents, search index, RSS entry, sitemap entry, or lesson card.

A new `.md` file with valid frontmatter should automatically inherit the global typography, heading hierarchy, spacing, code styling, syntax highlighting, copy controls, image optimization, responsive layout, heading anchors, SEO metadata, and discovery/indexing behavior. The author writes the lesson and supplies meaningful image alt text and the standard language identifier after code fences.

Use MDX only as a rare escape hatch for a lesson that truly requires a custom interactive component. It must not be the default authoring format, and no ordinary SQL lesson should require it. Keep all design tokens and visual styles in the site's central design system rather than inside lesson files.

Store Markdown and local lesson assets under `src/` so Astro can process them. A suggested convention is one Markdown file per lesson plus a shared `_assets/<lesson-slug>/` directory for its images. Reference images with relative Markdown paths. Keep lesson assets out of `public/` unless they specifically need to remain unprocessed and have a fixed URL.

Astro supports Markdown and frontmatter, and Content Collections can validate content metadata and provide typed content access. Use collection schemas so malformed lesson metadata is caught during development/build instead of appearing as a broken page.

### 7.2 Content collections — start with one

Start with a single `lessons` collection. It is enough for the first version and keeps writing friction low. Add separate `series`, `practice`, `glossary`, or `reference` collections only when the maintainer has a real need and actual content for them.

The site must not require a syllabus, module hierarchy, learning outcomes, prerequisites, or fixed lesson numbering. Those fields can be optional metadata if they become useful later.

### 7.3 Lesson frontmatter contract

Keep frontmatter short. The following is a **format example only**, not a lesson to include in the repository:

```yaml
---
title: "Example lesson title"
description: "A concise summary of this lesson."
publishedAt: "YYYY-MM-DD"
updatedAt: "YYYY-MM-DD"
tags:
  - example-tag
# Optional metadata; omit when it does not apply.
series: "example-series"
order: 1
difficulty: "beginner"
estimatedMinutes: 10
# Add mysqlVersion only if this lesson depends on a specific version.
# mysqlVersion: "8.x"
draft: false
---
```

Schema guidance:

- Require only `title` and `description`, plus dates where the site needs them for sorting and display.
- `tags` are optional and should be lowercase, stable slugs.
- `series`, `order`, `difficulty`, and `estimatedMinutes` are optional. Never force an author to fill fields that do not help the reader.
- MySQL is the site's fixed SQL dialect. Display a MySQL label in the lesson UI; do not repeat `dialect: mysql` in every file.
- `mysqlVersion` is optional and should be set only when a version matters to that lesson. Do not assume or hard-code a course-wide version until confirmed.
- `draft: true` content must never appear in public pages, RSS, sitemap, or Pagefind search. A missing `draft` value should mean published, unless the implementation deliberately chooses a stricter explicit-publish workflow.
- Use the filename/slug as the stable public URL. Changing a title should not silently change the URL.

Build the homepage, tags, RSS, and search index from the content that actually exists. Avoid hard-coded lesson counts or manually maintained duplicate indexes.


### 7.4 The no-formatting publishing contract

The desired author workflow is intentionally boring:

1. Create one `.md` file in `src/content/lessons/`.
2. Add only the small required frontmatter.
3. Write normal Markdown. Use ` ```sql ` (or another language label) for code and `![alt](relative-image-path)` for local images.
4. Run `./publish.sh`.

Everything else is a site-wide default. The Markdown renderer and design system must automatically supply the correct body font, heading scale, paragraph rhythm, link states, tables, lists, blockquotes, inline code font, fenced code font/theme/copy UI, responsive image optimization, image spacing, mobile layout, table of contents, and search metadata. Do not make authors repeat styling choices or add decorative markup to every post.

The implementation must include a small real Markdown fixture used only by automated tests (not published as a lesson) to verify GFM elements, code-block rendering, the configured JetBrains Mono font token, copy controls, dark/light code themes, and local responsive image transformation. Keep this fixture in a test/fixture location excluded from the production lessons collection.

### 7.5 Lesson content template

````markdown
## What you will learn

By the end of this lesson, you can...

## Before you begin

Mention prerequisites only when genuinely needed. State a MySQL version only when the lesson depends on version-specific behaviour.

## The idea

Explain the concept in plain language before showing syntax.

## Syntax

```sql
SELECT ...
```

## Worked example

Describe the sample tables and the task.

```sql
-- SQL query
```

### Expected result

| Column | Example |
|---|---|
| ... | ... |

### Why it works

Explain each clause and the order of reasoning.

## Common mistakes

- Mistake, why it happens, and correction.

## Practice

1. A short task.
2. A slightly harder task.

<details>
<summary>Show solution and explanation</summary>

```sql
-- Answer
```

Explain why this is correct and mention alternatives if relevant.
</details>

## Quick recap

- Key point one.
- Key point two.

## Next lesson

Link to the next concept.
````

Custom interactive quiz components can be added later; do not make all lesson writing depend on MDX.

### 7.6 Content correctness and review

For every published lesson:

- State that examples use MySQL; identify a specific MySQL version when behaviour or syntax depends on it.
- Verify query syntax and output against the stated MySQL version/environment before publishing.
- Check that each sample table includes enough data to demonstrate the concept.
- Explain edge cases such as `NULL`, duplicates, and join row multiplication when relevant.
- Distinguish standard SQL concepts from vendor-specific syntax.
- Include source links for claims or syntax that students may need to verify.
- Update `updatedAt` when the substance changes, not for typo-only edits unless desired.

A lesson may be marked “Reviewed” only when it has actually been checked. Never generate an implied review status automatically.

---

## 8. Technical architecture

### 8.1 Architecture decision

Use **Astro in static output mode**. The website is generated on the maintainer's Linux computer. GitHub Pages only serves the generated files. There is no server-side rendering, backend process, database, authentication server, or runtime API in the launch architecture.

Astro is a good fit because the site is content-heavy, Markdown is a first-class authoring format, and interactive features can be isolated into small client-side components when needed.

### 8.2 Rendering model

```text
Markdown / YAML content in Git
              │
              ▼
    Astro Content Collections
       + schema validation
              │
              ▼
      Static route generation
              │
              ▼
       HTML + CSS + assets
              │
              ▼
       Pagefind search index
              │
              ▼
           dist/
              │
              ▼
       GitHub Pages branch
              │
              ▼
        Static website
```

All normal lesson and reference pages should be pre-rendered to HTML. Avoid an adapter or server output mode. Do not require a live API to display lesson content.

### 8.3 Suggested stack

| Layer | Choice | Reason |
|---|---|---|
| Site framework | Astro | Content-first, static generation, component architecture |
| Authoring | Markdown + YAML frontmatter | Fast local writing, readable Git diffs |
| Typed content | Astro Content Collections + schema validation | Catch missing or invalid metadata |
| Styling | Plain CSS or a small token-based CSS system | Fine visual control without a heavy UI dependency |
| UI components | Astro components by default | Little or no client JavaScript |
| Interactive islands | Small framework-free TypeScript or a small UI island only when needed | Keep interactivity isolated |
| Code highlighting and block UI | `astro-expressive-code` (Shiki-powered) | Global themes, font control, frames, and accessible copy controls for ordinary Markdown fences |
| Image handling | Astro local image pipeline | Optimize Markdown images, responsive sizes, and image metadata during the local build |
| Fonts | Self-hosted WOFF2 font files with central CSS tokens | Consistent typography without third-party runtime font requests |
| Search | Pagefind | Search index generated from static HTML; no search server |
| Sitemap | `@astrojs/sitemap` | Build-time sitemap generation |
| RSS | `@astrojs/rss` | Static feed for new lessons/updates |
| Deployment | Bash + Git + `gh-pages` package or a custom Git worktree deploy routine | One local command; no CI build required |
| Hosting | GitHub Pages | Static file hosting |

Do not add React just because it is familiar. Astro components are enough for the initial product. Add a frontend framework only if a genuinely complex interactive tool justifies the extra JavaScript and maintenance.

### 8.4 Suggested repository structure

Keep the initial repository small and make sure there are no prewritten course lessons:

```text
ete-sql-learning-hub/
├── public/
│   └── favicon.svg             # Static asset that does not need image optimization
│
├── src/
│   ├── assets/
│   │   └── fonts/              # Self-hosted WOFF2 font files
│   ├── content/
│   │   └── lessons/            # Markdown files + _assets/<lesson-slug>/ images
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── Search.astro
│   │   ├── LessonList.astro
│   │   ├── LessonMeta.astro
│   │   ├── TableOfContents.astro
│   │   ├── Callout.astro
│   │   └── ThemeToggle.astro
│   ├── layouts/
│   │   ├── SiteLayout.astro
│   │   └── LessonLayout.astro
│   ├── pages/
│   │   ├── index.astro
│   │   ├── lessons/[slug].astro
│   │   ├── tags/[tag].astro          # Optional; only if useful
│   │   ├── about.astro
│   │   ├── 404.astro
│   │   └── rss.xml.ts
│   ├── styles/
│   │   ├── tokens.css           # Font, colour, spacing, radius, and layout tokens
│   │   ├── global.css
│   │   ├── typography.css       # Site-wide and Markdown typography
│   │   ├── content.css          # Lists, tables, quotes, links, and article rhythm
│   │   ├── media.css            # Responsive images, figures, and lightbox
│   │   └── code.css             # Inline code + any global code refinements
│   └── content.config.ts
│
├── scripts/
│   ├── validate-content.mjs
│   └── check-links.mjs
├── .github/
│   └── ISSUE_TEMPLATE/
│       ├── lesson-correction.yml
│       └── content-request.yml
├── astro.config.mjs
├── ec.config.mjs               # Global Expressive Code theme/font/style defaults
├── package.json
├── package-lock.json
├── tsconfig.json
├── publish.sh
├── .gitignore
├── README.md
└── design.md
```

Add practice, glossary, reference, or series directories only when those content types are actually being authored. Keep Markdown authoring obvious: create a `.md` file in `src/content/lessons/`, write the lesson, then run `./publish.sh`.

### 8.5 Route and URL rules

- Use lowercase, human-readable, stable slugs: `/lessons/left-join/`.
- Avoid date-based URLs; lesson URLs should remain stable if a series or order changes.
- The homepage is the lesson index; do not make readers go through a separate splash page.
- Keep tag archives optional and generate them only from tags used by published lessons.
- Give every lesson one canonical URL.
- Use redirects only when a slug must change; otherwise preserve the existing slug.
- Ensure internal links respect Astro's `base` path when hosted at `username.github.io/repository/`.
- If a custom domain is used later, update `site`, `base`, canonical URLs, sitemap, and `CNAME` together.

### 8.6 Static search

Use Pagefind after Astro generates `dist/`:

1. Astro builds all pages.
2. Pagefind scans the generated HTML.
3. Pagefind writes its static search index into the output directory.
4. The client search UI loads only the required index chunks.

Index lesson title, description, headings, body text, code examples where supported, and tags. Exclude navigation boilerplate, footers, hidden answer blocks if they should not dominate results, draft pages, and irrelevant UI text. Search results should show a title, matched excerpt, relevant tags, and a clear destination link.

The published lesson list must remain accessible as normal static HTML even if JavaScript is unavailable. Search enhancement may require JavaScript, but it must not replace the basic list.

### 8.7 Small client-side features

Use browser JavaScript only for features that need it:

- Theme preference.
- Search interaction.
- Copy-to-clipboard controls.
- Quiz answer checking.
- Local progress and bookmarks.
- Optional table-of-contents active-section state.

Everything else should be ordinary links, HTML, and CSS where practical.

### 8.8 Local-only progress and privacy

Optional progress features can use `localStorage`:

- Mark a lesson complete.
- Save a bookmark.
- Record a quiz result locally.
- Remember light/dark/system preference.
- Remember the last visited lesson.

Requirements:

- The site must remain fully usable when storage is blocked or unavailable.
- Explain that progress is stored only in the current browser/device and is not synced.
- Provide a “Reset my local progress” action.
- Consider export/import of progress JSON as a later convenience.
- Do not store names, roll numbers, email addresses, passwords, or sensitive personal data.
- Do not add analytics or third-party tracking by default.

---

## 9. Search, discovery, and ease of access

Prioritize direct access over elaborate navigation:

1. **Search first:** Pagefind indexes titles, descriptions, headings, prose, and SQL code where possible.
2. **Visible lesson list:** the homepage shows real published lessons without requiring a click through a separate landing page.
3. **Tags:** let readers narrow the list by tags already present in the content.
4. **Stable direct links:** each lesson has a short, shareable URL.
5. **Table of contents:** generated from lesson headings; include a copyable anchor link for headings.
6. **Related lessons:** show only when there are explicit shared tags or series relationships.
7. **Previous / next:** show only when the author has declared a series/order.
8. **Print stylesheet:** make a clean paper/PDF version of each lesson.
9. **Recently updated:** display real update dates; do not create fake activity indicators.

A `/` or `Ctrl/Cmd + K` search shortcut is a useful enhancement, but it must not interfere with typing in inputs. Avoid forced registration, pop-ups, newsletter gates, auto-playing media, infinite scroll, and arbitrary recommendation widgets.

## 10. Feedback and community improvement

A static site has no built-in database to collect votes or comments. Design feedback around this reality and be transparent about where submissions go.

### Launch feedback system

Every lesson should include one unmistakable action: **Report a correction or suggest an improvement**. It should open a prefilled GitHub Issue form with the lesson title and URL.

Do not add Yes/No or star-rating buttons that appear to submit feedback but cannot be counted centrally. A static site has no backend to aggregate votes. If the maintainer later wants anonymous feedback or aggregate ratings, integrate a clearly disclosed hosted form/service and explain where submissions go.

### GitHub Issue forms

Create structured issue forms for:

- Incorrect SQL / wrong output.
- Explanation is confusing or incomplete.
- Typo or formatting problem.
- Missing topic / lesson request.
- Accessibility or mobile layout issue.

Prefill the lesson URL and title where possible. Ask for a description and optional screenshot or corrected example. Never ask students to submit private academic records.

### Alternative feedback channels

- **GitHub Discussions:** useful for public questions and community explanations, if enabled and appropriate.
- **Email link:** a fallback for users who do not use GitHub.
- **Google Form or another hosted form:** only if anonymous or low-friction feedback is important; disclose the third-party service and its data handling.

### Feedback response loop

1. A student submits a correction.
2. Maintainer labels it: bug, clarity, missing content, or design.
3. Reproduce and verify SQL-related reports.
4. Fix the lesson and update its review metadata.
5. Close the issue with a short explanation and link to the correction.
6. Mention meaningful updates in a changelog or “recently improved” section.

This loop is more valuable than a decorative star-rating widget.

---

## 11. Accessibility requirements

Target **WCAG 2.2 Level AA** as the design and testing baseline.

Minimum requirements:

- Semantic HTML: correct landmarks, heading hierarchy, labels, buttons, and links.
- Keyboard access to every navigation and interactive feature.
- Visible focus indicators that are not covered by sticky headers or bottom bars.
- Skip-to-content link.
- Sufficient contrast for text, icons, borders, controls, and focus rings.
- Touch targets comfortably sized; aim for around 44×44 CSS pixels where practical.
- Respect reduced-motion preferences.
- Do not communicate correctness, errors, or status using colour alone.
- Proper labels and announcements for search results, copy status, quiz feedback, and validation messages.
- Tables with semantic headers and captions where appropriate.
- Useful alt text for informative images; empty alt text for purely decorative images.
- Captions or transcripts for any future instructional video/audio.
- Content remains usable at 200% zoom and on narrow viewports.
- Avoid keyboard traps and unexpected focus movement.

Automated tools are useful but do not replace keyboard and screen-reader checks.

---

## 12. Performance and resilience

The site should feel instant on ordinary student devices and slower connections.

Requirements:

- Static HTML for all core content.
- No large JavaScript framework shipped to every page without need.
- Avoid heavy UI component libraries and animation libraries.
- Prefer SVG for simple diagrams and icons.
- Optimize images and use modern formats where supported, with sensible fallbacks.
- Lazy-load below-the-fold images; do not lazy-load the main content image if it is the largest contentful element.
- Use local or system fonts with sensible fallbacks.
- Keep third-party scripts to an absolute minimum.
- Avoid blocking external embeds; use a click-to-load pattern if an embed is needed.
- Keep content readable when JavaScript fails.

Suggested quality targets (measure, do not merely claim):

- Lighthouse Performance: aim for 95+ on representative pages.
- Lighthouse Accessibility: aim for 100, then manually test.
- Lighthouse Best Practices and SEO: aim for 95+.
- Core Web Vitals target: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at the 75th percentile when real-user data becomes available.

These are goals, not guaranteed results. Test on mobile throttling and real lower-powered devices.

---

## 13. SEO, sharing, and distribution

- Unique title and meta description for every lesson.
- Canonical URL for every page.
- Open Graph and social preview metadata.
- Share image with a consistent brand template; generate per-lesson images only if the quality can be maintained.
- Sitemap generated at build time.
- RSS feed for newly published or updated lessons.
- Descriptive link text and meaningful heading structure.
- Internal links between published lessons and any optional tag/series/reference pages that actually exist.
- Structured data only when it accurately represents the page; do not add misleading course ratings, instructor identities, or university affiliation.
- `robots.txt` and a working 404 page.
- Stable URLs and redirects for unavoidable slug changes.

A share action should use the browser's native share API when available, with a copy-link fallback.

---

## 14. Publishing workflow — one local command

### Required developer experience

The maintainer writes or edits a Markdown file, then runs:

```bash
./publish.sh
```

The script should orchestrate the following steps:

1. Verify the repository root and required tools (`git`, Node, npm).
2. Verify the current branch and remote configuration.
3. Check that no unresolved merge/rebase is in progress.
4. Validate content metadata and lesson references.
5. Run formatting / type checks if configured.
6. Build the static Astro site locally.
7. Generate the Pagefind search index after the Astro build.
8. Verify that essential output files exist.
9. Optionally run local broken-link checks.
10. Commit intended source and content changes to the source branch.
11. Push the source branch to GitHub.
12. Publish `dist/` to the `gh-pages` branch.
13. Print the final deployed URL and a useful success/failure message.

### Recommended branch model

- `main`: source code, Markdown content, styles, assets, configuration, and scripts.
- `gh-pages`: generated website output only.

Configure GitHub Pages once to serve the root of the `gh-pages` branch. The local script can use the `gh-pages` npm package or a carefully implemented Git worktree deployment routine. Keep deployment logic in one place and document it.

### Safety requirements for `publish.sh`

- Use `set -Eeuo pipefail` and clear error handling.
- Never force-push.
- Never delete a branch or rewrite history.
- Never run `git add -A` blindly if that could stage secrets, local databases, or unrelated files. Use a deliberate source-file strategy and keep secrets out of the repository.
- If there are staged changes the script did not create, stop and explain rather than silently including them.
- Do not deploy if validation or the build fails.
- Do not push if the build has not completed successfully.
- If the source push succeeds but deployment fails, clearly report that the source is pushed but the website deployment did not complete.
- Preserve the previous live site if a new build fails.
- Support a dry-run mode such as `./publish.sh --dry-run`.
- Support a useful commit message, e.g. `./publish.sh "Add JOIN lessons"`.
- Print exactly which source branch and deployment branch were updated.

### Build commands

The package scripts should be conceptually similar to:

```json
{
  "scripts": {
    "dev": "astro dev",
    "check": "astro check",
    "build": "astro build",
    "search:index": "pagefind --site dist",
    "build:all": "npm run check && npm run build && npm run search:index",
    "preview": "astro preview"
  }
}
```

The exact package dependencies and script names should be confirmed during implementation. The publish script should call the single canonical build command rather than duplicating build logic.

### GitHub Pages configuration

- For `https://username.github.io/repository/`, configure Astro's `site` and `base` correctly. Internal links and assets must include the configured base path.
- For `https://username.github.io/` or a custom domain at the root, configure the site URL and base accordingly.
- Check the final built HTML and assets locally before the first deployment.
- Do not assume that the repository root URL and the project-site URL use the same base path.

This is a local-build deployment workflow. GitHub Pages does not run Astro or React on the server; it serves the prebuilt static output.

---

## 15. Quality checks and definition of done

A page is not ready merely because it looks correct in one desktop browser.

### Before every publish

- Content schema passes.
- No published lesson has a missing title or description; optional metadata is validated when supplied.
- Internal lesson/prerequisite links resolve.
- SQL examples have been checked against the documented engine/version.
- Build completes successfully.
- Pagefind index exists and search UI loads.
- Sitemap and RSS feed build successfully.
- No accidental draft content appears in public output or search.
- No broken internal links or missing local images.

### Before launch

- Test the homepage/lesson index, individual lesson pages, search, About, and 404. Test optional tag or series pages only if implemented.
- Test mobile widths, tablet, and desktop.
- Test light, dark, and system themes.
- Test full keyboard navigation.
- Test with reduced motion enabled.
- Check contrast and focus visibility.
- Test code copy controls and quiz feedback.
- Test local progress with storage both enabled and disabled.
- Test search with real lesson terms and misspellings.
- Test the deployed base path and every internal link on GitHub Pages.
- Test the publish script from a clean clone and from a normal edited working tree.

### Launch quality bar

A student should be able to open the site, see published lessons immediately, find a concept quickly, read comfortably on a phone, copy a query, and report an issue without needing to contact the maintainer privately.

---

## 16. Roadmap: build in the right order

Do not attempt every feature at once. A polished, reliable core is better than a half-finished platform full of widgets.

### Phase 1 — Excellent reading and publishing foundation (launch)

- Astro static site with a distinctive, responsive visual system.
- One-section hero landing at the top of the homepage, followed directly by the lesson index on the same page.
- Individual Markdown lesson pages with stable URLs.
- One `lessons` content collection with a small metadata schema.
- Excellent typography, SQL syntax highlighting, and copy-code controls.
- Pagefind full-text search.
- Mobile-friendly table of contents for long lessons.
- Dark/light/system theme.
- Per-lesson GitHub correction/request link.
- SEO metadata, sitemap, RSS, and useful 404 page.
- Local `publish.sh` that validates, builds, commits, pushes source, and deploys static output.
- A graceful empty state before the first lesson is published.

### Phase 2 — Better learning and revision

- Local lesson completion and bookmarks.
- Quiz and answer-reveal components.
- Predict-the-output exercises.
- Glossary with cross-links.
- Cheat sheets and quick reference tables.
- Print-friendly lesson and revision layouts.
- Tag filters and optional series/difficulty labels, displayed only when real content metadata uses them.
- Progress summary stored locally.
- Optional progress export/import.

### Phase 3 — Interactive SQL practice

Only after validating a genuinely MySQL-compatible browser execution option:

- Browser SQL playground using a MySQL-compatible WebAssembly/database engine or another carefully evaluated client-side approach.
- Preloaded sample databases.
- Resettable exercises and hidden test cases.
- Query result tables and useful error messages.
- Challenge sets with progressive hints.
- Explicit compatibility notes when the browser engine differs from the course database.

Do not build a server-side execution service merely to support a playground unless there is a compelling, separately reviewed requirement. A browser playground should not send student queries or personal data to a server.

### Phase 4 — Community and advanced learning tools

- GitHub Discussions or a moderated Q&A destination.
- Student-contributed lesson suggestions with review before publication.
- More diagrams and worked case studies.
- PWA/offline lesson access, if actual usage shows it is valuable.
- Optional bilingual explanations (English + Bangla) if the audience wants them; keep SQL keywords and canonical technical terms intact.
- Downloadable revision packs.
- Versioned course collections if the syllabus changes substantially between academic years.

---

## 17. Features worth prioritizing

| Feature | Student value | Complexity | Priority |
|---|---|---:|---|
| Focused hero + lesson index on one page | Very high | Low | Launch |
| Global Markdown typography and automatic code-block styling | Very high | Medium | Launch |
| Automatic responsive local-image optimization | Very high | Medium | Launch |
| Excellent lesson typography and mobile reading | Very high | Medium | Launch |
| Pagefind full-text search | Very high | Low–medium | Launch |
| MySQL code highlighting and copy buttons | Very high | Low | Launch |
| Stable lesson URLs and shareable heading anchors | High | Low | Launch |
| GitHub correction form prefilled with lesson URL | High | Low | Launch |
| Dark/light/system theme | Medium | Low | Launch |
| Print-friendly lesson pages | High | Low | Launch or early follow-up |
| Tag filtering | High | Low | Launch if tags are used |
| Glossary and cheat sheets | High | Medium | When authored |
| Quizzes and answer reveals | High | Medium | Later |
| Local bookmarks/progress | Medium | Medium | Optional later |
| Browser SQL playground | Potentially very high | High | Only after compatibility validation |
| Offline/PWA mode | Medium | High | Only if students need it |
| Accounts, global comments, ratings | Unclear | Very high | Avoid initially |

A focused hero, a direct lesson index, universal Markdown styling, optimized local images, and excellent lesson pages are the right launch scope. Add features in response to real student use, not because a generic blog checklist says they belong.

## 18. What not to build initially

Avoid these until a real need exists:

- User accounts and password authentication.
- A custom backend or database.
- Global comments requiring moderation infrastructure.
- A complex LMS with grades, attendance, and dashboards.
- Server-side query execution.
- Heavy React hydration across the entire site.
- A visual Markdown editor when local Markdown already meets the workflow.
- AI chat that can confidently invent SQL answers without verified grounding.
- Gamification that distracts from learning.
- Analytics that collect more data than needed.

The goal is not to maximize the number of features. It is to make every essential learning task effortless and reliable.

---

## 19. Confirmed project constraints and remaining choices

### Confirmed

- **SQL dialect:** MySQL. Show MySQL as the site-wide dialect; lesson metadata may name a specific MySQL version only when it affects syntax or behaviour.
- **Content ownership:** The maintainer writes and publishes the actual course material. Do not generate, invent, or preload lessons, modules, exercises, or a guessed syllabus.
- **Publishing model:** The maintainer writes Markdown locally and runs one command to build and publish the static site.
- **Hosting model:** Static output hosted on GitHub Pages; no application server, database, or runtime backend.

### Choices that can be made during implementation

- **Language:** English by default, with the content model able to support Bangla explanations later if desired.
- **Site identity:** choose the final name, wordmark, and whether to use a custom domain. Do not imply official RUET endorsement without permission.
- **Feedback destination:** GitHub Issues is the simplest initial correction path; GitHub Discussions, email, or an anonymous hosted form can be considered if student feedback needs change.
- **MySQL version target:** do not choose or advertise a single course-wide version yet. Add a version label only when a lesson actually depends on one.

The implementation must not be blocked by the absence of a syllabus or lesson content. Build the site shell, a minimal lesson content schema, reusable article components, empty states, search-generation pipeline, and publishing script so the maintainer can add the first real Markdown files whenever ready. Do not prewrite or preload sample lessons. The initial production build must remain valid and polished with zero published lessons.

---

## 20. Reference documentation

Use the documentation for the exact Astro version pinned in the project rather than copying examples from an older tutorial.

- [Astro — Markdown content](https://docs.astro.build/en/guides/markdown-content/)
- [Astro — Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Astro — Syntax highlighting](https://docs.astro.build/en/guides/syntax-highlighting/)
- [Astro — Images and Markdown image optimization](https://docs.astro.build/en/guides/images/)
- [Astro — Custom fonts](https://docs.astro.build/en/guides/fonts/)
- [Expressive Code — Astro integration](https://expressive-code.com/installation/)
- [Expressive Code — Style overrides, including the code font family](https://expressive-code.com/reference/style-overrides/)
- [Astro — Deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
- [Astro — Sitemap integration](https://docs.astro.build/en/guides/integrations-guide/sitemap/)
- [Astro — RSS feed recipe](https://docs.astro.build/en/recipes/rss/)
- [Pagefind — Static search](https://pagefind.app/)
- [Pagefind — Getting started](https://pagefind.app/docs/)
- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/)

---

## Final product standard

The site succeeds when students stop thinking of it as “someone's notes” and start relying on it as their clearest, fastest, most dependable SQL learning resource.

Make the content accurate. Make the path obvious. Make every page comfortable to read. Make search excellent. Make mistakes easy to report. Keep the site fast, accessible, static, and simple to maintain.

**The signature experience should be simple:** arrive at a confident one-screen introduction, press **Start learning**, find the concept, understand the query, practise it, and move forward. When writing a lesson, the maintainer should only think about the explanation—not the site's fonts, code theme, image sizes, or layout.
