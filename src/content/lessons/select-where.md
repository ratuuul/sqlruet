---
title: "SELECT & WHERE: the two clauses you will use forever"
description: "Read only the columns and rows you need. The mental model behind every query you will write in ETE."
publishedAt: 2026-11-04
updatedAt: 2026-12-09
tags:
  - select
  - filtering
  - fundamentals
difficulty: beginner
estimatedMinutes: 9
series: query-foundations
order: 1
sample: true
---

## What you will learn

By the end of this lesson you can read a `SELECT` statement without translating it line by line, choose the columns you actually need, and filter rows with `WHERE` without falling into the classic `NULL` and precedence traps.

## The idea

A table is a bag of rows. Each row is one fact about one thing — one student, one course, one enrolment. `SELECT` decides which **columns** come back. `WHERE` decides which **rows** survive.

```sql
SELECT column_a, column_b
FROM table_name
WHERE some_condition;
```

The database does not care about the order you typed the clauses in your head. Logically it does three things, in this order:

1. Find the table named after `FROM`.
2. Test every row against `WHERE`; throw away the rows that fail.
3. Project the surviving rows down to the columns named in `SELECT`.

That order matters. `WHERE` cannot see an alias you created later in `SELECT`, because the selection happens last.

## Worked example

Start with a small `students` table. It is fictional; no real student records belong in a learning database.

| student_id | name    | department | cgpa |
| ---------: | :------ | :--------- | ---: |
|          1 | Ayesha  | ETE        | 3.82 |
|          2 | Rafi    | ETE        | 3.21 |
|          3 | Nusrat  | CSE        | 3.66 |
|          4 | Tanvir  | ETE        | 4.00 |
|          5 | Mim     | BME        | 2.94 |

We want the ETE students with a CGPA of at least 3.5, best first.

```sql
SELECT name, cgpa
FROM students
WHERE department = 'ETE'
  AND cgpa >= 3.5
ORDER BY cgpa DESC;
```

### Expected result

| name   | cgpa |
| :----- | ---: |
| Tanvir | 4.00 |
| Ayesha | 3.82 |

### Why it works

- `WHERE department = 'ETE'` keeps rows 1, 2 and 4.
- `AND cgpa >= 3.5` then removes Rafi.
- `SELECT name, cgpa` projects the remaining rows onto two columns.
- `ORDER BY cgpa DESC` sorts after filtering, which is why the output is small and cheap.

Text values use straight single quotes in standard SQL. MySQL also accepts double quotes for strings unless `ANSI_QUOTES` is enabled, but writing single quotes now avoids a painful surprise later.

## Common mistakes

**Comparing to `NULL` with `=`.** `NULL` means “unknown”, so `cgpa = NULL` is never true. Use `cgpa IS NULL` or `cgpa IS NOT NULL`.

```sql
-- Wrong: returns no rows, even when cgpa is NULL
SELECT * FROM students WHERE cgpa = NULL;

-- Right
SELECT * FROM students WHERE cgpa IS NULL;
```

**Letting `AND` and `OR` fight.** `AND` binds tighter than `OR`. This query is not “ETE or CSE students above 3.5”:

```sql
SELECT name
FROM students
WHERE department = 'ETE'
   OR department = 'CSE'
  AND cgpa > 3.5;
```

It means “all ETE students, plus CSE students above 3.5”. Group the alternatives:

```sql
SELECT name
FROM students
WHERE (department = 'ETE' OR department = 'CSE')
  AND cgpa > 3.5;
```

**Selecting `*` out of habit.** `SELECT *` is fine while exploring. In a lesson, a report, or an application query, name the columns. It documents intent and survives schema changes.

<aside class="callout callout--note">
<p class="callout__title">Note</p>
<p>Every example on this site targets MySQL. Version-specific syntax is called out only when it matters; this lesson works on MySQL 5.7 and 8.0.</p>
</aside>

## Practice

1. Return the name and department of every student whose CGPA is below 3.0.
2. Return every ETE student sorted by name.
3. Explain why `WHERE cgpa <> NULL` returns nothing.

<details>
<summary>Show solutions and explanations</summary>

```sql
SELECT name, department
FROM students
WHERE cgpa < 3.0;

SELECT name
FROM students
WHERE department = 'ETE'
ORDER BY name ASC;

-- 3. `<>` against NULL is UNKNOWN, and WHERE keeps only TRUE.
--    Use IS NULL / IS NOT NULL instead.
```

The first two queries read exactly like the sentence you would say out loud. That is the goal: SQL should become boringly legible.

</details>

## Quick recap

- `SELECT` chooses columns; `WHERE` chooses rows.
- Filtering happens before sorting and before aliases are available.
- `NULL` needs `IS NULL`, never `= NULL`.
- Parenthesise mixed `AND` / `OR` conditions.
