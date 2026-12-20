---
title: "INNER JOIN vs LEFT JOIN: who gets left out?"
description: "A join is a matching rule, not a magic table merge. See exactly which rows survive each kind."
publishedAt: 2026-11-11
updatedAt: 2026-12-06
tags:
  - joins
  - relationships
  - fundamentals
difficulty: intermediate
estimatedMinutes: 12
series: query-foundations
order: 2
sample: true
---

## What you will learn

You will be able to predict the row count of an `INNER JOIN` and a `LEFT JOIN` before running them, and explain why a join sometimes multiplies rows.

## The idea

A join takes two tables and a **condition**. For every pair of rows that satisfies the condition, one output row is produced.

- `INNER JOIN` keeps only matching pairs.
- `LEFT JOIN` keeps every row from the left table, plus matching right rows. When no right row matches, the right columns become `NULL`.

Think of `LEFT JOIN` as “the left table is the guest list; the right table is who showed up”.

```sql
SELECT ...
FROM left_table AS l
LEFT JOIN right_table AS r
  ON l.key = r.key;
```

The `ON` clause is the matching rule. It is not a filter on the final result. That distinction becomes important in the next lesson.

## Worked example

Two tables: `students` and `enrollments`.

| student_id | name   |
| ---------: | :----- |
|          1 | Ayesha |
|          2 | Rafi   |
|          3 | Nusrat |
|          4 | Tanvir |

| enrollment_id | student_id | course_code |
| ------------: | ---------: | :---------- |
|             1 |          1 | ETE 2101    |
|             2 |          1 | ETE 2203    |
|             3 |          3 | CSE 1101    |

Notice that Rafi and Tanvir have no enrolments.

```sql
SELECT s.name, e.course_code
FROM students AS s
INNER JOIN enrollments AS e
  ON s.student_id = e.student_id
ORDER BY s.name, e.course_code;
```

### Expected result

| name   | course_code |
| :----- | :---------- |
| Ayesha | ETE 2101    |
| Ayesha | ETE 2203    |
| Nusrat | CSE 1101    |

Ayesha appears twice because she has two enrolments. The join output has one row per **matching pair**, not one row per student.

Now switch to `LEFT JOIN`:

```sql
SELECT s.name, e.course_code
FROM students AS s
LEFT JOIN enrollments AS e
  ON s.student_id = e.student_id
ORDER BY s.name, e.course_code;
```

### Expected result

| name   | course_code |
| :----- | :---------- |
| Ayesha | ETE 2101    |
| Ayesha | ETE 2203    |
| Nusrat | CSE 1101    |
| Rafi   | NULL        |
| Tanvir | NULL        |

Rafi and Tanvir survive because they are on the left. Their missing right-side values are filled with `NULL`.

<aside class="callout callout--mysql">
<p class="callout__title">MySQL note</p>
<p>MySQL does not have a separate <code>FULL OUTER JOIN</code>. A full outer join is expressed as a <code>LEFT JOIN</code> plus a <code>RIGHT JOIN</code> combined with <code>UNION</code>. For most course work, an inner or left join is what you actually need.</p>
</aside>

## Counting rows safely

A common exam question: “how many students are enrolled?”. Counting join rows answers a different question.

```sql
-- Counts enrolments, not students
SELECT COUNT(*) AS rows_in_join
FROM students AS s
INNER JOIN enrollments AS e
  ON s.student_id = e.student_id;

-- Counts distinct students who have at least one enrolment
SELECT COUNT(DISTINCT s.student_id) AS enrolled_students
FROM students AS s
INNER JOIN enrollments AS e
  ON s.student_id = e.student_id;
```

If you want every student and a count of their enrolments, aggregate on the left join and count a right-side key:

```sql
SELECT s.name, COUNT(e.enrollment_id) AS courses
FROM students AS s
LEFT JOIN enrollments AS e
  ON s.student_id = e.student_id
GROUP BY s.student_id, s.name
ORDER BY courses DESC, s.name;
```

`COUNT(e.enrollment_id)` ignores `NULL`, so students with no enrolments get `0`. `COUNT(*)` would incorrectly give them `1`.

## Common mistakes

- **Filtering the right table in `WHERE`.** `WHERE e.course_code = 'ETE 2101'` after a left join removes the `NULL` rows and silently turns the query into an inner join. Put the condition in `ON` if unmatched left rows must survive.
- **Forgetting the `ON` clause.** A missing join condition produces a cross product: every left row paired with every right row.
- **Assuming uniqueness.** A join can multiply rows. Check the keys before you trust a count.

## Practice

1. List every student and their course codes, including students with no courses.
2. List only students who have no enrolments.
3. Explain the difference between `COUNT(*)` and `COUNT(e.enrollment_id)` in the last query.

<details>
<summary>Show solutions and explanations</summary>

```sql
-- 1. LEFT JOIN keeps everyone.
SELECT s.name, e.course_code
FROM students AS s
LEFT JOIN enrollments AS e ON s.student_id = e.student_id
ORDER BY s.name;

-- 2. Anti-join: keep unmatched left rows, then test for NULL.
SELECT s.name
FROM students AS s
LEFT JOIN enrollments AS e ON s.student_id = e.student_id
WHERE e.student_id IS NULL;

-- 3. COUNT(column) skips NULLs, COUNT(*) counts rows.
--    In a left join, an unmatched student still has one row, but no enrollment_id.
```

The anti-join pattern in question 2 is worth memorising. It appears constantly in real schemas.

</details>

## Quick recap

- A join produces one row per matching pair.
- `INNER` drops unmatched rows from both sides; `LEFT` keeps all left rows.
- Filter right-table conditions in `ON` when you need unmatched rows to survive.
- Count a right-side key, not `*`, when a left join can produce `NULL`.
