---
title: "Reading an EXPLAIN plan without panic"
description: "Four columns tell most of the story. Learn to read them before you add another index."
publishedAt: 2026-11-28
tags:
  - performance
  - explain
  - mysql
author: SQLRuet
cover: ../../assets/hero/analytics-dashboard.jpg
coverAlt: "Charts and metrics on a dark analytics dashboard"
sample: true
---

`EXPLAIN` output looks like a spreadsheet from a different department. It is not. For most student queries, four columns explain the whole plan.

```sql
EXPLAIN
SELECT s.name, COUNT(e.enrollment_id) AS courses
FROM students AS s
LEFT JOIN enrollments AS e
  ON s.student_id = e.student_id
GROUP BY s.student_id, s.name;
```

## The four columns that matter

| Column        | Question it answers                                      |
| :------------ | :------------------------------------------------------- |
| `type`        | How is MySQL finding rows in this table?                 |
| `possible_keys` | Which indexes could it use?                            |
| `key`         | Which index did it actually use?                         |
| `rows`        | Roughly how many rows does it expect to examine?         |

Start at the top row and read downward. The first table is usually the one driving the join.

## `type`, from best to worst

You will see values like `const`, `eq_ref`, `ref`, `range`, `index`, and `ALL`.

- `const` — at most one row, usually a primary-key lookup.
- `eq_ref` — one row from this table per row from the previous table. Excellent.
- `ref` — several rows per lookup. Normal for a foreign key.
- `range` — an index range scan. Fine when the range is selective.
- `index` — full index scan. Often a warning sign.
- `ALL` — full table scan. Sometimes correct, often worth fixing.

A small table can be scanned faster than an index can be walked. “ALL on a 20-row table” is not a crisis. “ALL on a 2-million-row table” is.

## `rows` is an estimate, not a promise

The optimizer multiplies estimated selectivity through the plan. If `rows` is wildly different from reality, run `ANALYZE TABLE` and check whether the predicate is sargable.

A predicate is sargable when the index can be used directly. `WHERE YEAR(created_at) = 2026` wraps the column in a function; `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'` does not. Rewrite the second way and the index becomes usable.

<aside class="callout callout--note">
<p class="callout__title">Note</p>
<p>MySQL 8 also offers <code>EXPLAIN ANALYZE</code>, which runs the query and reports actual timings and row counts. Use it when the estimate and reality disagree; do not run it casually on a production write path.</p>
</aside>

## A useful habit

Before adding an index, write the plan down. Add the index. Write the plan down again. If `key` changed and `rows` dropped, the index earned its place. If nothing changed, drop it.

Indexes are not free: they cost write time and storage. “Add an index” is not a synonym for “make it faster”.

## What to ignore for now

The `Extra` column can contain useful detail — `Using filesort`, `Using temporary`, `Using index condition` — but it is easy to over-read. Get comfortable with `type`, `key`, and `rows` first. Those three answer most of the question: is this query touching the right rows, in the right order, with the right tool?
