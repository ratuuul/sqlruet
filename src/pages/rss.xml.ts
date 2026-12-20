import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getLessons, getPosts, lessonUrl, postUrl } from '../lib/content';

export async function GET(context: APIContext) {
  const site = context.site ?? new URL('https://sqlruet.github.io');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const feedSite = new URL(base, site);

  const lessons = await getLessons();
  const posts = await getPosts();

  const items = [
    ...posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: new URL(postUrl(post), site).toString(),
      categories: [...post.data.tags, 'Field note'],
    })),
    ...lessons.map((lesson) => ({
      title: lesson.data.title,
      description: lesson.data.description,
      pubDate: lesson.data.publishedAt,
      link: new URL(lessonUrl(lesson), site).toString(),
      categories: [...lesson.data.tags, 'Lesson'],
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: 'SQLRuet — lessons and field notes',
    description:
      'Short, worked MySQL lessons and notes on studying SQL, from a student-maintained learning hub at RUET ETE.',
    site: feedSite,
    items,
    customData: '<language>en</language>',
  });
}
