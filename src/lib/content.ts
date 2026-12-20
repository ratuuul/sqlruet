import { getCollection, type CollectionEntry } from 'astro:content';

export type Lesson = CollectionEntry<'lessons'>;
export type Post = CollectionEntry<'blog'>;

export const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const slugOf = (entry: Lesson | Post) =>
  entry.id.replace(/\.mdx?$/, '').replace(/^\/+/, '');

export const lessonUrl = (entry: Lesson) => `${base}lessons/${slugOf(entry)}/`;
export const postUrl = (entry: Post) => `${base}blog/${slugOf(entry)}/`;

const newest = (a: Lesson | Post, b: Lesson | Post) => {
  const aDate = (a.data.updatedAt ?? a.data.publishedAt).getTime();
  const bDate = (b.data.updatedAt ?? b.data.publishedAt).getTime();
  return bDate - aDate;
};

export async function getLessons(): Promise<Lesson[]> {
  const entries = await getCollection('lessons', ({ data }) => !data.draft);
  return entries.sort(newest);
}

export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('blog', ({ data }) => !data.draft);
  return entries.sort(newest);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function tagCounts(entries: Array<Lesson | Post>) {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of entry.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function difficultyLabel(value: Lesson['data']['difficulty']) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function seriesNeighbours(lessons: Lesson[], entry: Lesson) {
  const series = entry.data.series;
  if (!series) return { previous: undefined, next: undefined };
  const ordered = lessons
    .filter((item) => item.data.series === series)
    .sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
  const index = ordered.findIndex((item) => item.id === entry.id);
  return {
    previous: index > 0 ? ordered[index - 1] : undefined,
    next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : undefined,
  };
}

export function relatedLessons(lessons: Lesson[], entry: Lesson, limit = 3) {
  const tags = new Set(entry.data.tags);
  return lessons
    .filter((item) => item.id !== entry.id)
    .map((item) => ({
      item,
      score: item.data.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || newest(a.item, b.item))
    .slice(0, limit)
    .map(({ item }) => item);
}
