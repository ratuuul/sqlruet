---
title: "The 20-minute MySQL revision routine"
description: "A short, repeatable loop for the night before a lab exam — built around queries, not highlighting."
publishedAt: 2026-12-08
tags:
  - study
  - mysql
  - revision
author: SQLRuet
cover: ../../assets/hero/desk-setup.jpg
coverAlt: "A developer desk with a laptop, monitor and keyboard"
sample: true
---

Reading SQL notes passively feels productive and does almost nothing. Twenty focused minutes with a keyboard does more than two hours of highlighting. Here is the routine we actually use.

## 0–3 minutes: write the schema from memory

Close the notes. Write the tables, their keys, and the relationship between them on paper or in a scratch file.

For a course-registration schema that means `students`, `courses`, `enrollments`, and the two foreign keys that connect them. If you cannot draw it, you are not ready to write joins. Open the notes, fix the diagram, close them again.

## 3–10 minutes: one query, three versions

Pick a question such as “list every student and how many courses they take”.

1. Write the naive version with a `LEFT JOIN` and `COUNT`.
2. Rewrite it with a correlated subquery.
3. Compare the row counts and the `NULL` behaviour.

You are not memorising syntax. You are learning which shape answers which question, and where each shape breaks.

```sql
SELECT s.name, COUNT(e.enrollment_id) AS courses
FROM students AS s
LEFT JOIN enrollments AS e
  ON s.student_id = e.student_id
GROUP BY s.student_id, s.name
ORDER BY courses DESC, s.name;
```

## 10–16 minutes: break it on purpose

Change one thing and predict the result before running it:

- Replace `COUNT(e.enrollment_id)` with `COUNT(*)`.
- Move a `WHERE` condition on the right table into `ON`.
- Add a `NULL` to the data and test `NOT IN`.
- Swap `LEFT JOIN` for `INNER JOIN`.

The goal is not to get it right. The goal is to be surprised less often in the exam.

## 16–20 minutes: write the explanation

Close the laptop and explain one query out loud in plain language. “Start with every student. Attach their enrolments where the ids match. Count the enrolment ids so missing ones become zero.”

If the explanation has a hole, the query has a hole. Fix the sentence first; the SQL usually follows.

## Why this works

It forces retrieval, comparison and prediction — the three things a closed-book exam asks for. It also keeps every minute tied to a real table and a real result, which is the part that transfers.

Do it once tonight and once in the morning. Skip the third pass; sleep is a better index than panic.
