---
title: "NULL is not nothing: three-valued logic"
description: "Why WHERE quietly drops rows, why NOT IN can surprise you, and how to reason about UNKNOWN like the database does."
publishedAt: 2026-11-25
updatedAt: 2026-12-11
tags:
  - "null"
  - logic
  - filtering
difficulty: advanced
estimatedMinutes: 9
series: query-foundations
order: 4
sample: true
---

## What you will learn

You will be able to predict when a condition evaluates to `UNKNOWN`, why `WHERE` keeps only `TRUE`, and how `NULL` travels through `NOT IN`, `COUNT`, and outer joins.

## The idea

SQL conditions are not two-valued. They are **three-valued**: `TRUE`, `FALSE`, or `UNKNOWN`. `NULL` represents an unknown value, so almost any comparison involving `NULL` is `UNKNOWN`.

```sql
SELECT NULL = NULL;      -- UNKNOWN
SELECT NULL <> NULL;     -- UNKNOWN
SELECT NULL IS NULL;     -- TRUE
SELECT NULL IS NOT NULL; -- FALSE
```

`WHERE` is a filter: it keeps rows only when the condition is `TRUE`. `FALSE` and `UNKNOWN` are both discarded. That is the whole mystery behind “my query returned fewer rows than I expected”.

## Worked example

A `students` table where one CGPA is genuinely unknown:

| student_id | name   | cgpa |
| ---------: | :----- | ---: |
|          1 | Ayesha | 3.82 |
|          2 | Rafi   | 3.21 |
|          3 | Nusrat | NULL |
|          4 | Tanvir | 4.00 |

This query looks like it should return Nusrat:

```sql
SELECT name FROM students WHERE cgpa <> 3.82;
```

It returns Rafi and Tanvir, not Nusrat. `NULL <> 3.82` is `UNKNOWN`, and `WHERE` discards `UNKNOWN`.

To include unknown values deliberately:

```sql
SELECT name
FROM students
WHERE cgpa <> 3.82 OR cgpa IS NULL;
```

### Expected result

| name   |
| :----- |
| Rafi   |
| Nusrat |
| Tanvir |

Now consider `NOT IN`. This is the classic trap:

```sql
SELECT name
FROM students
WHERE cgpa NOT IN (2.9, 3.82);
```

If the list contains no `NULL`, Nusrat is still excluded, because `NULL NOT IN (...)` is `UNKNOWN`. If the list itself contains a `NULL`, the whole predicate becomes `UNKNOWN` for every row and the result is empty.

<aside class="callout callout--warning">
<p class="callout__title">Warning</p>
<p>Never assume <code>NOT IN (subquery)</code> is safe when the subquery can return <code>NULL</code>. Prefer <code>NOT EXISTS</code>, or add <code>WHERE column IS NOT NULL</code> inside the subquery. The behaviour is correct; it is the intent that was underspecified.</p>
</aside>

## NULL and aggregates

Aggregates generally ignore `NULL`:

```sql
SELECT COUNT(*) AS rows, COUNT(cgpa) AS known, AVG(cgpa) AS average
FROM students;
```

`COUNT(*)` returns 4. `COUNT(cgpa)` returns 3. `AVG(cgpa)` divides by 3, not 4 — the unknown value does not drag the average toward zero.

This is often what you want. When it is not, use `COALESCE` to substitute a real value:

```sql
SELECT AVG(COALESCE(cgpa, 0)) AS average_with_zero
FROM students;
```

That query has a different meaning. Be explicit about which one the report needs.

## NULL and joins

In a `LEFT JOIN`, unmatched right-side columns become `NULL`. That is how the anti-join works:

```sql
SELECT s.name
FROM students AS s
LEFT JOIN enrollments AS e
  ON s.student_id = e.student_id
WHERE e.student_id IS NULL;
```

The `IS NULL` test is not a bug; it is the intended signal that no match existed.

## Common mistakes

- **`= NULL`, `<> NULL`, `IN (NULL)`.** Use `IS NULL` / `IS NOT NULL`.
- **Assuming `NULL` sorts like zero.** MySQL sorts `NULL` first in ascending order, which may not be the order you want.
- **Forgetting `UNKNOWN` in `CHECK` constraints.** A `CHECK` passes when the condition is `TRUE` or `UNKNOWN`; it only fails on `FALSE`.
- **Using `NOT IN` over a nullable subquery.** Use `NOT EXISTS` or filter the subquery.

## Practice

1. Return every student whose CGPA is unknown.
2. Return students whose CGPA is known and below 3.5.
3. Rewrite `cgpa NOT IN (SELECT cgpa FROM students WHERE student_id = 1)` so it cannot be poisoned by `NULL`.

<details>
<summary>Show solutions and explanations</summary>

```sql
-- 1.
SELECT name FROM students WHERE cgpa IS NULL;

-- 2.
SELECT name FROM students WHERE cgpa IS NOT NULL AND cgpa < 3.5;

-- 3. Two safe shapes:
SELECT name
FROM students
WHERE cgpa IS NOT NULL
  AND cgpa NOT IN (SELECT cgpa FROM students WHERE student_id = 1 AND cgpa IS NOT NULL);

SELECT name
FROM students AS s
WHERE s.cgpa IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM students AS x
    WHERE x.student_id = 1 AND x.cgpa = s.cgpa
  );
```

The second version is the one to reach for when the subquery is large or nullable.

</details>

## Quick recap

- SQL logic has three values: `TRUE`, `FALSE`, `UNKNOWN`.
- `WHERE` keeps only `TRUE`.
- Aggregates skip `NULL` unless you explicitly substitute a value.
- Prefer `IS NULL`, `COALESCE`, and `NOT EXISTS` over clever `NULL` comparisons.
