---
title: "Why the SQL notes open with a shader"
description: "A blurry marquee is not a gimmick here. It is a reminder that data has edges, and that the interesting work happens where they meet."
publishedAt: 2026-12-12
tags:
  - design
  - webgl
  - meta
author: SQLRuet
cover: ../../assets/hero/code-screen.jpg
coverAlt: "A dark code editor filled with syntax-highlighted SQL"
sample: true
---

Most learning sites open with a stock photograph, a purple gradient, or a dashboard nobody asked for. We opened with fifteen photographs of code, servers, terminals and desks, pulled into three endless rows, then bent, smeared and split into rainbow streaks at the edges.

It looks like decoration. It is not. It is a thesis.

## Data has edges

A SQL query is a machine for deciding what survives. `WHERE` keeps some rows and throws others away. `INNER JOIN` drops the unmatched. `LEFT JOIN` keeps them and fills the gaps with `NULL`. Every clause is an edge.

The marquee behaves the same way. The middle stays crisp: that is the row you are looking at. Toward the edges the image stretches, blurs and loses its identity. The edge is where data becomes ambiguous — where a missing key, a `NULL`, or a badly chosen join condition changes the story.

We wanted the first screen to feel like a database looks when you understand it: calm in the centre, strange at the boundary.

## Why WebGL

The effect is a single fragment shader. For each pixel it works out which row and card the pixel belongs to, reads that card from one packed texture atlas, and then — near the sides — samples twelve times with a slightly different warp per colour. That produces the liquid smear and the rainbow fringing without stacking dozens of DOM layers or running a blur filter per card.

It also means the hero has a real fallback. If WebGL is unavailable, the same rows become a masked CSS marquee. The text, the CTA and the lessons are still there. A visual idea should never be the only way to reach the content.

## What we deliberately did not do

- No fake dashboard. No invented student counts. No “10,000 learners” badge.
- No autoplaying video, no scroll-jacking, no pointer parallax on the text.
- No gradient soup. The images carry the colour; the interface stays quiet.
- No account wall. Reading is free and local.

The hero is allowed to be the loudest thing on the site because there is exactly one of it. The lessons are where the volume drops and the reading begins.

## The practical part

The marquee is built as a small vanilla TypeScript module rather than a React island. It owns one canvas, one texture, one frame loop, and stops drawing when it leaves the viewport. It respects `prefers-reduced-motion`, supports keyboard arrows, and lets you drag a row with a finger or a mouse.

The rest of the site is deliberately ordinary: Astro, Markdown, static HTML, self-hosted fonts, and a search index generated at build time. The shader is the one expensive flourish. Everything around it is designed to get out of the way.

If the hero makes you pause for a second and then click “Enter the lessons”, it has done its job.
