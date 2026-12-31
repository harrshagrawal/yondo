// The site is offline. Every address, including the panel, images and sitemap,
// answers 410 Gone so visitors see nothing and search engines drop the pages.
// To bring the site back, revert the commit that added this version.
export function proxy() {
  return new Response('This page is no longer available.', {
    status: 410,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Cache-Control': 'no-store',
    },
  })
}
