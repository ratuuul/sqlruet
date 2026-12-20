---
title: "GROUP BY and the aggregate mindset"
description: "Stop thinking row by row. Learn how groups are formed, what the database is allowed to return, and why ONLY_FULL_GROUP_BY is your friend."
publishedAt: 2026-11-18
updatedAt: 2026-12-04
tags:
  - aggregation
  - group-by
  - reporting
difficulty: intermediate
estimatedMinutes: 10
series: query-foundations
order: 3
sample: true
---

## What you will learn

You will be able to form groups with `GROUP BY`, choose legal columns alongside aggregates, filter groups with `HAVING`, and read the difference between `WHERE` and `HAVING` at a glance.

## The idea

An aggregate function collapses many rows into one value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.

Without `GROUP BY`, the whole result is one group:

```sql
SELECT COUNT(*) AS students, AVG(cgpa) AS average_cgpa
FROM students;
```

With `GROUP BY department`, the database partitions the rows by department and computes the aggregates **within each partition**.

```sql
SELECT department, COUNT(*) AS students
FROM students
GROUP BY department;
```

The rule of thumb: after grouping, every expression in `SELECT` must either be one of the grouping columns or an aggregate. MySQL with `ONLY_FULL_GROUP_BY` (the default in 8.0) enforces this. Do not disable it; it is preventing a genuinely ambiguous answer.

## Worked example

Use an `enrollments` table with a grade column.

| enrollment_id | student_id | course_code | grade |
| ------------: | ---------: | :---------- | :---- |
|             1 |          1 | ETE 2101    | A+    |
|             2 |          1 | ETE 2203    | A     |
|             3 |          2 | ETE 2101    | B     |
|             4 |          3 | CSE 1101    | A+    |
|             5 |          4 | ETE 2203    | NULL  |

Count enrolments per course:

```sql
SELECT course_code, COUNT(*) AS enrolments
FROM enrollments
GROUP BY course_code
ORDER BY enrolments DESC, course_code;
```

### Expected result

| course_code | enrolments |
| :---------- | ---------: |
| ETE 2101    |          2 |
| ETE 2203    |          2 |
| CSE 1101    |          1 |

Now count only real grades, and count distinct students:

```sql
SELECT course_code,
       COUNT(grade) AS graded,
       COUNT(DISTINCT student_id) AS students
FROM enrollments
GROUP BY course_code
ORDER BY course_code;
```

### Expected result

| course_code | graded | students |
| :---------- | -----: | -------: |
| CSE 1101    |      1 |        1 |
| ETE 2101    |      2 |        2 |
| ETE 2203    |      1 |        2 |

`COUNT(grade)` skips the `NULL`, while `COUNT(DISTINCT student_id)` sees both students in ETE 2203.

## WHERE vs HAVING

`WHERE` filters rows **before** grouping. `HAVING` filters groups **after** aggregation.

```sql
SELECT course_code, COUNT(*) AS enrolments
FROM enrollments
WHERE grade IS NOT NULL
GROUP BY course_code
HAVING COUNT(*) >= 2
ORDER BY course_code;
```

Read it as: drop ungraded rows, group what remains, keep groups with at least two rows. Putting the grade test in `HAVING` would be legal in some engines but semantically wrong — you would be filtering a group using a row-level condition.

<aside class="callout callout--tip">
<p class="callout__title">Tip</p>
<p>If a condition can be evaluated from a single row, it belongs in <code>WHERE</code>. If it needs an aggregate, it belongs in <code>HAVING</code>. This one rule prevents most grouping bugs.</p>
</aside>

## A useful report

Average CGPA per department, with departments that have at least two students:

```sql
SELECT department,
       COUNT(*) AS students,
       ROUND(AVG(cgpa), 2) AS avg_cgpa,
       MAX(cgpa) AS best_cgpa
FROM students
GROUP BY department
HAVING COUNT(*) >= 2
ORDER BY avg_cgpa DESC;
```

The output is a small, legible report. Notice that `ORDER BY` can use an aggregate alias because sorting happens near the end of logical evaluation.

## Common mistakes

- **Selecting an ungrouped column.** `SELECT name, COUNT(*) FROM students GROUP BY department` is rejected under `ONLY_FULL_GROUP_BY`. There is no single `name` for a department.
- **Using `COUNT(*)` when you mean `COUNT(column)`.** They differ as soon as `NULL` is possible.
- **Filtering groups in `WHERE`.** `WHERE COUNT(*) > 1` is an aggregate in the wrong clause.
- **Forgetting that `NULL` is not zero.** `AVG(grade)` ignores `NULL`; it does not treat it as zero.

## Practice

1. For each department, return the number of students and the highest CGPA.
2. Return course codes with more than one graded enrolment.
3. Explain why `HAVING grade IS NOT NULL` is usually a mistake.

<details>
<summary>Show solutions and explanations</summary>

```sql
-- 1.
SELECT department, COUNT(*) AS students, MAX(cgpa) AS best
FROM students
GROUP BY department
ORDER BY department;

-- 2.
SELECT course_code, COUNT(grade) AS graded
FROM enrollments
GROUP BY course_code
HAVING COUNT(grade) > 1;

-- 3. `grade` is a row-level value. Under ONLY_FULL_GROUP_BY it is not
--    even a legal expression in HAVING unless it is aggregated or grouped.
--    Row-level filters belong in WHERE.
```

If you can describe the query as “per X, compute Y”, you already know the shape of the SQL.

</details>

## Quick recap

- `GROUP BY` partitions rows; aggregates then collapse each partition.
- Every selected non-aggregate must be grouped.
- `WHERE` filters rows; `HAVING` filters groups.
- `COUNT(column)` ignores `NULL`; `COUNT(*)` counts rows.
