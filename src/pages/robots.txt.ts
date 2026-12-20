import type { APIContext } from 'astro';

export function GET({ site }: APIContext) {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;

  const origin = site ?? new URL('https://sqlruet.github.io');
  const sitemap = new URL(`${base}sitemap-index.xml`, origin).toString();

  return new Response(
    ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemap}`, ''].join('\n'),
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    },
  );
}
